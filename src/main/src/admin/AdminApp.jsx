import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { api, download, getToken, setToken } from '../lib/api.js';
import { useContent } from '../lib/content.jsx';
import { Btn, Card, CollectionEditor, ObjectEditor, PageHeader, SaveBar, useDraft } from './editors.jsx';
import { inputCls, SchemaForm, Toggle } from './fields.jsx';
import * as S from './schemas.js';
import { Offers } from './offers.jsx';
import { LeadFinder } from './prospects.jsx';
import { PortfolioAdmin } from './portfolio.jsx';
import { Login, MeContext, MyAccount, RoleBadge, TeamAccounts, useCan, useMe } from './accounts.jsx';

/* ------------------------------------------------------------------ Navigation */
// Which access area (server/permissions.js) each dashboard page needs. Pages not listed are open to everyone signed in.
const PAGE_AREA = {
  leads: 'leads', prospects: 'prospects', offers: 'offers', hero: 'home', sections: 'home', showreel: 'home', 'ai-demo': 'home', solutions: 'home', why: 'home', tech: 'home',
  services: 'catalog', products: 'catalog', 'case-studies': 'work', portfolio: 'work', clients: 'work', testimonials: 'work',
  pricing: 'pricing', faqs: 'pricing', about: 'company', film: 'company', team: 'company', hire: 'company', careers: 'company', pages: 'company',
  media: 'media', settings: 'settings', users: 'users',
};

const NAV = [
  { group: '', items: [['', 'Overview', 'home']] },
  { group: 'Sales', items: [['leads', 'Enquiries', 'inbox'], ['prospects', 'Lead finder', 'search'], ['offers', 'Custom offers', 'tag']] },
  { group: 'Home page', items: [['hero', 'Hero', 'sparkles'], ['sections', 'Sections & order', 'grid'], ['showreel', 'Showreel video', 'sparkles'], ['ai-demo', 'AI chat demo', 'bot'], ['solutions', 'Solution finder', 'help'], ['why', 'Why us & process', 'check'], ['tech', 'Tech stack', 'cpu']] },
  { group: 'Content', items: [['case-studies', 'Case studies', 'file'], ['services', 'Services', 'layers'], ['products', 'Products', 'cart'], ['portfolio', 'Portfolio', 'briefcase'], ['clients', 'Client logos', 'star'], ['testimonials', 'Testimonials', 'quote'], ['pricing', 'Pricing', 'tag'], ['faqs', 'FAQ', 'help']] },
  { group: 'Company', items: [['about', 'About & founder', 'info'], ['film', 'About film (video)', 'sparkles'], ['team', 'Team', 'users'], ['hire', 'Hire Us page', 'rocket'], ['careers', 'Careers', 'briefcase'], ['pages', 'Legal pages', 'file']] },
  { group: 'System', items: [['media', 'Media library', 'image'], ['settings', 'Settings', 'settings'], ['users', 'Team accounts', 'users'], ['account', 'My account', 'lock']] },
];

function Sidebar({ newLeads, onLogout, open, setOpen }) {
  const { content } = useContent();
  const me = useMe();
  const allowed = useCan();
  const nav = NAV.map((g) => ({ ...g, items: g.items.filter(([to]) => !PAGE_AREA[to] || allowed(PAGE_AREA[to])) })).filter((g) => g.items.length);
  return (
    <>
      <div className={`fixed inset-0 z-40 bg-ink/40 lg:hidden ${open ? '' : 'hidden'}`} onClick={() => setOpen(false)} />
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
          <span className="grid size-8 place-items-center rounded-lg bg-brand text-white"><Icon name="grid" className="size-4" /></span>
          <div className="min-w-0"><div className="truncate text-sm font-semibold">{content.settings.brandName}</div><div className="text-xs text-muted">Dashboard</div></div>
        </div>
        <nav className="flex-1 space-y-5 overflow-y-auto p-3">
          {nav.map((g) => (
            <div key={g.group}>
              {g.group && <div className="px-3 pb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">{g.group}</div>}
              {g.items.map(([to, label, icon]) => (
                <NavLink key={to} to={`/admin/${to}`} end={to === ''} onClick={() => setOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${isActive ? 'bg-ink text-white' : 'text-ink/75 hover:bg-paper hover:text-ink'}`}>
                  <Icon name={icon} className="size-4" /><span className="flex-1">{label}</span>
                  {to === 'leads' && newLeads > 0 && <span className="rounded-full bg-brand px-2 text-xs font-medium text-white">{newLeads}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="space-y-1 border-t border-line p-3">
          <NavLink to="/admin/account" onClick={() => setOpen(false)} className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-paper">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{(me.name || '?')[0].toUpperCase()}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{me.name}</span><span className="block truncate text-xs text-muted">{me.email}</span></span>
            <RoleBadge role={me.role} />
          </NavLink>
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-paper"><Icon name="external" className="size-4" />Open website</a>
          <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-paper"><Icon name="logout" className="size-4" />Sign out</button>
        </div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ Overview */
function launchChecklist(c) {
  const s = c.settings;
  return [
    ['Logo added (Settings → Brand, or public/brand/logo.png)', Boolean(s.logo)],
    ['Real email address', s.email !== 'hello@qonesolution.com'],
    ['Real phone number', ![s.phone, ...(s.phones || []).map((p) => p.number)].some((n) => (n || '').includes('1700-000000'))],
    ['Messenger link (Facebook page)', Boolean(s.messenger) && !/^https?:\/\/m\.me\/?$/.test(s.messenger.trim())],
    ['Real WhatsApp number', (s.phones || []).some((p) => p.whatsapp) || s.whatsapp !== '8801700000000'],
    ['Full office addresses', !(s.offices || []).some((o) => ['Dhaka, Bangladesh', 'Narayanganj, Bangladesh', 'South Korea'].includes(o.address))],
    ['Real testimonials (names)', !c.testimonials.some((t) => t.name === 'Client name' && t.visible !== false)],
    ['Team members', !c.team.some((m) => /^team member$/i.test(m.name) && m.visible !== false)],
    ['Founder name', !/^founder name$/i.test(c.about.founder?.name || '')],
    ['Sample portfolio projects replaced with real work', !(c.projects || []).some((x) => x.visible !== false && x.sample)],
    ['Sample case studies replaced with real stories', !(c.caseStudies || []).some((x) => x.visible !== false && x.sample)],
    ['Case study quotes (client names)', !(c.caseStudies || []).some((x) => x.visible !== false && x.testimonial?.name === 'Client name')],
    ['Portfolio screenshots (optional)', c.projects.filter((p) => p.visible !== false).every((p) => p.image)],
    ['Client logos', c.clients.filter((x) => x.visible !== false).every((x) => x.logo)],
  ];
}

function Overview({ leads }) {
  const { content } = useContent();
  const me = useMe();
  const allowed = useCan();
  const vis = (l) => l.filter((x) => x.visible !== false).length;
  const stats = [
    ['New enquiries', leads.filter((l) => l.status === 'new').length, 'inbox', '/admin/leads', 'leads'],
    ['Services', vis(content.services), 'layers', '/admin/services', 'catalog'],
    ['Products', vis(content.products), 'cart', '/admin/products', 'catalog'],
    ['Projects', vis(content.projects), 'briefcase', '/admin/portfolio', 'work'],
  ].filter((x) => allowed(x[4]));
  const checks = launchChecklist(content);
  const done = checks.filter(([, ok]) => ok).length;
  const week = leads.filter((l) => Date.now() - new Date(l.createdAt) < 7 * 864e5).length;
  return (
    <div>
      <PageHeader title={`Welcome back, ${me.name.split(' ')[0]} 👋`} subtitle="The parts of the website your account can change are in the menu. Changes go live as soon as you save.">
        <a href="/" target="_blank" rel="noreferrer"><Btn icon="external">Open website</Btn></a>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, n, icon, to]) => (
          <Link key={label} to={to} className="rounded-2xl border border-line bg-white p-5 transition hover:shadow-md">
            <div className="flex items-center justify-between text-muted"><span className="text-sm">{label}</span><Icon name={icon} className="size-5" /></div>
            <div className="mt-3 text-3xl font-semibold">{n}</div>
          </Link>
        ))}
      </div>
      <div className={`mt-6 grid gap-6 ${allowed('leads') ? 'lg:grid-cols-[1.3fr_1fr]' : ''}`}>
        {allowed('leads') && <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Latest enquiries</h2>
            <span className="text-sm text-muted">{week} this week</span>
          </div>
          {leads.length === 0 && <p className="text-sm text-muted">No enquiries yet. Messages from the contact forms appear here.</p>}
          <div className="divide-y divide-line">
            {leads.slice(0, 6).map((l) => (
              <Link key={l.id} to="/admin/leads" className="flex items-center gap-3 py-3">
                <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{(l.name || '?')[0].toUpperCase()}</span>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{l.name} <span className="font-normal text-muted">· {l.service || 'General'}</span></div><div className="truncate text-xs text-muted">{l.message}</div></div>
                <StatusPill status={l.status} />
              </Link>
            ))}
          </div>
        </Card>}
        <Card>
          <h2 className="font-semibold">Before you launch</h2>
          <p className="mt-1 text-sm text-muted">{done} of {checks.length} done. These still show demo content.</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper"><div className="h-full bg-brand transition-all" style={{ width: `${(done / checks.length) * 100}%` }} /></div>
          <ul className="mt-4 space-y-2">
            {checks.map(([label, ok]) => (
              <li key={label} className="flex items-center gap-2.5 text-sm">
                <span className={`grid size-5 place-items-center rounded-full ${ok ? 'bg-green-500 text-white' : 'border border-line'}`}>{ok && <Icon name="check" className="size-3" strokeWidth={3} />}</span>
                <span className={ok ? 'text-muted line-through' : ''}>{label}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Leads */
const STATUSES = [['new', 'New', 'bg-blue-500/10 text-blue-700'], ['contacted', 'Contacted', 'bg-amber-500/10 text-amber-700'], ['proposal', 'Proposal sent', 'bg-violet-500/10 text-violet-700'], ['won', 'Won', 'bg-green-500/10 text-green-700'], ['lost', 'Lost', 'bg-ink/5 text-muted']];
function StatusPill({ status }) {
  const s = STATUSES.find((x) => x[0] === status) || STATUSES[0];
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s[2]}`}>{s[1]}</span>;
}

function Leads({ leads, setLeads }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const list = leads.filter((l) => (filter === 'all' || l.status === filter) && (!q || JSON.stringify(l).toLowerCase().includes(q.toLowerCase())));

  async function update(id, body) {
    const r = await api(`/api/admin/leads/${id}`, { method: 'PATCH', body, auth: true });
    setLeads((ls) => ls.map((l) => (l.id === id ? r : l)));
  }
  async function remove(id) {
    if (!confirm('Delete this enquiry?')) return;
    await api(`/api/admin/leads/${id}`, { method: 'DELETE', auth: true });
    setLeads((ls) => ls.filter((l) => l.id !== id));
  }

  return (
    <div>
      <PageHeader title="Enquiries" subtitle="Every message from the website's contact forms. Track each one until it is won or lost.">
        <Btn icon="download" onClick={() => download('/api/admin/leads.csv', 'enquiries.csv')}>Export CSV</Btn>
      </PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[['all', 'All'], ...STATUSES].map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-3.5 py-1.5 text-sm transition ${filter === k ? 'bg-ink text-white' : 'border border-line bg-white'}`}>
            {label} <span className="opacity-60">{k === 'all' ? leads.length : leads.filter((l) => l.status === k).length}</span>
          </button>
        ))}
        <input className="ml-auto w-full max-w-xs rounded-xl border border-line bg-white px-3.5 py-2 text-sm outline-none focus:border-primary" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="space-y-2">
        {list.length === 0 && <Card className="text-center text-sm text-muted">No enquiries here.</Card>}
        {list.map((l) => {
          const open = openId === l.id;
          return (
            <div key={l.id} className={`rounded-2xl border bg-white ${open ? 'border-primary/40 shadow-lg' : 'border-line'}`}>
              <button className="flex w-full items-center gap-4 p-4 text-left" onClick={() => setOpenId(open ? null : l.id)}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary">{(l.name || '?')[0].toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{l.name}{l.company && <span className="font-normal text-muted"> · {l.company}</span>}</div>
                  <div className="truncate text-sm text-muted">{l.service || 'General'}{l.plan && ` · ${l.plan}`} — {l.message}</div>
                </div>
                <span className="hidden text-xs text-muted sm:block">{new Date(l.createdAt).toLocaleString()}</span>
                <StatusPill status={l.status} />
              </button>
              {open && (
                <div className="grid gap-5 border-t border-line p-5 md:grid-cols-2">
                  <div className="space-y-2 text-sm">
                    {[['Email', l.email && <a className="text-primary" href={`mailto:${l.email}`}>{l.email}</a>], ['Phone', l.phone && <a className="text-primary" href={`tel:${l.phone}`}>{l.phone}</a>], ['Company', l.company], ['Service', l.service], ['Package', l.plan], ['Budget', l.budget], ['From page', l.page], ['Source', l.source]].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="flex gap-3"><span className="w-24 shrink-0 text-muted">{k}</span><span className="min-w-0 break-words">{v}</span></div>
                    ))}
                    <div className="mt-3 whitespace-pre-wrap rounded-xl bg-paper p-4">{l.message}</div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {l.phone && <a href={`https://wa.me/${l.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><Btn icon="whatsapp">WhatsApp</Btn></a>}
                      {l.email && <a href={`mailto:${l.email}?subject=${encodeURIComponent('Re: your enquiry')}`}><Btn icon="mail">Reply by email</Btn></a>}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="mb-1.5 text-sm font-medium">Status</div>
                      <div className="flex flex-wrap gap-1.5">
                        {STATUSES.map(([k, label]) => <button key={k} onClick={() => update(l.id, { status: k })} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${l.status === k ? 'bg-ink text-white' : 'border border-line hover:border-ink/30'}`}>{label}</button>)}
                      </div>
                    </div>
                    <NotesBox lead={l} onSave={(notes) => update(l.id, { notes })} />
                    <Btn variant="danger" icon="trash" onClick={() => remove(l.id)}>Delete</Btn>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NotesBox({ lead, onSave }) {
  const [v, setV] = useState(lead.notes || '');
  return (
    <div>
      <div className="mb-1.5 text-sm font-medium">Internal notes</div>
      <textarea className={`${inputCls} min-h-28`} value={v} onChange={(e) => setV(e.target.value)} placeholder="Call summary, next step…" />
      {v !== (lead.notes || '') && <Btn variant="primary" className="mt-2" onClick={() => onSave(v)}>Save notes</Btn>}
    </div>
  );
}

/* ------------------------------------------------------------------ Home sections */
const SECTION_NAMES = { clients: 'Client logos', showreel: 'Showreel (animated video)', services: 'Services', ai: 'AI showcase (chat demo)', products: 'Products', solutions: 'Solution finder', work: 'Portfolio carousel', demos: 'Live demo websites', casestudy: 'Case study preview', about: 'About us (short)', founder: 'Founder message', why: 'Why us', process: 'How we work', testimonials: 'Testimonials', tech: 'Tech stack', pricing: 'Pricing preview', faq: 'FAQ', cta: 'Call to action banner', contact: 'Contact form' };

function SectionsEditor() {
  const d = useDraft('sections');
  const [open, setOpen] = useState(null);
  const list = d.draft;
  const set = (i, v) => d.setDraft(list.map((x, j) => (j === i ? v : x)));
  const move = (i, dir) => { const j = i + dir; if (j < 0 || j >= list.length) return; const n = [...list]; [n[i], n[j]] = [n[j], n[i]]; d.setDraft(n); };
  return (
    <div>
      <PageHeader title="Home page sections" subtitle="Change the order of the home page, hide sections, and edit each section's heading. The hero always comes first.">
        <a href="/" target="_blank" rel="noreferrer"><Btn icon="external">View home page</Btn></a>
        <Btn variant="ghost" onClick={d.resetDefault}>Reset to demo</Btn>
      </PageHeader>
      <div className="space-y-2">
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-line bg-white/50 p-4 text-sm text-muted"><Icon name="sparkles" className="size-4" />Hero (always first). Edit it in <Link to="/admin/hero" className="text-primary">Hero</Link>.</div>
        {list.map((s, i) => (
          <div key={s.id} className={`rounded-2xl border bg-white ${open === s.id ? 'border-primary/40 shadow-lg' : 'border-line'}`}>
            <div className="flex items-center gap-3 p-3 sm:p-4">
              <div className="flex flex-col">
                <button onClick={() => move(i, -1)} className="rounded p-0.5 text-muted hover:bg-paper"><Icon name="up" className="size-4" /></button>
                <button onClick={() => move(i, 1)} className="rounded p-0.5 text-muted hover:bg-paper"><Icon name="down" className="size-4" /></button>
              </div>
              <span className="w-6 font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
              <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(open === s.id ? null : s.id)}>
                <div className={`font-medium ${s.visible === false ? 'text-muted line-through' : ''}`}>{SECTION_NAMES[s.id] || s.id}</div>
                <div className="truncate text-sm text-muted">{s.title}</div>
              </button>
              <Toggle checked={s.visible !== false} onChange={(v) => set(i, { ...s, visible: v })} />
              <Btn icon="edit" onClick={() => setOpen(open === s.id ? null : s.id)}>Edit text</Btn>
            </div>
            {open === s.id && (
              <div className="border-t border-line bg-paper/40 p-5">
                <SchemaForm value={s} onChange={(v) => set(i, v)} schema={[{ key: 'eyebrow', label: 'Small label' }, { key: 'title', label: 'Heading', hint: 'Wrap words in *stars* to colour them.' }, { key: 'subtitle', label: 'Text under the heading', type: 'textarea', rows: 2 }]} />
              </div>
            )}
          </div>
        ))}
      </div>
      <SaveBar d={d} />
    </div>
  );
}

/* ------------------------------------------------------------------ Why + process (two lists on one page) */
function WhyProcess() {
  return (
    <div className="space-y-12">
      <CollectionEditor contentKey="why" title="Why choose us" subtitle="Click a reason on the home page to see its coloured card." schema={S.whySchema} hasVisible={false} display={(x) => ({ title: x.title, subtitle: x.text, icon: x.icon })} blank={{ title: 'New reason', text: '', icon: 'check', tags: [], instead: '' }} preview="/" />
      <CollectionEditor contentKey="process" title="How we work (steps)" subtitle="Shown on the home page, services and service pages." schema={S.stepSchema} hasVisible={false} display={(x) => ({ title: x.title, subtitle: x.text, icon: x.icon })} blank={{ title: 'New step', text: '', icon: 'check' }} />
    </div>
  );
}

function PricingAdmin() {
  const { content } = useContent();
  return (
    <div className="space-y-12">
      <CollectionEditor contentKey="plans" title="Pricing packages" subtitle="Each package belongs to a tab and has a Bangladesh (৳) and an International ($) price. Visitors switch between them on the pricing page." preview="/pricing"
        schema={S.planSchema(content.pricingGroups)} display={(x) => ({ title: x.name, subtitle: `${x.price} · ${x.priceIntl || x.price} ${x.period || ''}`, icon: 'tag', badge: content.pricingGroups.find((g) => g.id === x.group)?.title })}
        blank={{ name: 'New package', group: content.pricingGroups[0]?.id || '', tech: '', price: 'On request', priceIntl: 'On request', regions: 'both', period: '', description: '', features: [], popular: false }} />
      <CollectionEditor contentKey="pricingGroups" title="Pricing tabs" schema={S.pricingGroupSchema} hasVisible={false} display={(x) => ({ title: x.title, subtitle: x.subtitle })} blank={{ title: 'New tab', subtitle: '', icon: 'tag' }} />
    </div>
  );
}

function AboutAdmin() {
  return <ObjectEditor contentKey="about" title="About page & founder" subtitle="About page text, photos, values and the founder message (also on the home page)." schema={S.aboutSchema} preview="/about" />;
}

function TeamAdmin() {
  const { content } = useContent();
  const groups = content.teamGroups || [];
  return (
    <div className="space-y-12">
      <CollectionEditor contentKey="team" title="Team members" subtitle="Shown on /team by group, and the first four on the About page." schema={S.teamSchema(groups)} preview="/team"
        display={(x) => ({ title: x.name, subtitle: x.role, image: x.photo, icon: 'users', badge: x.founder ? 'Founder' : groups.find((g) => g.id === x.group)?.title })}
        blank={{ name: 'New member', role: '', group: groups[0]?.id || '', founder: false, photo: '', linkedin: '' }} />
      <CollectionEditor contentKey="teamGroups" title="Team groups" subtitle="The sections and filter buttons on the team page." schema={S.teamGroupSchema} hasVisible={false} preview="/team"
        display={(x) => ({ title: x.title, subtitle: x.subtitle, icon: 'users' })} blank={{ title: 'New group', subtitle: '' }} />
    </div>
  );
}

const blankCaseStudy = {
  client: 'New client', title: 'How we helped *New client*', intro: '', tags: [], url: '', featured: false, heroImage: '', heroMock: 'site', chips: [], meta: [],
  startEyebrow: 'The Starting Point', startTitle: '', startText: '', compare: { beforeMock: 'site', afterMock: 'site', beforeLabel: 'Before', afterLabel: 'After', url: '' }, highlights: [],
  pagesEyebrow: 'Step by Step', pagesTitle: '', pagesSubtitle: '', sections: [], problemsEyebrow: 'Challenges & Solutions', problemsTitle: 'Every problem, *solved*', problems: [],
  resultsEyebrow: 'The Results', resultsTitle: '', resultsSubtitle: '', results: [], screenshots: [], whatEyebrow: 'What We Did', whatTitle: '', whatText: '', whatWeDid: [],
  testimonial: { quote: '', name: '', role: '', rating: 5 },
};

/* ------------------------------------------------------------------ Media */
function Media() {
  const [files, setFiles] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ref = useRef(null);
  const load = () => api('/api/admin/media', { auth: true }).then(setFiles);
  useEffect(() => { load(); }, []);

  async function upload(list) {
    if (!list?.length) return;
    setBusy(true); setErr('');
    try {
      const fd = new FormData();
      [...list].forEach((f) => fd.append('files', f));
      await api('/api/admin/upload', { method: 'POST', body: fd, auth: true });
      await load();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  async function remove(name) {
    if (!confirm('Delete this image? Pages that use it will show nothing in its place.')) return;
    await api(`/api/admin/media/${encodeURIComponent(name)}`, { method: 'DELETE', auth: true });
    load();
  }
  return (
    <div>
      <PageHeader title="Media library" subtitle="All uploaded images. You can also upload directly from any image field.">
        <Btn variant="primary" icon="upload" onClick={() => ref.current?.click()} disabled={busy}>{busy ? 'Uploading…' : 'Upload images'}</Btn>
        <input ref={ref} type="file" multiple accept="image/*" className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      </PageHeader>
      {err && <p className="mb-4 text-sm text-red-600">{err}</p>}
      <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files); }}
        className="mb-6 rounded-2xl border-2 border-dashed border-line bg-white p-8 text-center text-sm text-muted">Drag & drop images here</div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {files?.map((f) => (
          <div key={f.name} className="group overflow-hidden rounded-2xl border border-line bg-white">
            <div className="aspect-square bg-paper"><img src={f.url} alt="" className="h-full w-full object-contain" loading="lazy" /></div>
            <div className="flex items-center gap-1 p-2">
              <span className="min-w-0 flex-1 truncate text-xs text-muted" title={f.name}>{f.name}</span>
              <button onClick={() => navigator.clipboard?.writeText(f.url)} className="rounded p-1 text-muted hover:bg-paper" title="Copy link"><Icon name="copy" className="size-3.5" /></button>
              <button onClick={() => remove(f.name)} className="rounded p-1 text-red-500 hover:bg-red-50" title="Delete"><Icon name="trash" className="size-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
      {files?.length === 0 && <p className="text-sm text-muted">No images yet.</p>}
    </div>
  );
}

function SettingsAdmin() {
  const allowed = useCan();
  return (
    <div className="space-y-6">
      <ObjectEditor contentKey="settings" title="Settings" subtitle="Brand, colours, contact details, social links and Google (SEO) text." schema={S.settingsSchema} />
      {allowed('leads') && <Card className="flex flex-wrap items-center justify-between gap-4">
        <div><div className="font-semibold">Backup</div><p className="text-sm text-muted">Download all website content and enquiries as one file. The server also keeps a daily copy for 30 days.</p></div>
        <Btn icon="download" onClick={() => download('/api/admin/backup', `qonesolution-backup-${new Date().toISOString().slice(0, 10)}.json`)}>Download backup</Btn>
      </Card>}
    </div>
  );
}

/* ------------------------------------------------------------------ App */
/** Shows a page only to accounts with its area; others get a short note instead. */
function Guard({ page, children }) {
  const allowed = useCan();
  if (!PAGE_AREA[page] || allowed(PAGE_AREA[page])) return children;
  return <Card className="text-center"><Icon name="lock" className="mx-auto size-6 text-muted" /><p className="mt-3 font-medium">Your account does not have access to this page.</p><p className="mt-1 text-sm text-muted">Ask the owner or your manager if you need it.</p></Card>;
}

export default function AdminApp() {
  const { content } = useContent();
  const [authed, setAuthed] = useState(Boolean(getToken()));
  const [me, setMe] = useState(null);
  const [leads, setLeads] = useState([]);
  const [menu, setMenu] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const out = () => setAuthed(false);
    window.addEventListener('qone:logout', out);
    return () => window.removeEventListener('qone:logout', out);
  }, []);
  // Who is signed in (also re-checks the token: a switched-off account is sent back to the sign-in page).
  useEffect(() => {
    if (!authed) { setMe(null); return; }
    api('/api/auth/me', { auth: true }).then((r) => setMe(r.user)).catch(() => {});
  }, [authed]);
  const canLeads = Boolean(me?.permissions?.includes('leads'));
  useEffect(() => {
    if (!canLeads) { setLeads([]); return; }
    const load = () => api('/api/admin/leads', { auth: true }).then(setLeads).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [canLeads]);
  useEffect(() => { document.title = 'Dashboard'; }, [loc.pathname]);

  const services = content?.services || [];
  const groups = useMemo(() => [...new Set(services.map((s) => s.group).filter(Boolean))], [services]);

  if (!authed) return <Login onIn={(u) => { setMe(u); setAuthed(true); }} />;
  if (!content || !me) return null;
  const logout = () => { setToken(''); setAuthed(false); };
  const G = (page, el) => <Guard page={page}>{el}</Guard>;

  return (
    <MeContext.Provider value={{ me, setMe }}>
    <div className="min-h-screen bg-paper">
      <Sidebar newLeads={leads.filter((l) => l.status === 'new').length} onLogout={logout} open={menu} setOpen={setMenu} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/80 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setMenu(true)} className="grid size-10 place-items-center rounded-xl border border-line"><Icon name="menu" /></button>
          <span className="font-semibold">Dashboard</span>
        </header>
        <main className="mx-auto max-w-5xl p-4 sm:p-8">
          <Routes>
            <Route index element={<Overview leads={leads} />} />
            <Route path="leads" element={G('leads', <Leads leads={leads} setLeads={setLeads} />)} />
            <Route path="prospects" element={G('prospects', <LeadFinder />)} />
            <Route path="offers" element={G('offers', <Offers />)} />
            <Route path="hero" element={G('hero', <ObjectEditor contentKey="hero" title="Hero" subtitle="The first thing visitors see on the home page. The headline is first part + coloured word(s) + last part." schema={S.heroSchema} preview="/" />)} />
            <Route path="sections" element={G('sections', <SectionsEditor />)} />
            <Route path="film" element={G('film', <ObjectEditor contentKey="film" title="About film" subtitle="The documentary-style film on the About page: logo, who we are, the office, the world map, your work, before/after, services, numbers and contacts. Change texts, screenshots, countries and chapter order, or paste a real video link." schema={S.filmSchema} preview="/about" />)} />
            <Route path="showreel" element={G('showreel', <ObjectEditor contentKey="showreel" title="Showreel" subtitle="The animated “video” on the home, services, about and Hire Us pages. Each scene has a fixed animation; change its texts, order or hide it. Paste a real video link to show a video instead." schema={S.showreelSchema} preview="/" />)} />
            <Route path="ai-demo" element={G('ai-demo', <ObjectEditor contentKey="aiDemo" title="AI chat demo" subtitle="The animated WhatsApp conversation in the AI section of the home page." schema={S.aiDemoSchema} preview="/" />)} />
            <Route path="solutions" element={G('solutions', <CollectionEditor contentKey="solutions" title="Solution finder" subtitle="Goals the visitor can pick, and what you recommend for each." schema={S.solutionSchema(services)} hasVisible={false} display={(x) => ({ title: x.goal, subtitle: x.title, icon: 'help' })} blank={{ goal: 'New goal', title: '', points: [], service: '' }} preview="/" />)} />
            <Route path="why" element={G('why', <WhyProcess />)} />
            <Route path="tech" element={G('tech', <CollectionEditor contentKey="tech" title="Tech stack" schema={S.techSchema} hasVisible={false} display={(x) => ({ title: x.group, subtitle: (x.items || []).join(', '), icon: x.icon || 'cpu' })} blank={{ group: 'New group', subtitle: '', icon: 'cpu', items: [] }} />)} />
            <Route path="services" element={G('services', <CollectionEditor contentKey="services" title="Services" subtitle="Each service gets its own page at /services/<address>, a card on the home page and an entry in the menu." schema={S.serviceSchema(groups)} preview="/services"
              display={(x) => ({ title: x.title, subtitle: x.short, icon: x.icon, badge: x.group })} blank={{ title: 'New service', group: groups[0] || 'Services', icon: 'sparkles', short: '', headline: '', description: '', bullets: [], features: [], tech: [], faqs: [] }} />)} />
            <Route path="products" element={G('products', <CollectionEditor contentKey="products" title="Products" subtitle="Your own software products. Each has a page at /products/<address> and appears in the Products menu." schema={S.productSchema} preview="/products"
              display={(x) => ({ title: x.name, subtitle: x.tagline, icon: x.icon, image: x.image, badge: x.status })} blank={{ name: 'New product', tagline: '', description: '', icon: 'sparkles', mock: 'site', modules: [], audience: [], notice: '', status: 'Coming soon', price: 'Request a demo', url: '', image: '', features: [] }} />)} />
            <Route path="portfolio" element={G('portfolio', <PortfolioAdmin />)} />
            <Route path="clients" element={G('clients', <CollectionEditor contentKey="clients" title="Client logos" subtitle="The scrolling logo strip." schema={S.clientSchema} preview="/" display={(x) => ({ title: x.name, image: x.logo, icon: 'star' })} blank={{ name: 'New client', logo: '' }} />)} />
            <Route path="testimonials" element={G('testimonials', <CollectionEditor contentKey="testimonials" title="Testimonials" schema={S.testimonialSchema} preview="/" display={(x) => ({ title: x.name, subtitle: x.quote, image: x.photo, icon: 'quote', badge: x.company })} blank={{ name: '', role: '', company: '', quote: '', rating: 5, photo: '' }} />)} />
            <Route path="pricing" element={G('pricing', <PricingAdmin />)} />
            <Route path="faqs" element={G('faqs', <CollectionEditor contentKey="faqs" title="FAQ" subtitle="Questions on the home and pricing pages." schema={S.faqSchema} preview="/" display={(x) => ({ title: x.q, subtitle: x.a, icon: 'help' })} blank={{ q: 'New question', a: '' }} />)} />
            <Route path="about" element={G('about', <AboutAdmin />)} />
            <Route path="team" element={G('team', <TeamAdmin />)} />
            <Route path="hire" element={G('hire', <ObjectEditor contentKey="hire" title="Hire Us page" subtitle="The page behind the “Hire Us” button. Requests from its form arrive in Enquiries." schema={S.hireSchema} preview="/hire-us" />)} />
            <Route path="case-studies" element={G('case-studies', <CollectionEditor contentKey="caseStudies" title="Case studies" subtitle="Full stories at /case-study/<address>. Upload real before/after screenshots when you have them; until then the illustrated screens are shown." schema={S.caseStudySchema} preview="/case-studies"
              display={(x) => ({ title: x.client, subtitle: x.title?.replace(/\*/g, ''), image: x.heroImage, icon: 'file', badge: x.featured ? '★ Home page' : '' })} blank={blankCaseStudy} />)} />
            <Route path="careers" element={G('careers', <CollectionEditor contentKey="careers" title="Careers" subtitle="Open positions on /careers." schema={S.careerSchema} preview="/careers" display={(x) => ({ title: x.title, subtitle: `${x.type} · ${x.location}`, icon: 'briefcase' })} blank={{ title: 'New position', type: 'Full-time', location: '', description: '' }} />)} />
            <Route path="pages" element={G('pages', <CollectionEditor contentKey="pages" title="Legal pages" subtitle="Linked in the footer, at /legal/<address>." schema={S.pageSchema} hasVisible={false} display={(x) => ({ title: x.title, subtitle: `/legal/${x.id}`, icon: 'file' })} blank={{ title: 'New page', body: '' }} />)} />
            <Route path="media" element={G('media', <Media />)} />
            <Route path="settings" element={G('settings', <SettingsAdmin />)} />
            <Route path="users" element={G('users', <TeamAccounts />)} />
            <Route path="account" element={<MyAccount />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
    </MeContext.Provider>
  );
}
