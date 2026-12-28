// Lead finder & outreach.
//  - Finds businesses from OpenStreetMap (free, public data: Nominatim for the city, Overpass for the businesses).
//    It does NOT scrape Facebook or Google: that breaks their terms and gets accounts and servers blocked.
//  - Checks each business website (https, mobile-friendly, speed, last update year, emails and social links).
//  - Scores every lead 0–100 for what you want to sell (new website, redesign, app, AI chatbot).
//  - Saved searches can run by themselves once a day, one city after the other.
//  - Outreach: email through your own SMTP account (daily limit, unsubscribe link, do-not-contact list),
//    and ready-made WhatsApp / phone messages you send yourself with one click.
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { DATA_DIR, readJSON, writeJSON } from './store.js';
import {
  CATEGORIES, COUNTRIES, DEFAULT_TEMPLATES, PROSPECT_STATUSES, TARGETS, auditIssues, categoryById, countryByName,
  fillTemplate, scoreProspect,
} from './prospectData.js';

// Node tries IPv6 and IPv4 for only 250 ms each by default, which fails on slower or IPv4-only networks.
net.setDefaultAutoSelectFamilyAttemptTimeout(3000);

const PROSPECTS_FILE = path.join(DATA_DIR, 'prospects.json');
const SEARCHES_FILE = path.join(DATA_DIR, 'prospect-searches.json');
const OUTREACH_FILE = path.join(DATA_DIR, 'outreach.json');
const SUPPRESS_FILE = path.join(DATA_DIR, 'suppression.json');

// Public services ask for a clear app name in the User-Agent. Nothing personal is sent.
const UA = 'Q1SolutionDashboard/1.0 (lead finder; business directory lookup)';
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const STATUS_IDS = PROSPECT_STATUSES.map(([id]) => id);

const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const today = () => new Date().toISOString().slice(0, 10);
const digits = (v) => String(v || '').replace(/\D/g, '');
const phoneKey = (v) => digits(v).slice(-9);
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || '');

// ---------------------------------------------------------------- storage (kept in memory, written shortly after a change)
let DB = null;
let writeTimer = null;
const prospects = () => (DB ??= readJSON(PROSPECTS_FILE, []));
function persist() {
  clearTimeout(writeTimer);
  writeTimer = setTimeout(() => { writeTimer = null; writeJSON(PROSPECTS_FILE, prospects()); }, 400);
}
function flush() { if (writeTimer) { clearTimeout(writeTimer); writeTimer = null; writeJSON(PROSPECTS_FILE, prospects()); } }
for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => { flush(); process.exit(0); });

const getSearches = () => readJSON(SEARCHES_FILE, []);
const saveSearches = (v) => writeJSON(SEARCHES_FILE, v);
const getSuppress = () => ({ emails: [], phones: [], ...readJSON(SUPPRESS_FILE, {}) });
const saveSuppress = (v) => writeJSON(SUPPRESS_FILE, v);

const OUTREACH_DEFAULT = { settings: { senderName: '', replyTo: '', siteUrl: '', dailyCap: 50, delaySec: 45 }, templates: DEFAULT_TEMPLATES, sent: {}, queue: [] };
function getOutreach() {
  const o = readJSON(OUTREACH_FILE, null) || JSON.parse(JSON.stringify(OUTREACH_DEFAULT));
  o.settings = { ...OUTREACH_DEFAULT.settings, ...o.settings };
  o.templates ||= DEFAULT_TEMPLATES;
  o.sent ||= {};
  o.queue ||= [];
  return o;
}
const saveOutreach = (o) => {
  const keep = Object.keys(o.sent).sort().slice(-60); // 60 days of counts is plenty
  o.sent = Object.fromEntries(keep.map((k) => [k, o.sent[k]]));
  writeJSON(OUTREACH_FILE, o);
};

function suppressed(p, sup = getSuppress()) {
  if (p.status === 'dnc') return true;
  const e = (p.email || '').toLowerCase();
  if (e && sup.emails.includes(e)) return true;
  const ph = phoneKey(p.phone);
  return Boolean(ph) && sup.phones.includes(ph);
}

// ---------------------------------------------------------------- OpenStreetMap
const geoCache = new Map();
let lastNominatim = 0;
async function geocode(city, country) {
  const key = `${city}|${country}`.toLowerCase();
  if (geoCache.has(key)) return geoCache.get(key);
  const wait = lastNominatim + 1100 - Date.now(); // Nominatim allows one request per second
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastNominatim = Date.now();
  const q = new URLSearchParams({ q: `${city}, ${country}`, format: 'json', limit: '1' });
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`The map service could not find the city (${r.status}). Try again in a minute.`);
  const [hit] = await r.json();
  if (!hit) throw new Error(`Could not find "${city}, ${country}" on the map. Check the spelling.`);
  const out = { lat: Number(hit.lat), lon: Number(hit.lon), label: hit.display_name };
  geoCache.set(key, out);
  return out;
}

async function overpass(query) {
  let lastErr;
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: `data=${encodeURIComponent(query)}`, signal: AbortSignal.timeout(120000) });
      if (r.status === 429 || r.status === 504) { lastErr = new Error('The map service is busy right now. Wait a minute and try again, or use a smaller area.'); continue; }
      if (!r.ok) { lastErr = new Error(`Map search failed (${r.status}).`); continue; }
      return (await r.json()).elements || [];
    } catch (e) {
      lastErr = e.name === 'TimeoutError' ? new Error('The map search took too long. Try a smaller area.') : e;
    }
  }
  throw lastErr;
}

const firstOf = (v) => str(String(v || '').split(/[;,]/)[0], 80);
function normUrl(v) {
  const s = str(v, 300);
  if (!s) return '';
  return /^https?:\/\//i.test(s) ? s : `https://${s.replace(/^\/+/, '')}`;
}
function normSocial(v, site) {
  const s = str(v, 300);
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${site}/${s.replace(/^@/, '')}`;
}

/** One OSM place → one prospect (or null when it has no name). */
function fromOsm(el, { category, city, country, target }) {
  const t = el.tags || {};
  const name = str(t['name:en'] && /[^\x00-\x7F]/.test(t.name || '') ? t['name:en'] : t.name || t['name:en'] || t.brand, 160);
  if (!name) return null;
  let website = normUrl(t.website || t['contact:website'] || t.url);
  let facebook = normSocial(t['contact:facebook'] || t.facebook, 'facebook.com');
  if (/facebook\.com|fb\.com/i.test(website)) { facebook ||= website; website = ''; } // a Facebook page is not a website
  const address = [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:suburb'] || t['addr:district'] || t['addr:neighbourhood'], t['addr:city']].filter(Boolean).join(', ');
  return {
    source: 'osm',
    osmId: `${el.type}/${el.id}`,
    name,
    nameLocal: t.name && t.name !== name ? str(t.name, 160) : '',
    category, city, country, target,
    address: str(address, 300),
    lat: el.lat ?? el.center?.lat, lon: el.lon ?? el.center?.lon,
    phone: firstOf(t.phone || t['contact:phone'] || t['contact:mobile'] || t.mobile),
    whatsapp: firstOf(t['contact:whatsapp']),
    email: firstOf(t.email || t['contact:email']).toLowerCase(),
    website,
    facebook,
    instagram: normSocial(t['contact:instagram'] || t.instagram, 'instagram.com'),
    openingHours: str(t.opening_hours, 200),
    brand: str(t.brand, 80),
  };
}

function newProspect(p, extra = {}) {
  const base = {
    id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: 'new', notes: '', history: [],
    unsubToken: crypto.randomBytes(10).toString('base64url'),
    audit: { state: p.website ? 'pending' : 'none' },
    ...p, ...extra,
  };
  return { ...base, ...scoreProspect(base, base.target) };
}

/** Index of what we already have, so the same business is never added twice. */
function dedupeIndex(list = prospects()) {
  const osm = new Set(); const phones = new Set(); const hosts = new Set(); const emails = new Set(); const names = new Set();
  for (const p of list) {
    if (p.osmId) osm.add(p.osmId);
    if (p.phone) phones.add(phoneKey(p.phone));
    if (p.website) hosts.add(hostOf(p.website));
    if (p.email) emails.add(p.email.toLowerCase());
    names.add(`${(p.name || '').toLowerCase()}|${(p.city || '').toLowerCase()}`);
  }
  return {
    has(p) {
      return (p.osmId && osm.has(p.osmId)) || (p.phone && phones.has(phoneKey(p.phone))) || (p.website && hosts.has(hostOf(p.website)))
        || (p.email && emails.has(p.email.toLowerCase())) || names.has(`${(p.name || '').toLowerCase()}|${(p.city || '').toLowerCase()}`);
    },
    add(p) {
      if (p.osmId) osm.add(p.osmId);
      if (p.phone) phones.add(phoneKey(p.phone));
      if (p.website) hosts.add(hostOf(p.website));
      if (p.email) emails.add(p.email.toLowerCase());
      names.add(`${(p.name || '').toLowerCase()}|${(p.city || '').toLowerCase()}`);
    },
  };
}

/**
 * Searches one city for one category and adds the new businesses.
 * Returns how many were found on the map, how many could be contacted and how many were new.
 */
export async function runSearch({ country, city, category, target = 'website', radiusKm = 8, onlyContactable = true, max = 300, searchId = '' }) {
  const cat = categoryById(category);
  if (!cat) throw new Error('Pick a business category.');
  if (!city || !country) throw new Error('Pick a country and a city.');
  const r = Math.round(Math.min(30, Math.max(1, Number(radiusKm) || 8)) * 1000);
  const geo = await geocode(city, country);
  const around = `(around:${r},${geo.lat},${geo.lon})`;
  const parts = cat.filters.map(([k, v]) => `nwr["${k}"~"^(${v})$"]["name"]${around};`).join('\n  ');
  const elements = await overpass(`[out:json][timeout:90];\n(\n  ${parts}\n);\nout center tags 4000;`);

  const sup = getSuppress();
  const idx = dedupeIndex();
  let contactable = 0;
  const fresh = [];
  for (const el of elements) {
    const p = fromOsm(el, { category, city, country, target });
    if (!p) continue;
    const reach = p.phone || p.email || p.website || p.facebook || p.whatsapp;
    if (reach) contactable++;
    if (onlyContactable && !reach) continue;
    if (idx.has(p) || suppressed(p, sup)) continue;
    idx.add(p);
    fresh.push(newProspect(p, { searchId }));
  }
  fresh.sort((a, b) => b.score - a.score);
  const added = fresh.slice(0, Math.max(1, Math.min(2000, Number(max) || 300)));
  prospects().unshift(...added);
  persist();
  queueAudit(added.filter((p) => p.audit.state === 'pending').map((p) => p.id));
  return { found: elements.length, contactable, added: added.length, duplicates: Math.max(0, (onlyContactable ? contactable : elements.length) - fresh.length), place: geo.label };
}

// ---------------------------------------------------------------- website check
function privateIp(ip) {
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    if (v.startsWith('::ffff:')) return privateIp(v.slice(7));
    return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80');
  }
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}
/** Only public http(s) addresses: the check never opens anything on your own server or network. */
export async function assertPublic(u) {
  const url = new URL(u);
  if (!/^https?:$/.test(url.protocol)) throw new Error('not http');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (/^localhost$|\.local$|\.internal$/i.test(host)) throw new Error('private host');
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((x) => x.address);
  if (!ips.length || ips.some(privateIp)) throw new Error('private address');
}

export async function fetchPage(start) {
  let url = start;
  const t0 = Date.now();
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(url);
    const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': UA, Accept: 'text/html,*/*;q=0.5' }, signal: AbortSignal.timeout(12000) });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), url).href; continue; }
    // Read at most 1.5 MB.
    const reader = r.body?.getReader();
    const chunks = []; let size = 0;
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); size += value.length;
      if (size > 1.5e6) { reader.cancel().catch(() => {}); break; }
    }
    return { status: r.status, url, html: Buffer.concat(chunks).toString('utf8'), ms: Date.now() - t0 };
  }
  throw new Error('too many redirects');
}

const JUNK_EMAIL = /\.(png|jpe?g|gif|webp|svg|css|js)$|example\.|sentry|wixpress|domain\.com|email\.com|yourdomain|@2x|u003e|godaddy|cloudflare/i;
export async function auditSite(website) {
  const out = { state: 'done', checkedAt: new Date().toISOString(), ok: false };
  try {
    const page = await fetchPage(website);
    const h = page.html;
    out.status = page.status;
    out.finalUrl = page.url;
    out.ok = page.status < 400 && h.length > 200;
    out.https = page.url.startsWith('https://');
    out.loadMs = page.ms;
    out.viewport = /<meta[^>]+name=["']?viewport/i.test(h);
    out.title = str((h.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]?.replace(/\s+/g, ' '), 160);
    const thisYear = new Date().getFullYear();
    const years = [...h.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–—]\s*)?(\d{4})/gi)].map((m) => Number(m[1])).filter((y) => y >= 1995 && y <= thisYear);
    if (years.length) out.year = Math.max(...years);
    const mails = [...h.matchAll(/(?:mailto:)?([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi)].map((m) => m[1].toLowerCase()).filter((e) => !JUNK_EMAIL.test(e));
    out.emails = [...new Set(mails)].slice(0, 4);
    out.facebook = (h.match(/https?:\/\/(?:www\.|m\.|web\.)?facebook\.com\/(?!sharer|share|plugins|dialog|tr\b|login)[^"'\s<>?#]+/i) || [])[0] || '';
    out.instagram = (h.match(/https?:\/\/(?:www\.)?instagram\.com\/[^"'\s<>?#]+/i) || [])[0] || '';
    out.whatsapp = (h.match(/(?:wa\.me\/|api\.whatsapp\.com\/send\?phone=)(\d{8,15})/i) || [])[1] || '';
    const gen = (h.match(/<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)/i) || [])[1] || '';
    if (/wix|weebly|blogger|google sites|joomla! ?[1-3]\./i.test(gen) || /static\.wixstatic\.com/i.test(h)) out.builder = /wix/i.test(gen + h.slice(0, 5000)) ? 'Wix' : gen.split(' ')[0];
  } catch (e) {
    out.error = str(e.cause?.code || e.message, 120);
  }
  return out;
}

const auditQueue = [];
let auditRunning = 0;
function queueAudit(ids) {
  for (const id of ids) if (!auditQueue.includes(id)) auditQueue.push(id);
  while (auditRunning < 4 && auditQueue.length) runAudit(auditQueue.shift());
}
async function runAudit(id) {
  const p = prospects().find((x) => x.id === id);
  if (!p || !p.website) return;
  auditRunning++;
  try {
    p.audit = { state: 'running' };
    const a = await auditSite(p.website);
    p.audit = a;
    if (!p.email && a.emails?.length) { p.email = a.emails[0]; p.emailFrom = 'website'; }
    if (!p.facebook && a.facebook) p.facebook = a.facebook;
    if (!p.instagram && a.instagram) p.instagram = a.instagram;
    if (!p.whatsapp && a.whatsapp) p.whatsapp = a.whatsapp;
    Object.assign(p, scoreProspect(p, p.target));
    persist();
  } finally {
    auditRunning--;
    if (auditQueue.length) runAudit(auditQueue.shift());
  }
}
// After a restart, finish website checks that were waiting.
setTimeout(() => queueAudit(prospects().filter((p) => ['pending', 'running'].includes(p.audit?.state)).map((p) => p.id)), 3000).unref();

// ---------------------------------------------------------------- saved searches: one city per run, once a day
async function runSaved(s) {
  const cities = s.cities?.length ? s.cities : [s.city];
  const city = cities[(s.cityIndex || 0) % cities.length];
  const result = await runSearch({ ...s, city, searchId: s.id });
  return { city, ...result };
}
let schedulerBusy = false;
async function scheduler() {
  if (schedulerBusy) return;
  schedulerBusy = true;
  try {
    for (const s of getSearches().filter((x) => x.auto)) {
      if (s.lastRunAt && Date.now() - new Date(s.lastRunAt).getTime() < 23 * 3600 * 1000) continue;
      let result;
      try { result = await runSaved(s); } catch (e) { result = { error: e.message }; }
      const all = getSearches();
      const cur = all.find((x) => x.id === s.id);
      if (cur) {
        cur.lastRunAt = new Date().toISOString();
        cur.lastResult = result;
        if (!result.error) cur.cityIndex = (cur.cityIndex || 0) + 1;
        saveSearches(all);
      }
      console.log(`[lead finder] saved search "${s.name}" ${result.error ? `failed: ${result.error}` : `${result.city}: +${result.added}`}`);
      await new Promise((r) => setTimeout(r, 20000)); // be gentle with the free map service
    }
  } finally {
    schedulerBusy = false;
  }
}
setTimeout(scheduler, 60 * 1000).unref();
setInterval(scheduler, 30 * 60 * 1000).unref();

// ---------------------------------------------------------------- email
const smtpReady = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
let transport = null;
function mailer() {
  transport ||= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true' || Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transport;
}

/** Placeholders for one prospect, from the website content and outreach settings. */
function varsFor(p, content, settings, senderName) {
  const s = content.settings || {};
  const bd = (p.country || '').toLowerCase() === 'bangladesh';
  const phones = s.phones || [];
  const phone = (bd ? phones.find((x) => /bangladesh|^bd$/i.test(`${x.label}`) || x.id === 'bd') : phones.find((x) => !/bangladesh/i.test(x.label || ''))) || phones[0];
  const group = { website: 'web', redesign: 'web', app: 'mobile', ai: 'ai' }[p.target] || 'web';
  const plan = (content.plans || []).find((x) => x.group === group && x.visible !== false && !/request/i.test(bd ? x.price : x.priceIntl || x.price));
  const issues = auditIssues(p.audit);
  return {
    name: p.name, city: p.city, country: p.country, category: categoryById(p.category)?.label?.toLowerCase() || 'business',
    website: hostOf(p.website) || p.website, issue: issues.length ? issues.slice(0, 3).join(', ') : 'a few small things are slowing it down',
    sender: settings.senderName || senderName || s.brandName, company: s.brandName, phone: phone?.number || s.phone || '',
    siteUrl: settings.siteUrl || '', pricing: plan ? String(bd ? plan.price : plan.priceIntl || plan.price).replace(/^From\s+/i, '') : '',
  };
}

function renderMessage(p, tpl, content, settings, senderName) {
  const v = varsFor(p, content, settings, senderName);
  return { subject: fillTemplate(tpl.subject, v).trim(), body: fillTemplate(tpl.body, v).trim() };
}

let sending = false;
async function sendWorker(getContent) {
  if (sending || !smtpReady()) return;
  sending = true;
  try {
    for (;;) {
      const o = getOutreach();
      if (!o.queue.length) break;
      if ((o.sent[today()] || 0) >= o.settings.dailyCap) break; // continues tomorrow
      const job = o.queue.shift();
      saveOutreach(o);
      const p = prospects().find((x) => x.id === job.id);
      const tpl = o.templates.find((x) => x.id === job.templateId);
      if (!p || !tpl || !isEmail(p.email) || suppressed(p)) continue;
      const content = getContent();
      const msg = renderMessage(p, tpl, content, o.settings, job.by);
      const base = (o.settings.siteUrl || '').replace(/\/+$/, '');
      const unsub = base ? `${base}/api/unsubscribe/${p.unsubToken}` : '';
      const footer = `\n\n—\nYou received this one-time note because ${p.name} is listed publicly as a business. If you do not want emails from ${content.settings.brandName}, reply "STOP"${unsub ? ` or open ${unsub}` : ''}.`;
      const from = process.env.SMTP_FROM || process.env.SMTP_USER;
      const entry = { at: new Date().toISOString(), channel: 'email', template: tpl.name, by: job.by, to: p.email, subject: msg.subject };
      try {
        await mailer().sendMail({
          from: o.settings.senderName ? `"${o.settings.senderName.replace(/"/g, '')}" <${from}>` : from,
          to: p.email, replyTo: o.settings.replyTo || undefined, subject: msg.subject, text: msg.body + footer,
          headers: { 'List-Unsubscribe': [unsub && `<${unsub}>`, `<mailto:${o.settings.replyTo || from}?subject=unsubscribe>`].filter(Boolean).join(', ') },
        });
        entry.ok = true;
        const o2 = getOutreach();
        o2.sent[today()] = (o2.sent[today()] || 0) + 1;
        saveOutreach(o2);
        if (['new'].includes(p.status)) p.status = 'contacted';
        p.lastContactAt = entry.at;
      } catch (e) {
        entry.ok = false;
        entry.error = str(e.message, 200);
      }
      p.history = [entry, ...(p.history || [])].slice(0, 50);
      persist();
      await new Promise((r) => setTimeout(r, Math.max(10, Number(getOutreach().settings.delaySec) || 45) * 1000));
    }
  } finally {
    sending = false;
  }
}

// ---------------------------------------------------------------- CSV
const CSV_COLS = ['name', 'category', 'city', 'country', 'address', 'phone', 'whatsapp', 'email', 'website', 'facebook', 'instagram', 'score', 'grade', 'target', 'status', 'notes', 'source', 'createdAt', 'lastContactAt'];
function csvEsc(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

// ---------------------------------------------------------------- routes
const EDITABLE = ['name', 'category', 'city', 'country', 'address', 'phone', 'whatsapp', 'email', 'website', 'facebook', 'instagram', 'notes', 'target'];
function applyEdits(p, b) {
  for (const k of EDITABLE) if (typeof b[k] === 'string') p[k] = str(b[k], k === 'notes' ? 5000 : 300);
  if (b.email !== undefined) p.email = (p.email || '').toLowerCase();
  if (b.website !== undefined) {
    p.website = normUrl(p.website);
    if (p.website) { p.audit = { state: 'pending' }; queueAudit([p.id]); } else p.audit = { state: 'none' };
  }
  if (STATUS_IDS.includes(b.status)) p.status = b.status;
  Object.assign(p, scoreProspect(p, p.target));
}

export function mountProspects(app, { need, logActivity, getContent, getLeads, saveLeads, rateLimit }) {
  const N = need('prospects');

  // Public: unsubscribe link from an email.
  app.get('/api/unsubscribe/:token', rateLimit('unsub', 30, 15 * 60 * 1000), (req, res) => {
    const p = prospects().find((x) => x.unsubToken === req.params.token);
    if (p) {
      const sup = getSuppress();
      if (p.email && !sup.emails.includes(p.email)) sup.emails.push(p.email);
      saveSuppress(sup);
      p.status = 'dnc';
      p.history = [{ at: new Date().toISOString(), channel: 'email', template: 'Unsubscribed', ok: true }, ...(p.history || [])];
      persist();
    }
    const brand = str(getContent().settings?.brandName, 80).replace(/[<>&"]/g, '');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribed</title><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;background:#f5f7fb;color:#0a1430"><div style="max-width:420px;padding:32px;text-align:center"><h1 style="font-size:22px">You are unsubscribed</h1><p style="color:#5b6478">${brand} will not email you again. Sorry for the interruption.</p></div></body>`);
  });

  app.get('/api/admin/prospects/meta', N, (req, res) => {
    const o = getOutreach();
    const list = prospects();
    const t = today();
    res.json({
      countries: COUNTRIES, categories: CATEGORIES.map(({ id, label }) => ({ id, label })), targets: TARGETS, statuses: PROSPECT_STATUSES,
      smtp: smtpReady(), smtpFrom: smtpReady() ? process.env.SMTP_FROM || process.env.SMTP_USER : '',
      sentToday: o.sent[t] || 0, dailyCap: o.settings.dailyCap, queue: o.queue.length, auditing: auditQueue.length + auditRunning,
      addedToday: list.filter((p) => p.createdAt?.startsWith(t)).length, total: list.length,
    });
  });

  app.get('/api/admin/prospects', N, (req, res) => res.json(prospects()));

  app.post('/api/admin/prospects/search', N, async (req, res) => {
    const b = req.body || {};
    try {
      const result = await runSearch({ country: str(b.country, 80), city: str(b.city, 120), category: b.category, target: b.target, radiusKm: b.radiusKm, onlyContactable: b.onlyContactable !== false, max: b.max });
      logActivity(req.user, 'Lead finder search', `${categoryById(b.category)?.label} in ${b.city}, ${b.country}: +${result.added}`);
      res.json(result);
    } catch (e) {
      res.status(502).json({ error: e.message || 'Search failed.' });
    }
  });

  app.post('/api/admin/prospects', N, (req, res) => {
    const b = req.body || {};
    if (!str(b.name)) return res.status(400).json({ error: 'Enter a business name.' });
    const p = newProspect({ source: 'manual', name: '', category: 'companies', target: 'website' });
    applyEdits(p, b);
    prospects().unshift(p);
    persist();
    res.json(p);
  });

  // CSV rows already mapped to our field names by the dashboard.
  app.post('/api/admin/prospects/import', N, (req, res) => {
    const b = req.body || {};
    const rows = Array.isArray(b.rows) ? b.rows.slice(0, 5000) : [];
    const idx = dedupeIndex();
    const sup = getSuppress();
    const added = [];
    let dupes = 0;
    for (const r of rows) {
      const p = {
        source: 'csv', name: str(r.name, 160), category: categoryById(r.category) ? r.category : b.category || 'companies',
        city: str(r.city || b.city, 120), country: str(r.country || b.country, 80), address: str(r.address, 300),
        phone: firstOf(r.phone), whatsapp: firstOf(r.whatsapp), email: firstOf(r.email).toLowerCase(), website: normUrl(r.website),
        facebook: normSocial(r.facebook, 'facebook.com'), instagram: normSocial(r.instagram, 'instagram.com'), notes: str(r.notes, 2000),
        target: TARGETS.some((t) => t.id === b.target) ? b.target : 'website',
      };
      if (!p.name || (!p.phone && !p.email && !p.website && !p.facebook)) continue;
      if (/facebook\.com/i.test(p.website)) { p.facebook ||= p.website; p.website = ''; }
      if (idx.has(p) || suppressed(p, sup)) { dupes++; continue; }
      idx.add(p);
      added.push(newProspect(p));
    }
    prospects().unshift(...added);
    persist();
    queueAudit(added.filter((p) => p.website).map((p) => p.id));
    logActivity(req.user, 'Imported leads', `${added.length} from CSV`);
    res.json({ added: added.length, duplicates: dupes, skipped: rows.length - added.length - dupes });
  });

  app.get('/api/admin/prospects.csv', N, (req, res) => {
    const rows = [CSV_COLS.join(','), ...prospects().map((p) => CSV_COLS.map((c) => csvEsc(c === 'category' ? categoryById(p.category)?.label || p.category : p[c])).join(','))];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
    res.send('\uFEFF' + rows.join('\n'));
  });

  app.patch('/api/admin/prospects/:id', N, (req, res) => {
    const p = prospects().find((x) => x.id === req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found.' });
    applyEdits(p, req.body || {});
    if (p.status === 'dnc') {
      const sup = getSuppress();
      if (p.email && !sup.emails.includes(p.email)) sup.emails.push(p.email);
      if (p.phone && !sup.phones.includes(phoneKey(p.phone))) sup.phones.push(phoneKey(p.phone));
      saveSuppress(sup);
    }
    persist();
    res.json(p);
  });

  app.post('/api/admin/prospects/bulk', N, (req, res) => {
    const { ids = [], action, status, target } = req.body || {};
    const set = new Set(ids);
    const list = prospects();
    let n = 0;
    if (action === 'delete') {
      const keep = list.filter((p) => !set.has(p.id));
      n = list.length - keep.length;
      list.splice(0, list.length, ...keep);
    } else {
      for (const p of list) {
        if (!set.has(p.id)) continue;
        n++;
        if (action === 'status' && STATUS_IDS.includes(status)) p.status = status;
        if (action === 'target' && TARGETS.some((t) => t.id === target)) { p.target = target; Object.assign(p, scoreProspect(p, target)); }
        if (action === 'audit' && p.website) { p.audit = { state: 'pending' }; queueAudit([p.id]); }
      }
    }
    persist();
    logActivity(req.user, 'Lead finder bulk', `${action} × ${n}`);
    res.json({ ok: true, count: n });
  });

  app.delete('/api/admin/prospects/:id', N, (req, res) => {
    const list = prospects();
    const i = list.findIndex((x) => x.id === req.params.id);
    if (i >= 0) list.splice(i, 1);
    persist();
    res.json({ ok: true });
  });

  // Message text for one prospect (WhatsApp / email preview).
  app.post('/api/admin/prospects/:id/render', N, (req, res) => {
    const p = prospects().find((x) => x.id === req.params.id);
    const o = getOutreach();
    const tpl = o.templates.find((x) => x.id === req.body?.templateId);
    if (!p || !tpl) return res.status(404).json({ error: 'Not found.' });
    res.json({ ...renderMessage(p, tpl, getContent(), o.settings, req.user.name), channel: tpl.channel, suppressed: suppressed(p) });
  });

  // Record a WhatsApp message, call or manual email you made yourself.
  app.post('/api/admin/prospects/:id/log', N, (req, res) => {
    const p = prospects().find((x) => x.id === req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found.' });
    const channel = ['whatsapp', 'call', 'email', 'note', 'messenger'].includes(req.body?.channel) ? req.body.channel : 'note';
    const entry = { at: new Date().toISOString(), channel, template: str(req.body?.template, 120), note: str(req.body?.note, 1000), by: req.user.name, ok: true };
    p.history = [entry, ...(p.history || [])].slice(0, 50);
    if (p.status === 'new' && channel !== 'note') p.status = 'contacted';
    p.lastContactAt = entry.at;
    persist();
    res.json(p);
  });

  app.post('/api/admin/prospects/:id/to-enquiry', N, (req, res) => {
    const p = prospects().find((x) => x.id === req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found.' });
    const leads = getLeads();
    const lead = {
      id: crypto.randomUUID(), createdAt: new Date().toISOString(), name: p.name, email: p.email, phone: p.phone, company: p.name,
      service: TARGETS.find((t) => t.id === p.target)?.label || '', plan: '', budget: '',
      message: `From the lead finder (${categoryById(p.category)?.label || p.category}, ${p.city}, ${p.country}).${p.notes ? `\n\n${p.notes}` : ''}`,
      source: 'lead-finder', page: p.website || p.facebook || '', status: 'contacted', notes: '',
    };
    leads.unshift(lead);
    saveLeads(leads);
    p.status = 'interested';
    p.enquiryId = lead.id;
    persist();
    logActivity(req.user, 'Lead → enquiry', p.name);
    res.json(p);
  });

  // Saved searches
  app.get('/api/admin/prospects/searches', N, (req, res) => res.json(getSearches()));
  const cleanSearch = (b, old = {}) => ({
    ...old,
    name: str(b.name ?? old.name, 120) || 'Saved search',
    country: str(b.country ?? old.country, 80),
    cities: (Array.isArray(b.cities) ? b.cities : old.cities || []).map((c) => str(c, 120)).filter(Boolean).slice(0, 50),
    category: categoryById(b.category) ? b.category : old.category,
    target: TARGETS.some((t) => t.id === b.target) ? b.target : old.target || 'website',
    radiusKm: Math.min(30, Math.max(1, Number(b.radiusKm ?? old.radiusKm) || 8)),
    onlyContactable: b.onlyContactable ?? old.onlyContactable ?? true,
    max: Math.min(2000, Math.max(1, Number(b.max ?? old.max) || 300)),
    auto: Boolean(b.auto ?? old.auto),
  });
  app.post('/api/admin/prospects/searches', N, (req, res) => {
    const s = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), cityIndex: 0, ...cleanSearch(req.body || {}) };
    if (!s.cities.length || !s.category || !s.country) return res.status(400).json({ error: 'A saved search needs a country, at least one city and a category.' });
    const all = getSearches();
    all.unshift(s);
    saveSearches(all);
    res.json(s);
  });
  app.patch('/api/admin/prospects/searches/:id', N, (req, res) => {
    const all = getSearches();
    const i = all.findIndex((s) => s.id === req.params.id);
    if (i < 0) return res.status(404).json({ error: 'Not found.' });
    all[i] = cleanSearch(req.body || {}, all[i]);
    saveSearches(all);
    res.json(all[i]);
  });
  app.delete('/api/admin/prospects/searches/:id', N, (req, res) => {
    saveSearches(getSearches().filter((s) => s.id !== req.params.id));
    res.json({ ok: true });
  });
  app.post('/api/admin/prospects/searches/:id/run', N, async (req, res) => {
    const s = getSearches().find((x) => x.id === req.params.id);
    if (!s) return res.status(404).json({ error: 'Not found.' });
    try {
      const result = await runSaved(s);
      const all = getSearches();
      const cur = all.find((x) => x.id === s.id);
      if (cur) { cur.lastRunAt = new Date().toISOString(); cur.lastResult = result; cur.cityIndex = (cur.cityIndex || 0) + 1; saveSearches(all); }
      logActivity(req.user, 'Lead finder search', `${s.name} (${result.city}): +${result.added}`);
      res.json({ ...result, search: cur });
    } catch (e) {
      res.status(502).json({ error: e.message });
    }
  });

  // Outreach: templates, settings, sending
  app.get('/api/admin/outreach', N, (req, res) => {
    const o = getOutreach();
    res.json({ settings: o.settings, templates: o.templates, sentToday: o.sent[today()] || 0, queue: o.queue.length, smtp: smtpReady(), smtpFrom: smtpReady() ? process.env.SMTP_FROM || process.env.SMTP_USER : '' });
  });
  app.put('/api/admin/outreach', N, (req, res) => {
    const o = getOutreach();
    const b = req.body || {};
    if (b.settings) {
      o.settings = {
        senderName: str(b.settings.senderName, 80), replyTo: isEmail(b.settings.replyTo) ? b.settings.replyTo : '',
        siteUrl: /^https?:\/\//.test(b.settings.siteUrl || '') ? str(b.settings.siteUrl, 200) : '',
        dailyCap: Math.min(500, Math.max(1, Number(b.settings.dailyCap) || 50)),
        delaySec: Math.min(600, Math.max(10, Number(b.settings.delaySec) || 45)),
      };
    }
    if (Array.isArray(b.templates)) {
      o.templates = b.templates.slice(0, 60).map((t) => ({
        id: str(t.id, 60) || crypto.randomUUID().slice(0, 8), name: str(t.name, 120) || 'Template',
        channel: t.channel === 'whatsapp' ? 'whatsapp' : 'email', target: TARGETS.some((x) => x.id === t.target) ? t.target : 'website',
        subject: str(t.subject, 200), body: str(t.body, 5000),
      }));
    }
    saveOutreach(o);
    logActivity(req.user, 'Updated outreach settings', '');
    res.json({ settings: o.settings, templates: o.templates });
  });
  app.post('/api/admin/outreach/reset-templates', N, (req, res) => {
    const o = getOutreach();
    o.templates = DEFAULT_TEMPLATES;
    saveOutreach(o);
    res.json({ templates: o.templates });
  });

  app.post('/api/admin/outreach/send', N, (req, res) => {
    if (!smtpReady()) return res.status(400).json({ error: 'Email sending is not set up. Add SMTP_HOST, SMTP_USER and SMTP_PASS to the server .env file.' });
    const { ids = [], templateId, force } = req.body || {};
    const o = getOutreach();
    const tpl = o.templates.find((t) => t.id === templateId && t.channel === 'email');
    if (!tpl) return res.status(400).json({ error: 'Pick an email template.' });
    const sup = getSuppress();
    const queued = new Set(o.queue.map((j) => j.id));
    let added = 0; let skipped = 0;
    for (const id of ids.slice(0, 2000)) {
      const p = prospects().find((x) => x.id === id);
      const already = (p?.history || []).some((h) => h.channel === 'email' && h.ok && h.template === tpl.name);
      if (!p || !isEmail(p.email) || suppressed(p, sup) || queued.has(id) || (already && !force)) { skipped++; continue; }
      o.queue.push({ id, templateId, by: req.user.name, at: new Date().toISOString() });
      added++;
    }
    saveOutreach(o);
    logActivity(req.user, 'Queued emails', `${added} × ${tpl.name}`);
    sendWorker(getContent);
    res.json({ queued: added, skipped, left: Math.max(0, o.settings.dailyCap - (o.sent[today()] || 0)) });
  });
  app.post('/api/admin/outreach/clear-queue', N, (req, res) => {
    const o = getOutreach();
    const n = o.queue.length;
    o.queue = [];
    saveOutreach(o);
    res.json({ cleared: n });
  });
  app.post('/api/admin/outreach/test', N, async (req, res) => {
    if (!smtpReady()) return res.status(400).json({ error: 'Email sending is not set up yet (SMTP in .env).' });
    const to = str(req.body?.to, 160);
    if (!isEmail(to)) return res.status(400).json({ error: 'Enter your own email address for the test.' });
    try {
      await mailer().sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject: 'Test from your dashboard', text: 'Email sending works. 🎉' });
      res.json({ ok: true });
    } catch (e) {
      res.status(502).json({ error: `Could not send: ${e.message}` });
    }
  });

  // Do-not-contact list
  app.get('/api/admin/outreach/suppression', N, (req, res) => res.json(getSuppress()));
  app.put('/api/admin/outreach/suppression', N, (req, res) => {
    const b = req.body || {};
    const sup = {
      emails: [...new Set((b.emails || []).map((e) => str(e, 160).toLowerCase()).filter(isEmail))],
      phones: [...new Set((b.phones || []).map(phoneKey).filter((x) => x.length >= 6))],
    };
    saveSuppress(sup);
    res.json(sup);
  });

  // Continue sending anything left in the queue (after a restart, and each new day).
  setTimeout(() => sendWorker(getContent), 10000).unref();
  setInterval(() => sendWorker(getContent), 15 * 60 * 1000).unref();
}
