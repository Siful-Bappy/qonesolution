import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { api, download } from '../lib/api.js';
import { auditIssues } from '../../server/prospectData.js';
import { Btn, Card, PageHeader } from './editors.jsx';
import { inputCls, Label } from './fields.jsx';
import { PREFILL_KEY } from './offers.jsx';
import { useCan } from './accounts.jsx';

const DIAL = { Bangladesh: '880', 'South Korea': '82', 'United Arab Emirates': '971', 'Saudi Arabia': '966', Qatar: '974', Kuwait: '965', Oman: '968', Malaysia: '60', Singapore: '65', 'United Kingdom': '44', 'United States': '1', Canada: '1', Australia: '61', Germany: '49', Italy: '39', Japan: '81' };
/** Phone in international form for wa.me (01711… in Bangladesh → 8801711…). */
function intlNumber(p) {
  const raw = String(p.whatsapp || p.phone || '').trim();
  let d = raw.replace(/\D/g, '');
  if (!d) return '';
  if (raw.startsWith('+')) return d;
  if (d.startsWith('00')) return d.slice(2);
  const code = DIAL[p.country];
  if (code && d.startsWith('0')) return code + d.slice(1);
  if (code && !d.startsWith(code)) return code + d;
  return d;
}

const GRADE = { A: 'bg-green-600 text-white', B: 'bg-amber-500 text-white', C: 'bg-ink/10 text-ink/70' };
const STATUS_CLS = { new: 'bg-blue-500/10 text-blue-700', contacted: 'bg-amber-500/10 text-amber-700', replied: 'bg-violet-500/10 text-violet-700', interested: 'bg-emerald-500/10 text-emerald-700', offer: 'bg-indigo-500/10 text-indigo-700', won: 'bg-green-600/15 text-green-800', lost: 'bg-ink/5 text-muted', dnc: 'bg-red-500/10 text-red-700' };

const TABS = [['leads', 'Leads', 'users'], ['find', 'Find leads', 'search'], ['messages', 'Messages & email', 'mail'], ['dnc', 'Do not contact', 'xCircle']];

export function LeadFinder() {
  const [tab, setTab] = useState('leads');
  const [meta, setMeta] = useState(null);
  const [list, setList] = useState(null);
  const [outreach, setOutreach] = useState(null);

  const loadMeta = useCallback(() => api('/api/admin/prospects/meta', { auth: true }).then(setMeta).catch(() => {}), []);
  const loadList = useCallback(() => api('/api/admin/prospects', { auth: true }).then(setList).catch(() => setList([])), []);
  const loadOutreach = useCallback(() => api('/api/admin/outreach', { auth: true }).then(setOutreach).catch(() => {}), []);
  useEffect(() => { loadMeta(); loadList(); loadOutreach(); }, [loadMeta, loadList, loadOutreach]);
  // While websites are being checked or emails are going out, refresh every few seconds.
  const busy = (meta?.auditing || 0) + (meta?.queue || 0);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => { loadMeta(); loadList(); }, 6000);
    return () => clearInterval(t);
  }, [busy, loadMeta, loadList]);

  if (!meta || !list) return <Card className="text-sm text-muted">Loading…</Card>;
  return (
    <div>
      <PageHeader title="Lead finder" subtitle="Find businesses by country, city and category, see who needs a website, app or AI, and contact them by email, WhatsApp or phone.">
        <Btn icon="download" onClick={() => download('/api/admin/prospects.csv', 'leads.csv')}>Export CSV</Btn>
      </PageHeader>
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[['All leads', meta.total], ['Added today', meta.addedToday], ['Grade A', list.filter((p) => p.grade === 'A').length], ['Emails today', `${meta.sentToday} / ${meta.dailyCap}`], ['Checking sites', meta.auditing || '—']].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line bg-white p-4"><div className="text-xs text-muted">{k}</div><div className="mt-1 text-xl font-semibold">{v}</div></div>
        ))}
      </div>
      <div className="no-scrollbar mb-5 flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1">
        {TABS.map(([id, label, icon]) => (
          <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition ${tab === id ? 'bg-ink text-white' : 'text-ink/70 hover:bg-paper'}`}><Icon name={icon} className="size-4" />{label}</button>
        ))}
      </div>
      {tab === 'leads' && <LeadsList meta={meta} list={list} setList={setList} outreach={outreach} reload={() => { loadMeta(); loadList(); }} goFind={() => setTab('find')} />}
      {tab === 'find' && <FindLeads meta={meta} onAdded={() => { loadMeta(); loadList(); }} showLeads={() => setTab('leads')} />}
      {tab === 'messages' && <Messages outreach={outreach} setOutreach={setOutreach} reload={() => { loadOutreach(); loadMeta(); }} />}
      {tab === 'dnc' && <DoNotContact />}
    </div>
  );
}

/* ------------------------------------------------------------------ Leads list */
function LeadsList({ meta, list, setList, outreach, reload, goFind }) {
  const [f, setF] = useState({ q: '', grade: '', status: '', category: '', country: '', target: '', has: '', sort: 'score' });
  const [sel, setSel] = useState(new Set());
  const [open, setOpen] = useState(null);
  const [limit, setLimit] = useState(50);
  const [bulk, setBulk] = useState('');
  const [note, setNote] = useState('');
  const catLabel = useMemo(() => Object.fromEntries(meta.categories.map((c) => [c.id, c.label])), [meta]);
  const countries = useMemo(() => [...new Set(list.map((p) => p.country).filter(Boolean))].sort(), [list]);

  const shown = useMemo(() => {
    const q = f.q.toLowerCase();
    const out = list.filter((p) => (!f.grade || p.grade === f.grade) && (!f.status || p.status === f.status) && (!f.category || p.category === f.category)
      && (!f.country || p.country === f.country) && (!f.target || p.target === f.target)
      && (!f.has || (f.has === 'email' ? p.email : f.has === 'phone' ? p.phone : f.has === 'nosite' ? !p.website : f.has === 'site' ? p.website : f.has === 'never' ? !(p.history || []).length : true))
      && (!q || `${p.name} ${p.city} ${p.email} ${p.phone} ${p.website} ${p.notes}`.toLowerCase().includes(q)));
    return out.sort((a, b) => (f.sort === 'score' ? b.score - a.score : f.sort === 'name' ? a.name.localeCompare(b.name) : String(b.createdAt).localeCompare(String(a.createdAt))));
  }, [list, f]);

  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setLimit(50); };
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allOn = shown.length > 0 && shown.every((p) => sel.has(p.id));
  const update = (p) => setList((l) => l.map((x) => (x.id === p.id ? p : x)));

  async function runBulk(action, extra = {}) {
    const ids = [...sel];
    if (!ids.length) return;
    if (action === 'delete' && !confirm(`Delete ${ids.length} leads?`)) return;
    if (action === 'send') {
      const r = await api('/api/admin/outreach/send', { method: 'POST', body: { ids, templateId: extra.templateId }, auth: true }).catch((e) => ({ error: e.message }));
      setNote(r.error || `${r.queued} emails queued (${r.skipped} skipped: no email, do-not-contact, or already sent this template). ${r.left} more can go out today; the rest continue tomorrow.`);
    } else {
      await api('/api/admin/prospects/bulk', { method: 'POST', body: { ids, action, ...extra }, auth: true });
      setNote('');
    }
    setSel(new Set()); setBulk(''); reload();
  }

  if (!list.length) {
    return (
      <Card className="text-center">
        <Icon name="search" className="mx-auto size-7 text-primary" />
        <p className="mt-3 font-medium">No leads yet</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">Pick a country, city and business type. Found businesses appear here with a score, and their websites are checked automatically.</p>
        <Btn variant="primary" icon="search" className="mt-4" onClick={goFind}>Find leads</Btn>
      </Card>
    );
  }

  const emailTpls = (outreach?.templates || []).filter((t) => t.channel === 'email');
  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <input className={`${inputCls} sm:col-span-2`} placeholder="Search name, city, email…" value={f.q} onChange={set('q')} />
        <select className={inputCls} value={f.grade} onChange={set('grade')}><option value="">All grades</option><option value="A">Grade A</option><option value="B">Grade B</option><option value="C">Grade C</option></select>
        <select className={inputCls} value={f.status} onChange={set('status')}><option value="">All statuses</option>{meta.statuses.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
        <select className={inputCls} value={f.category} onChange={set('category')}><option value="">All categories</option>{meta.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <select className={inputCls} value={f.country} onChange={set('country')}><option value="">All countries</option>{countries.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={inputCls} value={f.has} onChange={set('has')}><option value="">Any contact</option><option value="email">Has email</option><option value="phone">Has phone</option><option value="nosite">No website</option><option value="site">Has website</option><option value="never">Never contacted</option></select>
        <select className={inputCls} value={f.sort} onChange={set('sort')}><option value="score">Best score first</option><option value="new">Newest first</option><option value="name">Name A–Z</option></select>
      </div>

      <div className="sticky top-16 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white/95 p-2.5 text-sm backdrop-blur lg:top-2">
        <label className="flex items-center gap-2 px-1.5"><input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(shown.map((p) => p.id)))} />{sel.size ? `${sel.size} selected` : `${shown.length} leads`}</label>
        {sel.size > 0 && <>
          <select className={`${inputCls} w-auto py-1.5`} value={bulk} onChange={(e) => setBulk(e.target.value)}>
            <option value="">Do with selected…</option>
            <option value="send">Send email…</option><option value="status">Set status…</option><option value="target">Change what to sell…</option>
            <option value="audit">Check websites again</option><option value="delete">Delete</option>
          </select>
          {bulk === 'send' && (meta.smtp
            ? <select className={`${inputCls} w-auto py-1.5`} defaultValue="" onChange={(e) => e.target.value && runBulk('send', { templateId: e.target.value })}><option value="">Pick a template…</option>{emailTpls.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            : <span className="text-amber-700">Email sending is not set up. See “Messages & email”.</span>)}
          {bulk === 'status' && <select className={`${inputCls} w-auto py-1.5`} defaultValue="" onChange={(e) => e.target.value && runBulk('status', { status: e.target.value })}><option value="">Status…</option>{meta.statuses.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>}
          {bulk === 'target' && <select className={`${inputCls} w-auto py-1.5`} defaultValue="" onChange={(e) => e.target.value && runBulk('target', { target: e.target.value })}><option value="">Sell…</option>{meta.targets.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>}
          {(bulk === 'audit' || bulk === 'delete') && <Btn variant={bulk === 'delete' ? 'danger' : 'primary'} className="py-1.5" onClick={() => runBulk(bulk)}>Go</Btn>}
        </>}
        {meta.queue > 0 && <span className="ml-auto text-xs text-muted">{meta.queue} emails waiting to send</span>}
      </div>
      {note && <p className="mb-3 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">{note}</p>}

      <div className="space-y-1.5">
        {shown.slice(0, limit).map((p) => (
          <div key={p.id} className={`rounded-2xl border bg-white ${open === p.id ? 'border-primary/40 shadow-lg' : 'border-line'}`}>
            <div className="flex items-center gap-3 p-3">
              <input type="checkbox" checked={sel.has(p.id)} onChange={() => toggle(p.id)} className="shrink-0" />
              <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setOpen(open === p.id ? null : p.id)}>
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold ${GRADE[p.grade]}`} title={`Score ${p.score}`}>{p.grade}<span className="-mt-1 text-[10px] font-medium opacity-80">{p.score}</span></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="block truncate text-xs text-muted">{catLabel[p.category] || p.category} · {p.city}{p.country ? `, ${p.country}` : ''}{(p.reasons || []).length ? ` · ${p.reasons.slice(0, 3).join(' · ')}` : ''}</span>
                </span>
                <span className="hidden shrink-0 items-center gap-1.5 text-muted sm:flex">
                  <Icon name="mail" className={`size-4 ${p.email ? 'text-primary' : 'opacity-20'}`} />
                  <Icon name="phone" className={`size-4 ${p.phone ? 'text-primary' : 'opacity-20'}`} />
                  <Icon name="globe" className={`size-4 ${p.website ? (p.audit?.state === 'done' && !p.audit.ok ? 'text-red-500' : 'text-primary') : 'opacity-20'}`} />
                  <Icon name="facebook" className={`size-4 ${p.facebook ? 'text-primary' : 'opacity-20'}`} />
                </span>
                <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_CLS[p.status] || ''}`}>{meta.statuses.find(([id]) => id === p.status)?.[1]}</span>
              </button>
            </div>
            {open === p.id && <LeadDetail p={p} meta={meta} outreach={outreach} onChange={update} onRemove={() => { setList((l) => l.filter((x) => x.id !== p.id)); setOpen(null); }} />}
          </div>
        ))}
      </div>
      {shown.length > limit && <div className="mt-4 text-center"><Btn onClick={() => setLimit(limit + 100)}>Show more ({shown.length - limit} left)</Btn></div>}
    </div>
  );
}

function LeadDetail({ p, meta, outreach, onChange, onRemove }) {
  const navigate = useNavigate();
  const allowed = useCan();
  const [tplId, setTplId] = useState('');
  const [msg, setMsg] = useState(null);
  const [notes, setNotes] = useState(p.notes || '');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [info, setInfo] = useState('');
  const a = p.audit || {};
  const issues = auditIssues(a);
  const tpls = (outreach?.templates || []).filter((t) => t.channel === 'whatsapp' || t.channel === 'email');
  const suggested = tpls.find((t) => t.target === p.target && t.channel === (p.email ? 'email' : 'whatsapp')) || tpls[0];
  const tpl = tpls.find((t) => t.id === tplId) || suggested;
  const wa = intlNumber(p);

  useEffect(() => {
    if (!tpl) return;
    api(`/api/admin/prospects/${p.id}/render`, { method: 'POST', body: { templateId: tpl.id }, auth: true }).then(setMsg).catch(() => setMsg(null));
  }, [p.id, tpl?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = async (body) => onChange(await api(`/api/admin/prospects/${p.id}`, { method: 'PATCH', body, auth: true }));
  const log = async (channel, template = '') => onChange(await api(`/api/admin/prospects/${p.id}/log`, { method: 'POST', body: { channel, template }, auth: true }));

  function sendWhatsApp() {
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg?.body || '')}`, '_blank');
    log('whatsapp', tpl?.name);
  }
  async function sendEmail() {
    if (meta.smtp) {
      const r = await api('/api/admin/outreach/send', { method: 'POST', body: { ids: [p.id], templateId: tpl.id, force: true }, auth: true }).catch((e) => ({ error: e.message }));
      setInfo(r.error || (r.queued ? 'Queued. It goes out within a minute.' : 'Not sent: this lead is on the do-not-contact list or has no email.'));
    } else {
      window.location.href = `mailto:${p.email}?subject=${encodeURIComponent(msg?.subject || '')}&body=${encodeURIComponent(msg?.body || '')}`;
      log('email', tpl?.name);
    }
  }
  function makeOffer() {
    sessionStorage.setItem(PREFILL_KEY, JSON.stringify({
      title: `Offer for ${p.name}`, prospectId: p.id, currency: p.country === 'Bangladesh' ? 'BDT' : 'USD',
      client: { name: '', company: p.name, email: p.email || '', phone: wa ? `+${wa}` : p.phone || '', country: p.country || '' },
    }));
    patch({ status: 'offer' });
    navigate('/admin/offers?new=1');
  }

  return (
    <div className="grid gap-5 border-t border-line p-5 lg:grid-cols-2">
      <div className="space-y-3 text-sm">
        {!editing ? (
          <div className="space-y-1.5">
            {[['Email', p.email && <a className="text-primary" href={`mailto:${p.email}`}>{p.email}</a>, p.emailFrom === 'website' ? 'found on their website' : ''],
              ['Phone', p.phone && <a className="text-primary" href={`tel:${p.phone}`}>{p.phone}</a>],
              ['WhatsApp', p.whatsapp],
              ['Website', p.website && <a className="text-primary" href={p.website} target="_blank" rel="noreferrer">{p.website.replace(/^https?:\/\//, '')}</a>],
              ['Facebook', p.facebook && <a className="text-primary" href={p.facebook} target="_blank" rel="noreferrer">Open page</a>],
              ['Instagram', p.instagram && <a className="text-primary" href={p.instagram} target="_blank" rel="noreferrer">Open profile</a>],
              ['Address', p.address], ['Hours', p.openingHours], ['Local name', p.nameLocal],
              ['Selling', meta.targets.find((t) => t.id === p.target)?.label], ['Source', { osm: 'OpenStreetMap', csv: 'CSV import', manual: 'Added by hand' }[p.source] || p.source],
              ['Map', p.lat && <a className="text-primary" href={`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=18/${p.lat}/${p.lon}`} target="_blank" rel="noreferrer">See on map</a>],
            ].filter(([, v]) => v).map(([k, v, hint]) => (
              <div key={k} className="flex gap-3"><span className="w-24 shrink-0 text-muted">{k}</span><span className="min-w-0 break-words">{v}{hint && <span className="ml-1.5 text-xs text-muted">({hint})</span>}</span></div>
            ))}
            <button className="pt-1 text-xs font-medium text-primary" onClick={() => { setForm({ name: p.name, email: p.email || '', phone: p.phone || '', website: p.website || '', facebook: p.facebook || '' }); setEditing(true); }}>Edit details</button>
          </div>
        ) : (
          <div className="grid gap-2">
            {['name', 'email', 'phone', 'website', 'facebook'].map((k) => <Label key={k} label={k[0].toUpperCase() + k.slice(1)}><input className={inputCls} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></Label>)}
            <div className="flex gap-2"><Btn variant="primary" onClick={async () => { await patch(form); setEditing(false); }}>Save</Btn><Btn onClick={() => setEditing(false)}>Cancel</Btn></div>
          </div>
        )}

        <div className="rounded-xl bg-paper p-3.5">
          <div className="mb-1 font-medium">Score {p.score} / 100 · Grade {p.grade}</div>
          <div className="text-xs text-muted">{(p.reasons || []).join(' · ') || 'Little information yet.'}</div>
          {p.website && (
            <div className="mt-2 text-xs">
              {a.state === 'done' ? (
                a.ok ? (
                  <ul className="space-y-0.5">
                    <li>{a.https ? '✓' : '✗'} Secure (https)</li>
                    <li>{a.viewport ? '✓' : '✗'} Mobile-friendly</li>
                    <li>{a.loadMs <= 4000 ? '✓' : '✗'} Loads in {(a.loadMs / 1000).toFixed(1)}s</li>
                    {a.year && <li>{a.year >= new Date().getFullYear() - 2 ? '✓' : '✗'} Last copyright year {a.year}</li>}
                    {a.builder && <li>• Built with {a.builder}</li>}
                  </ul>
                ) : <span className="text-red-600">Website does not open{a.error ? ` (${a.error})` : a.status ? ` (error ${a.status})` : ''}.</span>
              ) : <span className="text-muted">Checking the website…</span>}
            </div>
          )}
        </div>

        <div>
          <div className="mb-1.5 font-medium">Status</div>
          <div className="flex flex-wrap gap-1.5">{meta.statuses.map(([id, l]) => <button key={id} onClick={() => patch({ status: id })} className={`rounded-full px-3 py-1.5 text-xs font-medium ${p.status === id ? 'bg-ink text-white' : 'border border-line hover:border-ink/30'}`}>{l}</button>)}</div>
        </div>
        <div>
          <div className="mb-1.5 font-medium">Notes</div>
          <textarea className={`${inputCls} min-h-20`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What they said, when to follow up…" />
          {notes !== (p.notes || '') && <Btn variant="primary" className="mt-2" onClick={() => patch({ notes })}>Save notes</Btn>}
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <div className="rounded-xl border border-line p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-medium">Message</span>
            <select className={`${inputCls} w-auto py-1.5 text-xs`} value={tpl?.id || ''} onChange={(e) => setTplId(e.target.value)}>
              {tpls.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          {msg ? <>
            {msg.subject && <div className="mb-1 text-xs"><span className="text-muted">Subject:</span> {msg.subject}</div>}
            <div className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg bg-paper p-3 text-xs leading-relaxed">{msg.body}</div>
          </> : <div className="text-xs text-muted">No template. Add one under “Messages & email”.</div>}
          {msg?.suppressed && <p className="mt-2 text-xs text-red-600">This lead asked not to be contacted.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {wa && <Btn icon="whatsapp" disabled={msg?.suppressed} onClick={sendWhatsApp}>WhatsApp</Btn>}
            {p.email && tpl?.channel === 'email' && <Btn icon="mail" disabled={msg?.suppressed} onClick={sendEmail}>{meta.smtp ? 'Send email' : 'Open in email app'}</Btn>}
            {p.phone && <a href={`tel:${p.phone}`} onClick={() => log('call')}><Btn icon="phone">Call</Btn></a>}
            {p.facebook && <a href={p.facebook} target="_blank" rel="noreferrer" onClick={() => log('messenger')}><Btn icon="facebook">Facebook</Btn></a>}
          </div>
          {info && <p className="mt-2 text-xs text-blue-800">{info}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {allowed('offers') && <Btn icon="tag" onClick={makeOffer}>Make an offer</Btn>}
          {allowed('leads') && !p.enquiryId && <Btn icon="inbox" onClick={async () => onChange(await api(`/api/admin/prospects/${p.id}/to-enquiry`, { method: 'POST', auth: true }))}>Move to Enquiries</Btn>}
          {p.enquiryId && <span className="self-center text-xs text-green-700">✓ In Enquiries</span>}
          <span className="flex-1" />
          <Btn variant="danger" icon="trash" onClick={async () => { if (confirm('Delete this lead?')) { await api(`/api/admin/prospects/${p.id}`, { method: 'DELETE', auth: true }); onRemove(); } }} />
        </div>
        {(p.history || []).length > 0 && (
          <div>
            <div className="mb-1.5 font-medium">History</div>
            <ul className="space-y-1 text-xs">
              {p.history.map((h, i) => <li key={i} className="flex gap-2"><span className="w-28 shrink-0 text-muted">{new Date(h.at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span><span className={h.ok === false ? 'text-red-600' : ''}>{h.channel}{h.template ? ` · ${h.template}` : ''}{h.by ? ` · ${h.by}` : ''}{h.error ? ` · failed: ${h.error}` : ''}</span></li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Find */
function FindLeads({ meta, onAdded, showLeads }) {
  const bd = meta.countries[0];
  const [q, setQ] = useState({ country: bd.name, city: bd.cities[0], category: 'restaurants', target: 'website', radiusKm: 8, max: 300, onlyContactable: true });
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [save, setSave] = useState(false);
  const [cities, setCities] = useState(bd.cities.slice(0, 6).join(', '));
  const [searches, setSearches] = useState([]);
  const country = meta.countries.find((c) => c.name === q.country);
  const loadSearches = () => api('/api/admin/prospects/searches', { auth: true }).then(setSearches).catch(() => {});
  useEffect(() => { loadSearches(); }, []);

  const setCountry = (name) => {
    const c = meta.countries.find((x) => x.name === name);
    setQ({ ...q, country: name, city: c?.cities[0] || '' });
    setCities((c?.cities || []).slice(0, 6).join(', '));
  };

  async function search() {
    setBusy(true); setRes(null);
    try {
      const r = await api('/api/admin/prospects/search', { method: 'POST', body: q, auth: true });
      setRes(r);
      if (save) {
        const cat = meta.categories.find((c) => c.id === q.category)?.label;
        const list = cities.split(',').map((c) => c.trim()).filter(Boolean);
        // The city just searched goes last so tomorrow starts with the next one.
        const order = [...list.filter((c) => c.toLowerCase() !== q.city.toLowerCase()), q.city];
        await api('/api/admin/prospects/searches', { method: 'POST', body: { ...q, name: `${cat} · ${q.country}`, cities: order, auto: true }, auth: true });
        setSave(false);
        loadSearches();
      }
      onAdded();
    } catch (e) {
      setRes({ error: e.message });
    } finally {
      setBusy(false);
    }
  }
  async function runSaved(s) {
    setBusy(true); setRes(null);
    try { setRes(await api(`/api/admin/prospects/searches/${s.id}/run`, { method: 'POST', auth: true })); onAdded(); loadSearches(); } catch (e) { setRes({ error: e.message }); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Label label="Country">
            <select className={inputCls} value={q.country} onChange={(e) => setCountry(e.target.value)}>{meta.countries.map((c) => <option key={c.code}>{c.name}</option>)}</select>
          </Label>
          <Label label="City or area" hint="Pick one or type any town or area">
            <input className={inputCls} list="lf-cities" value={q.city} onChange={(e) => setQ({ ...q, city: e.target.value })} />
            <datalist id="lf-cities">{(country?.cities || []).map((c) => <option key={c} value={c} />)}</datalist>
          </Label>
          <Label label="Type of business">
            <select className={inputCls} value={q.category} onChange={(e) => setQ({ ...q, category: e.target.value })}>{meta.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
          </Label>
          <Label label="What you want to sell" hint={meta.targets.find((t) => t.id === q.target)?.hint}>
            <select className={inputCls} value={q.target} onChange={(e) => setQ({ ...q, target: e.target.value })}>{meta.targets.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
          </Label>
          <Label label={`Distance from the centre: ${q.radiusKm} km`}>
            <input type="range" min="1" max="30" value={q.radiusKm} onChange={(e) => setQ({ ...q, radiusKm: Number(e.target.value) })} className="w-full" />
          </Label>
          <Label label="Most new leads per search">
            <input type="number" min="10" max="2000" className={inputCls} value={q.max} onChange={(e) => setQ({ ...q, max: Number(e.target.value) })} />
          </Label>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={q.onlyContactable} onChange={(e) => setQ({ ...q, onlyContactable: e.target.checked })} />Only businesses with a phone, email, website or Facebook page</label>
        <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} />Save this search and run it by itself every day, one city per day</label>
        {save && <Label label="Cities to go through" hint="Separated by commas. One city per day, then it starts again."><input className={`${inputCls} mt-1`} value={cities} onChange={(e) => setCities(e.target.value)} /></Label>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Btn variant="gradient" icon="search" disabled={busy} onClick={search}>{busy ? 'Searching the map… (up to a minute)' : 'Search now'}</Btn>
          {res && !res.error && <span className="text-sm"><b>{res.added}</b> new leads added · {res.found} businesses on the map, {res.contactable} with contact details, {res.duplicates} already in your list. <button className="font-medium text-primary" onClick={showLeads}>See leads →</button></span>}
          {res?.error && <span className="text-sm text-red-600">{res.error}</span>}
        </div>
      </Card>

      {searches.length > 0 && (
        <Card>
          <h2 className="mb-3 font-semibold">Saved searches</h2>
          <div className="space-y-2">
            {searches.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3 text-sm">
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{s.name} <span className="font-normal text-muted">· {meta.targets.find((t) => t.id === s.target)?.label}</span></div>
                  <div className="truncate text-xs text-muted">Next city: {s.cities[(s.cityIndex || 0) % s.cities.length]} · {s.cities.length} cities · {s.lastRunAt ? `last run ${new Date(s.lastRunAt).toLocaleString()}${s.lastResult ? (s.lastResult.error ? ` (failed: ${s.lastResult.error})` : ` (${s.lastResult.city}: +${s.lastResult.added})`) : ''}` : 'not run yet'}</div>
                </div>
                <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={s.auto} onChange={async (e) => { await api(`/api/admin/prospects/searches/${s.id}`, { method: 'PATCH', body: { auto: e.target.checked }, auth: true }); loadSearches(); }} />Daily</label>
                <Btn disabled={busy} onClick={() => runSaved(s)}>Run now</Btn>
                <Btn variant="ghost" icon="trash" onClick={async () => { if (confirm('Delete this saved search? Its leads stay.')) { await api(`/api/admin/prospects/searches/${s.id}`, { method: 'DELETE', auth: true }); loadSearches(); } }} />
              </div>
            ))}
          </div>
        </Card>
      )}

      <ImportCsv meta={meta} onAdded={onAdded} />

      <Card className="bg-paper text-sm text-ink/80">
        <h2 className="mb-2 font-semibold">Where the leads come from</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><b>OpenStreetMap</b>: a free, public map of businesses. Their websites are then checked for problems, emails and social links. Big cities give the most results. In Bangladesh many shops are on the map without a phone number, so results there are smaller than in the UK, UAE or US.</li>
          <li><b>Your own lists</b>: export from Google Maps tools, Facebook groups, LinkedIn, trade fairs or business directories into a CSV file and import it below. These usually have more phone numbers.</li>
          <li>Facebook and Google cannot be scraped automatically: it breaks their rules and gets your accounts and server blocked. Open a lead's Facebook page from the lead with one click instead.</li>
          <li>To get 100+ new leads every day, save a few searches (different categories) with many cities each. Every search goes to the next city once a day.</li>
        </ul>
      </Card>
    </div>
  );
}

/** Simple CSV reader (quoted fields, commas, new lines). */
function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',' || ch === ';' || ch === '\t') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}
const FIELD_NAMES = {
  name: /^(name|business|business name|company|company name|title|organization|organisation|place)$/i,
  email: /e-?mail/i, phone: /phone|mobile|tel|contact number|number/i, whatsapp: /whatsapp/i, website: /website|web|url|site|domain/i,
  facebook: /facebook|fb/i, instagram: /instagram|insta/i, city: /^(city|town|location|area)$/i, country: /country/i, address: /address|street/i, notes: /note|comment|description/i,
};

function ImportCsv({ meta, onAdded }) {
  const [rows, setRows] = useState(null);
  const [map, setMap] = useState({});
  const [opt, setOpt] = useState({ category: 'companies', target: 'website', country: 'Bangladesh', city: '' });
  const [res, setRes] = useState(null);

  function onFile(file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      const all = parseCsv(String(r.result).replace(/^\uFEFF/, ''));
      const head = all[0] || [];
      const m = {};
      for (const [field, re] of Object.entries(FIELD_NAMES)) {
        const i = head.findIndex((h, idx) => re.test(h.trim()) && !Object.values(m).includes(idx));
        if (i >= 0) m[field] = i;
      }
      setMap(m); setRows(all); setRes(null);
    };
    r.readAsText(file);
  }
  async function doImport() {
    const body = rows.slice(1).map((r) => Object.fromEntries(Object.entries(map).filter(([, i]) => i !== '' && i != null).map(([k, i]) => [k, r[i] || ''])));
    setRes(await api('/api/admin/prospects/import', { method: 'POST', body: { rows: body, ...opt }, auth: true }).catch((e) => ({ error: e.message })));
    onAdded();
  }

  return (
    <Card>
      <h2 className="font-semibold">Import a list (CSV)</h2>
      <p className="mt-1 text-sm text-muted">Any spreadsheet saved as CSV. Columns like name, email, phone, website, Facebook and city are matched for you. Duplicates and do-not-contact entries are skipped.</p>
      <input type="file" accept=".csv,text/csv" className="mt-3 text-sm" onChange={(e) => onFile(e.target.files?.[0])} />
      {rows && (
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Object.keys(FIELD_NAMES).map((k) => (
              <Label key={k} label={k[0].toUpperCase() + k.slice(1)}>
                <select className={inputCls} value={map[k] ?? ''} onChange={(e) => setMap({ ...map, [k]: e.target.value === '' ? undefined : Number(e.target.value) })}>
                  <option value="">—</option>{rows[0].map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
                </select>
              </Label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <Label label="Category"><select className={inputCls} value={opt.category} onChange={(e) => setOpt({ ...opt, category: e.target.value })}>{meta.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></Label>
            <Label label="Sell"><select className={inputCls} value={opt.target} onChange={(e) => setOpt({ ...opt, target: e.target.value })}>{meta.targets.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></Label>
            <Label label="Country (if not in file)"><select className={inputCls} value={opt.country} onChange={(e) => setOpt({ ...opt, country: e.target.value })}>{meta.countries.map((c) => <option key={c.code}>{c.name}</option>)}</select></Label>
            <Label label="City (if not in file)"><input className={inputCls} value={opt.city} onChange={(e) => setOpt({ ...opt, city: e.target.value })} /></Label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Btn variant="primary" icon="upload" disabled={map.name == null} onClick={doImport}>Import {rows.length - 1} rows</Btn>
            {map.name == null && <span className="text-sm text-amber-700">Pick which column is the name.</span>}
            {res && (res.error ? <span className="text-sm text-red-600">{res.error}</span> : <span className="text-sm"><b>{res.added}</b> added · {res.duplicates} duplicates · {res.skipped} without name or contact</span>)}
          </div>
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ Messages & email */
const PLACEHOLDERS = ['name', 'city', 'category', 'website', 'issue', 'pricing', 'sender', 'company', 'phone', 'siteUrl'];
function Messages({ outreach, setOutreach, reload }) {
  const [s, setS] = useState(outreach?.settings);
  const [tpls, setTpls] = useState(outreach?.templates || []);
  const [open, setOpen] = useState(null);
  const [saved, setSaved] = useState('');
  const [testTo, setTestTo] = useState('');
  const [testRes, setTestRes] = useState('');
  useEffect(() => { setS(outreach?.settings); setTpls(outreach?.templates || []); }, [outreach]);
  if (!outreach || !s) return <Card className="text-sm text-muted">Loading…</Card>;

  async function saveAll() {
    const r = await api('/api/admin/outreach', { method: 'PUT', body: { settings: s, templates: tpls }, auth: true });
    setOutreach({ ...outreach, ...r });
    setSaved('Saved'); setTimeout(() => setSaved(''), 1500);
    reload();
  }
  const setT = (i, k, v) => setTpls(tpls.map((t, j) => (j === i ? { ...t, [k]: v } : t)));

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold">Email sending</h2>
            {outreach.smtp
              ? <p className="mt-1 text-sm text-green-700">✓ Ready. Emails go out from {outreach.smtpFrom}. {outreach.sentToday} sent today, {outreach.queue} waiting.</p>
              : <p className="mt-1 max-w-2xl text-sm text-muted">Not set up yet. Until then, “Open in email app” fills in the message in your own email app. To send from the dashboard, add your email account to the server <code className="rounded bg-paper px-1">.env</code> file: <code className="rounded bg-paper px-1">SMTP_HOST</code>, <code className="rounded bg-paper px-1">SMTP_PORT</code>, <code className="rounded bg-paper px-1">SMTP_USER</code>, <code className="rounded bg-paper px-1">SMTP_PASS</code>, <code className="rounded bg-paper px-1">SMTP_FROM</code>. Use an address on your own domain (for example from Hostinger email), not Gmail, for cold emails.</p>}
          </div>
          {outreach.queue > 0 && <Btn onClick={async () => { await api('/api/admin/outreach/clear-queue', { method: 'POST', auth: true }); reload(); }}>Stop and clear queue</Btn>}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Label label="Sender name" hint="Shown as the sender and in {{sender}}"><input className={inputCls} value={s.senderName} onChange={(e) => setS({ ...s, senderName: e.target.value })} placeholder="Sajidul Islam, Q1 Solution" /></Label>
          <Label label="Replies go to"><input className={inputCls} value={s.replyTo} onChange={(e) => setS({ ...s, replyTo: e.target.value })} placeholder="sales@yourdomain.com" /></Label>
          <Label label="Website address" hint="For {{siteUrl}} and the unsubscribe link"><input className={inputCls} value={s.siteUrl} onChange={(e) => setS({ ...s, siteUrl: e.target.value })} placeholder="https://qonesolution.com" /></Label>
          <Label label="Most emails per day" hint="Start with 30–50 so your address is not marked as spam"><input type="number" min="1" max="500" className={inputCls} value={s.dailyCap} onChange={(e) => setS({ ...s, dailyCap: Number(e.target.value) })} /></Label>
          <Label label="Seconds between emails"><input type="number" min="10" max="600" className={inputCls} value={s.delaySec} onChange={(e) => setS({ ...s, delaySec: Number(e.target.value) })} /></Label>
          {outreach.smtp && (
            <Label label="Send a test to yourself">
              <div className="flex gap-2"><input className={inputCls} value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="you@example.com" /><Btn onClick={async () => { const r = await api('/api/admin/outreach/test', { method: 'POST', body: { to: testTo }, auth: true }).catch((e) => ({ error: e.message })); setTestRes(r.error || 'Sent. Check your inbox.'); }}>Test</Btn></div>
              {testRes && <span className="mt-1 block text-xs text-muted">{testRes}</span>}
            </Label>
          )}
        </div>
        <p className="mt-3 text-xs text-muted">Every email has a one-click unsubscribe line. People who unsubscribe or are marked “Do not contact” never get another email.</p>
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="font-semibold">Message templates</h2><p className="text-sm text-muted">Placeholders: {PLACEHOLDERS.map((p) => <code key={p} className="mr-1 rounded bg-paper px-1 text-xs">{`{{${p}}}`}</code>)}</p></div>
          <div className="flex gap-2">
            <Btn onClick={async () => { if (confirm('Replace all templates with the ready-made ones?')) { const r = await api('/api/admin/outreach/reset-templates', { method: 'POST', auth: true }); setTpls(r.templates); } }}>Reset to ready-made</Btn>
            <Btn icon="plus" onClick={() => { setTpls([...tpls, { id: Math.random().toString(36).slice(2, 8), name: 'New template', channel: 'email', target: 'website', subject: '', body: '' }]); setOpen(tpls.length); }}>Template</Btn>
          </div>
        </div>
        <div className="space-y-2">
          {tpls.map((t, i) => (
            <div key={t.id} className="rounded-xl border border-line">
              <button className="flex w-full items-center gap-3 p-3 text-left text-sm" onClick={() => setOpen(open === i ? null : i)}>
                <Icon name={t.channel === 'whatsapp' ? 'whatsapp' : 'mail'} className="size-4 text-primary" /><span className="flex-1 font-medium">{t.name}</span><Icon name="chevronDown" className="size-4 text-muted" />
              </button>
              {open === i && (
                <div className="grid gap-3 border-t border-line p-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Label label="Name"><input className={inputCls} value={t.name} onChange={(e) => setT(i, 'name', e.target.value)} /></Label>
                    <Label label="Channel"><select className={inputCls} value={t.channel} onChange={(e) => setT(i, 'channel', e.target.value)}><option value="email">Email</option><option value="whatsapp">WhatsApp</option></select></Label>
                    <Label label="For selling"><select className={inputCls} value={t.target} onChange={(e) => setT(i, 'target', e.target.value)}><option value="website">New website</option><option value="redesign">Website redesign</option><option value="app">Mobile app</option><option value="ai">AI chatbot</option></select></Label>
                  </div>
                  {t.channel === 'email' && <Label label="Subject"><input className={inputCls} value={t.subject} onChange={(e) => setT(i, 'subject', e.target.value)} /></Label>}
                  <Label label="Message"><textarea className={`${inputCls} min-h-48 font-mono text-xs`} value={t.body} onChange={(e) => setT(i, 'body', e.target.value)} /></Label>
                  <div><Btn variant="danger" icon="trash" onClick={() => { setTpls(tpls.filter((_, j) => j !== i)); setOpen(null); }}>Delete template</Btn></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
      <div className="flex items-center justify-end gap-3">{saved && <span className="text-sm text-green-700">{saved}</span>}<Btn variant="primary" onClick={saveAll}>Save settings & templates</Btn></div>
    </div>
  );
}

/* ------------------------------------------------------------------ Do not contact */
function DoNotContact() {
  const [v, setV] = useState(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { api('/api/admin/outreach/suppression', { auth: true }).then((r) => setV({ emails: r.emails.join('\n'), phones: r.phones.join('\n') })); }, []);
  if (!v) return <Card className="text-sm text-muted">Loading…</Card>;
  async function save() {
    const r = await api('/api/admin/outreach/suppression', { method: 'PUT', body: { emails: v.emails.split(/\s+/), phones: v.phones.split(/\s+/) }, auth: true });
    setV({ emails: r.emails.join('\n'), phones: r.phones.join('\n') });
    setSaved(true); setTimeout(() => setSaved(false), 1500);
  }
  return (
    <Card>
      <h2 className="font-semibold">Do not contact</h2>
      <p className="mt-1 text-sm text-muted">People on this list are never emailed and never added again by a search or import. Unsubscribes are added here by themselves.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Label label="Emails (one per line)"><textarea className={`${inputCls} min-h-48 font-mono text-xs`} value={v.emails} onChange={(e) => setV({ ...v, emails: e.target.value })} /></Label>
        <Label label="Phone numbers (one per line)"><textarea className={`${inputCls} min-h-48 font-mono text-xs`} value={v.phones} onChange={(e) => setV({ ...v, phones: e.target.value })} /></Label>
      </div>
      <div className="mt-3 flex items-center justify-end gap-3">{saved && <span className="text-sm text-green-700">Saved</span>}<Btn variant="primary" onClick={save}>Save list</Btn></div>
    </Card>
  );
}
