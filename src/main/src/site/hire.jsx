import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useContent, usePageTitle, visible } from '../lib/content.jsx';
import { Icon } from '../lib/icons.jsx';
import { Crumbs } from './pages.jsx';
import { Cta, Faq } from './sections.jsx';
import { Showreel } from './showreel.jsx';
import { Button, Container, FieldLabel, IconBox, Reveal, SectionHead, Title, fieldCls, phoneList, waFor } from './ui.jsx';

/* The Hire Us page: a quick hiring form next to the pitch, hiring models, roles, steps and FAQ. */
export function HirePage() {
  const { content } = useContent();
  const h = content.hire || {};
  const s = content.settings;
  usePageTitle(s.hireLabel || 'Hire Us');
  const wa = phoneList(s).filter((p) => p.whatsapp);

  return (
    <>
      <section className="hero-wash relative overflow-hidden pt-[72px]">
        <div className="lines-bg pointer-events-none absolute inset-0 opacity-60" />
        <Container className="relative grid items-start gap-12 py-14 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div className="lg:pt-6">
            <Crumbs items={[[h.eyebrow || 'Hire Us']]} />
            <h1 className="text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-balance sm:text-6xl lg:text-[68px]"><Title text={h.title} /></h1>
            {h.subtitle && <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted sm:text-lg">{h.subtitle}</p>}
            {(h.highlights || []).length > 0 && (
              <ul className="mt-8 grid max-w-lg gap-3 sm:grid-cols-2">
                {h.highlights.map((t) => <li key={t} className="flex items-center gap-2.5 text-[15px]"><span className="grid size-6 place-items-center rounded-full bg-brand text-white"><Icon name="check" className="size-3.5" strokeWidth={3} /></span>{t}</li>)}
              </ul>
            )}

            <div className="mt-10 rounded-[28px] bg-card p-5 shadow-soft ring-1 ring-line">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Prefer to talk? Reach us directly</div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {wa.map((p) => (
                  <a key={p.id || p.number} href={waFor(p.number, s.whatsappMessage)} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-paper p-3 ring-1 ring-line transition hover:ring-[#25D366]/50">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#25D366] text-white"><Icon name="whatsapp" className="size-5" /></span>
                    <span className="min-w-0"><span className="block text-sm font-semibold">WhatsApp{p.label ? ` · ${p.label}` : ''}</span><span className="block truncate text-xs text-muted">{p.number}</span></span>
                  </a>
                ))}
                {s.messenger && (
                  <a href={s.messenger} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-paper p-3 ring-1 ring-line transition hover:ring-primary/40">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white"><Icon name="messenger" className="size-5" /></span>
                    <span><span className="block text-sm font-semibold">Messenger</span><span className="block text-xs text-muted">Facebook page</span></span>
                  </a>
                )}
                {s.email && (
                  <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-2xl bg-paper p-3 ring-1 ring-line transition hover:ring-primary/40">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-night text-white"><Icon name="mail" className="size-5" /></span>
                    <span className="min-w-0"><span className="block text-sm font-semibold">Email</span><span className="block truncate text-xs text-muted">{s.email}</span></span>
                  </a>
                )}
              </div>
            </div>
          </div>
          <Reveal><HireForm /></Reveal>
        </Container>
      </section>

      {(h.models || []).length > 0 && (
        <section className="bg-card py-24">
          <Container>
            <SectionHead center eyebrow={h.modelsEyebrow || 'Ways to hire'} title={h.modelsTitle || 'Pick how you want to *work with us*'} subtitle={h.modelsSubtitle} />
            <div className="grid gap-5 lg:grid-cols-3">
              {h.models.map((m, i) => {
                const hot = i === 0;
                return (
                  <Reveal key={m.id || m.title} className={`relative flex flex-col overflow-hidden rounded-[32px] p-7 ${hot ? 'rounded-tr-[80px] bg-brand-deep text-white shadow-brand' : 'bg-paper ring-1 ring-line'}`}>
                    {hot && <div className="lines-bg-dark absolute inset-0" />}
                    <div className="relative flex items-center justify-between gap-3">
                      <span className={`grid size-12 place-items-center rounded-2xl ${hot ? 'bg-white/15 ring-1 ring-white/25' : 'bg-card text-primary ring-1 ring-line'}`}><Icon name={m.icon} className="size-6" /></span>
                      {m.tag && <span className={`rounded-full px-3 py-1 text-xs font-semibold ${hot ? 'bg-white text-primary' : 'bg-tint text-primary'}`}>{m.tag}</span>}
                    </div>
                    <h3 className="relative mt-6 text-2xl font-semibold">{m.title}</h3>
                    <p className={`relative mt-2 leading-relaxed ${hot ? 'text-white/80' : 'text-muted'}`}>{m.text}</p>
                    <ul className="relative mt-6 space-y-2.5">
                      {(m.points || []).map((pt) => <li key={pt} className="flex items-center gap-2.5 text-[15px]"><Icon name="check" className={`size-4 ${hot ? '' : 'text-primary'}`} strokeWidth={2.5} />{pt}</li>)}
                    </ul>
                  </Reveal>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {(h.roles || []).length > 0 && (
        <section className="tint-wash py-24">
          <Container>
            <SectionHead eyebrow={h.rolesEyebrow || 'Talent'} title={h.rolesTitle || 'Who you can *hire*'} subtitle={h.rolesSubtitle} side={<Button to="/team" variant="white" icon="arrow">Meet the team</Button>} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {h.roles.map((r) => (
                <Reveal key={r.id || r.title} className="flex items-start gap-4 rounded-[24px] bg-card p-5 ring-1 ring-line">
                  <IconBox name={r.icon} className="size-12 shrink-0" />
                  <div><div className="font-semibold">{r.title}</div>{r.text && <p className="mt-1 text-sm text-muted">{r.text}</p>}</div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {(h.steps || []).length > 0 && (
        <section className="bg-card py-24">
          <Container>
            <SectionHead center eyebrow={h.stepsEyebrow || 'How it works'} title={h.stepsTitle || 'From message to *first result*'} />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {h.steps.map((st, i) => (
                <Reveal key={st.id || st.title} className="relative rounded-[28px] bg-paper p-6 ring-1 ring-line">
                  <div className="num-ghost text-6xl">{String(i + 1).padStart(2, '0')}</div>
                  <h3 className="mt-4 text-lg font-semibold">{st.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{st.text}</p>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      <Showreel compact eyebrow="What you get" title="See what our team *builds*" />
      {(h.faqs || []).length > 0 && <Faq items={h.faqs} title={h.faqTitle || 'Questions about *hiring us*'} />}
      <Cta />
    </>
  );
}

/** Short hiring form. Sends an enquiry to the dashboard (source "hire-us"). */
function HireForm() {
  const { content } = useContent();
  const h = content.hire || {};
  const loc = useLocation();
  const needs = [...visible(content.services).map((x) => x.title), 'Not sure yet'];
  const models = (h.models || []).map((m) => m.title);
  const [f, setF] = useState({ needs: [], model: models[0] || '', budget: '', timeline: '', name: '', email: '', phone: '', message: '', website: '' });
  const [state, setState] = useState({ sending: false, done: false, error: '' });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const toggleNeed = (n) => setF((x) => ({ ...x, needs: x.needs.includes(n) ? x.needs.filter((y) => y !== n) : [...x.needs, n] }));

  async function submit(e) {
    e.preventDefault();
    if (!f.email && !f.phone) { setState({ sending: false, done: false, error: 'Please add an email or a WhatsApp / phone number.' }); return; }
    setState({ sending: true, done: false, error: '' });
    try {
      const message = [f.timeline && `Start: ${f.timeline}`, f.needs.length > 2 && `Needs: ${f.needs.join(', ')}`, f.message].filter(Boolean).join('\n\n') || '(no message)';
      await api('/api/leads', { method: 'POST', body: { name: f.name, email: f.email, phone: f.phone, service: f.needs.join(', ') || 'Hire request', plan: f.model, budget: f.budget, message, source: 'hire-us', page: loc.pathname, website: f.website } });
      setState({ sending: false, done: true, error: '' });
    } catch (err) { setState({ sending: false, done: false, error: err.message }); }
  }

  if (state.done) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[32px] bg-card p-10 text-center shadow-soft ring-1 ring-line">
        <span className="grid size-16 place-items-center rounded-full bg-brand text-white shadow-brand"><Icon name="check" className="size-8" /></span>
        <h3 className="text-2xl font-semibold">Thanks, we’re on it!</h3>
        <p className="max-w-sm text-muted">{h.thanks || 'We’ll get back to you within 24 hours with next steps. For anything urgent, message us on WhatsApp.'}</p>
      </div>
    );
  }

  const chip = (on) => `rounded-full px-3.5 py-2 text-sm font-medium transition ${on ? 'bg-brand text-white shadow-brand' : 'bg-paper text-ink/80 ring-1 ring-line hover:ring-primary/40'}`;
  return (
    <form onSubmit={submit} className="relative rounded-[32px] rounded-tr-[72px] bg-card p-6 shadow-soft ring-1 ring-line sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand text-white shadow-brand"><Icon name="rocket" className="size-5" /></span>
        <div><h2 className="text-xl font-semibold">{h.formTitle || 'Hire us in 2 minutes'}</h2><p className="text-sm text-muted">{h.formSubtitle || 'We reply within 24 hours.'}</p></div>
      </div>

      <div className="mt-7 text-sm font-medium">What do you need? <span className="font-normal text-muted">(pick any)</span></div>
      <div className="mt-3 flex flex-wrap gap-2">
        {needs.map((n) => <button type="button" key={n} onClick={() => toggleNeed(n)} aria-pressed={f.needs.includes(n)} className={chip(f.needs.includes(n))}>{n}</button>)}
      </div>

      {models.length > 0 && (
        <>
          <div className="mt-6 text-sm font-medium">How do you want to work?</div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {models.map((m) => (
              <button type="button" key={m} onClick={() => setF((x) => ({ ...x, model: m }))} aria-pressed={f.model === m}
                className={`rounded-2xl px-3 py-3 text-left text-sm font-semibold transition ${f.model === m ? 'bg-tint text-primary ring-2 ring-primary/50' : 'bg-paper ring-1 ring-line hover:ring-primary/30'}`}>{m}</button>
            ))}
          </div>
        </>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <FieldLabel label="Budget">
          <select className={fieldCls} value={f.budget} onChange={set('budget')}>
            <option value="">Select a range</option>
            {(h.budgets || []).map((b) => <option key={b}>{b}</option>)}
          </select>
        </FieldLabel>
        <FieldLabel label="When do you want to start?">
          <select className={fieldCls} value={f.timeline} onChange={set('timeline')}>
            <option value="">Select</option>
            {(h.timelines || []).map((b) => <option key={b}>{b}</option>)}
          </select>
        </FieldLabel>
        <FieldLabel label="Your name *"><input className={fieldCls} required placeholder="Full name" autoComplete="name" value={f.name} onChange={set('name')} /></FieldLabel>
        <FieldLabel label="Email"><input className={fieldCls} type="email" placeholder="you@company.com" autoComplete="email" value={f.email} onChange={set('email')} /></FieldLabel>
        <div className="sm:col-span-2"><FieldLabel label="WhatsApp / phone"><input className={fieldCls} placeholder="With country code, e.g. +880 or +82" autoComplete="tel" value={f.phone} onChange={set('phone')} /></FieldLabel></div>
        <div className="sm:col-span-2"><FieldLabel label="Anything else? (optional)"><textarea className={`${fieldCls} min-h-24`} placeholder="A link to your current website, the app idea, deadlines…" value={f.message} onChange={set('message')} /></FieldLabel></div>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={set('website')} aria-hidden="true" />
      {state.error && <p className="mt-4 text-sm text-red-600">{state.error}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Button variant="brand" size="lg" icon="arrowUpRight" disabled={state.sending}>{state.sending ? 'Sending…' : 'Send hire request'}</Button>
        <span className="text-xs text-muted">Email or WhatsApp is enough.</span>
      </div>
    </form>
  );
}

