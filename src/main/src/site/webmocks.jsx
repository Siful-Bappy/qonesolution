// Illustrated website and app screens for the portfolio, one look per kind of project.
// Every screen is built from a few layouts (shop, marketplace, dashboard, landing...) and a theme below.
import { Icon } from '../lib/icons.jsx';

/* ---------- small product drawings ---------- */
const G = {
  shirt: <path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z" />,
  dress: <path d="M9 2h6l-1 4 4.5 15h-13L10 6z" />,
  jacket: <path d="M8 3 4 5 3 21h7V9l2 3 2-3v12h7L20 5l-4-2-4 5z" />,
  bag: <><path d="M5 8h14l-1.2 13H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" /></>,
  sneaker: <path d="M2 17c0-3 .8-6.5 2.5-7.5L8 11.5l4-1 3 3 5 1.2c1.3.3 2 1.2 2 2.3V19H2z" />,
  phone: <><rect x="6.5" y="2" width="11" height="20" rx="2.5" /><rect x="8" y="4" width="8" height="14" rx="1" fill="#fff" opacity=".35" /></>,
  laptop: <><rect x="4" y="4" width="16" height="11" rx="1.2" /><path d="M2 17h20l-1.2 2.5H3.2z" /></>,
  headphones: <><path d="M4 15v-3a8 8 0 0 1 16 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" /><rect x="2.5" y="13" width="5" height="8" rx="2" /><rect x="16.5" y="13" width="5" height="8" rx="2" /></>,
  watch: <><rect x="8.5" y="1.5" width="7" height="21" rx="2" opacity=".5" /><rect x="6" y="6" width="12" height="12" rx="3.5" /></>,
  pill: <><rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12.5)" /></>,
  bottle: <path d="M9 2h6v3l2 3v13H7V8l2-3z" />,
  leaf: <path d="M5 20c0-9 6-15 15-15 0 9-5.5 15-15 15zm0 0 7-7" />,
  sofa: <><path d="M3 11h18v6H3z" /><path d="M5 11V7.5h14V11M4.5 17v2.5M19.5 17v2.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></>,
  book: <path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zm16 0h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z" />,
  house: <path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z" />,
  plane: <path d="M21 15v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5.5z" />,
  yoga: <><circle cx="12" cy="4.5" r="2.2" /><path d="M12 7.5v6M5 10.5l7 2 7-2M7 20l5-6.5 5 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>,
  plate: <><circle cx="12" cy="12" r="9" opacity=".35" /><circle cx="12" cy="12" r="5.5" /></>,
  box: <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zm0 0 9 4.5 9-4.5M12 12v9" />,
  steth: <><path d="M6 3v6a5 5 0 0 0 10 0V3" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M11 14v2a4 4 0 0 0 8 0v-2" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="19" cy="12" r="2.2" /></>,
  cap: <path d="M12 4 1.5 9 12 14l8-3.8V16h1.5V9zM6 12.5V17c2 1.6 4 2.2 6 2.2s4-.6 6-2.2v-4.5L12 15.5z" />,
  dumbbell: <path d="M2 10h2V7h3v10H4v-3H2zm20 0h-2V7h-3v10h3v-3h2zM8 11h8v2H8z" />,
  serum: <><rect x="10.5" y="1.5" width="3" height="3" rx=".8" /><rect x="9.5" y="4.5" width="5" height="2.5" rx=".6" /><rect x="8" y="7" width="8" height="15" rx="2.2" /></>,
  jar: <><rect x="5" y="7" width="14" height="3.5" rx="1" /><rect x="4.5" y="10" width="15" height="11" rx="3" /></>,
  car: <path d="M5 11 7 6h10l2 5h1.5v6H19a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H3.5v-6z" />,
};
function Glyph({ g, className = 'size-10', style }) {
  return <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor">{G[g] || G.box}</svg>;
}
const Ln = ({ w = '100%', o = 0.12, h = 5, c = '#000' }) => <div className="rounded-full" style={{ width: w, height: h, background: c, opacity: o }} />;
const mix = (c, p = 14, base = 'white') => `color-mix(in oklab, ${c} ${p}%, ${base})`;

/* Little product picture: tinted square with a drawing. */
function Thumb({ t, g, i = 0, className = '' }) {
  const tones = t.tones || [t.c, t.c2 || t.c];
  const c = tones[i % tones.length];
  return (
    <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: mix(c, 16), borderRadius: t.radius ?? 8, color: c }}>
      <div className="absolute -right-3 -top-3 size-12 rounded-full" style={{ background: mix(c, 22) }} />
      <Glyph g={g} className="relative size-[46%]" />
    </div>
  );
}

/* ---------- Layouts ---------- */

function Nav({ t, dark }) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-2" style={{ borderBottom: `1px solid ${dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.07)'}` }}>
      <span className="flex items-center gap-1.5">
        {t.mark !== false && <span className="grid size-4 place-items-center text-[8px] font-black" style={{ background: t.c, color: t.onC || '#fff', borderRadius: t.radius === 0 ? 0 : 5 }}>{t.brand[0]}</span>}
        <b style={{ fontSize: 12.5, letterSpacing: t.brandSpacing || '-.01em', fontFamily: t.brandFont }}>{t.brand}</b>
      </span>
      <div className="flex gap-2.5" style={{ opacity: 0.6 }}>{(t.nav || []).map((n) => <span key={n}>{n}</span>)}</div>
      <div className="ml-auto flex items-center gap-2">
        {t.navIcons !== false && <><Icon name="search" className="size-3 opacity-60" /><Icon name="heart" className="size-3 opacity-60" /></>}
        {t.cta && <span className="px-2.5 py-1 font-semibold" style={{ background: t.c, color: t.onC || '#fff', borderRadius: t.radius ?? 99 }}>{t.cta}</span>}
        {t.cart && <span className="relative"><Icon name="cart" className="size-3.5" /><span className="absolute -right-1.5 -top-1.5 grid size-2.5 place-items-center rounded-full text-[6px] font-bold text-white" style={{ background: t.c2 || t.c }}>{t.cart}</span></span>}
      </div>
    </div>
  );
}

function H1({ t, size = 19 }) {
  const [a, b] = t.h1;
  return <div className="font-bold leading-[1.08]" style={{ fontSize: size, fontFamily: t.headFont, letterSpacing: '-.02em' }}>{a}<br /><span style={{ color: t.hl || t.c }}>{b}</span></div>;
}

/** Online shop: fashion, gadgets, pharmacy, grocery, furniture. */
function Shop({ t }) {
  return (
    <div className="flex h-full w-full flex-col text-[10px]" style={{ background: t.bg || '#fff', color: t.ink || '#111', fontFamily: t.font }}>
      {t.promo && <div className="py-1 text-center text-[8px] font-medium uppercase tracking-[.2em]" style={{ background: t.promoBg || t.ink || '#111', color: '#fff' }}>{t.promo}</div>}
      <Nav t={t} />
      <div className="grid flex-1 grid-cols-[1.05fr_1fr] items-center gap-3 px-4" style={{ background: t.heroBg || mix(t.c, 9) }}>
        <div>
          {t.kicker && <div className="mb-1.5 w-fit px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wider" style={{ background: t.bg || '#fff', color: t.c, borderRadius: t.radius ?? 99 }}>{t.kicker}</div>}
          <H1 t={t} size={t.h1Size || 20} />
          <div className="mt-2 space-y-1"><Ln w="85%" /><Ln w="62%" /></div>
          <div className="mt-2.5 flex gap-1.5">
            <span className="px-3 py-1 font-semibold" style={{ background: t.btn || t.ink || '#111', color: '#fff', borderRadius: t.radius ?? 99 }}>{t.heroBtn || 'Shop now'}</span>
            {t.heroBtn2 && <span className="px-3 py-1 font-semibold" style={{ border: `1px solid ${t.ink || '#111'}`, borderRadius: t.radius ?? 99 }}>{t.heroBtn2}</span>}
          </div>
        </div>
        <div className="relative flex h-[86%] items-end justify-center gap-2">
          {(t.heroGlyphs || [t.items[0].g, t.items[1].g]).map((g, i) => (
            <Thumb key={i} t={t} g={g} i={i} className={i === 0 ? 'h-full w-[52%]' : 'h-[72%] w-[38%]'} />
          ))}
          {t.badge && <span className="absolute left-1 top-3 rotate-[-8deg] px-2 py-1 text-[9px] font-bold text-white shadow" style={{ background: t.c2 || t.c, borderRadius: 6 }}>{t.badge}</span>}
        </div>
      </div>
      {t.cats && <div className="flex gap-1.5 px-4 py-2">{t.cats.map((c, i) => <span key={c} className="px-2 py-0.5" style={{ background: i === 0 ? (t.ink || '#111') : mix(t.ink || '#111', 6), color: i === 0 ? '#fff' : undefined, borderRadius: t.radius ?? 99 }}>{c}</span>)}</div>}
      <div className="grid grid-cols-4 gap-2 px-4 pb-3">
        {t.items.slice(0, 4).map((it, i) => (
          <div key={it.n}>
            <Thumb t={t} g={it.g} i={i} className="aspect-[5/4]" />
            <div className="mt-1 truncate font-medium">{it.n}</div>
            <div className="flex items-center gap-1"><b style={{ color: t.priceC || t.ink }}>{it.p}</b>{it.o && <s className="text-[8px] opacity-40">{it.o}</s>}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Multi-vendor marketplace: big search, categories, flash sale, stores. */
function Market({ t }) {
  return (
    <div className="flex h-full w-full flex-col text-[10px]" style={{ background: '#f4f4f6', color: '#222' }}>
      <div className="flex items-center gap-3 px-3.5 py-2" style={{ background: t.c, color: '#fff' }}>
        <b className="text-[14px] tracking-tight">{t.brand}</b>
        <div className="flex flex-1 items-center rounded-md bg-white px-2 py-1 text-black/40">Search in {t.brand}…<span className="ml-auto grid size-4 place-items-center rounded" style={{ background: t.c2 }}><Icon name="search" className="size-2.5 text-white" /></span></div>
        <Icon name="users" className="size-3.5" /><span className="relative"><Icon name="cart" className="size-3.5" /><span className="absolute -right-1.5 -top-1.5 grid size-2.5 place-items-center rounded-full bg-white text-[6px] font-bold" style={{ color: t.c }}>3</span></span>
      </div>
      <div className="flex gap-3 bg-white px-3.5 py-1 text-black/50">{t.nav.map((n) => <span key={n}>{n}</span>)}<span className="ml-auto" style={{ color: t.c }}>Sell on {t.brand}</span></div>
      <div className="grid grid-cols-[22%_1fr] gap-2 p-2">
        <div className="space-y-0.5 rounded-md bg-white p-1.5">{t.cats.map((c) => <div key={c} className="flex justify-between px-1 py-[3px] text-black/70">{c}<Icon name="chevronRight" className="size-2.5 opacity-40" /></div>)}</div>
        <div className="relative overflow-hidden rounded-md p-3 text-white" style={{ background: `linear-gradient(110deg, ${t.c2}, ${t.c})` }}>
          <div className="text-[8px] font-semibold uppercase tracking-widest opacity-80">{t.kicker}</div>
          <div className="mt-1 text-[20px] font-black leading-none">{t.h1[0]}<br />{t.h1[1]}</div>
          <span className="mt-2 inline-block rounded-full bg-white px-2.5 py-0.5 font-bold" style={{ color: t.c }}>Shop now</span>
          <div className="absolute bottom-2 right-3 flex items-end gap-1.5">{['phone', 'headphones', 'sneaker'].map((g, i) => <span key={g} className="grid place-items-center rounded-lg bg-white/20" style={{ width: 46 - i * 6, height: 56 - i * 8 }}><Glyph g={g} className="size-6" /></span>)}</div>
          <div className="absolute bottom-2 left-3 flex gap-1">{[0, 1, 2, 3].map((d) => <span key={d} className={`h-1 rounded-full bg-white ${d === 0 ? 'w-3' : 'w-1 opacity-50'}`} />)}</div>
        </div>
      </div>
      <div className="mx-2 rounded-md bg-white p-2">
        <div className="mb-1.5 flex items-center gap-2"><b style={{ color: t.c }}>Flash Sale</b><span className="text-black/50">Ending in</span>{['02', '14', '36'].map((n) => <span key={n} className="rounded px-1 font-bold text-white" style={{ background: t.c }}>{n}</span>)}<span className="ml-auto font-semibold" style={{ color: t.c }}>SHOP ALL</span></div>
        <div className="grid grid-cols-6 gap-1.5">
          {t.items.map((it, i) => (
            <div key={it.n}>
              <div className="relative grid aspect-square place-items-center rounded" style={{ background: mix(t.c, 9), color: t.c }}><Glyph g={it.g} className="size-[48%]" /><span className="absolute left-0 top-0 rounded-br px-0.5 text-[7px] font-bold text-white" style={{ background: t.c2 }}>-{20 + i * 7}%</span></div>
              <div className="mt-0.5 truncate text-black/70">{it.n}</div><b style={{ color: t.c }}>{it.p}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="m-2 flex gap-1.5">{['Official stores', 'Top rated sellers', 'Free delivery', 'Cash on delivery'].map((x, i) => <span key={x} className="flex flex-1 items-center gap-1 rounded-md bg-white px-1.5 py-1 text-black/60"><span style={{ color: t.c }}><Icon name={['shield', 'star', 'rocket', 'tag'][i]} className="size-2.5" /></span>{x}</span>)}</div>
    </div>
  );
}

/** Admin dashboard: student management, logistics, fintech, CRM, HR. */
function Dash({ t }) {
  const dark = t.dark;
  const fg = dark ? '#fff' : '#0b1020';
  const card = dark ? 'rgba(255,255,255,.05)' : '#fff';
  return (
    <div className="flex h-full w-full text-[10px]" style={{ background: dark ? '#0a0f22' : mix(t.c, 4, '#f4f6fb'), color: fg }}>
      <div className="flex w-[19%] flex-col gap-0.5 p-2" style={{ background: dark ? 'rgba(255,255,255,.03)' : t.side || '#0b1020', color: 'rgba(255,255,255,.65)' }}>
        <div className="mb-2 flex items-center gap-1.5 font-bold text-white"><span className="grid size-4 place-items-center rounded text-[8px]" style={{ background: t.c }}>{t.brand[0]}</span>{t.brand}</div>
        {t.nav.map((m, i) => <div key={m} className="flex items-center gap-1.5 rounded px-1.5 py-1" style={i === 0 ? { background: t.c, color: '#fff' } : undefined}><span className="size-1.5 rounded-sm" style={{ background: 'currentColor', opacity: 0.6 }} />{m}</div>)}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5">
        <div className="flex items-center justify-between"><b className="text-[12px]">{t.h1[0]}</b><span className="flex items-center gap-1.5 opacity-60"><Icon name="search" className="size-3" /><span className="size-4 rounded-full" style={{ background: mix(t.c, 40) }} /></span></div>
        <div className="grid grid-cols-4 gap-1.5">
          {t.stats.map(([l, v, d], i) => (
            <div key={l} className="rounded-lg p-1.5 shadow-sm" style={{ background: card }}>
              <div className="flex items-center justify-between opacity-55">{l}<span className="size-2 rounded-sm" style={{ background: [t.c, t.c2, '#22c55e', '#f59e0b'][i] }} /></div>
              <div className="text-[13px] font-bold">{v}</div>{d && <div className="text-[8px]" style={{ color: String(d).startsWith('-') ? '#ef4444' : '#16a34a' }}>{d}</div>}
            </div>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-[1.5fr_1fr] gap-1.5">
          <div className="flex flex-col rounded-lg p-2 shadow-sm" style={{ background: card }}>
            <div className="mb-1 flex justify-between font-semibold">{t.chartTitle}<span className="opacity-40">This month</span></div>
            {t.chart === 'line' ? (
              <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="w-full flex-1"><defs><linearGradient id={`dl-${t.brand}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={t.c} stopOpacity=".35" /><stop offset="1" stopColor={t.c} stopOpacity="0" /></linearGradient></defs><path d="M0 50 L25 42 L50 45 L75 30 L100 34 L125 20 L150 24 L175 10 L200 14 L200 60 L0 60Z" fill={`url(#dl-${t.brand})`} /><path d="M0 50 L25 42 L50 45 L75 30 L100 34 L125 20 L150 24 L175 10 L200 14" fill="none" stroke={t.c} strokeWidth="2" /><path d="M0 54 L25 50 L50 52 L75 44 L100 46 L125 38 L150 41 L175 32 L200 34" fill="none" stroke={t.c2} strokeWidth="1.5" strokeDasharray="3 3" /></svg>
            ) : (
              <div className="flex flex-1 items-end gap-1">{[40, 62, 48, 75, 58, 88, 70, 94, 66, 80].map((h, i) => <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: i % 2 ? t.c2 : t.c, opacity: 0.55 + (i % 5) * 0.1 }} />)}</div>
            )}
          </div>
          <div className="rounded-lg p-2 shadow-sm" style={{ background: card }}>
            <div className="mb-1 font-semibold">{t.listTitle}</div>
            {t.rows.map(([a, b, s], i) => (
              <div key={a} className="flex items-center gap-1.5 py-[3px]" style={{ borderTop: i ? `1px solid ${dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'}` : 0 }}>
                <span className="size-3.5 shrink-0 rounded-full" style={{ background: mix([t.c, t.c2][i % 2], 35) }} />
                <span className="min-w-0 flex-1 truncate">{a}</span><span className="opacity-50">{b}</span>
                {s && <span className="rounded-full px-1 text-[7px] font-semibold" style={{ background: mix(s === 'Late' || s === 'Due' ? '#ef4444' : '#16a34a', 15), color: s === 'Late' || s === 'Due' ? '#dc2626' : '#15803d' }}>{s}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Service website: study abroad, yoga, clinic, real estate, restaurant, agency. */
function Landing({ t }) {
  const dark = t.dark;
  return (
    <div className="flex h-full w-full flex-col text-[10px]" style={{ background: t.bg || (dark ? '#0b0d14' : '#fff'), color: t.ink || (dark ? '#fff' : '#111'), fontFamily: t.font }}>
      <Nav t={{ ...t, navIcons: false }} dark={dark} />
      <div className="relative grid flex-1 grid-cols-[1.1fr_1fr] items-center gap-4 overflow-hidden px-4" style={{ background: t.heroBg }}>
        <div className="relative">
          {t.kicker && <div className="mb-2 flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-semibold" style={{ background: dark ? 'rgba(255,255,255,.1)' : mix(t.c, 12), color: dark ? '#fff' : t.c }}><span className="size-1.5 rounded-full" style={{ background: t.c }} />{t.kicker}</div>}
          <H1 t={t} size={t.h1Size || 21} />
          <div className="mt-2 space-y-1"><Ln w="88%" c={dark ? '#fff' : '#000'} o={dark ? 0.2 : 0.12} /><Ln w="70%" c={dark ? '#fff' : '#000'} o={dark ? 0.2 : 0.12} /></div>
          <div className="mt-3 flex gap-1.5">
            <span className="px-3 py-1.5 font-semibold" style={{ background: t.c, color: t.onC || '#fff', borderRadius: t.radius ?? 99 }}>{t.heroBtn || 'Get started'}</span>
            <span className="px-3 py-1.5 font-semibold" style={{ border: `1px solid ${dark ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.15)'}`, borderRadius: t.radius ?? 99 }}>{t.heroBtn2 || 'Learn more'}</span>
          </div>
          {t.proof && <div className="mt-3 flex items-center gap-1.5"><span className="flex">{[0, 1, 2].map((i) => <span key={i} className="-ml-1 size-4 rounded-full ring-2 first:ml-0" style={{ background: mix(t.c, 30 + i * 20), '--tw-ring-color': t.bg || '#fff' }} />)}</span><span className="opacity-60">{t.proof}</span></div>}
        </div>
        <div className="relative flex h-[84%] items-center justify-center">
          <div className="absolute inset-[6%] rounded-[28px]" style={{ background: `linear-gradient(140deg, ${mix(t.c, 30)}, ${mix(t.c2 || t.c, 45)})`, borderRadius: t.heroShape === 'arch' ? '999px 999px 20px 20px' : 28 }} />
          <Glyph g={t.heroGlyph} className="relative size-[46%]" style={{ color: t.c }} />
          {(t.floats || []).map((f, i) => (
            <div key={f[0]} className={`absolute flex items-center gap-1.5 rounded-xl px-2 py-1.5 shadow-lg ${i === 0 ? 'left-0 top-[12%]' : 'bottom-[10%] right-0'}`} style={{ background: dark ? '#161a2a' : '#fff' }}>
              <span className="grid size-5 place-items-center rounded-lg text-white" style={{ background: i ? t.c2 || t.c : t.c }}><Icon name={f[2] || 'check'} className="size-3" /></span>
              <div><b className="block text-[11px] leading-none">{f[0]}</b><span className="text-[8px] opacity-55">{f[1]}</span></div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2 px-4 py-3">
        {t.features.map(([ic, f], i) => (
          <div key={f} className="rounded-xl p-2" style={{ background: dark ? 'rgba(255,255,255,.05)' : mix(t.c, i === 0 ? 12 : 5) }}>
            <span className="grid size-5 place-items-center rounded-md" style={{ background: i === 0 ? t.c : (dark ? 'rgba(255,255,255,.1)' : '#fff'), color: i === 0 ? '#fff' : t.c }}><Icon name={ic} className="size-3" /></span>
            <div className="mt-1 font-semibold leading-tight">{f}</div><div className="mt-1"><Ln w="80%" h={4} c={dark ? '#fff' : '#000'} o={dark ? 0.15 : 0.1} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Online course platform. */
function Lms({ t }) {
  return (
    <div className="flex h-full w-full flex-col text-[10px]" style={{ background: '#fff', color: '#111' }}>
      <Nav t={{ ...t, navIcons: false }} />
      <div className="grid flex-1 grid-cols-[1fr_32%] gap-2.5 p-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-xl p-2.5 text-white" style={{ background: `linear-gradient(115deg, ${t.c}, ${t.c2})` }}>
            <div className="grid size-11 place-items-center rounded-lg bg-white/20"><Icon name="layout" className="size-5" /></div>
            <div className="flex-1"><div className="text-[8px] uppercase tracking-wider opacity-75">Continue learning</div><b className="text-[12px]">{t.h1[0]}</b><div className="mt-1 h-1.5 rounded-full bg-white/25"><div className="h-full w-[64%] rounded-full bg-white" /></div></div>
            <span className="rounded-full bg-white px-2 py-0.5 font-bold" style={{ color: t.c }}>Resume</span>
          </div>
          <div className="flex items-center justify-between"><b className="text-[11px]">{t.h1[1]}</b><span className="flex gap-1">{t.cats.map((c, i) => <span key={c} className="rounded-full px-1.5 py-0.5" style={{ background: i === 0 ? '#111' : '#f1f1f4', color: i === 0 ? '#fff' : '#555' }}>{c}</span>)}</span></div>
          <div className="grid flex-1 grid-cols-3 gap-2">
            {t.items.slice(0, 6).map((it, i) => (
              <div key={it.n} className="flex flex-col overflow-hidden rounded-lg ring-1 ring-black/5">
                <div className="relative grid flex-1 place-items-center" style={{ background: mix([t.c, t.c2, '#f59e0b'][i % 3], 18), color: [t.c, t.c2, '#d97706'][i % 3] }}><Glyph g={it.g} className="size-6" /><span className="absolute bottom-1 right-1 rounded bg-black/60 px-1 text-[7px] text-white">{it.p}</span></div>
                <div className="p-1"><div className="truncate font-semibold">{it.n}</div><div className="flex items-center gap-0.5 text-[8px] text-amber-500">★★★★★<span className="text-black/40">4.{8 - (i % 3)}</span></div></div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="rounded-xl bg-[#f6f6f9] p-2"><b>This week</b><div className="mt-1.5 flex h-12 items-end gap-1">{[30, 55, 40, 80, 65, 90, 45].map((h, i) => <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: i === 5 ? t.c : mix(t.c, 30) }} />)}</div><div className="mt-1 flex justify-between text-[8px] text-black/40">{'SMTWTFS'.split('').map((d, i) => <span key={i}>{d}</span>)}</div></div>
          <div className="rounded-xl bg-[#f6f6f9] p-2"><b>Live class</b><div className="mt-1 flex items-center gap-1.5"><span className="flex items-center gap-1 rounded bg-red-500 px-1 text-[7px] font-bold text-white">● LIVE</span>{t.live}</div><div className="mt-1.5 grid grid-cols-3 gap-1">{[0, 1, 2].map((i) => <span key={i} className="aspect-square rounded-md" style={{ background: mix(t.c, 20 + i * 15) }} />)}</div></div>
          <div className="rounded-xl p-2 text-white" style={{ background: '#111' }}><div className="text-[8px] opacity-60">Certificates earned</div><b className="text-[14px]">3</b></div>
        </div>
      </div>
    </div>
  );
}

/** B2B trade portal: suppliers, RFQ, bulk prices. */
function B2b({ t }) {
  return (
    <div className="flex h-full w-full flex-col text-[10px]" style={{ background: '#f5f6f8', color: '#1d2433' }}>
      <div className="flex items-center gap-3 bg-white px-3.5 py-2">
        <b className="text-[13px]" style={{ color: t.c }}>{t.brand}</b>
        <div className="flex flex-1 overflow-hidden rounded-md ring-2" style={{ '--tw-ring-color': t.c }}>
          <span className="bg-[#f1f2f5] px-2 py-1 text-black/60">Products ▾</span><span className="flex-1 px-2 py-1 text-black/35">What are you looking for…</span><span className="px-3 py-1 font-semibold text-white" style={{ background: t.c }}>Search</span>
        </div>
        <span className="text-black/60">Sign in</span><span className="rounded-md px-2 py-1 font-semibold text-white" style={{ background: t.c2 }}>Post RFQ</span>
      </div>
      <div className="grid flex-1 grid-cols-[21%_1fr_27%] gap-2 p-2">
        <div className="rounded-md bg-white p-1.5"><b className="mb-1 block px-1">Categories</b>{t.cats.map((c) => <div key={c} className="px-1 py-[3px] text-black/65">{c}</div>)}</div>
        <div className="flex flex-col gap-2">
          <div className="relative overflow-hidden rounded-md p-3 text-white" style={{ background: `linear-gradient(110deg, ${t.c}, ${mix(t.c, 70, '#000')})` }}>
            <div className="text-[8px] uppercase tracking-widest opacity-75">{t.kicker}</div><div className="mt-0.5 text-[16px] font-bold leading-tight">{t.h1[0]}<br />{t.h1[1]}</div>
            <div className="mt-2 flex gap-3 text-[8px] opacity-85"><span>✓ Verified suppliers</span><span>✓ Trade assurance</span><span>✓ 46 countries</span></div>
            <Glyph g="box" className="absolute -right-2 bottom-0 size-20 opacity-20" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1.5">
            {t.items.slice(0, 6).map((it, i) => (
              <div key={it.n} className="rounded-md bg-white p-1.5">
                <div className="grid aspect-[5/3] place-items-center rounded" style={{ background: mix(t.c, 8), color: t.c }}><Glyph g={it.g} className="size-6" /></div>
                <div className="mt-1 truncate font-medium">{it.n}</div>
                <div><b>{it.p}</b><span className="text-black/40"> / unit</span></div>
                <div className="text-[8px] text-black/45">MOQ {(i + 1) * 100} pcs</div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="rounded-md bg-white p-2"><b>Request for Quotation</b><div className="mt-1.5 space-y-1">{['Product name', 'Quantity', 'Destination'].map((f) => <div key={f} className="rounded border border-black/10 px-1.5 py-1 text-black/35">{f}</div>)}</div><div className="mt-1.5 rounded py-1 text-center font-semibold text-white" style={{ background: t.c2 }}>Get quotes</div></div>
          <div className="flex-1 rounded-md bg-white p-2"><b>Top suppliers</b>{t.rows.map(([n, c]) => <div key={n} className="mt-1 flex items-center gap-1"><span className="size-3.5 rounded" style={{ background: mix(t.c, 25) }} /><span className="flex-1 truncate">{n}</span><span className="rounded bg-emerald-50 px-1 text-[7px] font-semibold text-emerald-700">✓ {c}</span></div>)}</div>
        </div>
      </div>
    </div>
  );
}

/** Booking site: travel, hotels, car rental. */
function Booking({ t }) {
  return (
    <div className="flex h-full w-full flex-col text-[10px]" style={{ background: '#fff', color: '#111' }}>
      <div className="relative flex h-[56%] flex-col text-white" style={{ background: `linear-gradient(160deg, ${t.c} 0%, ${t.c2} 100%)` }}>
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute bottom-0 h-1/2 w-full opacity-30"><path d="M0 120 L0 70 L60 35 L110 75 L170 20 L240 80 L300 40 L360 70 L400 50 L400 120Z" fill="#fff" /></svg>
        <div className="relative flex items-center gap-3 px-3.5 py-2"><b className="text-[13px]">{t.brand}</b><div className="flex gap-2.5 opacity-80">{t.nav.map((n) => <span key={n}>{n}</span>)}</div><span className="ml-auto rounded-full bg-white/20 px-2 py-0.5">Sign in</span></div>
        <div className="relative px-5 pt-3"><div className="text-[22px] font-bold leading-tight">{t.h1[0]}<br />{t.h1[1]}</div></div>
        <div className="relative mx-4 mt-auto mb-3 grid grid-cols-[1.4fr_1fr_1fr_.9fr] items-center gap-1 rounded-xl bg-white p-1.5 text-black shadow-xl">
          {t.fields.map(([l, v]) => <div key={l} className="rounded-lg px-1.5 py-0.5"><div className="text-[7px] text-black/45">{l}</div><b className="truncate">{v}</b></div>)}
          <span className="rounded-lg py-1.5 text-center font-bold text-white" style={{ background: t.c }}>Search</span>
        </div>
      </div>
      <div className="flex items-center justify-between px-4 pt-2.5"><b className="text-[11px]">{t.listTitle}</b><span style={{ color: t.c }}>View all →</span></div>
      <div className="grid flex-1 grid-cols-4 gap-2 px-4 py-2">
        {t.items.slice(0, 4).map((it, i) => (
          <div key={it.n} className="flex flex-col overflow-hidden rounded-lg ring-1 ring-black/5">
            <div className="relative grid flex-1 place-items-center" style={{ background: `linear-gradient(150deg, ${mix(t.c, 25 + i * 8)}, ${mix(t.c2, 40)})`, color: '#fff' }}><Glyph g={it.g} className="size-6" /><span className="absolute right-1 top-1 rounded-full bg-white px-1 text-[7px] font-bold text-black">★ 4.{9 - i}</span></div>
            <div className="p-1"><div className="truncate font-semibold">{it.n}</div><div><b style={{ color: t.c }}>{it.p}</b><span className="text-black/40"> {t.per}</span></div></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Phones side by side: fitness, food delivery, health apps. */
function Apps({ t }) {
  const Screen1 = (
    <div className="flex h-full flex-col gap-1.5 p-2">
      <div className="flex items-center justify-between"><b className="text-[11px]">{t.h1[0]}</b><span className="size-4 rounded-full" style={{ background: mix(t.c, 35) }} /></div>
      <div className="grid place-items-center rounded-xl p-2" style={{ background: t.dark ? 'rgba(255,255,255,.06)' : mix(t.c, 10) }}>
        <svg viewBox="0 0 60 60" className="size-16">{[[26, t.c, 0.78], [20, t.c2, 0.6], [14, '#22c55e', 0.85]].map(([r, c, p]) => <g key={r}><circle cx="30" cy="30" r={r} fill="none" stroke={c} strokeOpacity=".2" strokeWidth="5" /><circle cx="30" cy="30" r={r} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * r * p} 999`} transform="rotate(-90 30 30)" /></g>)}</svg>
        <b className="mt-0.5 text-[12px]">{t.big}</b><span className="text-[8px] opacity-55">{t.bigLabel}</span>
      </div>
      {t.items.slice(0, 3).map((it, i) => <div key={it.n} className="flex items-center gap-1.5 rounded-lg p-1" style={{ background: t.dark ? 'rgba(255,255,255,.05)' : '#f5f6f9' }}><span className="grid size-5 place-items-center rounded-md" style={{ background: mix([t.c, t.c2][i % 2], 20), color: [t.c, t.c2][i % 2] }}><Glyph g={it.g} className="size-3" /></span><span className="flex-1 truncate">{it.n}</span><b className="text-[8px]">{it.p}</b></div>)}
    </div>
  );
  const Screen2 = (
    <div className="flex h-full flex-col">
      <div className="relative h-[42%]" style={{ background: `linear-gradient(150deg, ${t.c}, ${t.c2})` }}><Glyph g={t.heroGlyph} className="absolute bottom-2 right-2 size-10 text-white/70" /><b className="absolute left-2 top-2 text-[11px] text-white">{t.h1[1]}</b></div>
      <div className="flex-1 space-y-1 p-2"><b>{t.items[3]?.n}</b><Ln w="90%" h={4} c={t.dark ? '#fff' : '#000'} o={0.12} /><Ln w="70%" h={4} c={t.dark ? '#fff' : '#000'} o={0.12} /><div className="flex gap-1 pt-1">{t.cats.slice(0, 3).map((c) => <span key={c} className="rounded-full px-1.5 text-[7px]" style={{ background: mix(t.c, 15), color: t.c }}>{c}</span>)}</div></div>
      <div className="m-2 rounded-lg py-1.5 text-center font-bold text-white" style={{ background: t.c }}>{t.heroBtn}</div>
    </div>
  );
  return (
    <div className="relative flex h-full w-full items-center justify-center gap-5 overflow-hidden text-[9px]" style={{ background: t.bg || mix(t.c, 10) }}>
      <div className="absolute -left-10 -top-10 size-48 rounded-full blur-2xl" style={{ background: mix(t.c2 || t.c, 30) }} />
      <div className="relative z-10 max-w-[30%]" style={{ color: t.dark ? '#fff' : '#111' }}>
        <div className="flex items-center gap-1.5"><span className="grid size-6 place-items-center rounded-lg text-white" style={{ background: t.c }}><Glyph g={t.heroGlyph} className="size-3.5" /></span><b className="text-[13px]">{t.brand}</b></div>
        <div className="mt-2 text-[15px] font-bold leading-tight">{t.tagline}</div>
        <div className="mt-2 flex gap-1">{['App Store', 'Google Play'].map((s) => <span key={s} className="rounded-md bg-black px-1.5 py-1 text-[7px] font-semibold text-white">{s}</span>)}</div>
        <div className="mt-2 text-[8px] opacity-60">★ {t.rating}</div>
      </div>
      {[Screen1, Screen2].map((s, i) => (
        <div key={i} className={`relative z-10 aspect-[9/18.5] h-[88%] overflow-hidden rounded-[20px] border-[5px] border-[#111] shadow-2xl ${i ? 'translate-y-4' : '-translate-y-2'}`} style={{ background: t.dark ? '#0d0f18' : '#fff', color: t.dark ? '#fff' : '#111' }}>
          <div className="mx-auto mt-1 h-1.5 w-8 rounded-full bg-[#111]" />{s}
        </div>
      ))}
    </div>
  );
}

/* ---------- Old vs new website (for redesign stories) ---------- */
function SiteOld({ t = THEMES['site-old'] }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#d8d8d0] font-[Times_New_Roman,serif] text-[10px] text-[#222]">
      <div className="mx-auto flex h-full w-[86%] flex-col border-x-2 border-[#999] bg-white">
        <div className="flex items-center gap-2 border-b-4 border-[#003399] bg-gradient-to-b from-[#6699cc] to-[#336699] px-2 py-2 text-white">
          <span className="grid size-7 place-items-center border-2 border-white bg-[#cc0000] text-[11px] font-bold italic">{t.brand[0]}</span>
          <div><div className="text-[15px] font-bold italic [text-shadow:1px_1px_0_#000]">{t.brand} Ltd.</div><div className="text-[8px]">{t.tagline}</div></div>
          <span className="ml-auto text-[8px]">Call: 01X-XXXXXXX</span>
        </div>
        <div className="flex flex-wrap gap-0 border-b border-[#999] bg-[#eeeeee] text-[9px]">{['HOME', 'ABOUT US', 'PRODUCTS', 'SERVICES', 'GALLERY', 'NEWS', 'CONTACT US'].map((n) => <span key={n} className="border-r border-[#bbb] px-1.5 py-0.5 text-[#0000cc] underline">{n}</span>)}</div>
        <div className="bg-[#ffffcc] px-2 py-0.5 text-[9px] text-[#cc0000]">★★ Welcome to our official website!!! New products coming soon. Best quality guaranteed ★★</div>
        <div className="grid flex-1 grid-cols-[24%_1fr_22%] gap-1.5 p-1.5">
          <div className="space-y-1">{['Our Products', 'Download Brochure', 'Photo Gallery', 'Visitor Counter'].map((x, i) => <div key={x} className="border border-[#999] bg-[#f4f4f4]"><div className="bg-[#336699] px-1 text-[8px] font-bold text-white">{x}</div><div className="p-1 text-[8px] text-[#0000cc] underline">{i === 3 ? <span className="font-mono text-black no-underline">0 0 4 8 2 1</span> : 'Click here »'}</div></div>)}</div>
          <div>
            <div className="grid h-[44%] place-items-center border border-[#999] bg-[repeating-linear-gradient(45deg,#c9d6e3,#c9d6e3_6px,#dfe7ef_6px,#dfe7ef_12px)] text-center"><div className="bg-white/80 px-2 py-1 text-[13px] font-bold text-[#003399]">WELCOME TO {t.brand.toUpperCase()}</div></div>
            <div className="mt-1 text-[9px] font-bold text-[#cc0000] underline">About Our Company</div>
            <p className="text-justify text-[8px] leading-tight">{t.brand} is a leading company established in 2009. We are committed to provide best quality products and services to our valued customers at reasonable price. Our mission is customer satisfaction. For more information please contact with us. We are the best in the industry…</p>
            <div className="mt-1 grid grid-cols-3 gap-1">{[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] border border-[#999] bg-[#e9e9e9]" />)}</div>
          </div>
          <div className="space-y-1"><div className="border border-[#999] bg-[#f4f4f4] p-1 text-center text-[8px]"><b>LATEST NEWS</b><p className="text-left leading-tight">» Our new branch opening soon<br />» Eid offer!!!<br />» Website updated 2016</p></div><div className="grid h-14 place-items-center border border-dashed border-[#999] text-[8px] text-[#999]">[ Flash banner ]</div><div className="text-center text-[8px] text-[#666]">Best viewed in IE 8<br />1024×768</div></div>
        </div>
        <div className="bg-[#336699] py-0.5 text-center text-[8px] text-white">Copyright © 2016 {t.brand} Ltd. All Rights Reserved. | Designed by Local IT</div>
      </div>
    </div>
  );
}

/* ---------- Themes: one per portfolio look ---------- */
export const THEMES = {
  'shop-fashion': { layout: Shop, brand: 'LUNA & CO.', brandSpacing: '.25em', mark: false, c: '#1a1a1a', c2: '#c8a27a', tones: ['#b07d5b', '#7d8b6a', '#8c6d8f', '#5b7a99'], hl: '#b07d5b', ink: '#141414', heroBg: '#f3ece4', promo: 'Free worldwide shipping over $80', nav: ['New in', 'Women', 'Men', 'Edit', 'Sale'], cart: 2, kicker: 'Autumn / Winter 26', h1: ['Quiet luxury,', 'made to last.'], headFont: 'Georgia, serif', radius: 0, heroGlyphs: ['dress', 'jacket'], cats: ['All', 'Dresses', 'Outerwear', 'Knitwear', 'Bags'], items: [{ n: 'Wool wrap coat', p: '$189', g: 'jacket' }, { n: 'Silk slip dress', p: '$129', o: '$160', g: 'dress' }, { n: 'Leather tote', p: '$149', g: 'bag' }, { n: 'Cotton shirt', p: '$59', g: 'shirt' }] },
  'shop-beauty': { layout: Shop, brand: 'AURELLE', brandSpacing: '.3em', mark: false, c: '#b76e79', c2: '#d9a38a', tones: ['#d9a38a', '#b76e79', '#c9a46a', '#9b7bb0'], hl: '#b76e79', ink: '#2a2024', heroBg: '#f7ede8', promo: 'Free samples with every order', promoBg: '#2a2024', nav: ['Skincare', 'Makeup', 'Fragrance', 'Skin quiz'], cart: 2, kicker: 'Clean, clinical skincare', h1: ['Skin that glows,', 'naturally.'], headFont: 'Georgia, serif', radius: 14, heroGlyphs: ['serum', 'jar'], cats: ['All', 'Serums', 'Moisturisers', 'Makeup', 'Fragrance'], items: [{ n: 'Glow vitamin C serum', p: '$38', g: 'serum' }, { n: 'Barrier repair cream', p: '$32', o: '$40', g: 'jar' }, { n: 'Rose eau de parfum', p: '$64', g: 'bottle' }, { n: 'Hydra lip oil', p: '$18', g: 'serum' }] },
  'shop-streetwear': { layout: Shop, brand: 'URBAN THREAD', brandSpacing: '.08em', c: '#ff3d00', c2: '#111', tones: ['#ff3d00', '#2b59ff', '#111', '#10b981'], ink: '#0e0e0e', heroBg: '#f2f2f2', promo: 'Drop 07 is live · Limited pieces', nav: ['Drops', 'Hoodies', 'Tees', 'Sneakers'], cart: 1, kicker: 'New drop', h1: ['Built for', 'the street.'], h1Size: 24, btn: '#ff3d00', heroGlyphs: ['shirt', 'sneaker'], badge: '-30%', cats: ['All', 'Hoodies', 'Tees', 'Sneakers', 'Caps'], radius: 4, items: [{ n: 'Heavy hoodie', p: '$68', g: 'jacket' }, { n: 'Runner 2.0', p: '$110', o: '$140', g: 'sneaker' }, { n: 'Oversized tee', p: '$32', g: 'shirt' }, { n: 'Crossbody bag', p: '$45', g: 'bag' }] },
  'shop-gadget': { layout: Shop, brand: 'GadgetHive', c: '#6d28d9', c2: '#06b6d4', tones: ['#6d28d9', '#06b6d4', '#0f172a', '#f43f5e'], ink: '#0b1020', heroBg: 'linear-gradient(120deg,#efe9ff,#e0f7fb)', nav: ['Phones', 'Laptops', 'Audio', 'Wearables', 'Deals'], cart: 3, kicker: 'Mega tech week', h1: ['Latest gadgets,', 'best prices.'], btn: '#6d28d9', heroGlyphs: ['phone', 'headphones'], badge: 'EMI 0%', cats: ['All', 'Phones', 'Laptops', 'Audio', 'Watches'], radius: 10, priceC: '#6d28d9', items: [{ n: 'Pro Max 256GB', p: '$999', o: '$1,099', g: 'phone' }, { n: 'UltraBook 14"', p: '$1,249', g: 'laptop' }, { n: 'ANC Headphones', p: '$199', g: 'headphones' }, { n: 'Smart Watch S', p: '$249', g: 'watch' }] },
  'shop-pharmacy': { layout: Shop, brand: 'CarePlus Pharmacy', c: '#0f9d7a', c2: '#2563eb', tones: ['#0f9d7a', '#2563eb', '#e11d48', '#f59e0b'], ink: '#0b2a24', heroBg: '#e8f7f2', promo: 'Upload prescription · Delivery in 60 minutes', promoBg: '#0f9d7a', nav: ['Medicines', 'Wellness', 'Baby care', 'Lab tests'], cart: 4, kicker: 'Licensed pharmacy', h1: ['Medicines at your', 'door in 60 minutes'], btn: '#0f9d7a', heroBtn: 'Upload prescription', heroGlyphs: ['bottle', 'pill'], cats: ['All', 'Pain relief', 'Vitamins', 'Diabetes', 'Skin'], radius: 10, priceC: '#0f9d7a', items: [{ n: 'Vitamin D3 1000IU', p: '$8.90', g: 'bottle' }, { n: 'Pain relief 500mg', p: '$3.20', g: 'pill' }, { n: 'Glucose monitor', p: '$39', o: '$49', g: 'watch' }, { n: 'Omega-3 capsules', p: '$14', g: 'pill' }] },
  'shop-grocery': { layout: Shop, brand: 'FreshCart', c: '#16a34a', c2: '#f97316', tones: ['#16a34a', '#f97316', '#eab308', '#dc2626'], ink: '#122013', heroBg: '#eef8e9', nav: ['Fruits', 'Vegetables', 'Dairy', 'Bakery'], cart: 7, kicker: 'Farm fresh daily', h1: ['Groceries delivered', 'in 30 minutes'], btn: '#16a34a', heroGlyphs: ['leaf', 'plate'], badge: 'Free delivery', cats: ['All', 'Fruits', 'Veg', 'Dairy', 'Organic'], radius: 12, priceC: '#16a34a', items: [{ n: 'Organic greens', p: '$2.40', g: 'leaf' }, { n: 'Fresh milk 1L', p: '$1.80', g: 'bottle' }, { n: 'Breakfast box', p: '$12', o: '$15', g: 'box' }, { n: 'Fruit platter', p: '$9.50', g: 'plate' }] },
  'shop-furniture': { layout: Shop, brand: 'Nordhem', brandSpacing: '.12em', mark: false, c: '#3f5f4a', c2: '#c9a66b', tones: ['#3f5f4a', '#c9a66b', '#8a6a55', '#6b7f99'], hl: '#3f5f4a', ink: '#1d2a22', heroBg: '#efeee8', nav: ['Living', 'Bedroom', 'Office', 'Outdoor'], cart: 1, kicker: 'Scandinavian design', h1: ['Calm spaces,', 'honest wood.'], headFont: 'Georgia, serif', radius: 4, heroGlyphs: ['sofa', 'house'], cats: ['All', 'Sofas', 'Tables', 'Lighting', 'Decor'], items: [{ n: 'Oslo 3-seat sofa', p: '€1,190', g: 'sofa' }, { n: 'Oak side table', p: '€240', g: 'box' }, { n: 'Linen cushion', p: '€39', g: 'bag' }, { n: 'Ceramic vase', p: '€55', g: 'bottle' }] },
  'market': { layout: Market, brand: 'Bazaro', c: '#f85606', c2: '#ff8a00', nav: ['Categories', 'Bazaro Mall', 'Flash sale', 'Vouchers', 'Global'], kicker: '11.11 Mega sale', h1: ['UP TO', '80% OFF'], cats: ['Electronics', 'Fashion', 'Home & Living', 'Health & Beauty', 'Groceries', 'Baby & Toys', 'Sports'], items: [{ n: 'Wireless earbuds', p: '$19', g: 'headphones' }, { n: 'Smartphone 128GB', p: '$179', g: 'phone' }, { n: 'Running shoes', p: '$24', g: 'sneaker' }, { n: 'Smart watch', p: '$29', g: 'watch' }, { n: 'Cotton tee 3-pack', p: '$12', g: 'shirt' }, { n: 'Laptop bag', p: '$15', g: 'bag' }] },
  'b2b': { layout: B2b, brand: 'TradeLink', c: '#0b5ed7', c2: '#ff7a00', kicker: 'Global B2B marketplace', h1: ['Source from 12,000+', 'verified manufacturers'], cats: ['Apparel & Textiles', 'Machinery', 'Packaging', 'Agriculture', 'Leather', 'Electronics', 'Home & Garden'], items: [{ n: 'Cotton denim fabric', p: '$2.10', g: 'shirt' }, { n: 'Corrugated boxes', p: '$0.18', g: 'box' }, { n: 'Leather shoes OEM', p: '$11.50', g: 'sneaker' }, { n: 'Jute shopping bags', p: '$0.65', g: 'bag' }, { n: 'LED panel 40W', p: '$6.40', g: 'laptop' }, { n: 'Frozen shrimp', p: '$8.20', g: 'leaf' }], rows: [['Delta Knit Ltd.', 'Verified'], ['Apex Packaging', 'Verified'], ['Green Jute Co.', 'Gold'], ['Orion Leather', 'Verified']] },
  'edu-sms': { layout: Dash, brand: 'Campus360', c: '#4f46e5', c2: '#0ea5e9', side: '#1e1b4b', nav: ['Dashboard', 'Students', 'Attendance', 'Exams', 'Fees', 'Timetable', 'Parents'], h1: ['Greenfield International School'], stats: [['Students', '2,148', '+64'], ['Attendance', '94.2%', '+1.1%'], ['Fees collected', '$86.4k', '+12%'], ['Teachers', '126', '']], chartTitle: 'Attendance by grade', chart: 'bar', listTitle: 'Fee status', rows: [['Ayaan R. · Grade 8', '$420', 'Paid'], ['Sara K. · Grade 5', '$380', 'Due'], ['Liam T. · Grade 10', '$460', 'Paid'], ['Zara M. · Grade 3', '$350', 'Paid'], ['Noah P. · Grade 7', '$410', 'Late']] },
  'dash-logistics': { layout: Dash, brand: 'CargoTrack', c: '#0ea5e9', c2: '#a855f7', dark: true, nav: ['Overview', 'Shipments', 'Fleet', 'Drivers', 'Warehouses', 'Invoices'], h1: ['Operations · Live'], stats: [['In transit', '1,482', '+8%'], ['Delivered today', '3,906', '+14%'], ['On-time rate', '97.1%', '+2.3%'], ['Delayed', '23', '-31%']], chartTitle: 'Deliveries per day', chart: 'line', listTitle: 'Live shipments', rows: [['SHP-88412 · Dubai', '2h', 'On time'], ['SHP-88409 · Riyadh', '5h', 'On time'], ['SHP-88401 · Doha', '1d', 'Late'], ['SHP-88398 · Muscat', '3h', 'On time']] },
  'dash-fintech': { layout: Dash, brand: 'PayNest', c: '#10b981', c2: '#6366f1', side: '#062a22', nav: ['Home', 'Wallets', 'Payments', 'Cards', 'Payouts', 'Reports'], h1: ['Good morning, Sarah'], stats: [['Balance', '$248,930', '+4.2%'], ['Payments', '12,804', '+9%'], ['Payouts', '$61.2k', ''], ['Chargebacks', '0.08%', '-0.02%']], chartTitle: 'Payment volume', chart: 'line', listTitle: 'Recent transactions', rows: [['Stripe payout', '+$12,400', 'Paid'], ['Invoice #2291', '+$3,180', 'Paid'], ['Card · AWS', '-$842', 'Paid'], ['Invoice #2288', '+$1,950', 'Due']] },
  'dash-crm': { layout: Dash, brand: 'LeadFlow', c: '#f43f5e', c2: '#f59e0b', side: '#1f1020', nav: ['Pipeline', 'Contacts', 'Deals', 'Inbox', 'Campaigns', 'Reports'], h1: ['Sales pipeline'], stats: [['Open deals', '184', '+12'], ['Pipeline', '$1.28M', '+18%'], ['Win rate', '31%', '+4%'], ['Avg. cycle', '19d', '-3d']], chartTitle: 'Deals won by month', chart: 'bar', listTitle: 'Hot leads', rows: [['Northwind Ltd.', '$42k', 'Paid'], ['Bluepeak Inc.', '$18k', 'Due'], ['Agora Foods', '$27k', 'Paid'], ['Tetra Group', '$9k', 'Paid']] },
  'dash-hr': { layout: Dash, brand: 'PeopleHub', c: '#8b5cf6', c2: '#14b8a6', side: '#1c1530', nav: ['Dashboard', 'Employees', 'Attendance', 'Payroll', 'Leave', 'Hiring'], h1: ['People overview'], stats: [['Employees', '642', '+18'], ['Present today', '598', ''], ['Payroll', '$412k', '+3%'], ['Open roles', '14', '']], chartTitle: 'Headcount by department', chart: 'bar', listTitle: 'Leave requests', rows: [['Amina H. · 3 days', 'Annual', 'Paid'], ['Daniel O. · 1 day', 'Sick', 'Paid'], ['Priya S. · 5 days', 'Annual', 'Due'], ['Omar F. · 2 days', 'Casual', 'Paid']] },
  'landing-study': { layout: Landing, brand: 'GlobalPath', c: '#1d4ed8', c2: '#f59e0b', nav: ['Destinations', 'Universities', 'Scholarships', 'Visa'], cta: 'Free counselling', kicker: 'UK · Canada · Australia · Germany', h1: ['Study abroad,', 'without the stress.'], heroBtn: 'Find my course', heroBtn2: 'Check eligibility', heroGlyph: 'cap', proof: '8,400+ students placed', floats: [['Offer received', 'University of Leeds', 'checkCircle'], ['Visa approved', 'Toronto, Canada', 'globe']], features: [['compass', 'Course matching'], ['file', 'Application help'], ['shield', 'Visa support'], ['home', 'Housing & travel']] },
  'landing-yoga': { layout: Landing, brand: 'Sattva Yoga', mark: false, c: '#7c6a46', c2: '#c9a78b', bg: '#faf6f0', ink: '#2d281f', heroBg: '#f3ebe0', nav: ['Classes', 'Retreats', 'Teachers', 'Online'], cta: 'Book a class', kicker: 'Studio & online classes', h1: ['Breathe. Move.', 'Find your balance.'], headFont: 'Georgia, serif', heroShape: 'arch', heroBtn: 'Start free trial', heroBtn2: 'View schedule', heroGlyph: 'yoga', proof: 'Rated 4.9 by 1,200 members', floats: [['Morning flow', '07:00 · 12 spots left', 'calendar'], ['Live online', 'Join from anywhere', 'globe']], features: [['heart', 'Hatha & Vinyasa'], ['users', 'Small groups'], ['globe', 'Live online'], ['sparkles', 'Bali retreats']] },
  'landing-clinic': { layout: Landing, brand: 'MediCare Clinic', c: '#0891b2', c2: '#22c55e', nav: ['Doctors', 'Departments', 'Lab', 'Telemedicine'], cta: 'Book appointment', kicker: '24/7 emergency · 40+ specialists', h1: ['Care you can trust,', 'close to home.'], heroBtn: 'Find a doctor', heroBtn2: 'Video consult', heroGlyph: 'steth', proof: '50,000+ patients served', floats: [['Dr. available', 'Cardiology · Today 4pm', 'calendar'], ['Lab report ready', 'Sent to your app', 'file']], features: [['heart', 'Cardiology'], ['users', 'Pediatrics'], ['search', 'Diagnostics'], ['message', 'Telemedicine']] },
  'landing-realestate': { layout: Landing, brand: 'Skyline Estates', c: '#b45309', c2: '#0f766e', dark: true, bg: '#0d0f14', heroBg: 'radial-gradient(60% 80% at 80% 30%, rgba(180,83,9,.25), transparent)', nav: ['Buy', 'Rent', 'Projects', 'Agents'], cta: 'List property', kicker: 'Dubai · Abu Dhabi · Riyadh', h1: ['Find a home that', 'matches your life.'], heroBtn: 'Search homes', heroBtn2: 'Book a viewing', heroGlyph: 'house', proof: '1,900 verified listings', floats: [['3 bed · Marina', 'AED 2.4M', 'home'], ['Virtual tour', '360° walkthrough', 'eye']], features: [['search', 'Smart search'], ['eye', '360° tours'], ['chart', 'Price insights'], ['shield', 'Verified agents']] },
  'landing-restaurant': { layout: Landing, brand: 'Ember & Oak', mark: false, c: '#dc2626', c2: '#f59e0b', dark: true, bg: '#120c0a', heroBg: 'radial-gradient(60% 70% at 75% 40%, rgba(220,38,38,.25), transparent)', nav: ['Menu', 'Reservations', 'Events', 'Gift cards'], cta: 'Reserve', kicker: 'Open fire kitchen · London', h1: ['Wood-fired', 'flavours.'], headFont: 'Georgia, serif', h1Size: 24, heroBtn: 'Book a table', heroBtn2: 'See the menu', heroGlyph: 'plate', floats: [['Table for 4', 'Tonight 8:30pm', 'calendar'], ['Order online', 'Delivery in 35 min', 'cart']], features: [['star', 'Chef’s tasting'], ['calendar', 'Instant booking'], ['cart', 'Order online'], ['heart', 'Private dining']] },
  'landing-agency': { layout: Landing, brand: 'Northwind Consulting', c: '#0f172a', c2: '#3b82f6', hl: '#3b82f6', nav: ['Services', 'Industries', 'Insights', 'Careers'], cta: 'Contact us', kicker: 'Strategy · Operations · Technology', h1: ['Clear strategy.', 'Measurable growth.'], heroBtn: 'Talk to an expert', heroBtn2: 'Our work', heroGlyph: 'chartG', proof: 'Trusted by 300+ companies', floats: [['+38% revenue', 'Retail client, 2025', 'trendUp'], ['12 countries', 'Offices & partners', 'globe']], features: [['target', 'Strategy'], ['workflow', 'Operations'], ['cpu', 'Digital'], ['users', 'People']] },
  'landing-car': { layout: Landing, brand: 'DriveNow', c: '#2563eb', c2: '#f43f5e', nav: ['Cars', 'Locations', 'Business', 'Deals'], cta: 'Sign in', kicker: 'Car rental in 40 cities', h1: ['Your car,', 'ready in 10 minutes.'], heroBtn: 'Find a car', heroBtn2: 'How it works', heroGlyph: 'car', proof: '4.8 on 22k reviews', floats: [['Unlocked via app', 'No keys needed', 'lock'], ['Free cancellation', 'Up to 24h before', 'checkCircle']], features: [['mobile', 'App unlock'], ['shield', 'Full insurance'], ['pin', '40 cities'], ['clock', '24/7 support']] },
  'lms': { layout: Lms, brand: 'SkillSpring', c: '#7c3aed', c2: '#ec4899', nav: ['Courses', 'Paths', 'Live', 'Business'], cta: 'My learning', h1: ['Full-stack Web Development', 'Popular courses'], cats: ['All', 'Design', 'Code', 'Data'], live: 'UX research basics', items: [{ n: 'UI/UX Design', p: '12h', g: 'layoutG' }, { n: 'Python for Data', p: '18h', g: 'laptop' }, { n: 'Digital Marketing', p: '9h', g: 'chartG' }, { n: 'React Native', p: '15h', g: 'phone' }, { n: 'IELTS Prep', p: '20h', g: 'book' }, { n: 'Excel to BI', p: '8h', g: 'box' }] },
  'booking-travel': { layout: Booking, brand: 'Wanderly', c: '#0e7490', c2: '#f59e0b', nav: ['Flights', 'Hotels', 'Tours', 'Visa'], h1: ['Discover the world,', 'one trip at a time.'], fields: [['Where to?', 'Bali, Indonesia'], ['Dates', '12 – 19 Mar'], ['Travellers', '2 adults']], listTitle: 'Trending tours', per: '/ person', items: [{ n: 'Bali escape · 6D', p: '$640', g: 'plane' }, { n: 'Cappadocia · 4D', p: '$520', g: 'plane' }, { n: 'Maldives · 5D', p: '$1,180', g: 'house' }, { n: 'Kyoto · 7D', p: '$1,450', g: 'plane' }] },
  'booking-hotel': { layout: Booking, brand: 'Azure Resorts', c: '#1e3a8a', c2: '#06b6d4', nav: ['Rooms', 'Dining', 'Spa', 'Offers'], h1: ['Ocean views,', 'unhurried days.'], fields: [['Resort', 'Cox’s Bazar'], ['Check-in', 'Fri, 14 Feb'], ['Guests', '2 · 1 room']], listTitle: 'Rooms & suites', per: '/ night', items: [{ n: 'Deluxe sea view', p: '$140', g: 'house' }, { n: 'Family suite', p: '$220', g: 'sofa' }, { n: 'Pool villa', p: '$390', g: 'house' }, { n: 'Spa package', p: '$85', g: 'leaf' }] },
  'app-fitness': { layout: Apps, brand: 'PulseFit', c: '#f97316', c2: '#a855f7', dark: true, bg: '#0b0b12', tagline: 'Train smarter with AI coaching', rating: '4.8 · 120k downloads', h1: ['Today', 'HIIT Burn · 25 min'], big: '642 kcal', bigLabel: 'of 800 goal', heroGlyph: 'dumbbell', heroBtn: 'Start workout', cats: ['Beginner', 'No equipment', 'Fat burn'], items: [{ n: 'Morning run', p: '5.2 km', g: 'sneaker' }, { n: 'Strength A', p: '45 min', g: 'dumbbell' }, { n: 'Yoga flow', p: '20 min', g: 'yoga' }, { n: 'HIIT Burn', p: '', g: 'dumbbell' }] },
  'app-food': { layout: Apps, brand: 'Foodie', c: '#e11d48', c2: '#f59e0b', tagline: 'Hot food, delivered in 30 minutes', rating: '4.7 · 500k downloads', h1: ['Hi, Rafi 👋', 'Burger House'], big: '18 min', bigLabel: 'rider on the way', heroGlyph: 'plate', heroBtn: 'Add to cart · $12.40', cats: ['Burgers', 'Free delivery', '4.8 ★'], items: [{ n: 'Burger House', p: '20 min', g: 'plate' }, { n: 'Sushi Bar', p: '30 min', g: 'plate' }, { n: 'Green Bowl', p: '15 min', g: 'leaf' }, { n: 'Double Smash Burger', p: '', g: 'plate' }] },
  'app-health': { layout: Apps, brand: 'DocNow', c: '#0891b2', c2: '#22c55e', tagline: 'See a doctor from your phone', rating: '4.9 · 80k downloads', h1: ['My health', 'Dr. Ahmed · Cardiology'], big: '72 bpm', bigLabel: 'resting heart rate', heroGlyph: 'steth', heroBtn: 'Book video call', cats: ['Available now', 'Video', '৳500'], items: [{ n: 'Video consult', p: 'Today', g: 'steth' }, { n: 'Prescriptions', p: '3', g: 'pill' }, { n: 'Lab reports', p: 'New', g: 'file' }, { n: 'Dr. Ahmed', p: '', g: 'steth' }] },
  'site-old': { brand: 'Agora Foods', tagline: 'Quality Food Products Since 2009' },
  'site-new': { layout: Landing, brand: 'Agora Foods', c: '#15803d', c2: '#f59e0b', bg: '#fffdf7', heroBg: 'linear-gradient(120deg,#f2f8ec,#fff7e6)', nav: ['Products', 'Recipes', 'Wholesale', 'Our story'], cta: 'Order online', kicker: 'Trusted in 1.2M kitchens', h1: ['Real ingredients,', 'honest food.'], heroBtn: 'Shop products', heroBtn2: 'Become a distributor', heroGlyph: 'leaf', proof: 'Sold in 6,000+ stores', floats: [['Halal certified', 'ISO 22000 factory', 'shield'], ['Export ready', 'UAE · UK · Malaysia', 'globe']], features: [['leaf', 'Natural ingredients'], ['cart', 'Order online'], ['briefcase', 'Wholesale portal'], ['globe', 'Export markets']] },
};
// Glyph aliases that reuse line icons.
G.chartG = <path d="M3 3v18h18v-2H5V3zm4 12 4-4 3 3 6-7 1.4 1.4L14 16.8l-3-3-2.6 2.6z" />;
G.layoutG = <path d="M3 4h18v16H3zm2 5v9h4V9zm6 0v9h8V9zM5 6v1h14V6z" />;

function make(key) {
  const t = THEMES[key];
  const L = t.layout;
  const C = () => <L t={t} />;
  C.displayName = key;
  C.designW = 680;
  return C;
}

const Old = () => <SiteOld />;
Old.designW = 680;
export const WEB_MOCKS = { 'site-old': Old, ...Object.fromEntries(Object.keys(THEMES).filter((k) => k !== 'site-old').map((k) => [k, make(k)])) };
