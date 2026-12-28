import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { api } from '../lib/api.js';
import { useContent } from '../lib/content.jsx';
import { CURRENCIES, money, offerTotals, parsePrice } from '../../server/money.js';
import { Btn, Card, PageHeader } from './editors.jsx';
import { inputCls, Label } from './fields.jsx';

export const OFFER_STATUS = {
  draft: ['Draft', 'bg-ink/5 text-muted'], sent: ['Sent', 'bg-blue-500/10 text-blue-700'], viewed: ['Viewed', 'bg-amber-500/10 text-amber-700'],
  accepted: ['Accepted', 'bg-green-500/10 text-green-700'], declined: ['Declined', 'bg-red-500/10 text-red-700'],
};
const Pill = ({ s, expired }) => {
  const [label, cls] = expired && !['accepted', 'declined'].includes(s) ? ['Expired', 'bg-ink/5 text-muted'] : OFFER_STATUS[s] || OFFER_STATUS.draft;
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{label}</span>;
};

const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const DEFAULT_TERMS = 'Payment: 50% to start, 30% at the design or beta stage, 20% on launch.\nIncludes 12 months of support for bugs and small fixes.\nNot included: third-party costs such as paid plugins, SMS, AI usage or domain renewal after the first year.';
export const blankOffer = (extra = {}) => ({
  title: 'Your personal offer', intro: '', client: { name: '', company: '', email: '', phone: '', country: '' },
  currency: 'BDT', items: [], discount: 0, discountType: 'amount', discountLabel: '', terms: DEFAULT_TERMS,
  validUntil: inDays(14), contactName: '', internalNote: '', status: 'draft', ...extra,
});
const linkOf = (o) => `${window.location.origin}/offer/${o.token}`;

/** Opening the offers page with ?new=1 uses what the lead finder left here (client details). */
export const PREFILL_KEY = 'qone-offer-prefill';

export function Offers() {
  const { content } = useContent();
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState(null);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => { api('/api/admin/offers', { auth: true }).then(setList).catch(() => setList([])); }, []);
  useEffect(() => {
    if (params.get('new') !== '1') return;
    let pre = {};
    try { pre = JSON.parse(sessionStorage.getItem(PREFILL_KEY) || '{}'); } catch { /* ignore */ }
    sessionStorage.removeItem(PREFILL_KEY);
    setEdit(blankOffer(pre));
    setParams({}, { replace: true });
  }, [params, setParams]);

  async function share(o, how) {
    const link = linkOf(o);
    const hello = `Hi${o.client?.name ? ` ${o.client.name}` : ''}, here is your personal offer from ${content.settings.brandName}: ${link}`;
    if (how === 'copy') { await navigator.clipboard?.writeText(link); setCopied(o.id); setTimeout(() => setCopied(''), 1500); }
    if (how === 'wa') window.open(`https://wa.me/${(o.client?.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(hello)}`, '_blank');
    if (how === 'mail') window.location.href = `mailto:${o.client?.email || ''}?subject=${encodeURIComponent(o.title)}&body=${encodeURIComponent(`${hello}\n\nBest regards,\n${o.contactName || content.settings.brandName}`)}`;
    if (o.status === 'draft') {
      const r = await api(`/api/admin/offers/${o.id}`, { method: 'PATCH', body: { ...o, status: 'sent' }, auth: true });
      setList((l) => l.map((x) => (x.id === r.id ? r : x)));
    }
  }
  async function remove(o) {
    if (!confirm(`Delete the offer "${o.title}"? Its link will stop working.`)) return;
    await api(`/api/admin/offers/${o.id}`, { method: 'DELETE', auth: true });
    setList((l) => l.filter((x) => x.id !== o.id));
  }
  function duplicate(o) {
    const { id, token, createdAt, updatedAt, views, status, response, respondedAt, lastViewedAt, totals, expired, ...rest } = o;
    setEdit({ ...rest, title: `${o.title} (copy)`, status: 'draft', validUntil: inDays(14) });
  }

  if (edit) return <OfferEditor value={edit} onClose={(saved) => { if (saved) setList((l) => [saved, ...(l || []).filter((x) => x.id !== saved.id)]); setEdit(null); }} />;

  const shown = (list || []).filter((o) => !q || JSON.stringify([o.title, o.client]).toLowerCase().includes(q.toLowerCase()));
  const stats = (list || []).reduce((a, o) => { a[o.status] = (a[o.status] || 0) + 1; return a; }, {});

  return (
    <div>
      <PageHeader title="Custom offers" subtitle="Make a personal price list for one client and share it as a private link. The client sees only their offer, can accept it online, and you see when they open it.">
        <Btn variant="primary" icon="plus" onClick={() => setEdit(blankOffer())}>New offer</Btn>
      </PageHeader>
      {list && list.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          {Object.entries(OFFER_STATUS).map(([k, [label]]) => <span key={k} className="rounded-full border border-line bg-white px-3 py-1.5">{label} <span className="text-muted">{stats[k] || 0}</span></span>)}
          <input className="ml-auto w-full max-w-xs rounded-xl border border-line bg-white px-3.5 py-2 text-sm outline-none focus:border-primary" placeholder="Search client or title…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}
      {!list && <Card className="text-sm text-muted">Loading…</Card>}
      {list && list.length === 0 && (
        <Card className="text-center">
          <Icon name="tag" className="mx-auto size-7 text-primary" />
          <p className="mt-3 font-medium">No offers yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">Pick packages from your price list, change prices or add a discount, then send the link by WhatsApp or email.</p>
          <Btn variant="primary" icon="plus" className="mt-4" onClick={() => setEdit(blankOffer())}>Make the first offer</Btn>
        </Card>
      )}
      <div className="space-y-2">
        {shown.map((o) => (
          <div key={o.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center gap-4">
              <button className="min-w-0 flex-1 text-left" onClick={() => setEdit(o)}>
                <div className="truncate font-medium">{o.client?.company || o.client?.name || 'No client name'} <span className="font-normal text-muted">· {o.title}</span></div>
                <div className="mt-0.5 text-sm text-muted">
                  {money(o.totals?.total, o.currency)} · {o.items.length} item{o.items.length === 1 ? '' : 's'} · {o.views ? `opened ${o.views}×, last ${new Date(o.lastViewedAt).toLocaleDateString()}` : 'not opened yet'}
                  {o.validUntil && ` · valid until ${o.validUntil}`}
                </div>
                {o.response?.message && <div className="mt-1 truncate text-sm italic text-ink/70">“{o.response.message}”</div>}
              </button>
              <Pill s={o.status} expired={o.expired} />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
              <Btn icon="copy" onClick={() => share(o, 'copy')}>{copied === o.id ? 'Copied!' : 'Copy link'}</Btn>
              <Btn icon="whatsapp" onClick={() => share(o, 'wa')}>WhatsApp</Btn>
              <Btn icon="mail" onClick={() => share(o, 'mail')}>Email</Btn>
              <a href={`/offer/${o.token}?preview=1`} target="_blank" rel="noreferrer"><Btn icon="eye">Preview</Btn></a>
              <span className="flex-1" />
              <Btn variant="ghost" icon="edit" onClick={() => setEdit(o)}>Edit</Btn>
              <Btn variant="ghost" icon="copy" onClick={() => duplicate(o)}>Duplicate</Btn>
              <Btn variant="ghost" icon="trash" onClick={() => remove(o)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OfferEditor({ value, onClose }) {
  const { content } = useContent();
  const [o, setO] = useState(value);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k, v) => setO((x) => ({ ...x, [k]: v }));
  const setClient = (k, v) => setO((x) => ({ ...x, client: { ...x.client, [k]: v } }));
  const setItem = (i, k, v) => setO((x) => ({ ...x, items: x.items.map((it, j) => (j === i ? { ...it, [k]: v } : it)) }));
  const moveItem = (i, d) => setO((x) => { const items = [...x.items]; const j = i + d; if (j < 0 || j >= items.length) return x; [items[i], items[j]] = [items[j], items[i]]; return { ...x, items }; });
  const t = offerTotals(o);
  const plans = (content.plans || []).filter((p) => p.visible !== false);
  const groups = content.pricingGroups || [];
  const planOptions = useMemo(() => groups.map((g) => ({ g, items: plans.filter((p) => p.group === g.id) })).filter((x) => x.items.length), [groups, plans]);

  function addPlan(id) {
    const p = plans.find((x) => x.id === id);
    if (!p) return;
    const intl = o.currency !== 'BDT';
    const parsed = parsePrice(intl ? p.priceIntl || p.price : p.price);
    // Only use the package price when it is in the offer's currency (Taka for BDT, dollars for USD).
    const usable = (o.currency === 'BDT' && parsed.code === 'BDT') || (o.currency === 'USD' && parsed.code === 'USD');
    setO((x) => ({ ...x, items: [...x.items, { id: Math.random().toString(36).slice(2, 8), name: p.name + (p.tech ? ` (${p.tech})` : ''), description: p.description || '', features: p.features || [], qty: 1, price: usable ? parsed.amount : 0, period: /month/i.test(p.period) ? '/ month' : '' }] }));
  }

  async function save(extra = {}) {
    setBusy(true); setErr('');
    try {
      const body = { ...o, ...extra };
      const r = o.id ? await api(`/api/admin/offers/${o.id}`, { method: 'PATCH', body, auth: true }) : await api('/api/admin/offers', { method: 'POST', body, auth: true });
      onClose(r);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title={o.id ? 'Edit offer' : 'New offer'} subtitle="Everything here except the internal note is shown to the client on their private page.">
        <Btn onClick={() => onClose(null)}>Cancel</Btn>
        {o.id && <a href={`/offer/${o.token}?preview=1`} target="_blank" rel="noreferrer"><Btn icon="eye">Preview</Btn></a>}
        <Btn variant="primary" disabled={busy} onClick={() => save()}>{busy ? 'Saving…' : 'Save offer'}</Btn>
      </PageHeader>
      {err && <p className="mb-4 text-sm text-red-600">{err}</p>}
      <div className="space-y-5">
        <Card>
          <h2 className="mb-4 font-semibold">Client</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label label="Contact person"><input className={inputCls} value={o.client.name} onChange={(e) => setClient('name', e.target.value)} placeholder="Mr. Rahman" /></Label>
            <Label label="Company"><input className={inputCls} value={o.client.company} onChange={(e) => setClient('company', e.target.value)} /></Label>
            <Label label="Email"><input className={inputCls} value={o.client.email} onChange={(e) => setClient('email', e.target.value)} /></Label>
            <Label label="Phone / WhatsApp" hint="With country code, e.g. +8801…"><input className={inputCls} value={o.client.phone} onChange={(e) => setClient('phone', e.target.value)} /></Label>
            <Label label="Country"><input className={inputCls} value={o.client.country} onChange={(e) => setClient('country', e.target.value)} /></Label>
            <Label label="Currency">
              <select className={inputCls} value={o.currency} onChange={(e) => set('currency', e.target.value)}>{CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}</select>
            </Label>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Offer</h2>
          <div className="grid gap-4">
            <Label label="Title"><input className={inputCls} value={o.title} onChange={(e) => set('title', e.target.value)} placeholder="Website and mobile app for Rahman Foods" /></Label>
            <Label label="Personal message" hint="A short note at the top: what you understood they need and why this offer fits."><textarea className={`${inputCls} min-h-24`} value={o.intro} onChange={(e) => set('intro', e.target.value)} /></Label>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">Items</h2>
            <div className="flex flex-wrap gap-2">
              <select className={`${inputCls} max-w-xs`} value="" onChange={(e) => addPlan(e.target.value)}>
                <option value="">+ Add from your packages…</option>
                {planOptions.map(({ g, items }) => <optgroup key={g.id} label={g.title}>{items.map((p) => <option key={p.id} value={p.id}>{p.name}{p.tech ? ` · ${p.tech}` : ''} — {o.currency === 'BDT' ? p.price : p.priceIntl || p.price}</option>)}</optgroup>)}
              </select>
              <Btn icon="plus" onClick={() => set('items', [...o.items, { id: Math.random().toString(36).slice(2, 8), name: '', description: '', features: [], qty: 1, price: 0, period: '' }])}>Custom item</Btn>
            </div>
          </div>
          {o.items.length === 0 && <p className="rounded-xl bg-paper p-4 text-sm text-muted">Add a package from your price list (its price is filled in and you can change it), or a custom item.</p>}
          <div className="space-y-3">
            {o.items.map((it, i) => (
              <div key={it.id || i} className="rounded-xl border border-line p-4">
                <div className="grid gap-3 sm:grid-cols-[1fr_90px_150px_110px]">
                  <Label label="Name"><input className={inputCls} value={it.name} onChange={(e) => setItem(i, 'name', e.target.value)} /></Label>
                  <Label label="Qty"><input type="number" min="1" className={inputCls} value={it.qty} onChange={(e) => setItem(i, 'qty', Number(e.target.value) || 1)} /></Label>
                  <Label label={`Price (${o.currency})`}><input type="number" min="0" className={inputCls} value={it.price} onChange={(e) => setItem(i, 'price', Number(e.target.value) || 0)} /></Label>
                  <Label label="After price"><input className={inputCls} value={it.period || ''} onChange={(e) => setItem(i, 'period', e.target.value)} placeholder="/ month" /></Label>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Label label="Description"><textarea className={`${inputCls} min-h-20`} value={it.description} onChange={(e) => setItem(i, 'description', e.target.value)} /></Label>
                  <Label label="What is included" hint="One per line"><textarea className={`${inputCls} min-h-20`} value={(it.features || []).join('\n')} onChange={(e) => setItem(i, 'features', e.target.value.split('\n'))} /></Label>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="font-medium">{money((Number(it.price) || 0) * (Number(it.qty) || 1), o.currency)}</span>
                  <span className="flex gap-1">
                    <Btn variant="ghost" icon="up" onClick={() => moveItem(i, -1)} />
                    <Btn variant="ghost" icon="down" onClick={() => moveItem(i, 1)} />
                    <Btn variant="ghost" icon="trash" onClick={() => set('items', o.items.filter((_, j) => j !== i))} />
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-[1fr_1fr_1fr]">
            <Label label="Discount">
              <div className="flex gap-2">
                <input type="number" min="0" className={inputCls} value={o.discount} onChange={(e) => set('discount', Number(e.target.value) || 0)} />
                <select className={`${inputCls} w-24`} value={o.discountType} onChange={(e) => set('discountType', e.target.value)}><option value="amount">{o.currency}</option><option value="percent">%</option></select>
              </div>
            </Label>
            <Label label="Discount name" hint="Shown to the client"><input className={inputCls} value={o.discountLabel} onChange={(e) => set('discountLabel', e.target.value)} placeholder="New client discount" /></Label>
            <div className="rounded-xl bg-paper p-4 text-sm">
              <div className="flex justify-between text-muted"><span>Subtotal</span><span>{money(t.subtotal, o.currency)}</span></div>
              {t.discount > 0 && <div className="flex justify-between text-green-700"><span>Discount</span><span>−{money(t.discount, o.currency)}</span></div>}
              <div className="mt-1 flex justify-between text-base font-semibold"><span>Total</span><span>{money(t.total, o.currency)}</span></div>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Terms & settings</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Label label="Valid until"><input type="date" className={inputCls} value={o.validUntil} onChange={(e) => set('validUntil', e.target.value)} /></Label>
            <Label label="Your name on the offer"><input className={inputCls} value={o.contactName} onChange={(e) => set('contactName', e.target.value)} placeholder="Sajidul Islam" /></Label>
            <Label label="Status">
              <select className={inputCls} value={o.status} onChange={(e) => set('status', e.target.value)}>{Object.entries(OFFER_STATUS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select>
            </Label>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Label label="Terms & notes (client sees this)"><textarea className={`${inputCls} min-h-28`} value={o.terms} onChange={(e) => set('terms', e.target.value)} /></Label>
            <Label label="Internal note (only your team)" hint="Never shown to the client."><textarea className={`${inputCls} min-h-28`} value={o.internalNote} onChange={(e) => set('internalNote', e.target.value)} placeholder="Budget they mentioned, who referred them…" /></Label>
          </div>
          {o.id && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-paper p-4 text-sm">
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{linkOf(o)}</span>
              <Btn onClick={() => { if (confirm('Make a new link? The old link will stop working.')) save({ newLink: true }); }}>New link</Btn>
            </div>
          )}
        </Card>
        <div className="flex justify-end gap-2">
          <Btn onClick={() => onClose(null)}>Cancel</Btn>
          <Btn variant="primary" disabled={busy} onClick={() => save()}>{busy ? 'Saving…' : 'Save offer'}</Btn>
        </div>
      </div>
    </div>
  );
}
