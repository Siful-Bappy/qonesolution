import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { useContent, visible } from '../lib/content.jsx';
import {
  Button, Container, ContactForm, IconBox, Pill, ProjectCard, Reveal, SectionHead, SmartLink, Stars, Title,
  contactChannels, phoneList, PhoneLinks, plain, telLink, useSection,
} from './ui.jsx';
import { BrowserFrame, ProjectScreen, Screen } from './mocks.jsx';
import { CaseVisual, TypeBadge, typeIcon } from './casevisual.jsx';
import { Showreel } from './showreel.jsx';
import { isOnRequest, planInRegion, planPrice, useRegion } from '../lib/region.js';

const pad = (n) => String(n).padStart(2, '0');

/* ================================================================== Hero */
export function Hero() {
  const { content } = useContent();
  const h = content.hero;
  return (
    <section className="hero-wash relative overflow-hidden pt-[72px]">
      <div className="lines-bg pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative pb-20 pt-16 text-center lg:pt-20">
        {/* The first screen is shown at once (no fade-in), so visitors see it as soon as the page draws. */}
        <div className="flex justify-center"><Pill>{h.eyebrow}</Pill></div>
        <h1 className="mx-auto mt-6 max-w-5xl text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-balance sm:text-6xl lg:text-[76px]">
          {h.titleStart} <span className="text-brand">{h.highlight}</span> {h.titleEnd}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-lg">{h.subtitle}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          {h.primaryCta?.label && <Button to={h.primaryCta.href} size="lg" icon="arrow">{h.primaryCta.label}</Button>}
          {h.secondaryCta?.label && <Button to={h.secondaryCta.href} variant="white" size="lg">{h.secondaryCta.label}</Button>}
        </div>
        <Reveal className="no-scrollbar -mx-5 mt-16 overflow-x-auto px-5">
          <div className="mx-auto flex w-max items-end justify-center gap-3 pb-4">
            {(h.tiles || []).map((t) => <HeroTile key={t.id} t={t} />)}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function HeroTile({ t }) {
  if (t.big) {
    return (
      <div className="relative flex h-[200px] w-[280px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[36px] bg-brand-deep p-6 text-white shadow-brand sm:h-[220px] sm:w-[300px]">
        <div className="lines-bg-dark absolute inset-0" />
        <span className="relative grid size-11 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25"><Icon name={t.icon} className="size-5" /></span>
        <div className="relative max-w-[220px] text-lg font-semibold leading-snug">{t.label}</div>
      </div>
    );
  }
  if (t.value) {
    return (
      <div className="flex h-[150px] w-[170px] flex-col items-center justify-center rounded-[28px] bg-card p-5 shadow-soft ring-1 ring-line sm:w-[180px]">
        <div className="text-5xl font-semibold tracking-tight">{t.value}</div>
        <div className="mt-2 text-sm text-muted">{t.label}</div>
      </div>
    );
  }
  return (
    <div className="flex h-[130px] w-[110px] flex-col items-center justify-center gap-3 rounded-[28px] rounded-t-[60px] bg-tint3/70 p-4 ring-1 ring-primary/10">
      <IconBox name={t.icon} className="size-10" />
      <div className="text-[13px] font-medium text-ink/80">{t.label}</div>
    </div>
  );
}

/* ================================================================== Clients */
const CLIENT_TONES = ['#1f6bff', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
function ClientTile({ c, i }) {
  const tone = CLIENT_TONES[i % CLIENT_TONES.length];
  return (
    <div className="flex h-20 w-60 shrink-0 items-center gap-3.5 rounded-2xl bg-card px-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-soft">
      {c.logo ? <img src={c.logo} alt={c.name} className="max-h-12 max-w-full object-contain" /> : (
        <>
          <span className="grid size-11 shrink-0 place-items-center rounded-xl text-lg font-bold text-white" style={{ background: `linear-gradient(135deg, ${tone}, ${tone}bb)` }}>{(c.name || '?').slice(0, 1)}</span>
          <span className="min-w-0"><span className="block truncate text-lg font-semibold tracking-tight text-ink">{c.name}</span>{c.industry && <span className="block truncate text-xs text-muted">{c.industry}</span>}</span>
        </>
      )}
    </div>
  );
}

export function Clients() {
  const { content } = useContent();
  const sec = useSection('clients');
  const list = visible(content.clients);
  if (!list.length) return null;
  const half = list.length >= 12 ? Math.ceil(list.length / 2) : list.length;
  const rows = half < list.length ? [list.slice(0, half), list.slice(half)] : [list];
  return (
    <section className="bg-paper py-24">
      <Container><SectionHead center eyebrow={sec.eyebrow || 'Clients'} title={sec.title} subtitle={sec.subtitle} className="!mb-12" /></Container>
      <div className="mask-fade-x space-y-4 overflow-hidden">
        {rows.map((row, r) => {
          const loop = [...row, ...row, ...row, ...row];
          return (
            <div key={r} className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]" style={r ? { animationDirection: 'reverse', animationDuration: '55s' } : undefined}>
              {loop.map((c, i) => <ClientTile key={i} c={c} i={(i % row.length) + r * half} />)}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ================================================================== Services */
export function ServiceCard({ s, i }) {
  const tints = ['from-tint3/90 to-tint', 'from-tint2 to-tint', 'from-tint to-tint3/70'];
  return (
    <Link to={`/services/${s.id}`} className={`group relative block h-full overflow-hidden rounded-[32px] rounded-br-[90px] bg-gradient-to-br ${tints[i % 3]} p-7 ring-1 ring-primary/10 transition duration-300 hover:shadow-soft`}>
      <span className="num-ghost pointer-events-none absolute -right-1 -top-1 text-[110px]">{pad(i + 1)}</span>
      <IconBox name={s.icon} className="relative" />
      <h3 className="relative mt-8 text-xl font-semibold">{s.title}</h3>
      <p className="relative mt-2 text-[15px] leading-relaxed text-muted">{s.short}</p>
      <div className="relative mt-5 flex flex-wrap gap-1.5">
        {(s.bullets || []).slice(0, 4).map((b) => <span key={b} className="rounded-full bg-card/85 px-3 py-1 text-xs font-medium text-ink/75 ring-1 ring-line">{b}</span>)}
      </div>
      <span className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">Explore service <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" /></span>
    </Link>
  );
}

export function Services() {
  const { content } = useContent();
  const sec = useSection('services');
  const list = visible(content.services);
  const left = list.filter((_, i) => i % 2 === 0);
  const right = list.filter((_, i) => i % 2 === 1);
  return (
    <section className="relative overflow-hidden bg-card py-24 lg:py-32">
      <div className="lines-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -right-20 top-0 size-64 rounded-full bg-tint3/60" />
      <Container className="relative grid gap-12 lg:grid-cols-[0.9fr_1.6fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} className="!mb-8" />
          <div className="flex flex-wrap items-center gap-4">
            <Button to="/contact" icon="arrow">Talk to us, it’s free</Button>
            <span className="text-sm text-muted">{list.length} services · one team</span>
          </div>
          <div className="mt-12 hidden items-end gap-2 lg:flex">
            <span className="size-24 rounded-t-full bg-tint3" /><span className="size-16 rounded-full bg-tint2" /><span className="h-20 w-20 rounded-t-[40px] bg-tint3/80" /><span className="size-10 rounded-tl-full bg-tint3" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-5">{left.map((s) => <Reveal key={s.id}><ServiceCard s={s} i={list.indexOf(s)} /></Reveal>)}</div>
          <div className="space-y-5 sm:mt-20">{right.map((s) => <Reveal key={s.id}><ServiceCard s={s} i={list.indexOf(s)} /></Reveal>)}</div>
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== AI showcase */
function ChatDemo() {
  const { content } = useContent();
  const msgs = content.aiDemo?.messages || [];
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setOn(true); }, { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || !msgs.length) return undefined;
    if (shown >= msgs.length) { const t = setTimeout(() => setShown(0), 6000); return () => clearTimeout(t); }
    const bot = msgs[shown]?.from === 'bot';
    setTyping(bot);
    const t = setTimeout(() => { setTyping(false); setShown((n) => n + 1); }, shown === 0 ? 500 : bot ? 1500 : 1000);
    return () => clearTimeout(t);
  }, [shown, on, msgs]);
  return (
    <div ref={ref} className="rounded-2xl bg-card p-4 text-ink shadow-xl">
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <span className="grid size-9 place-items-center rounded-full bg-brand text-white"><Icon name="bot" className="size-5" /></span>
        <div className="flex-1"><div className="text-sm font-semibold">{content.settings.brandName} AI Agent</div><div className="text-xs text-emerald-600">{typing ? 'typing…' : '● online'}</div></div>
        <span className="rounded-full bg-tint px-2.5 py-1 text-xs font-medium text-primary">WhatsApp</span>
      </div>
      <div className="flex h-[260px] flex-col justify-end gap-2 pt-3">
        {msgs.slice(0, shown).map((m, i) => (
          <div key={`${i}-${m.text}`} className={`msg-pop max-w-[85%] rounded-2xl px-3.5 py-2 text-[13px] leading-snug ${m.from === 'bot' ? 'self-start rounded-tl-sm bg-brand text-white' : 'self-end rounded-tr-sm bg-paper ring-1 ring-line'}`}>{m.text}</div>
        ))}
        {typing && <div className="typing msg-pop flex gap-1 self-start rounded-2xl rounded-tl-sm bg-tint px-4 py-3"><span className="size-1.5 rounded-full bg-primary" /><span className="size-1.5 rounded-full bg-primary" /><span className="size-1.5 rounded-full bg-primary" /></div>}
      </div>
    </div>
  );
}

export function AiShowcase() {
  const { content } = useContent();
  const sec = useSection('ai');
  const ai = visible(content.services).filter((s) => /ai/i.test(s.group));
  const stats = content.aiDemo?.stats || [];
  return (
    <section className="tint-wash py-24 lg:py-32">
      <Container>
        <SectionHead eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} side={<Button to="/contact" icon="arrow">Start your AI project</Button>} />
        <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
          <Reveal className="relative overflow-hidden rounded-[36px] rounded-tr-[110px] bg-brand-deep p-7 text-white shadow-brand sm:p-9">
            <div className="lines-bg-dark absolute inset-0" />
            <div className="relative">
              <h3 className="max-w-md text-2xl font-semibold leading-tight sm:text-[28px]">Every customer, answered in seconds</h3>
              <p className="mt-3 max-w-md text-white/75">Prices, stock, orders and bookings handled in chat, in Bangla and English, day and night.</p>
              <div className="mt-6"><ChatDemo /></div>
            </div>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2">
            {stats.map((s, i) => (
              <Reveal key={s.id} className="flex flex-col justify-between rounded-[28px] bg-card p-6 ring-1 ring-line">
                <IconBox name={['clock', 'zap', 'bot'][i % 3]} />
                <div className="mt-8"><div className="text-4xl font-semibold tracking-tight text-brand">{s.value}</div><div className="mt-1 text-sm text-muted">{s.label}</div></div>
              </Reveal>
            ))}
            <Reveal className={`rounded-[28px] rounded-br-[80px] bg-night p-6 text-white ${stats.length % 2 === 0 ? 'sm:col-span-2' : ''}`}>
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">AI services</div>
              <div className="mt-1 text-lg font-semibold">What we build with AI</div>
              <div className="mt-4 flex flex-wrap gap-2">
                {ai.map((s) => <Link key={s.id} to={`/services/${s.id}`} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 transition hover:bg-white/20">{s.title}<Icon name="arrowUpRight" className="size-3" /></Link>)}
                <Link to="/portfolio" className="flex items-center gap-1 px-1 py-1.5 text-xs text-white/60 hover:text-white">See our work <Icon name="arrow" className="size-3" /></Link>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== Products */
export function ProductCard({ p }) {
  const badge = { Live: 'bg-emerald-500/10 text-emerald-700', Beta: 'bg-amber-500/10 text-amber-700', 'Coming soon': 'bg-ink/5 text-muted' }[p.status] || 'bg-tint text-primary';
  return (
    <Link to={`/products/${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-card ring-1 ring-line transition hover:shadow-soft">
      <div className="bg-gradient-to-b from-tint3/70 to-tint px-6 pt-6">
        <div className="aspect-[16/10] overflow-hidden rounded-t-xl border-4 border-b-0 border-night bg-night shadow-lg transition duration-500 group-hover:-translate-y-1"><Screen image={p.image} mock={p.mock} alt={p.name} /></div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between"><h3 className="text-xl font-semibold">{p.name}</h3>{p.status && <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge}`}>{p.status}</span>}</div>
        <p className="mt-1 text-sm font-medium text-primary">{p.tagline}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.description}</p>
        <div className="mt-6 flex items-center justify-between border-t border-line pt-5 mt-auto">
          <span className="font-semibold">{p.price}</span>
          <span className="flex items-center gap-1 text-sm font-semibold text-primary">Details <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" /></span>
        </div>
      </div>
    </Link>
  );
}

export function Products() {
  const { content } = useContent();
  const sec = useSection('products');
  const list = visible(content.products);
  if (!list.length) return null;
  return (
    <section className="bg-card py-24 lg:py-32">
      <Container>
        <SectionHead eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} side={<Button to="/products" variant="white" icon="arrow">All products</Button>} />
        <div className={`grid gap-5 md:grid-cols-2 ${list.length > 2 ? 'lg:grid-cols-3' : ''}`}>{list.map((p) => <Reveal key={p.id}><ProductCard p={p} /></Reveal>)}</div>
      </Container>
    </section>
  );
}

/* ================================================================== Solution finder */
export function Solutions() {
  const { content } = useContent();
  const sec = useSection('solutions');
  const list = content.solutions || [];
  const [active, setActive] = useState(0);
  if (!list.length) return null;
  const cur = list[Math.min(active, list.length - 1)];
  const service = content.services.find((s) => s.id === cur.service);
  return (
    <section className="bg-card py-24 lg:py-32">
      <Container>
        <SectionHead eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} />
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="grid content-start gap-2.5">
            {list.map((s, i) => (
              <button key={s.id} onClick={() => setActive(i)} className={`flex items-center gap-4 rounded-2xl px-5 py-4 text-left transition ${i === active ? 'bg-night text-white shadow-soft' : 'bg-paper ring-1 ring-line hover:ring-ink/20'}`}>
                <span className={`font-mono text-xs font-semibold ${i === active ? 'text-accent' : 'text-primary'}`}>{pad(i + 1)}</span>
                <span className="flex-1"><span className="block font-semibold">{s.goal}</span><span className={`block text-xs ${i === active ? 'text-white/60' : 'text-muted'}`}>{s.title}</span></span>
                <Icon name="arrow" className={`size-4 ${i === active ? 'text-white' : 'text-muted'}`} />
              </button>
            ))}
          </div>
          <div key={cur.id} className="fade-in rounded-[32px] rounded-tr-[110px] bg-gradient-to-br from-tint3/80 via-tint to-tint2 p-7 ring-1 ring-primary/10 sm:p-9">
            <div className="flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-wider"><span className="text-primary">Recommended for you</span><span className="text-muted">{pad(active + 1)} / {pad(list.length)}</span></div>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{cur.title}</h3>
            {service && <p className="mt-3 text-muted">{service.short}</p>}
            <div className="mt-6 space-y-3">
              {(cur.points || []).map((p) => (
                <div key={p} className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3.5 ring-1 ring-line"><span className="grid size-8 place-items-center rounded-lg bg-brand text-white"><Icon name="check" className="size-4" strokeWidth={2.6} /></span><span className="font-medium">{p}</span></div>
              ))}
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted"><Icon name="info" className="size-4" />We recommend a platform only after understanding your requirements.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to={`/contact?service=${encodeURIComponent(service?.title || '')}`} icon="arrow">Start this project</Button>
              {service && <Button to={`/services/${service.id}`} variant="white">Learn more</Button>}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== Work carousel */
export function Work({ service, title, subtitle, eyebrow }) {
  const { content } = useContent();
  const sec = useSection('work');
  let list = visible(content.projects);
  if (service) list = list.filter((p) => p.service === service);
  list = [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const ref = useRef(null);
  if (!list.length) return null;
  const scroll = (d) => ref.current?.scrollBy({ left: d * 420, behavior: 'smooth' });
  return (
    <section className="tint-wash py-24 lg:py-32">
      <Container>
        <SectionHead eyebrow={eyebrow || sec.eyebrow} title={title || sec.title} subtitle={subtitle ?? sec.subtitle} side={
          <div className="flex items-center gap-2">
            <Button to="/portfolio" variant="white" icon="arrow">View full portfolio</Button>
            {list.length > 2 && <>
              <button onClick={() => scroll(-1)} className="grid size-11 place-items-center rounded-full bg-card ring-1 ring-line hover:ring-ink/30" aria-label="Previous"><Icon name="arrow" className="size-4 rotate-180" /></button>
              <button onClick={() => scroll(1)} className="grid size-11 place-items-center rounded-full bg-card ring-1 ring-line hover:ring-ink/30" aria-label="Next"><Icon name="arrow" className="size-4" /></button>
            </>}
          </div>
        } />
      </Container>
      <div ref={ref} className="no-scrollbar carousel-pad flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
        {list.map((p, i) => <div key={p.id} className="w-[86%] shrink-0 snap-start sm:w-[400px]"><ProjectCard project={p} index={i} /></div>)}
      </div>
    </section>
  );
}

/* ================================================================== Case studies showcase */
export function CaseStudyTeaser() {
  const { content } = useContent();
  const sec = useSection('casestudy');
  const list = visible(content.caseStudies);
  const first = Math.max(0, list.findIndex((c) => c.featured));
  const [pick, setPick] = useState(null);
  const cs = list[pick ?? first];
  if (!cs) return null;
  return (
    <section className="bg-card py-24 lg:py-32">
      <Container>
        <SectionHead eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} side={list.length > 1 ? <Button to="/case-studies" variant="white" icon="arrow">All case studies</Button> : true} />
        {list.length > 1 && (
          <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1" role="tablist">
            {list.map((c, i) => {
              const on = c.id === cs.id;
              return (
                <button key={c.id} role="tab" aria-selected={on} onClick={() => setPick(i)} className={`flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left transition ${on ? 'bg-night text-white shadow-soft' : 'bg-paper ring-1 ring-line hover:ring-ink/30'}`}>
                  <span className={`grid size-8 place-items-center rounded-xl ${on ? 'bg-brand' : 'bg-card text-primary ring-1 ring-line'}`}><Icon name={typeIcon(c.type)} className="size-4" /></span>
                  <span><span className={`block text-[11px] font-semibold uppercase tracking-wider ${on ? 'text-white/60' : 'text-muted'}`}>{c.type || 'Case study'}</span><span className="block text-sm font-semibold">{plain(c.client).split(' (')[0]}</span></span>
                </button>
              );
            })}
          </div>
        )}
        <div key={cs.id} className="fade-in grid items-center gap-10 rounded-[36px] rounded-tr-[110px] bg-gradient-to-br from-tint3/70 via-tint to-tint2 p-6 ring-1 ring-primary/10 sm:p-10 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2"><TypeBadge type={cs.type} /><span className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/15">{plain(cs.client)}</span></div>
            <h3 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"><Title text={cs.title} /></h3>
            <p className="mt-4 line-clamp-4 leading-relaxed text-muted">{cs.intro}</p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {(cs.results || []).slice(0, 3).map((r) => (
                <div key={r.label} className="rounded-2xl bg-card p-4 ring-1 ring-line"><div className="text-2xl font-semibold text-brand">{r.badge || r.after}</div><div className="mt-1 text-xs text-muted">{r.label}</div></div>
              ))}
            </div>
            <Button to={`/case-study/${cs.id}`} icon="arrow" className="mt-7">Read the full case study</Button>
          </div>
          <div className="min-w-0"><CaseVisual cs={cs} /></div>
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== Why us */
export function Why() {
  const { content } = useContent();
  const sec = useSection('why');
  const list = content.why || [];
  const [active, setActive] = useState(0);
  if (!list.length) return null;
  const cur = list[Math.min(active, list.length - 1)];
  return (
    <section className="bg-paper py-24 lg:py-32">
      <Container className="grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} className="!mb-8" />
          <div className="border-t border-line">
            {list.map((w, i) => (
              <button key={w.id} onClick={() => setActive(i)} className="group relative flex w-full items-center gap-5 border-b border-line py-5 text-left">
                <span className={`font-mono text-xs font-semibold ${i === active ? 'text-primary' : 'text-muted'}`}>{pad(i + 1)}</span>
                <span className={`flex-1 text-xl font-semibold transition sm:text-2xl ${i === active ? 'text-ink' : 'text-ink/40 group-hover:text-ink/70'}`}>{w.title}</span>
                <span className={`grid size-9 place-items-center rounded-full transition ${i === active ? 'bg-brand text-white' : 'text-muted ring-1 ring-line'}`}><Icon name={i === active ? 'arrow' : 'arrowUpRight'} className="size-4" /></span>
                {i === active && <span className="absolute -bottom-px left-0 h-0.5 w-28 bg-brand" />}
              </button>
            ))}
          </div>
          <Button to="/contact" icon="arrow" className="mt-8">Talk to us, it’s free</Button>
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div key={cur.id} className="fade-in relative overflow-hidden rounded-[36px] rounded-tr-[110px] bg-brand-deep p-8 text-white shadow-brand sm:p-10">
            <div className="lines-bg-dark absolute inset-0" />
            <div className="relative">
              <span className="grid size-12 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25"><Icon name={cur.icon || 'sparkles'} className="size-6" /></span>
              <h3 className="mt-8 text-3xl font-semibold">{cur.title}</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-white/80">{cur.text}</p>
              {(cur.tags || []).length > 0 && (
                <div className="mt-10 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
                  <div className="flex flex-wrap gap-2">{cur.tags.map((t) => <span key={t} className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium"><Icon name="check" className="size-3" strokeWidth={3} />{t}</span>)}</div>
                </div>
              )}
              {cur.instead && <p className="mt-5 flex items-center gap-2 text-sm text-white/70"><Icon name="xCircle" className="size-4 shrink-0" />Instead of: <span className="line-through">{cur.instead}</span></p>}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== Process */
export function Process() {
  const { content } = useContent();
  const sec = useSection('process');
  const list = content.process || [];
  return (
    <section className="bg-card py-24 lg:py-32">
      <Container>
        <SectionHead center eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} />
        <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
          <div className="absolute left-[4%] right-[12%] top-6 hidden h-px bg-gradient-to-r from-tint3 via-primary/30 to-tint3 lg:block" />
          {list.map((p, i) => {
            const last = i === list.length - 1;
            return (
              <Reveal key={p.id} className="relative">
                <span className={`relative grid size-12 place-items-center rounded-xl ${last ? 'bg-brand text-white shadow-brand' : 'bg-card text-primary ring-1 ring-primary/20'}`}><Icon name={p.icon || 'check'} className="size-5" /></span>
                <div className="mt-5 flex items-center gap-2 font-mono text-xs font-semibold text-primary">Step {pad(i + 1)}{last && <span className="rounded-full bg-tint px-2 py-0.5 text-[10px]">ONGOING</span>}</div>
                <h3 className="mt-1.5 text-lg font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.text}</p>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-center gap-4 text-sm text-muted">Step one is free, and there’s no obligation. <Button to="/contact" variant="dark" icon="arrow">Book a free consultation</Button></div>
      </Container>
    </section>
  );
}

/* ================================================================== Testimonials */
export function Testimonials() {
  const { content } = useContent();
  const sec = useSection('testimonials');
  const list = visible(content.testimonials);
  if (!list.length) return null;
  return (
    <section className="tint-wash py-24 lg:py-32">
      <Container>
        <SectionHead center eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} />
        <div className={`mx-auto grid gap-5 ${list.length === 2 ? 'max-w-4xl md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          {list.map((t) => (
            <Reveal key={t.id} className="flex flex-col rounded-[28px] rounded-tr-[64px] bg-card p-7 shadow-soft ring-1 ring-line">
              <div className="flex items-center justify-between"><Stars n={Number(t.rating) || 5} /><Icon name="quote" className="size-7 text-primary/25" /></div>
              <p className="mt-5 flex-1 leading-relaxed text-ink/80">“{t.quote}”</p>
              <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                {t.photo ? <img src={t.photo} alt="" className="size-11 rounded-full object-cover" /> : <span className="grid size-11 place-items-center rounded-full bg-brand font-semibold text-white">{(t.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>}
                <div><div className="font-semibold">{t.name}</div><div className="text-sm text-muted">{[t.role, t.company].filter(Boolean).join(', ')}</div></div>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== About (home) */
export function AboutShort() {
  const { content } = useContent();
  const sec = useSection('about');
  const a = content.about;
  const stats = content.settings.stats || [];
  const imgs = aboutPictures(content);
  return (
    <section className="relative overflow-hidden bg-card py-24 lg:py-32">
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-tint3/60" />
      <Container className="relative grid items-center gap-14 lg:grid-cols-2">
        <Reveal className="grid grid-cols-[1.3fr_1fr] gap-3">
          <div className="space-y-3">
            <div className="aspect-[4/3] overflow-hidden rounded-[28px] rounded-tl-[80px] bg-night">{imgs[0] ? <img src={imgs[0]} alt="" loading="lazy" className={shotCls(imgs[0])} /> : <Screen mock="erp" />}</div>
            <div className="grid grid-cols-[1fr_1.2fr] gap-3">
              <div className="aspect-[3/4] overflow-hidden rounded-[28px] rounded-bl-[70px] bg-night">{imgs[1] ? <img src={imgs[1]} alt="" loading="lazy" className={shotCls(imgs[1])} /> : <Screen mock="workflow" />}</div>
              <div className="flex flex-col justify-end rounded-[28px] rounded-t-[80px] bg-gradient-to-b from-tint3 to-tint p-5"><div className="text-4xl font-semibold">{stats[1]?.value}</div><div className="mt-1 text-sm text-muted">{stats[1]?.label}</div></div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex aspect-square flex-col justify-center rounded-[28px] rounded-tr-[70px] bg-gradient-to-br from-tint3 to-tint2 p-5"><div className="text-4xl font-semibold">{stats[0]?.value}</div><div className="mt-1 text-sm text-muted">{stats[0]?.label}</div></div>
            <div className="aspect-[3/4.4] overflow-hidden rounded-[28px] rounded-br-[80px] bg-night">{imgs[2] ? <img src={imgs[2]} alt="" loading="lazy" className={shotCls(imgs[2])} /> : <Screen mock="inbox-ai" />}</div>
          </div>
        </Reveal>
        <div>
          <SectionHead eyebrow={sec.eyebrow} title={sec.title || a.title} className="!mb-6" />
          <p className="text-lg leading-relaxed text-muted">{a.intro}</p>
          <p className="mt-4 leading-relaxed text-muted">{(a.story || '').split(/\n{2,}/)[1] || ''}</p>
          <div className="mt-7 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">What we do</div>
          <div className="mt-3 flex flex-wrap gap-2">{visible(content.services).slice(0, 6).map((s) => <Link key={s.id} to={`/services/${s.id}`} className="rounded-full bg-paper px-3.5 py-1.5 text-sm ring-1 ring-line transition hover:text-primary hover:ring-primary/30">{s.title}</Link>)}</div>
          <div className="mt-8 flex flex-wrap gap-3"><Button to="/contact" icon="arrow">Get a free consultation</Button><Button to="/about" variant="white">More about us</Button></div>
        </div>
      </Container>
    </section>
  );
}

/** Pictures for the About blocks: uploaded office/team photos first, then real screenshots of our websites. */
export function aboutPictures(content) {
  const own = (content.about?.images || []).map((x) => (typeof x === 'string' ? x : x?.url)).filter(Boolean);
  const shots = visible(content.projects || []).filter((p) => p.featured && /^\/portfolio\/.+\.(jpe?g|png|webp)$/i.test(p.image || '')).map((p) => p.image);
  return [...own, ...shots].slice(0, 3);
}
const shotCls = (src) => (/^\/portfolio\//.test(src) ? 'h-full w-full object-cover object-left-top' : 'h-full w-full object-cover');

/* ================================================================== Founder */
export function Founder() {
  const { content } = useContent();
  const sec = useSection('founder');
  const f = content.about?.founder;
  // Not shown until the founder's real name or photo is filled in (no "Founder Name" placeholder in public).
  if (!f?.quote || (!f.photo && /^(founder name)?$/i.test((f.name || '').trim()))) return null;
  return (
    <section className="tint-wash relative overflow-hidden py-24 lg:py-28">
      <div className="pointer-events-none absolute -bottom-20 -right-16 size-60 rounded-full bg-tint3/70" />
      <Container className="relative grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="relative mx-auto w-full max-w-sm">
          <div className="absolute -left-6 -top-6 size-40 rounded-full bg-tint3" />
          <div className="relative aspect-square overflow-hidden rounded-full border-[10px] border-white bg-gradient-to-b from-tint3 to-tint shadow-soft">
            {f.photo ? <img src={f.photo} alt={f.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-7xl font-semibold text-primary/40">{(f.name || 'F').split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>}
          </div>
          <div className="absolute -right-2 bottom-8 rounded-2xl bg-card px-4 py-3 shadow-soft ring-1 ring-line"><div className="font-semibold">{f.name}</div><div className="text-xs text-muted">{f.role}</div></div>
        </Reveal>
        <div>
          <SectionHead eyebrow={sec.eyebrow} title={sec.title} className="!mb-6" />
          <Icon name="quote" className="size-10 text-primary/30" />
          <div className="mt-3 space-y-4 text-[17px] leading-relaxed text-ink/75">{f.quote.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <div><div className="text-xl font-semibold italic text-brand">— {f.name}</div><div className="text-sm text-muted">{f.role}</div></div>
            <Button to="/contact" icon="arrow">Book a call</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== Tech */
export function Tech({ items }) {
  const { content } = useContent();
  const sec = useSection('tech');
  const groups = items ? [{ id: 'x', icon: 'cpu', group: 'Built with', subtitle: 'Tools for this service', items }] : content.tech || [];
  return (
    <section className="bg-paper py-24 lg:py-32">
      <Container>
        <SectionHead center eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} />
        <div className="mx-auto max-w-5xl divide-y divide-line border-y border-line">
          {groups.map((g) => (
            <Reveal key={g.id} className="grid gap-4 py-6 md:grid-cols-[260px_1fr] md:items-center">
              <div className="flex items-center gap-3"><IconBox name={g.icon || 'cpu'} className="size-10" /><div><div className="font-semibold">{g.group}</div>{g.subtitle && <div className="text-sm text-muted">{g.subtitle}</div>}</div></div>
              <div className="flex flex-wrap gap-2">{(g.items || []).map((t) => <span key={t} className="rounded-full bg-card px-3.5 py-1.5 text-sm font-medium shadow-sm ring-1 ring-line">{t}</span>)}</div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== Pricing */
export function RegionSwitch({ region, setRegion, className = '' }) {
  return (
    <div className={`inline-flex rounded-full bg-card p-1 text-sm ring-1 ring-line ${className}`} role="group" aria-label="Price region">
      {[['bd', 'Bangladesh (৳)'], ['intl', 'International ($)']].map(([id, label]) => (
        <button key={id} type="button" onClick={() => setRegion(id)} aria-pressed={region === id} className={`rounded-full px-4 py-1.5 font-semibold transition ${region === id ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}>{label}</button>
      ))}
    </div>
  );
}

export function PlanCard({ plan, region = 'bd' }) {
  const pop = plan.popular;
  const price = planPrice(plan, region);
  const onRequest = isOnRequest(price);
  const ask = `/contact?plan=${encodeURIComponent(`${plan.name} (${price}${region === 'intl' ? ', international' : ''})`)}`;
  return (
    <div className={`relative flex h-full flex-col rounded-[28px] p-7 ${pop ? 'bg-night text-white shadow-[0_40px_80px_-30px_rgba(6,11,38,.6)]' : 'bg-card ring-1 ring-line'}`}>
      {pop && <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"><div className="absolute -right-20 -top-20 size-64 rounded-full bg-primary/40 blur-3xl" /></div>}
      <div className="relative flex items-start justify-between gap-2"><h3 className="text-lg font-semibold">{plan.name}</h3>{pop && <span className="shrink-0 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold">Most popular</span>}</div>
      {plan.tech && <div className={`relative mt-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${pop ? 'text-accent' : 'text-primary'}`}>{plan.tech}</div>}
      <p className={`relative mt-2 text-sm ${pop ? 'text-white/60' : 'text-muted'}`}>{plan.description}</p>
      <div className="relative mt-6"><span className="text-3xl font-semibold tracking-tight">{price}</span>{plan.period && !onRequest && <span className={`ml-1.5 text-sm ${pop ? 'text-white/60' : 'text-muted'}`}>{plan.period}</span>}</div>
      <Button to={ask} variant={pop ? 'brand' : 'dark'} className="relative mt-6 w-full" icon="arrow">{onRequest ? 'Request a price' : 'Get started'}</Button>
      <ul className={`relative mt-7 space-y-3 border-t pt-6 ${pop ? 'border-white/10' : 'border-line'}`}>
        {(plan.features || []).map((f) => <li key={f} className="flex gap-2.5 text-sm"><Icon name="check" className={`mt-0.5 size-4 shrink-0 ${pop ? 'text-accent' : 'text-primary'}`} strokeWidth={2.6} />{f}</li>)}
      </ul>
    </div>
  );
}

export function PricingTeaser() {
  const { content } = useContent();
  const sec = useSection('pricing');
  const groups = content.pricingGroups || [];
  const [region, setRegion] = useRegion();
  const plans = visible(content.plans).filter((p) => planInRegion(p, region));
  if (!groups.length) return null;
  return (
    <section className="bg-card py-24 lg:py-32">
      <Container>
        <SectionHead center eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} />
        <div className="-mt-6 mb-8 flex justify-center"><RegionSwitch region={region} setRegion={setRegion} /></div>
        <div className={`grid gap-4 md:grid-cols-2 ${groups.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {groups.map((g) => {
            const gp = plans.filter((p) => p.group === g.id);
            const first = gp.find((p) => !isOnRequest(planPrice(p, region)));
            const pop = gp.find((p) => p.popular) || gp[0];
            return (
              <Reveal key={g.id}>
                <Link to={`/pricing?tab=${g.id}`} className="group flex h-full flex-col rounded-[28px] bg-paper p-6 ring-1 ring-line transition hover:bg-card hover:shadow-soft">
                  <div className="flex items-start justify-between"><IconBox name={g.icon || 'tag'} className="size-10" /><Icon name="arrowUpRight" className="size-4 text-muted" /></div>
                  <h3 className="mt-6 font-semibold">{g.title}</h3>
                  <div className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">{first ? 'Starting from' : 'Pricing'}</div>
                  <div className="text-3xl font-semibold tracking-tight">{first ? planPrice(first, region).replace(/^From\s+/i, '') : 'On request'}{first?.period && <span className="ml-1 text-sm font-normal text-muted">{first.period}</span>}</div>
                  <ul className="mt-5 space-y-1.5 border-t border-line pt-5 text-sm text-muted">{(pop?.features || []).slice(0, 3).map((f) => <li key={f}>{f}</li>)}</ul>
                  <span className="mt-auto flex items-center gap-1 pt-6 text-sm font-semibold text-primary">See packages <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" /></span>
                </Link>
              </Reveal>
            );
          })}
        </div>
        <Reveal className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-night px-6 py-4 text-sm text-white/70">
          <span>{content.settings.priceNote}</span>
          <Button to="/pricing" variant="light" size="sm" icon="arrow">Compare all packages</Button>
        </Reveal>
      </Container>
    </section>
  );
}

/* ================================================================== FAQ */
export function Faq({ items, title }) {
  const { content } = useContent();
  const sec = useSection('faq');
  const list = items || visible(content.faqs);
  const [open, setOpen] = useState(0);
  if (!list.length) return null;
  return (
    <section className="bg-card py-24 lg:py-32">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <SectionHead eyebrow={sec.eyebrow} title={title || sec.title} subtitle={sec.subtitle} className="!mb-8" />
          <div className="rounded-[28px] rounded-tr-[64px] bg-tint p-6 ring-1 ring-primary/10">
            <div className="font-semibold">Still have a question?</div>
            <p className="mt-1 text-sm text-muted">We reply within one business day.</p>
            <div className="mt-4 space-y-2.5">
              {contactChannels(content.settings).flatMap((c) => (c.phones ? c.phones.map((ph) => ({ ...c, key: `p-${ph.number}`, href: telLink(ph.number), value: ph.label ? `${ph.number} (${ph.label})` : ph.number })) : [c])).map((c) => <SmartLink key={c.key} href={c.href} className="flex items-center gap-3 text-sm font-medium hover:text-primary"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-primary ring-1 ring-primary/15"><Icon name={c.icon} className="size-4" /></span>{c.value}</SmartLink>)}
            </div>
          </div>
        </div>
        <div className="border-t border-line">
          {list.map((f, i) => (
            <div key={f.id || i} className="border-b border-line">
              <button className="flex w-full items-center justify-between gap-4 py-5 text-left" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                <span className={`text-[17px] font-semibold ${open === i ? 'text-primary' : ''}`}>{f.q}</span>
                <span className={`grid size-8 shrink-0 place-items-center rounded-full transition ${open === i ? 'rotate-45 bg-brand text-white' : 'ring-1 ring-line'}`}><Icon name="plus" className="size-4" /></span>
              </button>
              {open === i && <p className="fade-in pb-6 pr-12 leading-relaxed text-muted">{f.a}</p>}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================================================================== CTA */
export function Cta() {
  const { content } = useContent();
  const sec = useSection('cta');
  return (
    <section className="bg-paper py-16">
      <Container>
        <Reveal className="relative overflow-hidden rounded-[40px] rounded-tr-[140px] bg-brand-deep px-6 py-16 text-center text-white shadow-brand sm:px-16 sm:py-20">
          <div className="lines-bg-dark absolute inset-0" />
          <div className="absolute -bottom-16 -left-16 size-48 rounded-full bg-white/10" />
          <div className="absolute bottom-0 left-20 size-20 rounded-t-full bg-white/10" />
          <div className="absolute right-10 top-8 size-12 rounded-full bg-white/15" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl">{plain(sec.title)}</h2>
            {sec.subtitle && <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">{sec.subtitle}</p>}
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button to="/contact" variant="light" size="lg" icon="arrow">Book a free consultation</Button>
              {phoneList(content.settings)[0] && <Button to={telLink(phoneList(content.settings)[0].number)} variant="glass" size="lg" iconLeft="phone">{phoneList(content.settings)[0].number}</Button>}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ================================================================== Contact */
export function Contact({ source }) {
  const { content } = useContent();
  const sec = useSection('contact');
  const s = content.settings;
  return (
    <section className="bg-card py-24 lg:py-32">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.35fr]">
        <div>
          <SectionHead eyebrow={sec.eyebrow} title={sec.title} subtitle={sec.subtitle} className="!mb-8" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {(s.promises || []).map((t) => <li key={t} className="flex items-center gap-2.5 text-sm"><span className="grid size-5 place-items-center rounded-full bg-tint text-primary"><Icon name="check" className="size-3" strokeWidth={3} /></span>{t}</li>)}
          </ul>
          <div className="mt-8 grid gap-3">
            {contactChannels(s).map((c) => c.phones ? (
              <div key={c.key} className="flex items-center gap-4 rounded-2xl bg-paper p-4 ring-1 ring-line">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-brand"><Icon name={c.icon} className="size-5" /></span>
                <span className="flex-1"><span className="mb-1 block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">{c.label}</span><PhoneLinks phones={c.phones} className="!space-y-1 text-[15px]" /></span>
              </div>
            ) : (
              <SmartLink key={c.key} href={c.href} className="group flex items-center gap-4 rounded-2xl bg-paper p-4 ring-1 ring-line transition hover:bg-card hover:shadow-soft">
                <span className="grid size-11 place-items-center rounded-xl bg-brand text-white shadow-brand"><Icon name={c.icon} className="size-5" /></span>
                <span className="flex-1"><span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">{c.label}</span><span className="block font-semibold">{c.value}</span></span>
                <Icon name="arrowUpRight" className="size-4 text-muted transition group-hover:text-primary" />
              </SmartLink>
            ))}
          </div>
        </div>
        <Reveal><ContactForm source={source} /></Reveal>
      </Container>
    </section>
  );
}

/* Live demo websites: full sites we built for different industries, each opens in a new tab. */
// "Live websites" section: set per project in the dashboard (showcase yes/no); empty = demo links (/demos/…) show automatically.
export const isLiveDemo = (p) => (p.showcase === 'yes' ? true : p.showcase === 'no' ? false : (p.url || '').startsWith('/demos/') || p.urlLabel === 'Live demo');
export function LiveDemos({ title, subtitle, eyebrow, className = 'bg-paper' }) {
  const { content } = useContent();
  const sec = useSection('demos');
  const list = visible(content.projects).filter((p) => p.url && isLiveDemo(p));
  if (!list.length) return null;
  return (
    <section className={`${className} py-24 lg:py-28`}>
      <Container>
        <SectionHead eyebrow={eyebrow || sec.eyebrow || 'Live demos'} title={title || sec.title || 'Click around *real websites* we built'} subtitle={subtitle ?? sec.subtitle} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 80}>
              <a href={p.url} target="_blank" rel="noreferrer" className="group block">
                <BrowserFrame url={p.domain || p.id} className="transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                  <div className="aspect-[16/10]"><ProjectScreen project={p} /></div>
                </BrowserFrame>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-wider text-primary">{p.category}{p.country ? ` · ${p.country}` : ''}</div>
                    <div className="mt-1 font-display text-lg font-semibold leading-snug">{p.title}</div>
                  </div>
                  <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-primary transition group-hover:bg-brand group-hover:text-white">
                    <span className="size-1.5 rounded-full bg-emerald-500" />{p.urlLabel || 'Live demo'}<Icon name="arrowUpRight" className="size-3.5" />
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export const HOME_SECTIONS = {
  clients: Clients, showreel: Showreel, services: Services, ai: AiShowcase, products: Products, solutions: Solutions, work: Work, demos: LiveDemos, casestudy: CaseStudyTeaser,
  why: Why, process: Process, testimonials: Testimonials, about: AboutShort, founder: Founder, tech: Tech, pricing: PricingTeaser,
  faq: Faq, cta: Cta, contact: Contact,
};
