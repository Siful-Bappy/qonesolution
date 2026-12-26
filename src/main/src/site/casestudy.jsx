import { Link, useParams } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { useContent, usePageTitle, visible } from '../lib/content.jsx';
import { Button, Container, Pill, Reveal, SectionHead, Stars, Title, plain } from './ui.jsx';
import { BrowserFrame, Screen } from './mocks.jsx';
import { CompareSlider } from './compare.jsx';
import { SpeedRace, SpeedScores } from './speed.jsx';
import { typeIcon } from './casevisual.jsx';
import { Contact, Cta } from './sections.jsx';
import { NotFound } from './pages.jsx';

const pad = (n) => String(n).padStart(2, '0');


function BeforeAfter({ before = [], after = [] }) {
  if (!before.length && !after.length) return null;
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <div className="rounded-[24px] bg-paper p-6 ring-1 ring-line">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Before</div>
        <ul className="mt-4 space-y-3">{before.map((b) => <li key={b} className="flex gap-3 text-[15px] text-muted"><Icon name="xCircle" className="mt-0.5 size-5 shrink-0 text-ink/30" />{b}</li>)}</ul>
      </div>
      <div className="rounded-[24px] bg-gradient-to-br from-tint3/80 to-tint p-6 ring-1 ring-primary/15">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">After</div>
        <ul className="mt-4 space-y-3">{after.map((b) => <li key={b} className="flex gap-3 text-[15px] font-medium"><Icon name="checkCircle" className="mt-0.5 size-5 shrink-0 text-primary" />{b}</li>)}</ul>
      </div>
    </div>
  );
}

export function CaseStudyPage() {
  const { id } = useParams();
  const { content } = useContent();
  const all = visible(content.caseStudies);
  const cs = all.find((c) => c.id === id);
  usePageTitle(cs ? `${plain(cs.client)} case study` : 'Case study');
  if (!cs) return <NotFound />;
  const others = all.filter((c) => c.id !== cs.id);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero-wash relative overflow-hidden pt-[72px]">
        <div className="lines-bg pointer-events-none absolute inset-0 opacity-60" />
        <Container className="relative grid items-center gap-12 py-14 lg:grid-cols-[1fr_1.1fr] lg:py-20">
          <div>
            <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
              <Link to="/" className="hover:text-ink">Home</Link> / <Link to="/case-studies" className="hover:text-ink">Case Studies</Link> / <span className="rounded-full bg-tint px-2.5 py-0.5 font-medium text-primary">{plain(cs.client)}</span>
            </nav>
            {cs.type && <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-night px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white"><Icon name={typeIcon(cs.type)} className="size-3.5" />{cs.type}</div>}
            <h1 className="text-[2.5rem] font-semibold leading-[1.05] tracking-tight text-balance sm:text-[56px]"><Title text={cs.title} /></h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted">{cs.intro}</p>
            <div className="mt-6 flex flex-wrap gap-2">{(cs.tags || []).map((t) => <span key={t} className="rounded-full bg-card px-3 py-1 text-sm ring-1 ring-line">{t}</span>)}</div>
            <div className="mt-8 flex flex-wrap gap-3">
              {cs.url && <Button to={cs.url} size="lg" icon="arrowUpRight">Visit {cs.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</Button>}
              <Button to={`/contact?service=${encodeURIComponent(plain(cs.tags?.[0] || ''))}`} variant={cs.url ? 'white' : 'brand'} size="lg" icon="arrow">Start a project like this</Button>
            </div>
          </div>
          <div className="relative min-w-0">
            <BrowserFrame url={cs.compare?.url} dark><div className="aspect-[16/10]"><Screen image={cs.heroImage} mock={cs.heroMock || cs.compare?.afterMock} /></div></BrowserFrame>
            <div className="absolute -bottom-6 left-6 flex gap-3">
              {(cs.chips || []).map((c, i) => (
                <div key={c.label} className="flex items-center gap-2.5 rounded-2xl bg-card px-3.5 py-2.5 shadow-soft ring-1 ring-line">
                  <span className="grid size-8 place-items-center rounded-lg bg-brand text-white"><Icon name={i ? 'trendUp' : 'zap'} className="size-4" /></span>
                  <div><div className="text-sm font-bold">{c.value}</div><div className="text-[11px] text-muted">{c.label}</div></div>
                </div>
              ))}
            </div>
          </div>
        </Container>
        {(cs.meta || []).length > 0 && (
          <div className="relative border-t border-line bg-card/80 backdrop-blur">
            <Container className="grid grid-cols-2 gap-6 py-6 md:grid-cols-4">
              {cs.meta.map((m) => <div key={m.label}><div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">{m.label}</div><div className="mt-1 font-semibold">{m.value}</div></div>)}
            </Container>
          </div>
        )}
      </section>

      {/* ---------- Starting point + main compare ---------- */}
      <section className="bg-card py-24">
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <SectionHead eyebrow={cs.startEyebrow || 'The Starting Point'} title={cs.startTitle} className="!mb-0" />
            <Reveal className="space-y-4 text-[17px] leading-relaxed text-muted">{(cs.startText || '').split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</Reveal>
          </div>
          {cs.compare && (cs.compare.beforeMock || cs.compare.beforeImage) && (
            <Reveal className="mt-14">
              <CompareSlider compare={cs.compare} />
              <p className="mt-3 text-center text-xs text-muted">Drag the handle to compare. {cs.compare.beforeImage ? '' : 'Screens are illustrated recreations.'}</p>
            </Reveal>
          )}
          {cs.speed && (cs.speed.beforeMock || cs.speed.beforeImage) && (
            <Reveal className="mt-14"><SpeedRace speed={cs.speed} /></Reveal>
          )}
          {(cs.highlights || []).length > 0 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cs.highlights.map((h) => (
                <Reveal key={h.title} className="rounded-[24px] bg-paper p-6 ring-1 ring-line">
                  <span className="grid size-8 place-items-center rounded-lg bg-brand text-white"><Icon name="check" className="size-4" strokeWidth={2.8} /></span>
                  <div className="mt-4 font-semibold">{h.title}</div>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{h.text}</p>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* ---------- Speed scores (dark) ---------- */}
      {cs.speed && (cs.speed.beforeScore || (cs.speed.vitals || []).length > 0) && (
        <section className="relative overflow-hidden bg-night py-24 text-white">
          <div className="absolute left-1/2 top-0 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-primary/30 blur-[130px]" />
          <Container className="relative">
            <SectionHead dark center eyebrow="Performance score" title={cs.speed.title || 'From red to *green* on every test'} subtitle={cs.speed.subtitle || 'Google Lighthouse mobile score and Core Web Vitals, before and after.'} />
            <SpeedScores speed={cs.speed} />
          </Container>
        </section>
      )}

      {/* ---------- Step by step ---------- */}
      {(cs.sections || []).length > 0 && (
        <section className="tint-wash py-24">
          <Container>
            <SectionHead center eyebrow={cs.pagesEyebrow || 'Step by Step'} title={cs.pagesTitle} subtitle={cs.pagesSubtitle} />
            <div className="space-y-24">
              {cs.sections.map((sec, i) => (
                <div key={sec.title + i}>
                  <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
                    <Reveal>
                      <div className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">{pad(i + 1)} · {sec.label}</div>
                      <h3 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"><Title text={sec.title} /></h3>
                    </Reveal>
                    <Reveal as="p" className="text-[17px] leading-relaxed text-muted">{sec.text}</Reveal>
                  </div>
                  {(sec.beforeMock || sec.beforeImage) && (
                    <Reveal className="mt-10">
                      <CompareSlider compare={{ ...sec, beforeLabel: `Old ${sec.label || ''}`.trim(), afterLabel: `New ${sec.label || ''}`.trim() }} />
                      <p className="mt-3 text-center text-xs text-muted">Drag the handle to compare.</p>
                    </Reveal>
                  )}
                  <BeforeAfter before={sec.before} after={sec.after} />
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ---------- Problems & solutions ---------- */}
      {(cs.problems || []).length > 0 && (
        <section className="bg-card py-24">
          <Container>
            <SectionHead center eyebrow={cs.problemsEyebrow || 'Challenges & Solutions'} title={cs.problemsTitle || 'Every problem, *solved*'} />
            <div className="mx-auto max-w-4xl space-y-3">
              {cs.problems.map((p, i) => (
                <Reveal key={i} className="grid items-center gap-3 rounded-[24px] bg-card p-3 ring-1 ring-line md:grid-cols-[48px_1fr_40px_1.1fr]">
                  <span className="pl-3 font-mono text-lg font-semibold text-primary/60">{pad(i + 1)}</span>
                  <div className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3.5 text-[15px] text-muted"><Icon name="info" className="size-4 shrink-0" />{p.problem}</div>
                  <span className="mx-auto grid size-9 place-items-center rounded-full bg-tint text-primary"><Icon name="arrow" className="size-4 rotate-90 md:rotate-0" /></span>
                  <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-tint3/80 to-tint px-4 py-3.5 text-[15px] font-medium"><Icon name="checkCircle" className="size-5 shrink-0 text-primary" />{p.solution}</div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ---------- Results (dark) ---------- */}
      {(cs.results || []).length > 0 && (
        <section className="relative overflow-hidden bg-night py-24 text-white">
          <div className="absolute left-1/2 top-0 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-primary/40 blur-[130px]" />
          <div className="lines-bg-dark absolute inset-0" />
          <Container className="relative">
            <SectionHead dark center eyebrow={cs.resultsEyebrow || 'The Results'} title={cs.resultsTitle} subtitle={cs.resultsSubtitle} />
            <div className="grid gap-4 md:grid-cols-3">
              {cs.results.map((r) => (
                <Reveal key={r.label} className="rounded-[24px] bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
                  <div className="flex items-center justify-between"><span className="text-sm text-white/70">{r.label}</span>{r.badge && <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-semibold">{r.badge}</span>}</div>
                  <div className="mt-6 flex items-end gap-4">
                    <div><div className="font-mono text-[10px] uppercase tracking-wider text-white/40">Before</div><div className="text-xl font-semibold text-white/40 line-through">{r.before}</div></div>
                    <Icon name="arrow" className="mb-1.5 size-5 text-accent" />
                    <div><div className="font-mono text-[10px] uppercase tracking-wider text-accent">After</div><div className="text-4xl font-semibold tracking-tight">{r.after}</div></div>
                  </div>
                </Reveal>
              ))}
            </div>
            {(cs.screenshots || []).filter((x) => x.image).length > 0 && (
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                {cs.screenshots.filter((x) => x.image).map((sh) => (
                  <a key={sh.image} href={sh.image} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-[24px] bg-card p-2">
                    <img src={sh.image} alt={sh.caption || ''} className="w-full rounded-2xl" loading="lazy" />
                    {sh.caption && <div className="px-3 py-2 text-sm text-muted">{sh.caption}</div>}
                  </a>
                ))}
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ---------- What we did ---------- */}
      {(cs.whatWeDid || []).length > 0 && (
        <section className="bg-card py-24">
          <Container>
            <SectionHead eyebrow={cs.whatEyebrow || 'What We Did'} title={cs.whatTitle} subtitle={cs.whatText} side />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cs.whatWeDid.map((w, i) => (
                <Reveal key={w.title} className="rounded-[24px] bg-paper p-6 ring-1 ring-line">
                  <div className="flex items-center justify-between font-mono text-xs font-semibold text-primary">{pad(i + 1)}<Icon name="arrowUpRight" className="size-4 text-muted" /></div>
                  <div className="mt-6 font-semibold">{w.title}</div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{w.text}</p>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ---------- Testimonial ---------- */}
      {cs.testimonial?.quote && (
        <section className="tint-wash py-24">
          <Container className="max-w-3xl text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand text-white shadow-brand"><Icon name="quote" className="size-7" /></span>
            <div className="mt-5 flex justify-center"><Stars n={Number(cs.testimonial.rating) || 5} className="size-5" /></div>
            <p className="mt-6 text-xl font-medium leading-relaxed sm:text-2xl">“{cs.testimonial.quote}”</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-night font-semibold text-white">{(cs.testimonial.name || '?')[0]}</span>
              <div className="text-left"><div className="font-semibold">{cs.testimonial.name}</div><div className="text-sm text-muted">{cs.testimonial.role}</div></div>
            </div>
          </Container>
        </section>
      )}

      {others.length > 0 && (
        <section className="bg-card py-20">
          <Container>
            <SectionHead eyebrow="More Case Studies" title="Read *another story*" />
            <div className="grid gap-5 md:grid-cols-2">
              {others.slice(0, 2).map((o) => (
                <Link key={o.id} to={`/case-study/${o.id}`} className="group flex gap-5 rounded-[28px] bg-paper p-5 ring-1 ring-line transition hover:bg-card hover:shadow-soft">
                  <div className="aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-xl bg-night"><Screen image={o.heroImage} mock={o.heroMock} /></div>
                  <div><Pill>{plain(o.client)}</Pill><div className="mt-2 font-semibold leading-snug"><Title text={o.title} /></div><span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">Read <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" /></span></div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
      <Cta />
      <Contact source={`case-study:${cs.id}`} />
    </>
  );
}
