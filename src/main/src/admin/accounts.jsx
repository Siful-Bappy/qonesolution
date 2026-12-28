// Dashboard accounts: who is signed in, "My account" and "Team accounts" (owner and managers).
import { createContext, useContext, useEffect, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { api, setToken } from '../lib/api.js';
import { AREAS, ROLES, can, roleById } from '../../server/permissions.js';
import { Btn, Card, PageHeader } from './editors.jsx';
import { inputCls, Toggle } from './fields.jsx';

export const MeContext = createContext({ me: null, setMe: () => {} });
export const useMe = () => useContext(MeContext).me;
/** True if the signed-in account has this area. */
export const useCan = () => { const me = useMe(); return (area) => can(me, area); };

const ROLE_STYLE = { owner: 'bg-ink text-white', manager: 'bg-primary/10 text-primary', marketing: 'bg-violet-500/10 text-violet-700', support: 'bg-amber-500/10 text-amber-700', custom: 'bg-ink/5 text-ink/70' };
export const RoleBadge = ({ role }) => <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_STYLE[role] || ROLE_STYLE.custom}`}>{roleById(role)?.label || role}</span>;

/** Password box with an eye button to show or hide what was typed. */
export function PasswordInput({ value, onChange, className = '', autoComplete = 'current-password', placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className={`relative ${className}`}>
      <input type={show ? 'text' : 'password'} autoComplete={autoComplete} className={`${inputCls} pr-11`} placeholder={placeholder} value={value} onChange={onChange} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} title={show ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted transition hover:text-ink">
        <Icon name={show ? 'eyeOff' : 'eye'} className="size-5" />
      </button>
    </div>
  );
}

const when = (iso) => (iso ? new Date(iso).toLocaleString() : 'Never');
const Field = ({ label, children, hint }) => (
  <label className="block"><span className="mb-1.5 block text-sm font-medium">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}</label>
);
const Msg = ({ s }) => (s.error ? <p className="text-sm text-red-600">{s.error}</p> : s.ok ? <p className="text-sm text-green-700">{s.ok}</p> : null);

/** A strong random password the owner can copy and send to the person. */
function makePassword() {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const a = new Uint32Array(12);
  crypto.getRandomValues(a);
  return [...a].map((n) => chars[n % chars.length]).join('');
}

/* ------------------------------------------------------------------ Login */
export function Login({ onIn }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const r = await api('/api/auth/login', { method: 'POST', body: { email, password: pw } });
      setToken(r.token);
      onIn(r.user);
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  }
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink p-4">
      <div className="absolute inset-0 lines-bg-dark" />
      <div className="absolute left-1/2 top-1/3 size-[40rem] -translate-x-1/2 rounded-full bg-primary/30 blur-[140px]" />
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <span className="grid size-12 place-items-center rounded-2xl bg-brand text-white"><Icon name="lock" /></span>
        <h1 className="mt-5 text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Sign in with the account you were given.</p>
        <input type="text" autoComplete="username" autoFocus className={`${inputCls} mt-6`} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordInput className="mt-3" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
        {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
        <button disabled={busy} className="mt-4 w-full rounded-xl bg-ink py-3 font-medium text-white transition hover:bg-primary">{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="mt-4 text-center text-xs text-muted">No account or forgot your password? Ask the owner or your manager.</p>
        <a href="/" className="mt-3 block text-center text-sm text-muted hover:text-ink">← Back to website</a>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ My account */
export function MyAccount() {
  const { me, setMe } = useContext(MeContext);
  const [f, setF] = useState({ name: me.name, email: me.email, currentPassword: '', newPassword: '', repeat: '' });
  const [s, setS] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function save(e) {
    e.preventDefault();
    if (f.newPassword && f.newPassword !== f.repeat) return setS({ error: 'The two new passwords are not the same.' });
    setS({ busy: true });
    try {
      const r = await api('/api/auth/me', { method: 'PATCH', auth: true, body: { name: f.name, email: f.email, currentPassword: f.currentPassword, newPassword: f.newPassword || undefined } });
      setToken(r.token);
      setMe(r.user);
      setF({ ...f, currentPassword: '', newPassword: '', repeat: '' });
      setS({ ok: f.newPassword ? 'Saved. Your password is changed and other devices are signed out.' : 'Saved.' });
    } catch (e2) { setS({ error: e2.message }); }
  }
  return (
    <div>
      <PageHeader title="My account" subtitle="Your name, the email you sign in with, and your password." />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <form onSubmit={save} className="space-y-4">
            <Field label="Name"><input className={inputCls} value={f.name} onChange={set('name')} /></Field>
            <Field label="Email (used to sign in)"><input className={inputCls} value={f.email} onChange={set('email')} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="New password" hint="At least 8 characters. Leave empty to keep it."><PasswordInput autoComplete="new-password" value={f.newPassword} onChange={set('newPassword')} /></Field>
              <Field label="Repeat new password"><PasswordInput autoComplete="new-password" value={f.repeat} onChange={set('repeat')} /></Field>
            </div>
            <Field label="Current password" hint="Needed to save any change."><PasswordInput value={f.currentPassword} onChange={set('currentPassword')} /></Field>
            <Msg s={s} />
            <Btn variant="primary" type="submit" disabled={s.busy || !f.currentPassword}>Save changes</Btn>
          </form>
        </Card>
        <Card>
          <div className="flex items-center gap-3"><span className="font-semibold">Your access</span><RoleBadge role={me.role} /></div>
          <ul className="mt-4 space-y-2">
            {AREAS.map((a) => {
              const ok = can(me, a.id);
              return (
                <li key={a.id} className={`flex items-start gap-2.5 text-sm ${ok ? '' : 'text-muted'}`}>
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${ok ? 'bg-green-500 text-white' : 'border border-line'}`}>{ok && <Icon name="check" className="size-3" strokeWidth={3} />}</span>
                  <span className={ok ? '' : 'line-through'}>{a.label}</span>
                </li>
              );
            })}
          </ul>
          {me.role === 'owner' && <p className="mt-4 rounded-xl bg-paper p-3 text-xs text-muted">You are the owner: you have every right and nobody else can change or remove your account. Keep your password private.</p>}
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Team accounts */
function AccessPicker({ value, onChange, roles, grantable }) {
  const pickRole = (id) => onChange({ role: id, permissions: id === 'custom' ? value.permissions : roleById(id).permissions.filter((p) => grantable.includes(p)) });
  const toggle = (p) => {
    const permissions = value.permissions.includes(p) ? value.permissions.filter((x) => x !== p) : [...value.permissions, p];
    const preset = ROLES.find((r) => r.id !== 'owner' && r.id !== 'custom' && roles.includes(r.id) && r.permissions.length === permissions.length && r.permissions.every((x) => permissions.includes(x)));
    onChange({ role: preset ? preset.id : value.role === 'manager' ? 'manager' : 'custom', permissions });
  };
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-sm font-medium">Role</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {ROLES.filter((r) => roles.includes(r.id)).map((r) => (
            <button type="button" key={r.id} onClick={() => pickRole(r.id)} className={`rounded-xl border p-3 text-left transition ${value.role === r.id ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-line hover:border-ink/30'}`}>
              <div className="text-sm font-medium">{r.label}</div><div className="text-xs text-muted">{r.hint}</div>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-1.5 text-sm font-medium">What this account can use</div>
        <div className="divide-y divide-line rounded-xl border border-line">
          {AREAS.filter((a) => grantable.includes(a.id)).map((a) => (
            <label key={a.id} className="flex cursor-pointer items-start gap-3 p-3">
              <input type="checkbox" className="mt-1 size-4 accent-[var(--color-primary)]" checked={value.permissions.includes(a.id)} onChange={() => toggle(a.id)} />
              <span><span className="block text-sm font-medium">{a.label}</span><span className="block text-xs text-muted">{a.hint}</span></span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function UserForm({ initial, roles, grantable, onDone, onCancel }) {
  const editing = Boolean(initial?.id);
  const [f, setF] = useState(() => ({
    name: initial?.name || '', email: initial?.email || '', password: editing ? '' : makePassword(),
    role: initial?.role || (roles.includes('marketing') ? 'marketing' : roles[0]), permissions: initial?.permissions || [],
  }));
  useEffect(() => { if (!editing) setF((x) => ({ ...x, permissions: (roleById(x.role)?.permissions || []).filter((p) => grantable.includes(p)) })); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [s, setS] = useState({});
  async function save() {
    setS({ busy: true });
    try {
      const body = { name: f.name, email: f.email, role: f.role, permissions: f.permissions, ...(f.password ? { password: f.password } : {}) };
      const r = editing ? await api(`/api/admin/users/${initial.id}`, { method: 'PATCH', auth: true, body }) : await api('/api/admin/users', { method: 'POST', auth: true, body });
      onDone(r.user, f.password);
    } catch (e) { setS({ error: e.message }); }
  }
  return (
    <Card className="border-primary/40 shadow-lg">
      <h2 className="mb-4 font-semibold">{editing ? `Change ${initial.name}` : 'Add an account'}</h2>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <Field label="Name"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Sajidul Islam" /></Field>
          <Field label="Email (used to sign in)"><input className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@company.com" /></Field>
          <Field label={editing ? 'New password (optional)' : 'Password'} hint={editing ? 'Fill in only to set a new password. The person is signed out.' : 'Send it to the person privately. They can change it under My account.'}>
            <div className="flex gap-2">
              <input className={`${inputCls} font-mono`} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
              <Btn icon="redesign" onClick={() => setF({ ...f, password: makePassword() })} title="New random password" />
              <Btn icon="copy" onClick={() => navigator.clipboard?.writeText(f.password)} title="Copy" />
            </div>
          </Field>
        </div>
        <AccessPicker value={f} onChange={(a) => setF({ ...f, ...a })} roles={roles} grantable={grantable} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Btn variant="primary" onClick={save} disabled={s.busy}>{editing ? 'Save' : 'Create account'}</Btn>
        <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
        <Msg s={s} />
      </div>
    </Card>
  );
}

export function TeamAccounts() {
  const me = useMe();
  const [data, setData] = useState(null);
  const [activity, setActivity] = useState([]);
  const [form, setForm] = useState(null); // null | {} (new) | user (edit)
  const [notice, setNotice] = useState('');
  const [err, setErr] = useState('');
  const load = () => {
    api('/api/admin/users', { auth: true }).then(setData).catch((e) => setErr(e.message));
    api('/api/admin/activity', { auth: true }).then(setActivity).catch(() => {});
  };
  useEffect(load, []);

  async function patch(u, body, text) {
    setErr('');
    try { await api(`/api/admin/users/${u.id}`, { method: 'PATCH', auth: true, body }); setNotice(text); load(); } catch (e) { setErr(e.message); }
  }
  async function remove(u) {
    if (!confirm(`Remove the account of ${u.name}? They are signed out at once and cannot sign in again.`)) return;
    setErr('');
    try { await api(`/api/admin/users/${u.id}`, { method: 'DELETE', auth: true }); setNotice(`${u.name} removed.`); load(); } catch (e) { setErr(e.message); }
  }
  if (!data) return <p className="text-sm text-muted">{err || 'Loading…'}</p>;
  const label = (id) => AREAS.find((a) => a.id === id)?.label || id;

  return (
    <div className="space-y-6">
      <PageHeader title="Team accounts" subtitle={me.role === 'owner'
        ? 'Give each person their own sign-in and only the parts of the dashboard they need. Nobody can change or remove the owner account.'
        : 'Add and manage the marketing and support accounts. Owner and manager accounts are managed by the owner.'}>
        {!form && <Btn variant="primary" icon="plus" onClick={() => { setForm({}); setNotice(''); }}>Add account</Btn>}
      </PageHeader>
      {notice && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      {form && (
        <UserForm initial={form.id ? form : null} roles={data.roles} grantable={data.grantable} onCancel={() => setForm(null)}
          onDone={(u, pw) => { setForm(null); setNotice(form.id ? `${u.name} saved.` : `Account created. Send ${u.name} the email ${u.email} and the password ${pw} privately.`); load(); }} />
      )}
      <div className="space-y-2">
        {data.users.map((u) => (
          <div key={u.id} className={`flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 ${u.active ? '' : 'opacity-60'}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary">{(u.name || '?')[0].toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{u.name}</span><RoleBadge role={u.role} />{u.id === me.id && <span className="text-xs text-muted">(you)</span>}{!u.active && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-700">Switched off</span>}</div>
              <div className="truncate text-sm text-muted">{u.email} · last sign-in: {when(u.lastLogin)}</div>
              {u.role !== 'owner' && <div className="mt-1 flex flex-wrap gap-1">{u.permissions.map((p) => <span key={p} className="rounded-md bg-paper px-1.5 py-0.5 text-[11px] text-ink/70">{label(p)}</span>)}{u.permissions.length === 0 && <span className="text-xs text-muted">No access yet</span>}</div>}
            </div>
            {u.canManage && (
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-2 text-xs text-muted">On<Toggle checked={u.active} onChange={(v) => patch(u, { active: v }, v ? `${u.name} can sign in again.` : `${u.name} is switched off and signed out.`)} /></span>
                <Btn icon="edit" onClick={() => { setForm(u); setNotice(''); }}>Change</Btn>
                <Btn variant="danger" icon="trash" onClick={() => remove(u)} />
              </div>
            )}
          </div>
        ))}
      </div>
      <Card>
        <h2 className="font-semibold">Recent activity</h2>
        <p className="mt-1 text-sm text-muted">Who signed in and what they changed (last 500 actions).</p>
        <div className="mt-4 max-h-96 divide-y divide-line overflow-y-auto">
          {activity.length === 0 && <p className="text-sm text-muted">Nothing yet.</p>}
          {activity.slice(0, 200).map((a, i) => (
            <div key={i} className="flex gap-3 py-2 text-sm">
              <span className="w-40 shrink-0 text-xs text-muted">{when(a.at)}</span>
              <span className="w-32 shrink-0 truncate font-medium">{a.user}</span>
              <span className="min-w-0 flex-1 truncate text-ink/75">{a.action}{a.detail && <span className="text-muted"> · {a.detail}</span>}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
