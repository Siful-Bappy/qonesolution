import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(__dirname, 'data');
export const UPLOAD_DIR = path.join(__dirname, 'uploads');
export const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
export const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
export const BACKUP_DIR = path.join(DATA_DIR, 'backups');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

/** Atomic write: write to a temp file then rename, so a crash never leaves half a file. */
export function writeJSON(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

/** One copy of the data per day, kept for 30 days. */
export function dailyBackup() {
  const day = new Date().toISOString().slice(0, 10);
  const dir = path.join(BACKUP_DIR, day);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    const extra = ['users.json', 'offers.json', 'prospects.json', 'prospect-searches.json', 'outreach.json', 'suppression.json'].map((f) => path.join(DATA_DIR, f));
    for (const f of [CONTENT_FILE, LEADS_FILE, ...extra]) {
      if (fs.existsSync(f)) fs.copyFileSync(f, path.join(dir, path.basename(f)));
    }
  }
  const days = fs.readdirSync(BACKUP_DIR).sort();
  for (const old of days.slice(0, Math.max(0, days.length - 30))) {
    fs.rmSync(path.join(BACKUP_DIR, old), { recursive: true, force: true });
  }
}
