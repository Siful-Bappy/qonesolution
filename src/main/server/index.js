import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import compression from 'compression';
import multer from 'multer';
import {
  CONTENT_FILE, DATA_DIR, LEADS_FILE, ROOT_DIR, UPLOAD_DIR, dailyBackup, readJSON, writeJSON,
} from './store.js';
import { defaultContent } from './defaultContent.js';
import { areaOfKey, assignableRoles, can, canManage, canUpload, grantable } from './permissions.js';
import {
  MIN_PASSWORD, checkPassword, cleanAccess, ensureOwner, findUser, getActivity, getUsers, hashPassword,
  logActivity, normEmail, publicUser, saveUsers,
} from './users.js';
import { mountOffers, OFFERS_FILE } from './offers.js';
import { mountProspects } from './prospects.js';
import { mountSiteInfo } from './siteinfo.js';

const PORT = Number(process.env.PORT) || 4000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB) || 10;
const MAX_VIDEO_MB = Number(process.env.MAX_VIDEO_MB) || 200;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
if (!process.env.ADMIN_PASSWORD) {
  console.warn('[auth] ADMIN_PASSWORD not set: using default "admin123" for the first owner account. Set it in .env!');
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
ensureOwner(ADMIN_PASSWORD);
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

// The token names the account and its "token version". Changing the password, the access or switching the
// account off bumps the version, which signs that person out everywhere at once.
function makeToken(user) {
  const payload = Buffer.from(JSON.stringify({ uid: user.id, v: user.tokenVersion || 1, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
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

/** Signed in, account still on, and the token not replaced since. Puts the account on req.user. */
function requireAuth(req, res, next) {
  const data = readToken((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  const user = data?.uid && findUser(data.uid);
  if (!user || user.active === false || (user.tokenVersion || 1) !== data.v) return res.status(401).json({ error: 'Please sign in again.' });
  req.user = user;
  next();
}

/** Route guard: the signed-in account must have this area ticked. */
const need = (area) => (req, res, next) => (can(req.user, area) ? next() : res.status(403).json({ error: 'Your account does not have access to this part of the dashboard.' }));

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
// gzip text responses (HTML, JS, CSS, JSON, SVG). Images and video are already compressed and are skipped.
app.use(compression());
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
// Only wrong passwords count: 10 failed tries per IP in 15 minutes, then a pause. A good sign-in clears the count.
const LOGIN_FAILS = new Map();
const LOGIN_WINDOW = 15 * 60 * 1000;
const recentFails = (ip) => (LOGIN_FAILS.get(ip) || []).filter((t) => Date.now() - t < LOGIN_WINDOW);
setInterval(() => LOGIN_FAILS.clear(), 60 * 60 * 1000).unref();

app.post('/api/auth/login', (req, res) => {
  const fails = recentFails(req.ip);
  if (fails.length >= 10) {
    const wait = Math.ceil((LOGIN_WINDOW - (Date.now() - fails[0])) / 60000);
    return res.status(429).json({ error: `Too many wrong passwords. Please wait ${wait} minute${wait === 1 ? '' : 's'} and try again.` });
  }
  const email = normEmail(req.body?.email);
  const users = getUsers();
  const user = users.find((u) => u.email === email);
  // Same answer for an unknown email and a wrong password, so nobody can probe which emails exist.
  if (!user || !checkPassword(req.body?.password ?? '', user.password)) {
    LOGIN_FAILS.set(req.ip, [...fails, Date.now()]);
    const left = 10 - fails.length - 1;
    return res.status(401).json({ error: `Wrong email or password.${left <= 3 ? ` ${left} tr${left === 1 ? 'y' : 'ies'} left before a 15-minute pause.` : ''}` });
  }
  LOGIN_FAILS.delete(req.ip);
  if (user.active === false) return res.status(403).json({ error: 'This account is switched off. Ask the owner or your manager.' });
  user.lastLogin = new Date().toISOString();
  saveUsers(users);
  logActivity(user, 'Signed in');
  res.json({ token: makeToken(user), user: publicUser(user) });
});
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

// My account: everyone can change their own name, email and password (the current password is required).
app.patch('/api/auth/me', requireAuth, rateLimit('me', 20, 15 * 60 * 1000), (req, res) => {
  const b = req.body || {};
  const users = getUsers();
  const me = users.find((u) => u.id === req.user.id);
  if (!checkPassword(b.currentPassword ?? '', me.password)) return res.status(401).json({ error: 'Your current password is not right.' });
  if (b.name !== undefined) me.name = clean(b.name, 80) || me.name;
  if (b.email !== undefined) {
    const email = normEmail(b.email);
    if (!email) return res.status(400).json({ error: 'Please enter an email.' });
    if (users.some((u) => u.id !== me.id && u.email === email)) return res.status(400).json({ error: 'Another account already uses this email.' });
    me.email = email;
  }
  if (b.newPassword) {
    if (String(b.newPassword).length < MIN_PASSWORD) return res.status(400).json({ error: `The new password needs at least ${MIN_PASSWORD} characters.` });
    me.password = hashPassword(b.newPassword);
    me.tokenVersion = (me.tokenVersion || 1) + 1;
  }
  saveUsers(users);
  logActivity(me, 'Changed own account', b.newPassword ? 'password changed' : '');
  res.json({ user: publicUser(me), token: makeToken(me) });
});

// ---- admin: content
app.use('/api/admin', requireAuth);

/** Each content key belongs to one area (see permissions.js); the account must have it. */
function needKey(req, res, next) {
  const { key } = req.params;
  if (!Object.hasOwn(defaultContent, key)) return res.status(404).json({ error: 'Unknown section.' });
  const area = areaOfKey(key);
  if (!area || !can(req.user, area)) return res.status(403).json({ error: 'Your account cannot change this part of the website.' });
  next();
}

app.put('/api/admin/content/:key', needKey, (req, res) => {
  const { key } = req.params;
  const value = req.body?.value;
  const expectArray = Array.isArray(defaultContent[key]);
  if (expectArray !== Array.isArray(value) || value === null || typeof value !== 'object') {
    return res.status(400).json({ error: 'Invalid data.' });
  }
  const content = saveContentKey(key, value);
  logActivity(req.user, 'Saved', key);
  res.json({ ok: true, value: content[key] });
});

app.post('/api/admin/content/:key/reset', needKey, (req, res) => {
  const { key } = req.params;
  const content = saveContentKey(key, clone(defaultContent[key]));
  logActivity(req.user, 'Reset to demo content', key);
  res.json({ ok: true, value: content[key] });
});

// ---- admin: leads
app.get('/api/admin/leads', need('leads'), (req, res) => res.json(getLeads()));

app.patch('/api/admin/leads/:id', need('leads'), (req, res) => {
  const leads = getLeads();
  const lead = leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Not found.' });
  if (['new', 'contacted', 'proposal', 'won', 'lost'].includes(req.body?.status)) lead.status = req.body.status;
  if (typeof req.body?.notes === 'string') lead.notes = clean(req.body.notes, 5000);
  saveLeads(leads);
  logActivity(req.user, 'Updated enquiry', `${lead.name}${req.body?.status ? ` → ${req.body.status}` : ''}`);
  res.json(lead);
});

app.delete('/api/admin/leads/:id', need('leads'), (req, res) => {
  const leads = getLeads();
  const gone = leads.find((l) => l.id === req.params.id);
  saveLeads(leads.filter((l) => l.id !== req.params.id));
  if (gone) logActivity(req.user, 'Deleted enquiry', gone.name);
  res.json({ ok: true });
});

app.get('/api/admin/leads.csv', need('leads'), (req, res) => {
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

const needUpload = (req, res, next) => (canUpload(req.user) ? next() : res.status(403).json({ error: 'Your account cannot upload images.' }));
app.post('/api/admin/upload', needUpload, upload.array('files'), (req, res) => {
  const files = (req.files || []).map((f) => ({ name: f.filename, url: `/uploads/${f.filename}`, size: f.size }));
  if (!files.length) return res.status(400).json({ error: 'Only images can be uploaded (PNG, JPG, WEBP, SVG, GIF, ICO).' });
  res.json({ files });
});

// Videos (e.g. the About page film): a separate route with its own, larger size limit.
const VIDEO_TYPES = { 'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov' };
const uploadVideo = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const base = path.parse(file.originalname).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'video';
      cb(null, `${base}-${crypto.randomBytes(3).toString('hex')}${VIDEO_TYPES[file.mimetype]}`);
    },
  }),
  limits: { fileSize: MAX_VIDEO_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => cb(null, Boolean(VIDEO_TYPES[file.mimetype])),
});
app.post('/api/admin/upload-video', needUpload, (req, res) => {
  uploadVideo.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? `Video is larger than ${MAX_VIDEO_MB} MB. Compress it, or upload it to YouTube and paste the link.` : err.message });
    if (!req.file) return res.status(400).json({ error: 'Only MP4, WebM or MOV videos can be uploaded.' });
    res.json({ name: req.file.filename, url: `/uploads/${req.file.filename}`, size: req.file.size });
  });
});

app.get('/api/admin/media', needUpload, (req, res) => {
  const files = fs.readdirSync(UPLOAD_DIR, { withFileTypes: true })
    .filter((d) => d.isFile() && !d.name.startsWith('.'))
    .map((d) => {
      const st = fs.statSync(path.join(UPLOAD_DIR, d.name));
      return { name: d.name, url: `/uploads/${d.name}`, size: st.size, mtime: st.mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);
  res.json(files);
});

app.delete('/api/admin/media/:name', need('media'), (req, res) => {
  const name = path.basename(req.params.name);
  const file = path.join(UPLOAD_DIR, name);
  if (!name || name.startsWith('.') || !fs.existsSync(file)) return res.status(404).json({ error: 'Not found.' });
  fs.unlinkSync(file);
  logActivity(req.user, 'Deleted image', name);
  res.json({ ok: true });
});

// ---- admin: backup
// The backup holds every enquiry (personal data), so it needs both Settings and Enquiries.
app.get('/api/admin/backup', need('settings'), need('leads'), (req, res) => {
  logActivity(req.user, 'Downloaded backup');
  res.setHeader('Content-Disposition', `attachment; filename="qonesolution-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({ content: getContent(), leads: getLeads(), offers: readJSON(OFFERS_FILE, []), exportedAt: new Date().toISOString() });
});

// ---- admin: team accounts
app.get('/api/admin/users', need('users'), (req, res) => {
  res.json({
    users: getUsers().map(publicUser).map((u) => ({ ...u, canManage: canManage(req.user, u) })),
    roles: assignableRoles(req.user).map((r) => r.id),
    grantable: grantable(req.user),
  });
});

/** Checks the role and tick boxes the actor wants to give. */
function checkAccess(actor, body) {
  const access = cleanAccess(body?.role, body?.permissions);
  if (!access) return { error: 'Please pick a role.' };
  if (!assignableRoles(actor).some((r) => r.id === access.role)) return { error: 'You cannot give this role.' };
  const allowed = grantable(actor);
  if (access.permissions.some((p) => !allowed.includes(p))) return { error: 'You can only give access that you have yourself.' };
  return { access };
}

app.post('/api/admin/users', need('users'), (req, res) => {
  const b = req.body || {};
  const users = getUsers();
  const email = normEmail(b.email);
  const name = clean(b.name, 80);
  if (!name || !email) return res.status(400).json({ error: 'Please enter a name and an email.' });
  if (users.some((u) => u.email === email)) return res.status(400).json({ error: 'An account with this email already exists.' });
  if (String(b.password || '').length < MIN_PASSWORD) return res.status(400).json({ error: `The password needs at least ${MIN_PASSWORD} characters.` });
  const { access, error } = checkAccess(req.user, b);
  if (error) return res.status(403).json({ error });
  const user = {
    id: crypto.randomUUID(), name, email, ...access, password: hashPassword(b.password), tokenVersion: 1, active: true,
    createdAt: new Date().toISOString(), createdBy: req.user.name,
  };
  users.push(user);
  saveUsers(users);
  logActivity(req.user, 'Added account', `${name} (${access.role})`);
  res.json({ user: { ...publicUser(user), canManage: true } });
});

app.patch('/api/admin/users/:id', need('users'), (req, res) => {
  const b = req.body || {};
  const users = getUsers();
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found.' });
  if (!canManage(req.user, user)) return res.status(403).json({ error: 'You cannot change this account.' });
  const changes = [];
  if (b.name !== undefined) user.name = clean(b.name, 80) || user.name;
  if (b.email !== undefined) {
    const email = normEmail(b.email);
    if (!email) return res.status(400).json({ error: 'Please enter an email.' });
    if (users.some((u) => u.id !== user.id && u.email === email)) return res.status(400).json({ error: 'Another account already uses this email.' });
    user.email = email;
  }
  if (b.role !== undefined || b.permissions !== undefined) {
    const { access, error } = checkAccess(req.user, { role: b.role ?? user.role, permissions: b.permissions ?? user.permissions });
    if (error) return res.status(403).json({ error });
    Object.assign(user, access);
    changes.push('access');
  }
  if (b.active !== undefined) { user.active = Boolean(b.active); changes.push(user.active ? 'switched on' : 'switched off'); }
  if (b.password) {
    if (String(b.password).length < MIN_PASSWORD) return res.status(400).json({ error: `The password needs at least ${MIN_PASSWORD} characters.` });
    user.password = hashPassword(b.password);
    changes.push('new password');
  }
  // New access, new password or switched off: sign this person out everywhere.
  if (changes.length) user.tokenVersion = (user.tokenVersion || 1) + 1;
  saveUsers(users);
  logActivity(req.user, 'Changed account', `${user.name}${changes.length ? `: ${changes.join(', ')}` : ''}`);
  res.json({ user: { ...publicUser(user), canManage: true } });
});

app.delete('/api/admin/users/:id', need('users'), (req, res) => {
  const users = getUsers();
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found.' });
  if (!canManage(req.user, user)) return res.status(403).json({ error: 'You cannot remove this account.' });
  saveUsers(users.filter((u) => u.id !== user.id));
  logActivity(req.user, 'Removed account', `${user.name} (${user.role})`);
  res.json({ ok: true });
});

// Activity: the owner sees everything; anyone else with Team accounts sees what they and the accounts they manage did.
app.get('/api/admin/activity', need('users'), (req, res) => {
  const list = getActivity();
  if (req.user.role === 'owner') return res.json(list);
  const users = getUsers();
  const visible = new Set([req.user.id, ...users.filter((u) => canManage(req.user, u)).map((u) => u.id)]);
  res.json(list.filter((a) => visible.has(a.userId)));
});

// ---- sales: custom offers and the lead finder (see offers.js and prospects.js)
const salesDeps = { need, rateLimit, logActivity, getLeads, saveLeads, getContent };
mountOffers(app, salesDeps);
mountProspects(app, salesDeps);
// Portfolio: read a client website (title, description, share image) from its address
mountSiteInfo(app, { need, rateLimit, uploadDir: UPLOAD_DIR });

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
  // Built JS/CSS have a content hash in their name, so they can be cached for a year. Everything else
  // (portfolio pictures, screens, film clips) keeps its name when replaced, so browsers check again after a day.
  app.use('/assets', express.static(path.join(DIST, 'assets'), { maxAge: '1y', immutable: true }));
  app.use(express.static(DIST, { index: false, maxAge: '1d' }));
  app.get(/.*/, (req, res) => {
    const s = getContent().settings;
    let html = indexHtml
      .replace(/<title>.*?<\/title>/, `<title>${escHtml(s.seoTitle || s.brandName)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${escHtml(s.seoDescription || '')}`);
    if (req.path.startsWith('/admin')) html = html.replace('</head>', '<meta name="robots" content="noindex"></head>');
    else {
      // The same public content /api/content returns, inlined so the first screen draws without waiting for it.
      const json = JSON.stringify(getContent()).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
      html = html.replace('</head>', () => `<script>window.__Q1_CONTENT__=${json}</script></head>`);
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.send(html);
  });
}

app.listen(PORT, () => console.log(`[server] http://localhost:${PORT}${IS_PROD ? '' : ' (API only; open the site at http://localhost:5173)'}`));
