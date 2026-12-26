import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import {
  CONTENT_FILE, DATA_DIR, LEADS_FILE, ROOT_DIR, UPLOAD_DIR, dailyBackup, readJSON, writeJSON,
} from './store.js';
import { defaultContent } from './defaultContent.js';

const PORT = Number(process.env.PORT) || 4000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB) || 10;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
if (!process.env.ADMIN_PASSWORD) {
  console.warn('[auth] ADMIN_PASSWORD not set: using default "admin123". Set it in .env!');
}

// ---------------------------------------------------------------- content
const clone = (v) => JSON.parse(JSON.stringify(v));

/** Stored content, with any key that is missing (e.g. added in a later version) filled from the defaults. */
function getContent() {
  const stored = readJSON(CONTENT_FILE, null);
  if (!stored) {
    const fresh = clone(defaultContent);
    writeJSON(CONTENT_FILE, fresh);
    return fresh;
  }
  let changed = false;
  for (const [key, value] of Object.entries(defaultContent)) {
    if (stored[key] === undefined) { stored[key] = clone(value); changed = true; }
  }
  // Home sections: keep the saved order, add any new section at the end.
  const have = new Set(stored.sections.map((s) => s.id));
  for (const s of defaultContent.sections) {
    if (!have.has(s.id)) { stored.sections.push(clone(s)); changed = true; }
  }
  if (changed) writeJSON(CONTENT_FILE, stored);
  return stored;
}

function saveContentKey(key, value) {
  const content = getContent();
  content[key] = value;
  writeJSON(CONTENT_FILE, content);
  return content;
}

const getLeads = () => readJSON(LEADS_FILE, []);
const saveLeads = (leads) => writeJSON(LEADS_FILE, leads);

getContent();
dailyBackup();
setInterval(dailyBackup, 6 * 60 * 60 * 1000).unref();

// ---------------------------------------------------------------- auth
const SECRET_FILE = path.join(DATA_DIR, '.secret');
const AUTH_SECRET = process.env.AUTH_SECRET || (() => {
  if (fs.existsSync(SECRET_FILE)) return fs.readFileSync(SECRET_FILE, 'utf8').trim();
  const s = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_FILE, s, { mode: 0o600 });
  return s;
})();
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const sign = (data) => crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');

function makeToken() {
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function readToken(token) {
  if (typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!readToken(token)) return res.status(401).json({ error: 'Please sign in again.' });
  next();
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/** Simple in-memory rate limiter: `max` hits per `windowMs` per IP and bucket. */
const hits = new Map();
function rateLimit(bucket, max, windowMs) {
  return (req, res, next) => {
    const key = `${bucket}:${req.ip}`;
    const now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) return res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
    list.push(now);
    hits.set(key, list);
    next();
  };
}
setInterval(() => hits.clear(), 60 * 60 * 1000).unref();

// ---------------------------------------------------------------- app
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Uploaded files. A strict CSP means an uploaded SVG can never run scripts.
app.use('/uploads', express.static(UPLOAD_DIR, {
  maxAge: '7d',
  setHeaders: (res) => res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:"),
}));

// ---- public API
app.get('/api/content', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getContent());
});

const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);

app.post('/api/leads', rateLimit('lead', 6, 10 * 60 * 1000), (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot: bots fill hidden fields
  const lead = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    name: clean(b.name, 120),
    email: clean(b.email, 160),
    phone: clean(b.phone, 40),
    company: clean(b.company, 160),
    service: clean(b.service, 120),
    plan: clean(b.plan, 120),
    budget: clean(b.budget, 60),
    message: clean(b.message, 5000),
    source: clean(b.source, 120) || 'contact-form',
    page: clean(b.page, 300),
    status: 'new',
    notes: '',
  };
  if (!lead.name) return res.status(400).json({ error: 'Please enter your name.' });
  if (!lead.email && !lead.phone) return res.status(400).json({ error: 'Please enter an email or phone number.' });
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return res.status(400).json({ error: 'That email address does not look right.' });
  const leads = getLeads();
  leads.unshift(lead);
  saveLeads(leads);
  console.log(`[lead] ${lead.name} <${lead.email || lead.phone}> ${lead.service}`);
  res.json({ ok: true });
});

// ---- auth
app.post('/api/auth/login', rateLimit('login', 10, 15 * 60 * 1000), (req, res) => {
  if (!safeEqual(req.body?.password ?? '', ADMIN_PASSWORD)) return res.status(401).json({ error: 'Wrong password.' });
  res.json({ token: makeToken() });
});
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ ok: true }));

// ---- admin: content
app.use('/api/admin', requireAuth);

app.put('/api/admin/content/:key', (req, res) => {
  const { key } = req.params;
  if (!Object.hasOwn(defaultContent, key)) return res.status(404).json({ error: 'Unknown section.' });
  const value = req.body?.value;
  const expectArray = Array.isArray(defaultContent[key]);
  if (expectArray !== Array.isArray(value) || value === null || typeof value !== 'object') {
    return res.status(400).json({ error: 'Invalid data.' });
  }
  const content = saveContentKey(key, value);
  res.json({ ok: true, value: content[key] });
});

app.post('/api/admin/content/:key/reset', (req, res) => {
  const { key } = req.params;
  if (!Object.hasOwn(defaultContent, key)) return res.status(404).json({ error: 'Unknown section.' });
  const content = saveContentKey(key, clone(defaultContent[key]));
  res.json({ ok: true, value: content[key] });
});

// ---- admin: leads
app.get('/api/admin/leads', (req, res) => res.json(getLeads()));

app.patch('/api/admin/leads/:id', (req, res) => {
  const leads = getLeads();
  const lead = leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Not found.' });
  if (['new', 'contacted', 'proposal', 'won', 'lost'].includes(req.body?.status)) lead.status = req.body.status;
  if (typeof req.body?.notes === 'string') lead.notes = clean(req.body.notes, 5000);
  saveLeads(leads);
  res.json(lead);
});

app.delete('/api/admin/leads/:id', (req, res) => {
  saveLeads(getLeads().filter((l) => l.id !== req.params.id));
  res.json({ ok: true });
});

app.get('/api/admin/leads.csv', (req, res) => {
  const cols = ['createdAt', 'name', 'email', 'phone', 'company', 'service', 'plan', 'budget', 'message', 'source', 'status', 'notes'];
  const esc = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = [cols.join(','), ...getLeads().map((l) => cols.map((c) => esc(l[c])).join(','))];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="enquiries.csv"');
  res.send('\uFEFF' + rows.join('\n'));
});

// ---- admin: media
const IMAGE_TYPES = {
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif',
  'image/svg+xml': '.svg', 'image/x-icon': '.ico', 'image/vnd.microsoft.icon': '.ico', 'image/avif': '.avif',
};
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const base = path.parse(file.originalname).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'image';
      cb(null, `${base}-${crypto.randomBytes(3).toString('hex')}${IMAGE_TYPES[file.mimetype]}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 20 },
  fileFilter: (req, file, cb) => cb(null, Boolean(IMAGE_TYPES[file.mimetype])),
});

app.post('/api/admin/upload', upload.array('files'), (req, res) => {
  const files = (req.files || []).map((f) => ({ name: f.filename, url: `/uploads/${f.filename}`, size: f.size }));
  if (!files.length) return res.status(400).json({ error: 'Only images can be uploaded (PNG, JPG, WEBP, SVG, GIF, ICO).' });
  res.json({ files });
});

app.get('/api/admin/media', (req, res) => {
  const files = fs.readdirSync(UPLOAD_DIR, { withFileTypes: true })
    .filter((d) => d.isFile() && !d.name.startsWith('.'))
    .map((d) => {
      const st = fs.statSync(path.join(UPLOAD_DIR, d.name));
      return { name: d.name, url: `/uploads/${d.name}`, size: st.size, mtime: st.mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);
  res.json(files);
});

app.delete('/api/admin/media/:name', (req, res) => {
  const name = path.basename(req.params.name);
  const file = path.join(UPLOAD_DIR, name);
  if (!name || name.startsWith('.') || !fs.existsSync(file)) return res.status(404).json({ error: 'Not found.' });
  fs.unlinkSync(file);
  res.json({ ok: true });
});

// ---- admin: backup
app.get('/api/admin/backup', (req, res) => {
  res.setHeader('Content-Disposition', `attachment; filename="qonesolution-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({ content: getContent(), leads: getLeads(), exportedAt: new Date().toISOString() });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Upload errors (file too large etc.)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? `File is larger than ${MAX_UPLOAD_MB} MB.` : err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

// ---------------------------------------------------------------- production: serve the built site
if (IS_PROD) {
  const DIST = path.join(ROOT_DIR, 'dist');
  const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const escHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Demo websites (copied into dist/demos at build time) are plain static sites with their own index.html.
  app.use('/demos', express.static(path.join(DIST, 'demos'), { maxAge: '1h' }));
  app.use(express.static(DIST, { index: false, maxAge: '1y', immutable: true }));
  app.get(/.*/, (req, res) => {
    const s = getContent().settings;
    let html = indexHtml
      .replace(/<title>.*?<\/title>/, `<title>${escHtml(s.seoTitle || s.brandName)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${escHtml(s.seoDescription || '')}`);
    if (req.path.startsWith('/admin')) html = html.replace('</head>', '<meta name="robots" content="noindex"></head>');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(html);
  });
}

app.listen(PORT, () => console.log(`[server] http://localhost:${PORT}${IS_PROD ? '' : ' (API only; open the site at http://localhost:5173)'}`));
