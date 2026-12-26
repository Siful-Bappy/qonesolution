import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { useContent, visible } from '../lib/content.jsx';
import { useTheme } from '../lib/theme.js';
import { Button, Container, Logo, phoneList, plain, telLink, waFor } from './ui.jsx';

function groupServices(services) {
  const groups = [];
  for (const s of services) {
    let g = groups.find((x) => x.name === s.group);
    if (!g) groups.push((g = { name: s.group || 'Services', items: [] }));
    g.items.push(s);
  }
  return groups;
}

function Dropdown({ label, id, open, setOpen, children, width = 'w-[380px]', align = 'center' }) {
  const active = open === id;
  const pos = align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0';
  return (
    <div className="relative" onMouseEnter={() => setOpen(id)} onMouseLeave={() => setOpen(null)}>
      <button className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition 2xl:px-3.5 ${active ? 'text-primary' : 'text-ink/75 hover:text-ink'}`} onClick={() => setOpen(active ? null : id)} aria-expanded={active}>
        {label}<Icon name="chevronDown" className={`size-3.5 transition-transform ${active ? 'rotate-180' : ''}`} />
      </button>
      {active && (
        <div className={`absolute top-full z-50 pt-3 ${pos}`}>
          <div className={`fade-in overflow-hidden rounded-[24px] bg-card p-3 shadow-[0_40px_80px_-30px_rgba(6,11,38,.35)] ring-1 ring-line ${width}`}>{children}</div>
        </div>
      )}
    </div>
  );
}

function MenuItem({ to, icon, title, text, onClick }) {
  return (
    <Link to={to} onClick={onClick} className="group flex items-start gap-3 rounded-2xl p-3 transition hover:bg-tint">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint text-primary ring-1 ring-primary/10 transition group-hover:bg-brand group-hover:text-white"><Icon name={icon} className="size-[18px]" /></span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{title}</span>
        {text && <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted">{text}</span>}
      </span>
    </Link>
  );
}

function Navbar() {
  const { content } = useContent();
  const loc = useLocation();
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const services = visible(content.services);
  const products = visible(content.products);
  const studies = visible(content.caseStudies);

  useEffect(() => { setOpen(null); setMobile(false); }, [loc.pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { document.body.style.overflow = mobile ? 'hidden' : ''; }, [mobile]);

  const close = () => setOpen(null);
  const cta = { label: content.settings.ctaLabel || 'Book a Demo', href: content.settings.ctaLink || '/contact' };
  const hire = { label: content.settings.hireLabel || 'Hire Us', href: content.settings.hireLink || '/hire-us' };
  const link = ({ isActive }) => `whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition 2xl:px-3.5 ${isActive ? 'text-primary' : 'text-ink/75 hover:text-ink'}`;

  return (
    <>
      <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? 'bg-card/85 shadow-[0_1px_0_rgba(6,11,38,.06)] backdrop-blur-xl' : 'bg-transparent'}`}>
        <Container className="flex h-[72px] items-center justify-between gap-4">
          <Link to="/" aria-label="Home" className="shrink-0"><Logo /></Link>

          <nav className="hidden items-center xl:flex">
            <Dropdown label="Services" id="services" open={open} setOpen={setOpen} width="w-[900px]">
              <div className="grid grid-cols-3 gap-1">
                {groupServices(services).map((g) => (
                  <div key={g.name}>
                    <div className="px-3 pb-1 pt-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">{g.name}</div>
                    {g.items.map((it) => <MenuItem key={it.id} to={`/services/${it.id}`} icon={it.icon} title={it.title} text={it.short} onClick={close} />)}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between rounded-2xl bg-tint p-4">
                <div><div className="text-sm font-semibold">Not sure what you need?</div><div className="text-xs text-muted">See every service, or talk it through with us. It’s free.</div></div>
                <div className="flex gap-2"><Button to="/services" variant="white" size="sm" onClick={close}>All services</Button><Button to="/contact" size="sm" icon="arrow" onClick={close}>Talk to us</Button></div>
              </div>
            </Dropdown>
            {products.length > 0 && (
              <Dropdown label="Products" id="products" open={open} setOpen={setOpen}>
                {products.map((p) => <MenuItem key={p.id} to={`/products/${p.id}`} icon={p.icon} title={p.name} text={p.tagline} onClick={close} />)}
                <Link to="/products" onClick={close} className="mt-1 flex items-center justify-between rounded-2xl bg-tint px-4 py-3 text-sm font-semibold text-primary">All products <Icon name="arrow" className="size-4" /></Link>
              </Dropdown>
            )}
            <NavLink to="/portfolio" className={link}>Portfolio</NavLink>
            <NavLink to="/pricing" className={link}>Pricing</NavLink>
            {studies.length > 0 && (
              <Dropdown label="Case Study" id="cases" open={open} setOpen={setOpen} width="w-[400px]">
                {studies.map((c) => <MenuItem key={c.id} to={`/case-study/${c.id}`} icon="file" title={plain(c.client)} text={plain(c.title)} onClick={close} />)}
                <Link to="/case-studies" onClick={close} className="mt-1 flex items-center justify-between rounded-2xl bg-tint px-4 py-3 text-sm font-semibold text-primary">All case studies <Icon name="arrow" className="size-4" /></Link>
              </Dropdown>
            )}
            <NavLink to="/about" className={link}>About</NavLink>
            <Dropdown label="Resources" id="res" open={open} setOpen={setOpen} width="w-[340px]">
              <MenuItem to="/team" icon="users" title="Our Team" text={`Meet the people behind ${content.settings.brandName}`} onClick={close} />
              <MenuItem to="/careers" icon="briefcase" title="Careers" text="Open positions and why join us" onClick={close} />
            </Dropdown>
            <NavLink to="/contact" className={link}>Contact</NavLink>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <HireButton to={hire.href} label={hire.label} />
            <span className="hidden sm:block"><Button to={cta.href} size="sm" iconLeft="calendar">{cta.label}</Button></span>
            <button className="grid size-9 shrink-0 place-items-center rounded-full bg-card ring-1 ring-line sm:size-10 xl:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Icon name="menu" /></button>
          </div>
        </Container>
      </header>

      <div className={`fixed inset-0 z-50 xl:hidden ${mobile ? '' : 'pointer-events-none'}`}>
        <div className={`absolute inset-0 bg-night/40 backdrop-blur-sm transition-opacity ${mobile ? 'opacity-100' : 'opacity-0'}`} onClick={() => setMobile(false)} />
        <div className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-card transition-transform duration-300 ${mobile ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
            <Logo small />
            <button className="grid size-10 place-items-center rounded-full ring-1 ring-line" onClick={() => setMobile(false)} aria-label="Close menu"><Icon name="x" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Services</div>
            {services.map((it) => <Link key={it.id} to={`/services/${it.id}`} className="flex items-center gap-3 py-2.5 font-medium"><Icon name={it.icon} className="size-5 text-primary" />{it.title}</Link>)}
            {products.length > 0 && <div className="mb-2 mt-6 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Products</div>}
            {products.map((p) => <Link key={p.id} to={`/products/${p.id}`} className="flex items-center gap-3 py-2.5 font-medium"><Icon name={p.icon} className="size-5 text-primary" />{p.name}</Link>)}
            <div className="mb-2 mt-6 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Company</div>
            {[['Portfolio', '/portfolio'], ['Case Studies', '/case-studies'], ['Pricing', '/pricing'], ['About', '/about'], ['Our Team', '/team'], ['Careers', '/careers'], ['Contact', '/contact']].map(([t, h]) => (
              <Link key={h} to={h} className="block py-2.5 text-lg font-medium">{t}</Link>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-line p-5"><Button to={hire.href} variant="dark" icon="arrowUpRight">{hire.label}</Button><Button to={cta.href} iconLeft="calendar">{cta.label}</Button></div>
        </div>
      </div>
    </>
  );
}

function Footer() {
  const { content } = useContent();
  const s = content.settings;
  const socials = Object.entries(s.socials || {}).filter(([, v]) => v);
  const phones = phoneList(s);
  const offices = s.offices || [];
  const study = visible(content.caseStudies)[0];
  const company = [
    ['Portfolio', '/portfolio'],
    study ? [`${plain(study.client).split(' (')[0]} Case Study`, `/case-study/${study.id}`] : ['Case Studies', '/case-studies'],
    ['Pricing', '/pricing'], ['About Us', '/about'], ['Our Team', '/team'], ['Careers', '/careers'],
    [s.hireLabel || 'Hire Us', s.hireLink || '/hire-us'], ['Contact', '/contact'],
  ];
  const head = 'mb-6 text-[17px] font-semibold';
  const lnk = 'text-[15px] leading-snug text-muted transition hover:text-primary';
  return (
    <footer className="relative overflow-hidden border-t border-line bg-paper">
      <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-tint3/60" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 size-72 rounded-full bg-tint2" />
      <div className="pointer-events-none absolute -bottom-10 left-40 size-28 rounded-t-full bg-tint3/50" />
      <Container className="relative pb-8 pt-16 lg:pt-20">
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.05fr_.85fr_1.2fr_1.15fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-muted">{s.footerText}</p>
            {socials.length > 0 && (
              <div className="mt-7 flex gap-3">
                {socials.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer" aria-label={k} className="grid size-12 place-items-center rounded-full bg-card text-ink/80 shadow-sm ring-1 ring-line transition hover:-translate-y-0.5 hover:text-primary hover:ring-primary/30"><Icon name={k} className="size-5" /></a>)}
              </div>
            )}
          </div>
          <div>
            <div className={head}>Services</div>
            <ul className="space-y-3.5">{visible(content.services).map((x) => <li key={x.id}><Link to={`/services/${x.id}`} className={lnk}>{x.title}</Link></li>)}</ul>
          </div>
          <div>
            <div className={head}>Company</div>
            <ul className="space-y-3.5">{company.map(([t, h]) => <li key={h}><Link to={h} className={lnk}>{t}</Link></li>)}</ul>
          </div>
          <div>
            <div className={head}>Get in touch</div>
            <ul className="space-y-4 text-[15px]">
              {s.email && <li><a href={`mailto:${s.email}`} className="flex items-start gap-3 text-muted transition hover:text-primary"><Icon name="mail" className="mt-0.5 size-5 shrink-0 text-primary" /><span className="break-all">{s.email}</span></a></li>}
              {phones.map((p) => (
                <li key={p.id || p.number} className="flex items-start gap-3">
                  <Icon name="phone" className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <a href={telLink(p.number)} className="block whitespace-nowrap text-muted transition hover:text-primary">{p.number}</a>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
                      {p.label && <span className="text-muted/75">{p.label}</span>}
                      {p.whatsapp && <a href={waFor(p.number)} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium text-[#1da851] hover:underline"><Icon name="whatsapp" className="size-3.5" />WhatsApp</a>}
                    </span>
                  </span>
                </li>
              ))}
              {s.messenger && <li><a href={s.messenger} target="_blank" rel="noreferrer" className="flex items-start gap-3 text-muted transition hover:text-primary"><Icon name="messenger" className="mt-0.5 size-5 shrink-0 text-primary" />Messenger</a></li>}
              {s.hours && <li className="flex items-start gap-3 text-muted"><Icon name="clock" className="mt-0.5 size-5 shrink-0 text-primary" />{s.hours}</li>}
            </ul>
          </div>
          <div>
            <div className={head}>Our office{offices.length > 1 ? 's' : ''}</div>
            <ul className="space-y-5">
              {offices.map((o) => (
                <li key={o.id || o.name} className="flex gap-3">
                  <Icon name="pin" className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="text-[15px] leading-snug">
                    <span className="block font-semibold">{o.name}</span>
                    <span className="mt-0.5 block text-muted">{o.address}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {(content.pages || []).length > 0 && (
          <div className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-7 text-[15px] text-muted">
            {content.pages.map((p) => <Link key={p.id} to={`/legal/${p.id}`} className="transition hover:text-primary">{p.title}</Link>)}
          </div>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-7 text-[15px] text-muted">
          <div>© {new Date().getFullYear()} {s.brandName}. All rights reserved.</div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 transition hover:text-primary">Back to top <span className="grid size-9 place-items-center rounded-full bg-card ring-1 ring-line"><Icon name="up" className="size-4" /></span></button>
        </div>
      </Container>
    </footer>
  );
}

/** Messenger + WhatsApp buttons. With several WhatsApp numbers the green button opens a small chooser. */
function FloatingChat() {
  const { content } = useContent();
  const s = content.settings;
  const [bubble, setBubble] = useState(true);
  const [choose, setChoose] = useState(false);
  const wa = phoneList(s).filter((p) => p.whatsapp);
  const ring = 'ring-4 ring-card';
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {bubble && !choose && (s.messenger || wa.length > 0) && (
        <div className="fade-in hidden items-center gap-2 rounded-full bg-card py-2 pl-4 pr-2 text-sm font-medium shadow-soft ring-1 ring-line sm:flex">
          Need help? Chat with us
          <button onClick={() => setBubble(false)} className="grid size-6 place-items-center rounded-full text-muted hover:bg-paper" aria-label="Close"><Icon name="x" className="size-3.5" /></button>
        </div>
      )}
      {choose && (
        <div className="fade-in w-64 rounded-3xl bg-card p-2 shadow-soft ring-1 ring-line">
          <div className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted">Chat on WhatsApp</div>
          {wa.map((p) => (
            <a key={p.id || p.number} href={waFor(p.number, s.whatsappMessage)} target="_blank" rel="noreferrer" onClick={() => setChoose(false)} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-paper">
              <span className="grid size-9 place-items-center rounded-full bg-[#25D366] text-white"><Icon name="whatsapp" className="size-5" /></span>
              <span><span className="block text-sm font-semibold">{p.label || 'WhatsApp'}</span><span className="block text-xs text-muted">{p.number}</span></span>
            </a>
          ))}
        </div>
      )}
      {s.messenger && (
        <a href={s.messenger} target="_blank" rel="noreferrer" aria-label="Chat on Messenger" className={`grid size-14 place-items-center rounded-full bg-brand text-white shadow-brand ${ring} transition hover:scale-105`}>
          <Icon name="messenger" className="size-7" />
        </a>
      )}
      {wa.length === 1 && (
        <a href={waFor(wa[0].number, s.whatsappMessage)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className={`grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_14px_30px_-10px_rgba(37,211,102,.8)] ${ring} transition hover:scale-105`}>
          <Icon name="whatsapp" className="size-7" />
        </a>
      )}
      {wa.length > 1 && (
        <button type="button" onClick={() => setChoose((v) => !v)} aria-expanded={choose} aria-label="Chat on WhatsApp" className={`grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_14px_30px_-10px_rgba(37,211,102,.8)] ${ring} transition hover:scale-105`}>
          <Icon name={choose ? 'x' : 'whatsapp'} className="size-7" />
        </button>
      )}
    </div>
  );
}

/** "Hire Us ↗": a dark pill next to the main button, so people looking to hire find us quickly. */
function HireButton({ to, label }) {
  return (
    <Link to={to} className="group inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-night px-3.5 text-[13px] font-semibold sm:h-10 sm:px-5 sm:text-sm text-white shadow-[0_10px_24px_-12px_rgba(6,11,38,.7)] ring-1 ring-white/10 transition hover:-translate-y-0.5 sm:px-5">
      {label}
      <span className="hidden size-5 place-items-center rounded-full bg-white/15 transition group-hover:rotate-45 min-[400px]:grid"><Icon name="arrowUpRight" className="size-3.5" /></span>
    </Link>
  );
}

/** Sun / moon button: switches the site between light and dark. */
function ThemeToggle() {
  const [theme, toggle] = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-card sm:size-10 shadow-[0_6px_20px_-10px_rgba(6,11,38,.3)] ring-1 ring-line transition hover:ring-primary/40">
      <Icon name={dark ? 'moon' : 'sun'} className={`size-[18px] ${dark ? 'text-sky-300' : 'text-amber-500'}`} />
    </button>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  // New page always opens at the top, instantly (no scrolling animation).
  useLayoutEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, [pathname]);
  return (
    <div className="site flex min-h-screen flex-col bg-card text-ink">
      <Navbar />
      <main className="-mt-[72px] flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingChat />
    </div>
  );
}

export { telLink };
