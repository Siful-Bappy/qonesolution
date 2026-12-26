import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { useContent, visible } from '../lib/content.jsx';
import { api } from '../lib/api.js';
import { BrowserFrame, Screen } from './mocks.jsx';

export const Container = ({ className = '', children }) => (
  <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>
);

/** Gentle fade-in when the block scrolls into view. */
export function Reveal({ as: Tag = 'div', className = '', children, delay, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { rootMargin: '0px 0px -5% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined} {...rest}>{children}</Tag>;
}

/** Text with *starred* words shown in the brand gradient. */
export function Title({ text = '' }) {
  return String(text).split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2
      ? <span key={i} className="text-brand">{part.slice(1, -1)}</span>
      : <Fragment key={i}>{part}</Fragment>);
}
export const plain = (text = '') => String(text).replace(/\*/g, '');

export const isExternal = (href = '') => /^(https?:|mailto:|tel:)/.test(href) || isStatic(href);
// Static pages served next to the app (the demo websites), opened as normal pages in a new tab.
export const isStatic = (href = '') => href.startsWith('/demos/');

export function SmartLink({ href = '/', className, children, ...rest }) {
  if (isExternal(href)) return <a href={href} className={className} target={href.startsWith('http') || isStatic(href) ? '_blank' : undefined} rel="noreferrer" {...rest}>{children}</a>;
  return <Link to={href} className={className} {...rest}>{children}</Link>;
}

export function Button({ to, variant = 'brand', size = 'md', className = '', children, icon, iconLeft, ...rest }) {
  const sizes = { sm: 'h-9 px-4 text-[13px]', md: 'h-11 px-6 text-sm', lg: 'h-12 px-7 text-[15px]' };
  const variants = {
    brand: 'bg-brand text-white shadow-brand hover:brightness-110',
    dark: 'bg-night text-white hover:bg-night/90',
    white: 'bg-card text-ink shadow-[0_6px_20px_-8px_rgba(6,11,38,.25)] ring-1 ring-line hover:ring-ink/20',
    tint: 'bg-tint text-primary hover:bg-tint3',
    glass: 'border border-white/30 text-white hover:bg-white/10',
    light: 'bg-card text-primary hover:bg-card/90',
  };
  const cls = `group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 ${sizes[size]} ${variants[variant]} ${className}`;
  const inner = <>{iconLeft && <Icon name={iconLeft} className="size-4" />}{children}{icon && <Icon name={icon} className="size-4 transition-transform group-hover:translate-x-0.5" />}</>;
  if (to) return <SmartLink href={to} className={cls} {...rest}>{inner}</SmartLink>;
  return <button className={cls} {...rest}>{inner}</button>;
}

export function Pill({ children, dark, icon }) {
  if (!children) return null;
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${dark ? 'bg-white/10 text-white/80 ring-1 ring-white/15' : 'bg-tint text-primary ring-1 ring-primary/10'}`}>
      {icon ? <Icon name={icon} className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}{children}
    </span>
  );
}

export function SectionHead({ eyebrow, title, subtitle, dark, center, className = '', side }) {
  return (
    <Reveal className={`mb-12 ${side ? 'grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]' : ''} ${className}`}>
      <div className={`flex flex-col gap-4 ${center ? 'items-center text-center' : ''}`}>
        <Pill dark={dark}>{eyebrow}</Pill>
        {title && <h2 className={`max-w-3xl text-[2rem] font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl ${dark ? 'text-white' : ''}`}><Title text={title} /></h2>}
        {subtitle && !side && <p className={`max-w-2xl text-[17px] leading-relaxed text-pretty ${dark ? 'text-white/65' : 'text-muted'} ${center ? 'mx-auto' : ''}`}>{subtitle}</p>}
      </div>
      {side && <div className="flex flex-col gap-4 lg:items-end">{subtitle && <p className={`max-w-md text-[17px] leading-relaxed ${dark ? 'text-white/65' : 'text-muted'}`}>{subtitle}</p>}{side !== true && side}</div>}
    </Reveal>
  );
}

export function useSection(id) {
  const { content } = useContent();
  return content?.sections?.find((s) => s.id === id) || { id, visible: true };
}

/** Logo mark + "Q1 Solution" wordmark. */
export function Logo({ dark = false, className = '', small }) {
  const { content } = useContent();
  const s = content?.settings || {};
  const src = (dark && s.logoDark) || s.logo || '/brand/logo.png';
  const [first, ...rest] = (s.brandName || 'Q1 Solution').split(' ');
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={src} alt="" className={`${small ? 'size-8' : 'size-9 sm:size-10'} object-contain`} />
      <span className={`whitespace-nowrap font-bold tracking-tight ${small ? 'text-lg' : 'text-[19px] sm:text-[22px]'} ${dark ? 'text-white' : 'text-ink'}`}>
        <span className="text-brand">{first}</span>{rest.length > 0 && <span className={dark ? 'text-white' : 'text-ink'}> {rest.join(' ')}</span>}
      </span>
    </span>
  );
}

export function IconBox({ name, className = '', variant = 'tint' }) {
  const v = { tint: 'bg-card text-primary ring-1 ring-primary/15 shadow-sm', brand: 'bg-brand text-white shadow-brand', glass: 'bg-white/15 text-white ring-1 ring-white/20' }[variant];
  return <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${v} ${className}`}><Icon name={name} className="size-5" /></span>;
}

export function Stars({ n = 5, className = 'size-4' }) {
  return <span className="flex gap-0.5 text-amber-400">{Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" className={`${className} ${i < n ? 'fill-current' : 'opacity-30'}`} />)}</span>;
}

export function Prose({ text = '' }) {
  return (
    <div className="prose-q">
      {String(text).split(/\n{2,}/).map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*[-*] /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.replace(/^\s*[-*] /, '')}</li>)}</ul>;
        return lines.map((l, j) => {
          if (l.startsWith('### ')) return <h3 key={`${i}-${j}`}>{l.slice(4)}</h3>;
          if (l.startsWith('## ')) return <h2 key={`${i}-${j}`}>{l.slice(3)}</h2>;
          return l.trim() ? <p key={`${i}-${j}`}>{l}</p> : null;
        });
      })}
    </div>
  );
}

/** Portfolio card: tinted panel, category pill, arrow, screenshot peeking from the bottom. */
export function ProjectCard({ project, index = 0 }) {
  const { content } = useContent();
  const cs = project.caseStudy && content.caseStudies?.find((c) => c.id === project.caseStudy && c.visible !== false);
  const to = cs ? `/case-study/${cs.id}` : `/portfolio/${project.id}`;
  const tints = ['from-tint3 to-tint', 'from-tint to-tint2', 'from-tint2 to-tint3'];
  return (
    <Link to={to} className={`group relative flex h-full flex-col overflow-hidden rounded-[28px] bg-gradient-to-b ${tints[index % 3]} p-6 ring-1 ring-primary/10 transition duration-300 hover:shadow-soft`}>
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-card/80 px-3 py-1 text-xs font-medium text-ink/70 ring-1 ring-line">{project.category}</span>
        <span className="grid size-9 place-items-center rounded-full bg-night text-white transition group-hover:bg-primary"><Icon name="arrowUpRight" className="size-4" /></span>
      </div>
      <h3 className="mt-5 text-2xl font-semibold tracking-tight">{project.title}</h3>
      {project.country && <div className="mt-1 flex items-center gap-1 text-xs text-muted"><Icon name="globe" className="size-3.5" />{project.client} · {project.country}</div>}
      <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-muted">{project.description}</p>
      {cs && <span className="mt-3 inline-flex w-fit items-center gap-1 text-xs font-semibold text-primary"><Icon name="file" className="size-3.5" />Read the case study</span>}
      <div className="relative mt-6 -mb-6 flex-1">
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-xl border-4 border-b-0 border-night bg-night shadow-xl transition duration-500 group-hover:-translate-y-1.5">
          <Screen image={project.image} mock={project.mock} alt={project.title} />
        </div>
      </div>
    </Link>
  );
}

/** Portfolio grid card (portfolio page): browser frame + details. */
export function ProjectTile({ project }) {
  const { content } = useContent();
  const cs = project.caseStudy && content.caseStudies?.find((c) => c.id === project.caseStudy && c.visible !== false);
  const service = content.services.find((s) => s.id === project.service);
  return (
    <div className="flex h-full flex-col rounded-[24px] bg-card p-3 ring-1 ring-line transition hover:shadow-soft">
      <BrowserFrame url={project.domain || `${project.id}.app`} className="!shadow-none">
        <div className="aspect-[16/10]"><Screen image={project.image} mock={project.mock} alt={project.title} /></div>
      </BrowserFrame>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider"><span className="text-primary">{project.category}</span>{project.country && <span className="flex min-w-0 items-center gap-1 truncate normal-case tracking-normal text-muted"><Icon name="globe" className="size-3.5 shrink-0" /><span className="truncate">{project.country.split(/\s[·→]\s/)[0]}</span></span>}</div>
        <h3 className="mt-1 text-lg font-semibold">{project.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{project.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{(project.tags || []).slice(0, 3).map((t) => <span key={t} className="rounded-full bg-paper px-2.5 py-1 text-xs text-ink/70 ring-1 ring-line">{t}</span>)}</div>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-sm font-semibold">
          <Link to={cs ? `/case-study/${cs.id}` : `/contact?service=${encodeURIComponent(service?.title || '')}`} className="flex items-center gap-1 text-primary">{cs ? 'Read case study' : 'Get one like this'} <Icon name="arrow" className="size-4" /></Link>
          {project.url
            ? <a href={project.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-muted hover:text-ink">{project.urlLabel || 'Visit site'} <Icon name="arrowUpRight" className="size-3.5" /></a>
            : <Link to={`/portfolio/${project.id}`} className="flex items-center gap-1 text-muted hover:text-ink">Details <Icon name="arrowUpRight" className="size-3.5" /></Link>}
        </div>
      </div>
    </div>
  );
}

export const fieldCls = 'w-full rounded-xl bg-paper px-4 py-3 text-[15px] ring-1 ring-line outline-none transition placeholder:text-muted/50 focus:bg-card focus:ring-2 focus:ring-primary/40';

export function FieldLabel({ label, children }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-medium">{label}</span>{children}</label>;
}

export function ContactForm({ source = 'contact-form' }) {
  const { content } = useContent();
  const loc = useLocation();
  const params = new URLSearchParams(loc.search);
  const plan = params.get('plan') || '';
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', service: params.get('service') || '', message: '', website: '' });
  const [state, setState] = useState({ sending: false, done: false, error: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setState({ sending: true, done: false, error: '' });
    try {
      await api('/api/leads', { method: 'POST', body: { ...form, plan, source, page: loc.pathname } });
      setState({ sending: false, done: true, error: '' });
    } catch (err) { setState({ sending: false, done: false, error: err.message }); }
  }

  if (state.done) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[32px] bg-card p-10 text-center shadow-soft ring-1 ring-line">
        <span className="grid size-14 place-items-center rounded-full bg-brand text-white shadow-brand"><Icon name="check" className="size-7" /></span>
        <h3 className="text-2xl font-semibold">Thank you, we got it!</h3>
        <p className="max-w-sm text-muted">We’ll reply within one business day. For anything urgent, call us or send a message on Messenger.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="rounded-[32px] rounded-tr-[64px] bg-card p-6 shadow-soft ring-1 ring-line sm:p-9">
      <h3 className="text-xl font-semibold">Tell us what you’re building</h3>
      <p className="mt-1 text-sm text-muted">Fields marked * are required.</p>
      {plan && <div className="mt-4 rounded-xl bg-tint px-4 py-3 text-sm text-primary">Selected package: <b>{plan}</b></div>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <FieldLabel label="Full name *"><input className={fieldCls} placeholder="Your name" required value={form.name} onChange={set('name')} autoComplete="name" /></FieldLabel>
        <FieldLabel label="Email *"><input className={fieldCls} type="email" placeholder="you@company.com" required value={form.email} onChange={set('email')} autoComplete="email" /></FieldLabel>
        <FieldLabel label="Phone *"><input className={fieldCls} placeholder="With country code, e.g. +880 or +82" required value={form.phone} onChange={set('phone')} autoComplete="tel" /></FieldLabel>
        <FieldLabel label="Company"><input className={fieldCls} placeholder="Business name" value={form.company} onChange={set('company')} autoComplete="organization" /></FieldLabel>
        <div className="sm:col-span-2"><FieldLabel label="What do you need? *">
          <select className={fieldCls} required value={form.service} onChange={set('service')}>
            <option value="">Select a service</option>
            {visible(content?.services).map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
            {visible(content?.products).map((p) => <option key={p.id} value={p.name}>{p.name} (product)</option>)}
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </FieldLabel></div>
        <div className="sm:col-span-2"><FieldLabel label="Tell us about your project *"><textarea className={`${fieldCls} min-h-32`} placeholder="What are you building, and what would success look like?" required value={form.message} onChange={set('message')} /></FieldLabel></div>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={form.website} onChange={set('website')} aria-hidden="true" />
      {state.error && <p className="mt-4 text-sm text-red-600">{state.error}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Button variant="brand" icon="send" disabled={state.sending}>{state.sending ? 'Sending…' : 'Send my query'}</Button>
        <span className="text-xs text-muted">We reply within one business day.</span>
      </div>
    </form>
  );
}

export const waLink = (s, text) => waFor(phoneList(s).find((p) => p.whatsapp)?.number || s?.whatsapp, text || s?.whatsappMessage);
export const waFor = (number, text = '') => `https://wa.me/${String(number || '').replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const telLink = (phone = '') => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** All phone numbers from Settings (label, number, whatsapp). Falls back to the single phone field. */
export function phoneList(s) {
  const list = (s?.phones || []).filter((p) => p.number);
  if (list.length) return list;
  return s?.phone ? [{ id: 'main', label: '', number: s.phone, whatsapp: Boolean(s.whatsapp) }] : [];
}

/** The main contact channels: email, phone (one or more numbers), Messenger. */
export function contactChannels(s) {
  const phones = phoneList(s);
  return [
    s.email && { key: 'email', icon: 'mail', label: 'Email us', value: s.email, href: `mailto:${s.email}` },
    phones.length > 0 && { key: 'phone', icon: 'phone', label: 'Call or WhatsApp', value: phones[0].number, href: telLink(phones[0].number), phones },
    s.messenger && { key: 'messenger', icon: 'messenger', label: 'Messenger', value: 'Chat with us on Facebook', href: s.messenger },
  ].filter(Boolean);
}

/** Phone numbers as call links with a country label and a WhatsApp button. */
export function PhoneLinks({ phones, className = '', dark }) {
  return (
    <ul className={`space-y-2 ${className}`}>
      {phones.map((p) => (
        <li key={p.id || p.number} className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <a href={telLink(p.number)} className={`font-semibold ${dark ? 'text-white' : 'text-ink hover:text-primary'}`}>{p.number}</a>
          {p.label && <span className={`text-xs ${dark ? 'text-white/65' : 'text-muted'}`}>({p.label})</span>}
          {p.whatsapp && (
            <a href={waFor(p.number)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${p.number}`} title="WhatsApp"
              className="grid size-6 place-items-center rounded-full bg-[#25D366] text-white transition hover:scale-110"><Icon name="whatsapp" className="size-3.5" /></a>
          )}
        </li>
      ))}
    </ul>
  );
}
