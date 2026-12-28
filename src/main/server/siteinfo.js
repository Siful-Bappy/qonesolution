// Portfolio helper: read a website's title, description and share image from its address,
// so a real client project can be added to the portfolio by typing its domain.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { assertPublic, fetchPage } from './prospects.js';

const UA = 'Q1SolutionDashboard/1.0 (portfolio preview)';
const IMG_EXT = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif' };
const str = (v, max = 300) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

/** Value of a <meta> tag, whichever order its attributes are written in. */
function meta(html, names) {
  for (const n of names) {
    const tags = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${n.replace(':', '\\:')}["'][^>]*>`, 'gi')) || [];
    for (const t of tags) {
      const c = t.match(/content=["']([^"']*)["']/i);
      if (c && c[1].trim()) return decode(c[1]);
    }
  }
  return '';
}

/** Turns "client.com", "www.client.com/shop" or a full URL into an https URL. */
export function normaliseUrl(input) {
  let s = String(input || '').trim();
  if (!s) throw new Error('Type a website address, e.g. client.com');
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  const u = new URL(s);
  if (!u.hostname.includes('.')) throw new Error('That does not look like a website address.');
  return u.href;
}

async function saveImage(src, uploadDir) {
  let url = src;
  for (let hop = 0; hop < 4; hop++) {
    await assertPublic(url);
    const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': UA, Accept: 'image/*' }, signal: AbortSignal.timeout(12000) });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), url).href; continue; }
    const type = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!r.ok || !IMG_EXT[type]) return '';
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 800 || buf.length > 6 * 1024 * 1024) return '';
    const name = `site-${crypto.randomBytes(4).toString('hex')}${IMG_EXT[type]}`;
    fs.writeFileSync(path.join(uploadDir, name), buf);
    return `/uploads/${name}`;
  }
  return '';
}

export async function readSiteInfo(input, { uploadDir, keepImage = true } = {}) {
  const url = normaliseUrl(input);
  let page;
  try { page = await fetchPage(url); } catch (e) {
    const code = e.cause?.code || e.message;
    throw new Error(/ENOTFOUND|EAI_AGAIN/.test(code) ? 'This domain does not exist or has no website yet.' : /private/.test(code) ? 'Only public websites can be read.' : `Could not open the website (${str(code, 60)}).`);
  }
  const h = page.html || '';
  const final = new URL(page.url);
  const host = final.hostname.replace(/^www\./, '');
  const title = str(meta(h, ['og:title', 'twitter:title']) || decode((h.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || ''), 140);
  const description = str(meta(h, ['og:description', 'description', 'twitter:description']), 300);
  const siteName = str(meta(h, ['og:site_name', 'application-name']), 80);
  const themeColor = str(meta(h, ['theme-color']), 20);
  let ogImage = meta(h, ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src']);
  if (ogImage) { try { ogImage = new URL(ogImage, final).href; } catch { ogImage = ''; } }
  let image = '';
  if (ogImage && keepImage && uploadDir) { try { image = await saveImage(ogImage, uploadDir); } catch { image = ''; } }
  return {
    url: final.origin + (final.pathname === '/' ? '' : final.pathname),
    domain: host,
    status: page.status,
    title, description, siteName, themeColor,
    image,
    remoteImage: image ? '' : ogImage,
    // Free public screenshot service; the address is sent to it when the preview is shown.
    screenshot: `https://s0.wp.com/mshots/v1/${encodeURIComponent(final.origin)}?w=1280&h=800`,
  };
}

export function mountSiteInfo(app, { need, rateLimit, uploadDir }) {
  app.post('/api/admin/site-info', need('work'), rateLimit('siteinfo', 40, 15 * 60 * 1000), async (req, res) => {
    try {
      res.json(await readSiteInfo(req.body?.url, { uploadDir, keepImage: req.body?.keepImage !== false }));
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
}
