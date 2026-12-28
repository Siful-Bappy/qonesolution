// Dashboard accounts: stored in server/data/users.json (not in Git). Passwords are kept only as scrypt hashes.
import crypto from 'node:crypto';
import path from 'node:path';
import { DATA_DIR, readJSON, writeJSON } from './store.js';
import { AREA_IDS, roleById } from './permissions.js';

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ACTIVITY_FILE = path.join(DATA_DIR, 'activity.json');
export const MIN_PASSWORD = 8;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}
export function checkPassword(password, stored) {
  const [kind, salt, hash] = String(stored || '').split(':');
  if (kind !== 'scrypt' || !salt || !hash) return false;
  const a = crypto.scryptSync(String(password), salt, 64);
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const getUsers = () => readJSON(USERS_FILE, []);
export const saveUsers = (list) => writeJSON(USERS_FILE, list);
export const findUser = (id) => getUsers().find((u) => u.id === id);
export const normEmail = (s) => String(s ?? '').trim().toLowerCase().slice(0, 160);

/** What the dashboard may see about an account (never the password hash). */
export const publicUser = (u) => u && ({
  id: u.id, name: u.name, email: u.email, role: u.role, permissions: u.role === 'owner' ? AREA_IDS : u.permissions,
  active: u.active !== false, createdAt: u.createdAt, createdBy: u.createdBy || '', lastLogin: u.lastLogin || '',
});

/**
 * First start: if there are no accounts yet, create the owner from .env
 * (OWNER_EMAIL, default "admin", and ADMIN_PASSWORD). Later changes to ADMIN_PASSWORD have no effect:
 * the owner changes the password under "My account" in the dashboard.
 */
export function ensureOwner(defaultPassword) {
  const users = getUsers();
  if (users.some((u) => u.role === 'owner')) return;
  users.unshift({
    id: crypto.randomUUID(), name: process.env.OWNER_NAME || 'Owner', email: normEmail(process.env.OWNER_EMAIL || 'admin'),
    role: 'owner', permissions: AREA_IDS, password: hashPassword(defaultPassword), tokenVersion: 1, active: true,
    createdAt: new Date().toISOString(),
  });
  saveUsers(users);
  console.log(`[auth] created the owner account "${normEmail(process.env.OWNER_EMAIL || 'admin')}". Change its password in the dashboard → My account.`);
}

/** Cleans a role + tick boxes coming from the dashboard. */
export function cleanAccess(role, permissions) {
  const r = roleById(role);
  if (!r || r.id === 'owner') return null;
  const perms = Array.isArray(permissions) ? permissions.filter((p) => AREA_IDS.includes(p)) : r.permissions;
  return { role: r.id, permissions: [...new Set(perms)] };
}

// ---- activity log (last 500 actions), so the owner can see who changed what
export function logActivity(user, action, detail = '') {
  const list = readJSON(ACTIVITY_FILE, []);
  list.unshift({ at: new Date().toISOString(), user: user?.name || user?.email || 'unknown', userId: user?.id || '', action, detail: String(detail).slice(0, 200) });
  writeJSON(ACTIVITY_FILE, list.slice(0, 500));
}
export const getActivity = () => readJSON(ACTIVITY_FILE, []);
