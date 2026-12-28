import { lazy, Suspense, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { useContent, usePageTitle, visible } from '../lib/content.jsx';
import {
  Button, Container, IconBox, Pill, ProjectTile, Prose, Reveal, SectionHead, SmartLink, Title,
  contactChannels, PhoneLinks, plain, telLink,
} from './ui.jsx';
import { BrowserFrame, ProjectScreen, Screen } from './mocks.jsx';
import { CaseThumb, TypeBadge, typeIcon } from './casevisual.jsx';
import { Showreel } from './showreel.jsx';
import { ProductDemo } from './productdemo.jsx';
import { ResultsShowcase } from './results.jsx';
import { planInRegion, useRegion } from '../lib/region.js';
// The About film is loaded only on the About page.
const AboutFilm = lazy(() => import('./brandfilm.jsx').then((m) => ({ default: m.AboutFilm })));
const Reach = lazy(() => import('./aboutparts.jsx').then((m) => ({ default: m.Reach })));
const Makeovers = lazy(() => import('./aboutparts.jsx').then((m) => ({ default: m.Makeovers })));
import {
  Clients, Contact, Cta, Faq, HOME_SECTIONS, aboutPictures, Hero, PlanCard, Process, RegionSwitch, ProductCard, ServiceCard, Solutions, Tech, Testimonials, Why, Work, LiveDemos,
} from './sections.jsx';

const pad = (n) => String(n).padStart(2, '0');

export function Crumbs({ items, center }) {
  return (
    <nav className={`mb-6 flex flex-wrap items-center gap-2 text-sm text-muted ${center ? 'justify-center' : ''}`}>
      <Link to="/" className="hover:text-ink">Home</Link>
      {items.map(([t, h], i) => (
        <span key={t} className="flex items-center gap-2">/ {i === items.length - 1 ? <span className="rounded-full bg-tint px-2.5 py-0.5 font-medium text-primary">{t}</span> : <Link to={h} className="hover:text-ink">{t}</Link>}</span>
      ))}
    </nav>
  );
}

/** Centered page hero (portfolio, team, contact, pricing…). */
export function PageHero({ title, subtitle, crumbs = [], children }) {
  return (
    <section className="hero-wash relative overflow-hidden pt-[72px]">
      <div className="lines-bg pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative py-16 text-center lg:py-20">
        <Crumbs items={crumbs} center />
        <h1 className="mx-auto max-w-4xl text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl"><Title text={title} /></h1>
        {subtitle && <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-lg">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </section>
  );
}

/** Left-aligned page hero with a visual on the right (service, product, about). */
function SplitHero({ crumbs, title, subtitle, children, visual }) {
  return (
    <section className="hero-wash relative overflow-hidden pt-[72px]">
      <div className="lines-bg pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div>
          <Crumbs items={crumbs} />
          <h1 className="text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl"><Title text={title} /></h1>
          {subtitle && <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted">{subtitle}</p>}
          {children}
        </div>
        <div className="min-w-0">{visual}</div>
      </Container>
    </section>
  );
}

/* ================================================================== Home */
export function Home() {
  const { content } = useContent();
  usePageTitle('');
  return (
    <>
      <Hero />
      {content.sections.filter((s) => s.visible !== false).map((s) => {
        const C = HOME_SECTIONS[s.id];
        return C ? <C key={s.id} /> : null;
      })}
    </>
  );
}

/* ================================================================== Services */
export function ServicesPage() {
  const { content } = useContent();
  usePageTitle('Services');
  const list = visible(content.services);
  const groups = [...new Set(list.map((s) => s.group))];
  return (
    <>
      <PageHero crumbs={[['Services']]} title="AI, software & IT, *under one roof*" subtitle="Pick one service or let one team handle all of it, from AI agents and business software to hosting and security.">
        <div className="flex flex-wrap justify-center gap-3"><Button to="/contact" size="lg" icon="arrow">Get Free Consultation</Button><Button to="/portfolio" variant="white" size="lg">See Our Work</Button></div>
      </PageHero>
      {groups.map((g, gi) => (
        <section key={g} className={gi % 2 ? 'bg-paper py-20' : 'bg-card py-20'}>
          <Container>
            <div className="mb-8 flex items-end justify-between gap-4">
              <div><div className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">{pad(gi + 1)} · {list.filter((s) => s.group === g).length} {list.filter((s) => s.group === g).length === 1 ? 'service' : 'services'}</div><h2 className="mt-2 text-3xl font-semibold tracking-tight">{g}</h2></div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.filter((s) => s.group === g).map((s) => <Reveal key={s.id}><ServiceCard s={s} i={list.indexOf(s)} /></Reveal>)}</div>
          </Container>
        </section>
      ))}
      <Showreel compact eyebrow="See it in action" title="Every service, *in one short film*" subtitle="A one-minute tour of what we build: websites, shops, apps, AI agents, ERP, tracking and cloud." />
      <Solutions />
      <Process />
      <Cta />
    </>
  );
}

export function ServiceDetail() {
  const { id } = useParams();
  const { content } = useContent();
  const s = content.services.find((x) => x.id === id && x.visible !== false);
  usePageTitle(s?.title || 'Service');
  if (!s) return <NotFound />;
  const all = visible(content.services);
  const related = all.filter((x) => x.id !== s.id).sort((a, b) => Number(b.group === s.group) - Number(a.group === s.group)).slice(0, 3);
  const stats = content.settings.stats || [];
  const visual = (
    <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr]">
      <div className="rounded-[24px] bg-brand-deep p-5 text-white shadow-brand sm:row-span-2">
        <div className="mb-4 flex items-center justify-between"><span className="flex gap-1"><i className="size-2 rounded-full bg-white/30" /><i className="size-2 rounded-full bg-white/30" /><i className="size-2 rounded-full bg-white/30" /></span><span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px]">{s.id}.checklist</span></div>
        <ol className="space-y-2.5 font-mono text-[13px]">
          {[...(s.bullets || []), ...(s.features || []).map((f) => f.title)].slice(0, 8).map((b, i) => <li key={b} className="flex gap-3"><span className="text-white/40">{i + 1}</span><Icon name="check" className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={3} />{b}</li>)}
        </ol>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs ring-1 ring-white/15"><span className="size-1.5 rounded-full bg-emerald-400" />Included in every project</div>
      </div>
      <div className="rounded-[24px] bg-night p-5 text-white">
        <div className="mb-3 flex items-center justify-between text-sm font-semibold">Everything in one team <Icon name="layers" className="size-4 text-accent" /></div>
        {[['Design', 'UI/UX'], ['Build', (s.tech || []).slice(0, 2).join(' · ') || 'Custom'], ['Care', 'Support & hosting']].map(([k, v]) => <div key={k} className="mb-1.5 flex justify-between rounded-lg bg-white/5 px-3 py-2 text-xs"><span className="font-mono text-white/50">{k.toUpperCase()}</span><b>{v}</b></div>)}
      </div>
      <div className="rounded-[24px] bg-gradient-to-br from-tint3 to-tint p-5 ring-1 ring-primary/10">
        <IconBox name={s.icon} className="size-10" />
        <div className="mt-3 text-sm font-semibold">Built for your goal</div>
        <div className="mt-2 flex flex-wrap gap-1.5">{(s.bullets || []).slice(0, 4).map((b) => <span key={b} className="rounded-full bg-card px-2.5 py-1 text-[11px] ring-1 ring-line">{b}</span>)}</div>
      </div>
      <div className="rounded-[24px] bg-card p-5 shadow-soft ring-1 ring-line sm:col-span-2">
        <div className="text-sm font-semibold">How it works</div>
        <p className="mt-1 text-xs text-muted">You approve the plan before we build anything. No surprises.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">{['Brief', 'Design', 'Build', 'Launch'].map((t, i) => <span key={t} className="flex items-center gap-2"><span className={`rounded-full px-3 py-1.5 ${i === 1 ? 'bg-brand text-white' : 'bg-paper ring-1 ring-line'}`}>{t}</span>{i < 3 && <span className="h-px w-4 bg-line" />}</span>)}</div>
      </div>
    </div>
  );
  return (
    <>
      <SplitHero crumbs={[['Services', '/services'], [s.title]]} title={s.headline || s.title} subtitle={s.description} visual={visual}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to={`/contact?service=${encodeURIComponent(s.title)}`} size="lg" icon="arrow">Get a free quote</Button>
          <Button to="/portfolio" variant="white" size="lg">See our work</Button>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          {stats.slice(0, 2).map((st) => <span key={st.id} className="flex items-center gap-2"><Icon name="check" className="size-4 text-primary" strokeWidth={2.6} />{st.value} {st.label.toLowerCase()}</span>)}
          <span className="flex items-center gap-2"><Icon name="check" className="size-4 text-primary" strokeWidth={2.6} />Fixed quote, no hidden costs</span>
        </div>
        {(s.tech || []).length > 0 && <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-6"><span className="mr-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Built with</span>{s.tech.slice(0, 5).map((t) => <span key={t} className="rounded-full bg-card px-3 py-1 text-xs font-medium ring-1 ring-line">{t}</span>)}</div>}
      </SplitHero>

      <Work service={s.id} eyebrow="Our Work" title={`*${s.title}* we’ve delivered`} subtitle="" />

      {(s.features || []).length > 0 && (
        <section className="bg-card py-24 lg:py-32">
          <Container>
            <SectionHead eyebrow="What You Get" title={`The right solution for *every goal*`} subtitle={s.short} side />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {s.features.map((f, i) => (
                <Reveal key={f.title} className="relative rounded-[28px] bg-paper p-7 ring-1 ring-line">
                  <span className="absolute right-6 top-6 font-mono text-xs text-muted">{pad(i + 1)}</span>
                  <IconBox name={['target', 'layers', 'shield', 'chart', 'zap', 'headset'][i % 6]} />
                  <h3 className="mt-6 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.text}</p>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
      {(s.tech || []).length > 0 && <Tech items={s.tech} />}
      <Process />
      {(s.faqs || []).length > 0 && <Faq items={s.faqs} title={`${s.title}: *questions*`} />}
      <section className="bg-paper py-24">
        <Container>
          <SectionHead eyebrow="Related Services" title="Often *combined with*" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ServiceCard key={r.id} s={r} i={all.indexOf(r)} />)}</div>
        </Container>
      </section>
      <Cta />
      <Contact source={`service:${s.id}`} />
    </>
  );
}

/* ================================================================== Products */
export function ProductsPage() {
  const { content } = useContent();
  usePageTitle('Products');
  return (
    <>
      <PageHero crumbs={[['Products']]} title="Ready-made software, *set up for you*" subtitle="Start faster with one of our products. We set it up, train your team and tailor it to how you work." />
      <section className="bg-card pb-24 pt-4"><Container className={`grid gap-5 md:grid-cols-2 ${visible(content.products).length > 2 ? 'lg:grid-cols-3' : ''}`}>{visible(content.products).map((p) => <ProductCard key={p.id} p={p} />)}</Container></section>
      <Cta />
    </>
  );
}

export function ProductDetail() {
  const { id } = useParams();
  const { content } = useContent();
  const p = content.products.find((x) => x.id === id && x.visible !== false);
  usePageTitle(p?.name || 'Product');
  if (!p) return <NotFound />;
  return (
    <>
      <SplitHero crumbs={[['Products', '/products'], [p.name]]} title={`*${p.name}*: ${p.tagline}`} subtitle={p.description}
        visual={<BrowserFrame url={p.url && !p.url.startsWith('/') ? p.url.replace(/^https?:\/\//, '') : p.domain || `${p.id}.app`}><div className="aspect-[16/10]"><Screen image={p.image} mock={p.mock} alt={p.name} /></div></BrowserFrame>}>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button to={`/contact?service=${encodeURIComponent(p.name)}`} size="lg" icon="arrow">Request a demo</Button>
          {p.url && <Button to={p.url} variant="white" size="lg" icon="arrowUpRight">{p.urlLabel || 'Visit website'}</Button>}
        </div>
        <div className="mt-6 flex items-center gap-3">{p.status && <Pill>{p.status}</Pill>}{p.price && !/request a demo/i.test(p.price) && <span className="text-lg font-semibold">{p.price}</span>}</div>
      </SplitHero>
      <ProductDemo product={p} />
      {(p.modules || []).length > 0 && (
        <section className="tint-wash py-24">
          <Container>
            <SectionHead eyebrow="Modules" title={`Everything inside *${p.name}*`} subtitle="Start with what you need today and switch on more modules as you grow." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {p.modules.map((m, i) => (
                <Reveal key={m.id || m.title} className="group relative overflow-hidden rounded-[28px] bg-card p-6 ring-1 ring-line transition hover:shadow-soft">
                  <span className="num-ghost absolute right-5 top-4 text-5xl">{String(i + 1).padStart(2, '0')}</span>
                  <IconBox name={m.icon} className="size-12" />
                  <h3 className="mt-5 text-lg font-semibold">{m.title}</h3>
                  {m.text && <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{m.text}</p>}
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
      <section className="bg-card py-24">
        <Container>
          <SectionHead eyebrow="Features" title="What’s *included*" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(p.features || []).map((f) => <Reveal key={f} className="rounded-[24px] bg-paper p-6 ring-1 ring-line"><span className="grid size-9 place-items-center rounded-lg bg-brand text-white"><Icon name="check" className="size-4" strokeWidth={2.6} /></span><div className="mt-4 font-semibold">{f}</div></Reveal>)}
          </div>
          {(p.audience || []).length > 0 && (
            <div className="mt-14 rounded-[32px] rounded-tr-[80px] bg-night p-8 text-white sm:p-10">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white/60">Built for</div>
              <div className="mt-4 flex flex-wrap gap-2.5">{p.audience.map((a) => <span key={a} className="rounded-full bg-white/10 px-4 py-2 text-[15px] font-medium ring-1 ring-white/15">{a}</span>)}</div>
            </div>
          )}
          {p.notice && (
            <div className="mt-6 flex gap-3 rounded-2xl bg-tint p-5 text-sm leading-relaxed text-ink/80 ring-1 ring-primary/15">
              <Icon name="info" className="mt-0.5 size-5 shrink-0 text-primary" /><p>{p.notice}</p>
            </div>
          )}
          {p.details && <div className="mt-12 max-w-3xl"><Prose text={p.details} /></div>}
        </Container>
      </section>
      <Cta />
      <Contact source={`product:${p.id}`} />
    </>
  );
}

/* ================================================================== Portfolio */
export function PortfolioPage() {
  const { content } = useContent();
  usePageTitle('Portfolio');
  const [params, setParams] = useSearchParams();
  const all = visible(content.projects);
  const cats = [...new Set(all.map((p) => p.category).filter(Boolean))];
  const cat = params.get('category') || 'All';
  const list = cat === 'All' ? all : all.filter((p) => p.category === cat);
  return (
    <>
      <PageHero crumbs={[['Portfolio']]} title="Work that *speaks for itself*" subtitle="AI agents, business software, websites, apps and cloud projects, everything we build in one place. Pick a category or browse it all.">
        <p className="text-sm text-muted"><b className="text-ink">{all.length}</b> featured projects · <b className="text-ink">{new Set(all.map((p) => (p.country || '').split(/[·→,]/)[0].trim()).filter(Boolean)).size}</b> countries · <b className="text-ink">{visible(content.caseStudies).length}</b> detailed case studies</p>
      </PageHero>
      <LiveDemos className="bg-card" eyebrow="Live demo websites" title="Don’t just look, *click around*" subtitle="Full websites we built for different industries. Open one, add to cart, try the filters and forms. Every demo is credited to Q1 Solution." />
      <section className="bg-paper py-16">
        <Container>
          <div className="no-scrollbar mb-10 flex justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
            {['All', ...cats].map((c) => {
              const n = c === 'All' ? all.length : all.filter((p) => p.category === c).length;
              return <button key={c} onClick={() => setParams(c === 'All' ? {} : { category: c }, { replace: true, preventScrollReset: true })} className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${c === cat ? 'bg-night text-white' : 'bg-card ring-1 ring-line hover:ring-ink/30'}`}>{c}<span className={`rounded-full px-1.5 text-xs ${c === cat ? 'bg-white/20' : 'bg-tint text-primary'}`}>{n}</span></button>;
            })}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProjectTile key={p.id} project={p} />)}</div>
        </Container>
      </section>
      <ResultsShowcase className="bg-card" />
      <Testimonials />
      <Cta />
    </>
  );
}

export function ProjectDetail() {
  const { id } = useParams();
  const { content } = useContent();
  const all = visible(content.projects);
  const p = all.find((x) => x.id === id);
  usePageTitle(p?.title || 'Project');
  if (!p) return <NotFound />;
  const service = content.services.find((s) => s.id === p.service);
  return (
    <>
      <SplitHero crumbs={[['Portfolio', '/portfolio'], [p.title]]} title={p.title} subtitle={p.description}
        visual={<BrowserFrame url={p.domain || `${p.id}.app`}><div className="aspect-[16/10]"><ProjectScreen project={p} /></div></BrowserFrame>}>
        <div className="mt-6 flex flex-wrap gap-2">{(p.tags || []).map((t) => <span key={t} className="rounded-full bg-card px-3 py-1 text-sm ring-1 ring-line">{t}</span>)}</div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to={`/contact?service=${encodeURIComponent(service?.title || '')}`} icon="arrow">Start a project like this</Button>
          {p.url && <Button to={p.url} variant="white" icon="arrowUpRight">{p.urlLabel || 'Visit live project'}</Button>}
        </div>
      </SplitHero>
      <section className="border-y border-line bg-card">
        <Container className="grid grid-cols-2 divide-line md:grid-cols-5 md:divide-x">
          {[['Client', p.client], ['Country', p.country], ['Category', p.category], ['Service', service?.title], p.results?.[0] ? ['Result', `${p.results[0].value} ${p.results[0].label.toLowerCase()}`] : ['Website', p.domain || (p.url && !p.url.startsWith('/') ? p.url.replace(/^https?:\/\//, '') : 'Live demo')]].map(([k, v]) => <div key={k} className="px-4 py-6 first:pl-0"><div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">{k}</div><div className="mt-1 font-semibold">{v || '—'}</div></div>)}
        </Container>
      </section>
      <section className="bg-card py-20">
        <Container className="grid gap-10 lg:grid-cols-2">
          {p.challenge && <div><Pill>The challenge</Pill><p className="mt-4 text-lg leading-relaxed text-muted">{p.challenge}</p></div>}
          {p.solution && <div><Pill>What we built</Pill><p className="mt-4 text-lg leading-relaxed text-muted">{p.solution}</p></div>}
        </Container>
        {(p.results || []).length > 0 && (
          <Container className="mt-12 grid gap-4 sm:grid-cols-3">
            {p.results.map((r) => <div key={r.label} className="rounded-[24px] bg-paper p-6 ring-1 ring-line"><div className="text-4xl font-semibold text-brand">{r.value}</div><div className="mt-1 text-sm text-muted">{r.label}</div></div>)}
          </Container>
        )}
      </section>
      <Work title="More *projects*" subtitle="" />
      <Cta />
    </>
  );
}

/* ================================================================== Case studies index */
export function CaseStudiesPage() {
  const { content } = useContent();
  usePageTitle('Case Studies');
  const all = visible(content.caseStudies);
  const types = [...new Set(all.map((c) => c.type).filter(Boolean))];
  const [type, setType] = useState('All');
  const list = type === 'All' ? all : all.filter((c) => c.type === type);
  return (
    <>
      <PageHero crumbs={[['Case Studies']]} title="Real problems, *measurable results*" subtitle="Detailed stories of what we changed for our clients: redesigns, speed rebuilds, AI agents and complete platforms, with before and after and the numbers that moved." />
      <section className="bg-paper py-16">
        <Container>
          {types.length > 1 && (
            <div className="no-scrollbar mb-10 flex justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
              {['All', ...types].map((t) => (
                <button key={t} onClick={() => setType(t)} className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${t === type ? 'bg-night text-white' : 'bg-card ring-1 ring-line hover:ring-ink/30'}`}>
                  {t !== 'All' && <Icon name={typeIcon(t)} className="size-4" />}{t}
                </button>
              ))}
            </div>
          )}
          <div className="grid gap-6">
            {list.map((cs, i) => (
              <Link key={cs.id} to={`/case-study/${cs.id}`} className="fade-in group grid items-center gap-8 rounded-[32px] rounded-tr-[100px] bg-card p-6 ring-1 ring-line transition hover:shadow-soft sm:p-8 lg:grid-cols-2">
                <div className={i % 2 ? 'lg:order-2' : ''}>
                  <div className="flex flex-wrap items-center gap-2"><TypeBadge type={cs.type} /><span className="rounded-full bg-tint px-3 py-1 text-xs font-semibold text-primary">{plain(cs.client)}</span></div>
                  <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight"><Title text={cs.title} /></h2>
                  <p className="mt-3 line-clamp-3 text-muted">{cs.intro}</p>
                  <div className="mt-5 grid grid-cols-3 gap-3">{(cs.results || []).slice(0, 3).map((r) => <div key={r.label} className="rounded-2xl bg-paper p-3 ring-1 ring-line"><div className="text-xl font-semibold text-brand">{r.badge || r.after}</div><div className="text-[11px] text-muted">{r.label}</div></div>)}</div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">Read case study <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" /></span>
                </div>
                <div className="min-w-0"><CaseThumb cs={cs} /></div>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <Cta />
    </>
  );
}

/* ================================================================== Pricing */
export function PricingPage() {
  const { content } = useContent();
  usePageTitle('Pricing');
  const [params, setParams] = useSearchParams();
  const groups = content.pricingGroups || [];
  const [region, setRegion] = useRegion();
  const plans = visible(content.plans).filter((p) => planInRegion(p, region));
  const tab = params.get('tab') || groups[0]?.id;
  const gi = Math.max(0, groups.findIndex((x) => x.id === tab));
  const g = groups[gi];
  return (
    <>
      <PageHero crumbs={[['Pricing']]} title="Clear packages, *no surprises*" subtitle="Websites, mobile apps, AI agents and care plans with fixed starting prices. Pick a package or ask for a quote made for you.">
        <div className="flex flex-wrap items-center gap-3">
          <RegionSwitch region={region} setRegion={setRegion} />
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm text-muted ring-1 ring-line"><Icon name="tag" className="size-4 text-primary" />{region === 'intl' ? content.settings.priceNoteIntl || content.settings.priceNote : content.settings.priceNote}</span>
        </div>
      </PageHero>
      <section className="bg-paper py-20">
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div><div className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">{pad(gi + 1)} · {g?.title}</div><h2 className="mt-2 text-3xl font-semibold tracking-tight">Pick your package</h2>{g?.subtitle && <p className="mt-2 max-w-2xl text-muted">{(region === 'intl' && g.subtitleIntl) || g.subtitle}</p>}</div>
            <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-card p-1 ring-1 ring-line">
              {groups.map((x) => <button key={x.id} onClick={() => setParams({ tab: x.id }, { replace: true, preventScrollReset: true })} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${x.id === g?.id ? 'bg-brand text-white shadow-brand' : 'text-muted hover:text-ink'}`}>{x.title}</button>)}
            </div>
          </div>
          <div key={`${g?.id}-${region}`} className={`fade-in grid gap-5 md:grid-cols-2 ${plans.filter((p) => p.group === g?.id).length === 4 ? 'xl:grid-cols-4' : 'lg:grid-cols-3'}`}>{plans.filter((p) => p.group === g?.id).map((p) => <PlanCard key={p.id} plan={p} region={region} />)}</div>
          <p className="mt-6 text-sm text-muted">Need something different? Every package can be changed. <Link to="/contact" className="font-semibold text-primary hover:underline">Ask for a custom quote</Link> and we will send you a personal offer.</p>
          <div className="mt-8 rounded-[28px] bg-card p-7 ring-1 ring-line">
            <h3 className="font-semibold">Included with every project</h3>
            <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {['Written scope & timeline', 'Mobile-first, fast build', 'Admin dashboard', 'SSL & security basics', 'Analytics set up', 'Training & handover', 'You own code & data', '12 months support'].map((t) => <li key={t} className="flex items-center gap-2"><Icon name="check" className="size-4 text-primary" strokeWidth={2.6} />{t}</li>)}
            </ul>
          </div>
        </Container>
      </section>
      <Faq />
      <Cta />
    </>
  );
}

/* ================================================================== About */
export function AboutPage() {
  const { content } = useContent();
  usePageTitle('About');
  const a = content.about;
  const f = content.film || {};
  const imgs = aboutPictures(content);
  const stats = content.settings.stats || [];
  const story = (a.story || '').split(/\n{2,}/).filter(Boolean);
  const pic = (src, mock, cls) => <div className={`overflow-hidden bg-night ${cls}`}>{src ? <img src={src} alt="" loading="lazy" className="h-full w-full object-cover object-left-top" /> : <Screen mock={mock} />}</div>;
  return (
    <>
      {/* 1. Hero: the film first, so visitors meet us straight away */}
      <section className="hero-wash relative overflow-hidden pt-[72px]">
        <div className="lines-bg pointer-events-none absolute inset-0 opacity-60" />
        <Container className="relative pb-16 pt-4 text-center lg:pb-20 lg:pt-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-tint px-3.5 py-1 text-sm font-medium text-primary"><span className="size-1.5 animate-pulse rounded-full bg-primary" />About Q1 Solution · our story in two minutes</div>
          <h1 className="mx-auto max-w-4xl text-[2.2rem] font-semibold leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]"><Title text={a.heroTitle || 'The team behind AI & software that *grows businesses*'} /></h1>
          {a.intro && <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]">{a.intro}</p>}
          <div className="relative mx-auto mt-8 max-w-[1040px]">
            <div className="pointer-events-none absolute -inset-x-10 -inset-y-8 rounded-[48px] bg-[radial-gradient(60%_60%_at_50%_50%,rgba(31,107,255,.28),transparent_70%)] blur-2xl" />
            <Suspense fallback={<div className="aspect-video w-full rounded-[28px] bg-[#050916]" />}>
              <AboutFilm className="relative" />
            </Suspense>
          </div>
          {f.subtitle && <p className="mx-auto mt-5 max-w-2xl text-sm text-muted">{f.subtitle}</p>}
          {stats.length > 0 && (
            <div className="mx-auto mt-10 grid max-w-[1040px] grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map((s) => <div key={s.id} className="rounded-2xl bg-card px-5 py-5 text-left ring-1 ring-line"><div className="text-3xl font-semibold tracking-tight text-brand sm:text-4xl">{s.value}</div><div className="mt-1 text-sm leading-snug text-muted">{s.label}</div></div>)}
            </div>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3"><Button to="/contact" icon="arrow">Work with us</Button><Button to="/portfolio" variant="white">See our work</Button></div>
        </Container>
      </section>

      {/* 2. Our story */}
      <section className="bg-card py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <Reveal>
            <div className="font-mono text-xs font-semibold uppercase tracking-[.2em] text-primary">Who we are</div>
            <h2 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl"><Title text={a.title || 'We help businesses put AI and software to work'} /></h2>
            <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-muted">{story.map((p, i) => <p key={i}>{p}</p>)}</div>
            <div className="mt-8 flex flex-wrap gap-3"><Button to="/team" variant="white" icon="arrow">Meet the team</Button><Button to="/careers" variant="tint">Careers</Button></div>
          </Reveal>
          <Reveal className="grid h-[460px] grid-cols-[1.1fr_1fr] gap-3">
            {pic(imgs[0], 'inbox-ai', 'rounded-[28px] rounded-tl-[90px]')}
            <div className="grid gap-3">
              {pic(imgs[1], 'erp', 'rounded-[28px] rounded-tr-[70px]')}
              {pic(imgs[2], 'cloud', 'rounded-[28px] rounded-br-[70px]')}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 3. Mission, vision and values */}
      <section className="bg-paper py-24">
        <Container>
          <SectionHead center eyebrow="What Drives Us" title="How we think, *how we work*" />
          <div className="grid gap-5 md:grid-cols-2">
            <Reveal className="relative overflow-hidden rounded-[32px] rounded-tr-[100px] bg-brand-deep p-8 text-white"><div className="lines-bg-dark absolute inset-0" /><div className="relative"><span className="grid size-11 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25"><Icon name="compass" className="size-5" /></span><h3 className="mt-6 text-2xl font-semibold">Our mission</h3><p className="mt-3 text-lg text-white/80">{a.mission}</p></div></Reveal>
            <Reveal className="relative overflow-hidden rounded-[32px] rounded-tr-[100px] bg-night p-8 text-white"><div className="absolute -right-16 -top-16 size-56 rounded-full bg-primary/30 blur-3xl" /><div className="relative"><span className="grid size-11 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15"><Icon name="eye" className="size-5" /></span><h3 className="mt-6 text-2xl font-semibold">Our vision</h3><p className="mt-3 text-lg text-white/80">{a.vision}</p></div></Reveal>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(a.values || []).map((v, i) => <Reveal key={v.id} className="rounded-[28px] bg-card p-7 ring-1 ring-line"><IconBox name={['users', 'layout', 'code', 'tag', 'target', 'heart'][i % 6]} /><h3 className="mt-6 text-lg font-semibold">{v.title}</h3><p className="mt-2 text-muted">{v.text}</p></Reveal>)}
          </div>
        </Container>
      </section>

      {/* 4. Where we work  5. Before & after */}
      <Suspense fallback={<section className="h-[900px] bg-paper" />}><Reach /></Suspense>
      <Suspense fallback={null}><Makeovers /></Suspense>
      <Why />
      <Clients />
      <Cta />
    </>
  );
}

/* ================================================================== Team */
/** Head-and-shoulders placeholder for team members without a photo or real name yet. */
function Silhouette({ className = '' }) {
  // Soft studio-portrait placeholder (head, neck and suit shoulders), shown until a real photo is uploaded.
  return (
    <svg viewBox="0 0 120 132" className={`absolute inset-x-0 bottom-0 mx-auto h-[86%] ${className}`} aria-hidden="true">
      <defs><linearGradient id="sil-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".95" /><stop offset="1" stopColor="currentColor" stopOpacity=".7" /></linearGradient></defs>
      <ellipse cx="60" cy="42" rx="20.5" ry="24" fill="url(#sil-g)" />
      <path d="M50 60h20v14c0 4-4.5 7-10 7s-10-3-10-7z" fill="url(#sil-g)" />
      <path d="M6 132c1-26 15-41 34-46l20 17 20-17c19 5 33 20 34 46z" fill="url(#sil-g)" />
      <path d="M45 87l15 16 15-16" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
    </svg>
  );
}
const isPlaceholderName = (n = '') => /^(team member|founder name|new member)$/i.test(n.trim());

function TeamCard({ m }) {
  const initials = (m.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('');
  const ghost = !m.photo && isPlaceholderName(m.name);
  if (m.founder) {
    return (
      <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-brand-deep text-white shadow-brand">
        <span className="absolute left-4 top-4 z-10 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">Founder</span>
        <div className="relative aspect-[4/4.4]">
          {(m.photo || !ghost) && <div className="absolute inset-x-6 bottom-0 top-10 rounded-t-full bg-white/15" />}
          {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" className={`relative h-full w-full ${/\.svg$/i.test(m.photo) ? 'object-contain object-bottom pt-4' : 'object-cover object-top'}`} /> : ghost ? <Silhouette className="text-white/30" /> : <div className="relative grid h-full place-items-center text-6xl font-semibold text-white/80">{initials}</div>}
        </div>
        <div className="flex items-center justify-between gap-2 p-4"><div className="min-w-0"><div className="truncate font-semibold">{m.name}</div><div className="line-clamp-2 text-sm leading-snug text-white/70">{m.role}</div></div>{m.linkedin && <a href={m.linkedin} target="_blank" rel="noreferrer" className="grid size-8 shrink-0 place-items-center rounded-full bg-white/20" aria-label="LinkedIn"><Icon name="linkedin" className="size-3.5" /></a>}</div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[28px] bg-card ring-1 ring-line transition hover:shadow-soft">
      <div className={`relative aspect-[4/4.4] ${!m.photo && ghost ? 'bg-[radial-gradient(70%_60%_at_50%_30%,#f4f6fa,#dfe5ee)] dark:bg-[radial-gradient(70%_60%_at_50%_30%,#273047,#151b2b)]' : 'bg-gradient-to-b from-tint to-card'}`}>
        {(m.photo || !ghost) && <div className="absolute inset-x-6 bottom-0 top-10 rounded-t-full bg-tint3/80" />}
        {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" className={`relative h-full w-full ${/\.svg$/i.test(m.photo) ? 'object-contain object-bottom pt-4' : 'object-cover object-top'}`} /> : ghost ? <Silhouette className="text-[#a9b6c9] dark:text-[#3a4663]" /> : <div className="relative grid h-full place-items-center"><span className="grid size-24 place-items-center rounded-full bg-brand text-3xl font-semibold text-white shadow-brand">{initials}</span></div>}
      </div>
      <div className="flex items-center justify-between gap-2 p-4"><div className="min-w-0"><div className="truncate font-semibold">{m.name}</div><div className="line-clamp-2 text-sm leading-snug text-muted">{m.role}</div></div>{m.linkedin && <a href={m.linkedin} target="_blank" rel="noreferrer" className="grid size-8 shrink-0 place-items-center rounded-full bg-tint text-primary" aria-label="LinkedIn"><Icon name="linkedin" className="size-3.5" /></a>}</div>
    </div>
  );
}

function TeamGroups({ preview, filter }) {
  const { content } = useContent();
  const team = visible(content.team);
  const groups = (content.teamGroups || []).filter((g) => !filter || filter === g.id);
  if (preview) {
    return (
      <>
        <SectionHead eyebrow="Our Team" title="The people *behind the work*" side={<Button to="/team" variant="white" icon="arrow">Meet everyone</Button>} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{team.slice(0, 4).map((m) => <Reveal key={m.id}><TeamCard m={m} /></Reveal>)}</div>
      </>
    );
  }
  const ungrouped = team.filter((m) => !groups.some((g) => g.id === m.group) && !filter);
  return (
    <>
      {groups.map((g, i) => {
        const people = team.filter((m) => m.group === g.id);
        if (!people.length) return null;
        return (
          <section key={g.id} className={i % 2 ? 'bg-paper py-20' : 'bg-card py-20'}>
            <Container>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div><div className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">{pad(i + 1)} · {people.length} people</div><h2 className="mt-2 text-3xl font-semibold tracking-tight">{g.title}</h2></div>
                {g.subtitle && <p className="max-w-sm text-right text-sm text-muted">{g.subtitle}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{people.map((m) => <Reveal key={m.id}><TeamCard m={m} /></Reveal>)}</div>
            </Container>
          </section>
        );
      })}
      {ungrouped.length > 0 && <section className="bg-card py-20"><Container><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{ungrouped.map((m) => <TeamCard key={m.id} m={m} />)}</div></Container></section>}
    </>
  );
}

export function TeamPage() {
  const { content } = useContent();
  usePageTitle('Our Team');
  const team = visible(content.team);
  const groups = content.teamGroups || [];
  const [filter, setFilter] = useState('');
  return (
    <>
      <PageHero crumbs={[['Resources', '/team'], ['Our Team']]} title={`Our awesome *${content.settings.brandName} family*`} subtitle="Engineers, AI specialists and designers building practical technology for growing businesses, together.">
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => setFilter('')} className={`rounded-full px-4 py-2 text-sm font-semibold ${!filter ? 'bg-night text-white' : 'bg-card ring-1 ring-line'}`}>{team.length} people</button>
          {groups.map((g) => <button key={g.id} onClick={() => setFilter(g.id)} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${filter === g.id ? 'bg-night text-white' : 'bg-card ring-1 ring-line'}`}>{g.title}<span className={`rounded-full px-1.5 text-xs ${filter === g.id ? 'bg-white/20' : 'bg-tint text-primary'}`}>{team.filter((m) => m.group === g.id).length}</span></button>)}
        </div>
      </PageHero>
      <TeamGroups filter={filter} />
      <Cta />
      <Contact source="team-page" />
    </>
  );
}

export function CareersPage() {
  const { content } = useContent();
  usePageTitle('Careers');
  const jobs = visible(content.careers);
  return (
    <>
      <PageHero crumbs={[['Resources', '/team'], ['Careers']]} title="Build the future *with us*" subtitle="We’re always looking for curious engineers, designers and AI builders. Here’s what’s open right now." />
      <section className="bg-paper py-16">
        <Container className="grid gap-4">
          {jobs.length === 0 && <p className="text-center text-muted">No open positions right now. Send your CV anyway; we read every one.</p>}
          {jobs.map((j) => (
            <Reveal key={j.id} className="flex flex-col justify-between gap-5 rounded-[28px] bg-card p-7 ring-1 ring-line md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-semibold">{j.title}</h3>
                <div className="mt-2 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-tint px-2.5 py-1 font-medium text-primary">{j.type}</span><span className="rounded-full bg-paper px-2.5 py-1 ring-1 ring-line">{j.location}</span></div>
                <p className="mt-3 max-w-2xl text-muted">{j.description}</p>
              </div>
              <Button to={`mailto:${content.settings.email}?subject=${encodeURIComponent(`Application: ${j.title}`)}`} icon="arrow">Apply now</Button>
            </Reveal>
          ))}
        </Container>
      </section>
      <Cta />
    </>
  );
}

/* ================================================================== Contact */
export function ContactPage() {
  const { content } = useContent();
  usePageTitle('Contact');
  const s = content.settings;
  const offices = s.offices || [];
  const [office, setOffice] = useState(0);
  const o = offices[office];
  const channels = contactChannels(s);
  const desc = { email: 'Send us the details, we reply within a business day.', phone: 'Call us directly, or message us on WhatsApp.', messenger: 'Message our Facebook page, fastest reply.' };
  return (
    <>
      <PageHero crumbs={[['Contact Us']]} title="Let’s build something *great together*" subtitle="An AI agent, a business system or a new website: tell us what you want to achieve and we’ll show you how to get there.">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm text-muted ring-1 ring-line"><Icon name="clock" className="size-4 text-primary" />We reply within one business day.</span>
      </PageHero>
      <section className="relative z-10 bg-paper pb-4">
        <Container className="-mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c, i) => c.phones ? (
            <div key={c.key} className="flex flex-col rounded-[28px] bg-card p-6 ring-1 ring-line">
              <span className="grid size-11 place-items-center rounded-xl bg-tint text-primary ring-1 ring-primary/10"><Icon name={c.icon} className="size-5" /></span>
              <h3 className="mt-5 text-lg font-semibold">{c.label}</h3>
              <p className="mt-1 text-sm text-muted">{desc.phone}</p>
              <PhoneLinks phones={c.phones} className="mt-4 text-sm" />
            </div>
          ) : (
            <SmartLink key={c.key} href={c.href} className={`group flex flex-col rounded-[28px] p-6 transition hover:-translate-y-0.5 ${i === 0 ? 'rounded-tr-[64px] bg-brand-deep text-white shadow-brand' : 'bg-card ring-1 ring-line hover:shadow-soft'}`}>
              <span className={`grid size-11 place-items-center rounded-xl ${i === 0 ? 'bg-white/15 ring-1 ring-white/25' : 'bg-tint text-primary ring-1 ring-primary/10'}`}><Icon name={c.icon} className="size-5" /></span>
              <h3 className="mt-5 text-lg font-semibold">{c.label}</h3>
              <p className={`mt-1 text-sm ${i === 0 ? 'text-white/75' : 'text-muted'}`}>{desc[c.key]}</p>
              <span className={`mt-4 flex items-center gap-1 break-all text-sm font-semibold ${i === 0 ? '' : 'text-primary'}`}>{c.value} <Icon name="arrow" className="size-4 shrink-0 transition group-hover:translate-x-1" /></span>
            </SmartLink>
          ))}
          {o && (
            <a href={o.map || `https://www.google.com/maps/search/${encodeURIComponent(o.address)}`} target="_blank" rel="noreferrer" className="group flex flex-col rounded-[28px] bg-card p-6 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-soft">
              <span className="grid size-11 place-items-center rounded-xl bg-tint text-primary ring-1 ring-primary/10"><Icon name="pin" className="size-5" /></span>
              <h3 className="mt-5 text-lg font-semibold">Visit our office{offices.length > 1 ? 's' : ''}</h3>
              <p className="mt-1 text-sm text-muted">{offices.map((x) => x.name).join(' · ')}</p>
              <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary">See the map <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" /></span>
            </a>
          )}
        </Container>
      </section>
      <Contact source="contact-page" />
      {o && (
        <section className="bg-paper py-24">
          <Container>
            <SectionHead eyebrow="Find Us" title="Come and *say hello*" subtitle="Drop by for a coffee and a chat about your project. Give us a call before you come, so the right people are in." side={
              Object.values(s.socials || {}).some(Boolean) && <div className="flex items-center gap-2"><span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Follow us</span>{Object.entries(s.socials).filter(([, v]) => v).map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer" aria-label={k} className="grid size-9 place-items-center rounded-full bg-card ring-1 ring-line hover:text-primary"><Icon name={k} className="size-4" /></a>)}</div>
            } />
            {offices.length > 1 && <div className="mb-5 flex flex-wrap gap-2">{offices.map((x, i) => <button key={x.id} onClick={() => setOffice(i)} className={`rounded-full px-4 py-2 text-sm font-semibold ${i === office ? 'bg-night text-white' : 'bg-card ring-1 ring-line'}`}>{x.name}</button>)}</div>}
            <div className="relative h-[440px] overflow-hidden rounded-[32px] rounded-tr-[100px] bg-tint3 shadow-soft ring-1 ring-line">
              <iframe title="Map" className="absolute inset-0 h-full w-full grayscale-[30%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(o.address)}&output=embed`} />
              <div className="absolute left-5 top-5 w-[min(320px,calc(100%-2.5rem))] rounded-[24px] bg-card p-5 shadow-soft">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">Visit us</div>
                <div className="mt-1 text-lg font-semibold">{o.name}</div>
                <p className="mt-2 text-sm text-muted">{o.address}</p>
                {o.phone && <a href={telLink(o.phone)} className="mt-3 flex items-center gap-2 text-sm font-semibold"><Icon name="phone" className="size-4 text-primary" />{o.phone}</a>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button to={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.address)}`} size="sm" iconLeft="send">Get directions</Button>
                  <button onClick={() => navigator.clipboard?.writeText(o.address)} className="flex items-center gap-1.5 rounded-full bg-paper px-3 text-[13px] font-semibold ring-1 ring-line"><Icon name="copy" className="size-3.5" />Copy address</button>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}
      <Faq />
    </>
  );
}

/* ================================================================== Legal + 404 */
export function LegalPage() {
  const { id } = useParams();
  const { content } = useContent();
  const p = (content.pages || []).find((x) => x.id === id);
  usePageTitle(p?.title || 'Page');
  if (!p) return <NotFound />;
  return (
    <>
      <PageHero crumbs={[[p.title]]} title={p.title} />
      <section className="bg-card py-16"><Container className="max-w-3xl"><Prose text={p.body} /></Container></section>
    </>
  );
}

export function NotFound() {
  usePageTitle('Page not found');
  return (
    <section className="hero-wash pt-[72px]">
      <Container className="flex flex-col items-center py-32 text-center">
        <div className="text-8xl font-semibold text-brand">404</div>
        <h1 className="mt-4 text-3xl font-semibold">This page does not exist</h1>
        <p className="mt-2 text-muted">It may have moved, or the link is wrong.</p>
        <Button to="/" icon="arrow" className="mt-8">Back to home</Button>
      </Container>
    </section>
  );
}
