// Custom offers: a personal price list for one client, shared as a private link (/offer/<token>).
// The client sees only what is meant for them (never the internal note) and can accept or decline.
import crypto from 'node:crypto';
import path from 'node:path';
import { DATA_DIR, readJSON, writeJSON } from './store.js';
import { CURRENCIES, offerTotals } from './money.js';

export const OFFERS_FILE = path.join(DATA_DIR, 'offers.json');
const getOffers = () => readJSON(OFFERS_FILE, []);
const saveOffers = (list) => writeJSON(OFFERS_FILE, list);

const STATUSES = ['draft', 'sent', 'viewed', 'accepted', 'declined'];
const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const num = (v, max = 1e12) => Math.min(max, Math.max(0, Number(v) || 0));

/** Keeps only known fields, in the right shape, from what the dashboard sent. */
function cleanOffer(b = {}, old = {}) {
  const c = b.client || {};
  return {
    ...old,
    title: str(b.title ?? old.title, 160) || 'Your offer',
    intro: str(b.intro ?? old.intro, 3000),
    client: {
      name: str(c.name, 120), company: str(c.company, 160), email: str(c.email, 160),
      phone: str(c.phone, 40), country: str(c.country, 80),
    },
    currency: CURRENCIES.some((x) => x.code === b.currency) ? b.currency : old.currency || 'BDT',
    items: (Array.isArray(b.items) ? b.items : old.items || []).slice(0, 40).map((it) => ({
      id: str(it.id, 40) || crypto.randomUUID().slice(0, 8),
      name: str(it.name, 160),
      description: str(it.description, 1000),
      features: (Array.isArray(it.features) ? it.features : []).map((f) => str(f, 200)).filter(Boolean).slice(0, 30),
      qty: Math.max(1, Math.round(num(it.qty, 1000)) || 1),
      price: num(it.price),
      period: str(it.period, 40),
    })),
    discount: num(b.discount ?? old.discount),
    discountType: b.discountType === 'percent' ? 'percent' : 'amount',
    discountLabel: str(b.discountLabel ?? old.discountLabel, 80),
    terms: str(b.terms ?? old.terms, 3000),
    validUntil: /^\d{4}-\d{2}-\d{2}$/.test(b.validUntil || '') ? b.validUntil : '',
    contactName: str(b.contactName ?? old.contactName, 120),
    internalNote: str(b.internalNote ?? old.internalNote, 3000),
    prospectId: str(b.prospectId ?? old.prospectId, 80),
    status: STATUSES.includes(b.status) ? b.status : old.status || 'draft',
  };
}

const expired = (o) => Boolean(o.validUntil) && o.validUntil < new Date().toISOString().slice(0, 10);

/** What the client may see. */
function publicOffer(o) {
  const { internalNote, views, viewLog, createdBy, prospectId, ...rest } = o;
  return { ...rest, totals: offerTotals(o), expired: expired(o) && !['accepted', 'declined'].includes(o.status) };
}

export function mountOffers(app, { need, rateLimit, logActivity, getLeads, saveLeads, getContent }) {
  // ---- public: the client's page
  app.get('/api/offers/:token', (req, res) => {
    const list = getOffers();
    const o = list.find((x) => x.token === req.params.token);
    if (!o) return res.status(404).json({ error: 'This offer link is not valid. Please ask us for a new one.' });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    // ?preview=1 is used by the dashboard so your own checks are not counted as a client view.
    if (req.query.preview !== '1') {
      o.views = (o.views || 0) + 1;
      o.lastViewedAt = new Date().toISOString();
      if (o.status === 'sent' || o.status === 'draft') o.status = 'viewed';
      saveOffers(list);
    }
    const s = getContent().settings || {};
    res.json({ offer: publicOffer(o), company: { name: s.brandName, logo: s.logo, email: s.email, phones: s.phones?.length ? s.phones : [{ number: s.phone, whatsapp: true }], whatsapp: s.whatsapp } });
  });

  app.post('/api/offers/:token/respond', rateLimit('offer-reply', 10, 60 * 60 * 1000), (req, res) => {
    const list = getOffers();
    const o = list.find((x) => x.token === req.params.token);
    if (!o) return res.status(404).json({ error: 'Offer not found.' });
    const action = req.body?.action;
    if (!['accept', 'decline'].includes(action)) return res.status(400).json({ error: 'Unknown action.' });
    if (['accepted', 'declined'].includes(o.status)) return res.status(409).json({ error: `This offer was already ${o.status}.` });
    if (action === 'accept' && expired(o)) return res.status(410).json({ error: 'This offer has expired. Please contact us for an updated one.' });
    const name = str(req.body?.name, 120) || o.client.name;
    const message = str(req.body?.message, 3000);
    o.status = action === 'accept' ? 'accepted' : 'declined';
    o.respondedAt = new Date().toISOString();
    o.response = { name, message };
    saveOffers(list);
    if (action === 'accept') {
      const t = offerTotals(o);
      const leads = getLeads();
      leads.unshift({
        id: crypto.randomUUID(), createdAt: new Date().toISOString(),
        name, email: o.client.email, phone: o.client.phone, company: o.client.company,
        service: 'Custom offer', plan: `${o.title} — ${o.currency} ${t.total}`, budget: '',
        message: `Accepted the offer "${o.title}".${message ? `\n\n${message}` : ''}`,
        source: 'offer', page: `/offer/${o.token}`, status: 'won', notes: '',
      });
      saveLeads(leads);
    }
    console.log(`[offer] ${o.client.name || o.client.company} ${o.status} "${o.title}"`);
    res.json({ ok: true, status: o.status });
  });

  // ---- dashboard
  app.get('/api/admin/offers', need('offers'), (req, res) => res.json(getOffers().map((o) => ({ ...o, totals: offerTotals(o), expired: expired(o) }))));

  app.post('/api/admin/offers', need('offers'), (req, res) => {
    const list = getOffers();
    const now = new Date().toISOString();
    const o = {
      ...cleanOffer(req.body),
      id: crypto.randomUUID(),
      token: crypto.randomBytes(12).toString('base64url'),
      createdAt: now, updatedAt: now, createdBy: req.user.name, views: 0,
    };
    list.unshift(o);
    saveOffers(list);
    logActivity(req.user, 'Created offer', `${o.title} for ${o.client.company || o.client.name || 'a client'}`);
    res.json({ ...o, totals: offerTotals(o) });
  });

  app.patch('/api/admin/offers/:id', need('offers'), (req, res) => {
    const list = getOffers();
    const i = list.findIndex((o) => o.id === req.params.id);
    if (i < 0) return res.status(404).json({ error: 'Not found.' });
    list[i] = { ...cleanOffer(req.body, list[i]), updatedAt: new Date().toISOString() };
    if (req.body?.newLink) list[i].token = crypto.randomBytes(12).toString('base64url'); // old link stops working
    saveOffers(list);
    logActivity(req.user, 'Updated offer', list[i].title);
    res.json({ ...list[i], totals: offerTotals(list[i]) });
  });

  app.delete('/api/admin/offers/:id', need('offers'), (req, res) => {
    const list = getOffers();
    const gone = list.find((o) => o.id === req.params.id);
    saveOffers(list.filter((o) => o.id !== req.params.id));
    if (gone) logActivity(req.user, 'Deleted offer', gone.title);
    res.json({ ok: true });
  });
}
