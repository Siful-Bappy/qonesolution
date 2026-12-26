// Animated showreel: a short "video" made of animated scenes (no video file to download).
// Scene texts come from content.showreel and can be changed in the dashboard.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { useContent } from '../lib/content.jsx';
import { Button, Container, SectionHead, useSection } from './ui.jsx';
import { Scaled } from './mocks.jsx';

const SCENE_MS = 5600;
const d = (s) => ({ animationDelay: `${s}s` });

/* ---------- building blocks ---------- */
const Up = ({ at = 0, className = '', children, style }) => <div className={`sr-up ${className}`} style={{ ...d(at), ...style }}>{children}</div>;
const Pop = ({ at = 0, className = '', children, style }) => <div className={`sr-pop ${className}`} style={{ ...d(at), ...style }}>{children}</div>;

function Counter({ to, at = 0, suffix = '', dur = 1.4 }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf; let t0;
    const timer = setTimeout(() => {
      const tick = (now) => { t0 ??= now; const k = Math.min((now - t0) / (dur * 1000), 1); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, at * 1000);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [to, at, dur]);
  return <>{v}{suffix}</>;
}

function SceneTitle({ s, at = 0.2 }) {
  return (
    <div className="max-w-[380px]">
      <Up at={at} className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold uppercase tracking-[.18em] text-sky-300">{s.label}</Up>
      <Up at={at + 0.15} className="text-[40px] font-semibold leading-[1.05] tracking-tight text-white">{s.title}</Up>
      {s.text && <Up at={at + 0.3} className="mt-4 text-[17px] leading-relaxed text-white/60">{s.text}</Up>}
    </div>
  );
}

const Frame = ({ children, className = '', url = 'your-business.com', at = 0 }) => (
  <Pop at={at} className={`overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] ${className}`}>
    <div className="flex items-center gap-1.5 border-b border-black/5 bg-[#f4f5f9] px-3 py-2">
      {[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-black/15" />)}
      <span className="mx-auto rounded-full bg-white px-3 py-0.5 font-mono text-[11px] text-black/40 ring-1 ring-black/5">{url}</span>
    </div>
    {children}
  </Pop>
);

/* ---------- scenes (drawn at 960 × 540) ---------- */
function Intro({ s, data }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <Pop at={0.1} className="mb-6 grid size-20 place-items-center rounded-3xl bg-brand shadow-brand"><img src={data.logo || '/brand/logo.svg'} alt="" className="size-14 rounded-2xl bg-white object-contain p-1.5" /></Pop>
      <Up at={0.35} className="text-[18px] font-semibold uppercase tracking-[.3em] text-sky-300">{s.label}</Up>
      <Up at={0.5} className="mt-3 flex items-baseline gap-3 text-white">
        <span className="text-gradient text-[150px] font-bold leading-none tracking-tighter"><Counter to={Number(data.years) || 8} at={0.6} />+</span>
        <span className="text-left text-[34px] font-semibold leading-tight">years<br />of building</span>
      </Up>
      <Up at={1.1} className="mt-4 max-w-[560px] text-[20px] text-white/60">{s.title}</Up>
      <div className="mt-8 flex gap-4">
        {(data.stats || []).slice(0, 4).map((st, i) => (
          <Pop key={st.label} at={1.5 + i * 0.15} className="rounded-2xl bg-white/[.07] px-6 py-3 ring-1 ring-white/10">
            <div className="text-[28px] font-bold text-white">{st.value}</div><div className="text-[13px] text-white/50">{st.label}</div>
          </Pop>
        ))}
      </div>
    </div>
  );
}

function Web({ s }) {
  return (
    <div className="flex h-full items-center gap-10 px-14">
      <SceneTitle s={s} />
      <div className="relative flex-1">
        <Frame at={0.3} url="brand-new-site.com" className="w-full">
          <div className="relative h-[300px] overflow-hidden bg-white p-5">
            <div className="sr-up flex items-center justify-between" style={d(0.8)}><span className="h-3 w-20 rounded-full bg-[#0a1430]" /><span className="flex gap-3">{[0, 1, 2, 3].map((i) => <span key={i} className="h-2 w-10 rounded-full bg-black/10" />)}</span><span className="h-6 w-20 rounded-full bg-brand" /></div>
            <div className="mt-7 grid grid-cols-2 gap-6">
              <div>
                <div className="sr-type h-5 rounded-full bg-[#0a1430]" style={{ ...d(1.2), '--w': '92%' }} />
                <div className="sr-type mt-2 h-5 rounded-full bg-brand" style={{ ...d(1.5), '--w': '70%' }} />
                <div className="sr-type mt-4 h-2.5 rounded-full bg-black/10" style={{ ...d(1.8), '--w': '100%' }} />
                <div className="sr-type mt-2 h-2.5 rounded-full bg-black/10" style={{ ...d(1.9), '--w': '80%' }} />
                <div className="sr-pop mt-5 flex gap-2" style={d(2.3)}><span className="h-8 w-24 rounded-full bg-[#0a1430]" /><span className="h-8 w-24 rounded-full ring-1 ring-black/15" /></div>
              </div>
              <div className="sr-pop h-[150px] rounded-2xl bg-[linear-gradient(135deg,#dbe7ff,#c9f1ff)]" style={d(1.4)}><div className="sr-float m-6 h-16 rounded-xl bg-white/80 shadow" style={d(2)} /></div>
            </div>
            <div className="mt-6 grid grid-cols-4 gap-3">{[0, 1, 2, 3].map((i) => <div key={i} className="sr-up h-16 rounded-xl bg-[#f2f5fd]" style={d(2.6 + i * 0.12)} />)}</div>
            <div className="sr-cursor absolute size-5" style={d(1)}><svg viewBox="0 0 24 24" className="size-5 drop-shadow"><path d="M4 2l16 9-7 2-3 7z" fill="#0a1430" stroke="#fff" strokeWidth="1.5" /></svg></div>
          </div>
        </Frame>
        <Pop at={3.2} className="absolute -bottom-5 -left-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl">
          <span className="grid size-10 place-items-center rounded-xl bg-emerald-500 text-white"><Icon name="zap" className="size-5" /></span>
          <div><div className="text-[20px] font-bold text-[#0a1430]">98 / 100</div><div className="text-[12px] text-black/50">Speed score</div></div>
        </Pop>
        <Pop at={3.5} className="absolute -right-4 -top-5 rounded-2xl bg-white px-4 py-3 shadow-xl"><div className="text-[12px] text-black/50">Redesign</div><div className="text-[18px] font-bold text-[#0a1430]">+212% leads</div></Pop>
      </div>
    </div>
  );
}

function Shop({ s }) {
  const items = [['#f3d9c8', '$129'], ['#d7e3f8', '$59'], ['#e1efd9', '$89'], ['#efdcef', '$149']];
  return (
    <div className="flex h-full items-center gap-10 px-14">
      <SceneTitle s={s} />
      <div className="relative flex-1">
        <Frame at={0.3} url="your-store.com" className="w-full">
          <div className="bg-white p-5">
            <div className="flex items-center justify-between"><span className="text-[16px] font-bold tracking-[.2em] text-[#111]">STORE</span><span className="relative grid size-9 place-items-center rounded-full bg-[#111] text-white"><Icon name="cart" className="size-4" /><span className="sr-pop absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold" style={d(2.6)}>1</span></span></div>
            <div className="mt-4 grid grid-cols-4 gap-3">
              {items.map(([c, p], i) => (
                <div key={i} className="sr-up" style={d(0.7 + i * 0.15)}>
                  <div className={`relative aspect-[3/4] rounded-xl ${i === 1 ? 'sr-pick' : ''}`} style={{ background: c, ...(i === 1 ? d(2) : {}) }}><svg viewBox="0 0 24 24" className="absolute inset-0 m-auto size-12 opacity-60" fill="#00000055"><path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z" /></svg></div>
                  <div className="mt-2 h-2 w-3/4 rounded-full bg-black/10" /><div className="mt-1.5 text-[14px] font-bold text-[#111]">{p}</div>
                </div>
              ))}
            </div>
          </div>
        </Frame>
        <Pop at={3} className="absolute -bottom-6 right-6 w-[260px] rounded-2xl bg-white p-4 shadow-2xl">
          <div className="flex items-center gap-2 text-[15px] font-bold text-emerald-600"><Icon name="checkCircle" className="size-5" />Order #4821 placed</div>
          <div className="mt-2 flex justify-between text-[13px] text-black/50"><span>bKash · Card · COD</span><span className="font-semibold text-[#111]">$59.00</span></div>
        </Pop>
        <Pop at={3.4} className="absolute -left-6 -top-6 rounded-2xl bg-[#0a1430] px-4 py-3 text-white shadow-xl ring-1 ring-white/10"><div className="text-[12px] text-white/50">Sales today</div><div className="text-[22px] font-bold">$<Counter to={18450} at={3.4} /></div></Pop>
      </div>
    </div>
  );
}

function Mobile({ s }) {
  return (
    <div className="flex h-full items-center gap-10 px-14">
      <SceneTitle s={s} />
      <div className="relative flex flex-1 items-center justify-center gap-6">
        {[0, 1].map((k) => (
          <div key={k} className={`${k ? 'sr-slide-r' : 'sr-slide-l'} relative h-[380px] w-[190px] overflow-hidden rounded-[32px] border-[7px] border-[#0b0f1f] bg-white shadow-[0_40px_70px_-25px_rgba(0,0,0,.7)]`} style={d(0.3 + k * 0.25)}>
            <div className="mx-auto mt-2 h-4 w-20 rounded-full bg-[#0b0f1f]" />
            {k === 0 ? (
              <div className="p-3">
                <div className="text-[13px] font-bold text-[#111]">Good morning 👋</div>
                <div className="sr-pop mt-3 rounded-2xl bg-brand p-3 text-white" style={d(1.1)}><div className="text-[11px] opacity-70">Your order</div><div className="text-[17px] font-bold">Arriving in 12 min</div><div className="mt-2 h-1.5 rounded-full bg-white/30"><div className="sr-bar h-full rounded-full bg-white" style={{ ...d(1.4), '--w': '72%' }} /></div></div>
                {[0, 1, 2].map((i) => <div key={i} className="sr-up mt-2.5 flex items-center gap-2 rounded-xl bg-[#f3f5fa] p-2" style={d(1.6 + i * 0.15)}><span className="size-8 rounded-lg" style={{ background: ['#ffd9c7', '#d6e4ff', '#d9f2e3'][i] }} /><div className="flex-1"><div className="h-2 w-3/4 rounded-full bg-black/15" /><div className="mt-1.5 h-2 w-1/2 rounded-full bg-black/10" /></div></div>)}
              </div>
            ) : (
              <div className="p-3">
                <div className="sr-pop grid h-32 place-items-center rounded-2xl bg-[#0b0f1f]" style={d(1.3)}><svg viewBox="0 0 60 60" className="size-24">{[[24, '#38bdf8', 0.8], [17, '#a78bfa', 0.6], [10, '#34d399', 0.9]].map(([r, c, p]) => <g key={r}><circle cx="30" cy="30" r={r} fill="none" stroke={c} strokeOpacity=".2" strokeWidth="5" /><circle className="sr-ring" cx="30" cy="30" r={r} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * r * p} 999`} transform="rotate(-90 30 30)" style={d(1.5)} /></g>)}</svg></div>
                <div className="mt-3 grid grid-cols-2 gap-2">{['iOS', 'Android'].map((x, i) => <Pop key={x} at={2 + i * 0.15} className="rounded-xl bg-[#f3f5fa] p-2 text-center"><div className="text-[15px] font-bold text-[#111]">{x}</div><div className="text-[10px] text-black/40">one codebase</div></Pop>)}</div>
                <Pop at={2.5} className="mt-3 rounded-xl bg-[#111] py-2 text-center text-[12px] font-semibold text-white">★ 4.8 on the stores</Pop>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Ai({ s }) {
  const msgs = [['in', 'Do you have the blue one in M?', 0.6], ['out', 'Yes! Blue, size M is in stock: $59 with free delivery. Shall I place the order? 🙂', 1.5], ['in', 'Yes please, cash on delivery', 2.6], ['done', 'Order #4821 confirmed · arriving tomorrow', 3.4]];
  return (
    <div className="flex h-full items-center gap-10 px-14">
      <SceneTitle s={s} />
      <div className="relative flex-1">
        <Pop at={0.3} className="rounded-3xl bg-[#0d1430] p-5 ring-1 ring-white/10">
          <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-3"><span className="grid size-10 place-items-center rounded-xl bg-brand text-white"><Icon name="bot" className="size-5" /></span><div><div className="text-[15px] font-semibold text-white">AI Sales Agent</div><div className="text-[12px] text-emerald-300">● online 24/7 · WhatsApp, Messenger, web</div></div></div>
          <div className="space-y-3">
            {msgs.map(([k, m, at]) => k === 'done'
              ? <Pop key={m} at={at} className="flex w-fit items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-[15px] font-semibold text-emerald-300"><Icon name="checkCircle" className="size-5" />{m}</Pop>
              : <Up key={m} at={at} className={`w-fit max-w-[78%] rounded-2xl px-4 py-2.5 text-[15px] ${k === 'in' ? 'ml-auto rounded-tr-sm bg-white/10 text-white' : 'rounded-tl-sm bg-brand text-white'}`}>{m}</Up>)}
          </div>
        </Pop>
        <Pop at={3.9} className="absolute -bottom-6 -left-6 rounded-2xl bg-white px-4 py-3 shadow-xl"><div className="text-[12px] text-black/50">Reply time</div><div className="text-[22px] font-bold text-[#0a1430]">&lt; 5 seconds</div></Pop>
      </div>
    </div>
  );
}

function Erp({ s }) {
  const mods = [['cart', 'POS sale'], ['database', 'Stock updated'], ['file', 'Invoice sent'], ['chart', 'Accounts posted']];
  return (
    <div className="flex h-full items-center gap-10 px-14">
      <SceneTitle s={s} />
      <div className="flex-1">
        <Pop at={0.3} className="rounded-3xl bg-white p-5 shadow-2xl">
          <div className="flex items-center justify-between"><span className="text-[16px] font-bold text-[#0a1430]">All branches · Today</span><span className="rounded-full bg-[#eef2ff] px-3 py-1 text-[12px] font-semibold text-primary">Live</span></div>
          <div className="mt-4 grid grid-cols-3 gap-3">{[['Sales', 48, 'k'], ['Orders', 1326, ''], ['Branches', 12, '']].map(([l, v, u], i) => <Up key={l} at={0.6 + i * 0.12} className="rounded-2xl bg-[#f4f6fc] p-3"><div className="text-[12px] text-black/50">{l}</div><div className="text-[24px] font-bold text-[#0a1430]">{u === 'k' ? '$' : ''}<Counter to={v} at={0.7} />{u}</div></Up>)}</div>
          <div className="mt-4 flex h-28 items-end gap-2 rounded-2xl bg-[#f4f6fc] p-3">{[40, 65, 50, 80, 60, 95, 75, 88].map((h, i) => <div key={i} className="sr-grow flex-1 origin-bottom rounded-t-md bg-brand" style={{ height: `${h}%`, ...d(1 + i * 0.08) }} />)}</div>
          <div className="mt-4 flex items-center gap-2">
            {mods.map(([ic, l], i) => (
              <div key={l} className="flex flex-1 items-center gap-2">
                <Pop at={2 + i * 0.35} className="flex flex-1 items-center gap-2 rounded-xl bg-[#0a1430] px-2.5 py-2 text-[12px] font-semibold text-white"><Icon name={ic} className="size-4 text-sky-300" />{l}</Pop>
                {i < mods.length - 1 && <span className="sr-up shrink-0 text-primary" style={d(2.2 + i * 0.35)}><Icon name="arrow" className="size-4" /></span>}
              </div>
            ))}
          </div>
        </Pop>
      </div>
    </div>
  );
}

function Tracking({ s }) {
  const src = [['facebook', 'Facebook ads', 42, '#1877f2'], ['search', 'Google search', 31, '#ea4335'], ['message', 'WhatsApp', 15, '#22c55e'], ['globe', 'Direct', 12, '#94a3b8']];
  return (
    <div className="flex h-full items-center gap-10 px-14">
      <SceneTitle s={s} />
      <div className="relative flex-1">
        <Pop at={0.3} className="rounded-3xl bg-white p-5 shadow-2xl">
          <div className="flex items-center justify-between"><span className="text-[16px] font-bold text-[#0a1430]">Where your customers come from</span><span className="flex items-center gap-1.5 text-[12px] text-emerald-600"><span className="size-2 animate-pulse rounded-full bg-emerald-500" />Live</span></div>
          <div className="mt-4 space-y-3">
            {src.map(([ic, l, v, c], i) => (
              <div key={l} className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl text-white" style={{ background: c }}><Icon name={ic} className="size-4" /></span>
                <div className="flex-1"><div className="flex justify-between text-[13px]"><span className="font-semibold text-[#0a1430]">{l}</span><span className="text-black/50"><Counter to={v} at={0.8 + i * 0.15} />%</span></div><div className="mt-1 h-2.5 rounded-full bg-black/5"><div className="sr-bar h-full rounded-full" style={{ background: c, '--w': `${v * 2}%`, ...d(0.8 + i * 0.15) }} /></div></div>
              </div>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-4 gap-2 text-center">
            {[['Visits', '12,480'], ['Add to cart', '1,904'], ['Checkout', '846'], ['Orders', '612']].map(([l, v], i) => <Pop key={l} at={2.2 + i * 0.2} className="rounded-xl bg-[#f4f6fc] py-2" style={{ opacity: 1 - i * 0.12 }}><div className="text-[18px] font-bold text-[#0a1430]">{v}</div><div className="text-[11px] text-black/50">{l}</div></Pop>)}
          </div>
        </Pop>
        <Pop at={3.4} className="absolute -right-5 -top-6 rounded-2xl bg-[#0a1430] px-4 py-3 text-white shadow-xl ring-1 ring-white/10"><div className="text-[12px] text-white/50">Best campaign</div><div className="text-[18px] font-bold">Eid sale · 6.2× ROAS</div></Pop>
      </div>
    </div>
  );
}

function Cloud({ s }) {
  return (
    <div className="flex h-full items-center gap-10 px-14">
      <SceneTitle s={s} />
      <div className="relative flex-1">
        <Pop at={0.3} className="rounded-3xl bg-[#0d1430] p-5 ring-1 ring-white/10">
          <div className="flex items-center justify-between"><span className="text-[16px] font-semibold text-white">Infrastructure</span><span className="rounded-full bg-emerald-400/15 px-3 py-1 text-[12px] text-emerald-300">All systems operational</span></div>
          <div className="mt-4 grid grid-cols-3 gap-3">{[['99.98%', 'Uptime'], ['142ms', 'Response'], ['0', 'Breaches']].map(([v, l], i) => <Up key={l} at={0.6 + i * 0.15} className="rounded-2xl bg-white/5 p-3"><div className="text-[24px] font-bold text-sky-300">{v}</div><div className="text-[12px] text-white/50">{l}</div></Up>)}</div>
          <svg viewBox="0 0 400 90" className="mt-4 h-28 w-full"><path className="sr-draw" d="M0 70 L40 60 L80 64 L120 40 L160 48 L200 28 L240 36 L280 18 L320 26 L360 12 L400 18" fill="none" stroke="#38bdf8" strokeWidth="3" style={d(1)} /></svg>
          <div className="mt-2 flex gap-2">{['AWS', 'Docker', 'Backups', 'SSL', 'Firewall'].map((n, i) => <Pop key={n} at={2 + i * 0.12} className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-[12px] text-white/80"><span className="size-2 rounded-full bg-emerald-400" />{n}</Pop>)}</div>
        </Pop>
        <Pop at={3} className="absolute -bottom-6 -left-6 grid size-20 place-items-center rounded-3xl bg-brand text-white shadow-brand"><Icon name="shield" className="size-10" /></Pop>
      </div>
    </div>
  );
}

function Outro({ s, data }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="mb-8 flex flex-wrap justify-center gap-3">
        {(data.chips || []).map((c, i) => <Pop key={c} at={0.1 + i * 0.08} className="rounded-full bg-white/[.08] px-4 py-2 text-[15px] text-white/80 ring-1 ring-white/10">{c}</Pop>)}
      </div>
      <Up at={0.9} className="max-w-[720px] text-[52px] font-semibold leading-[1.05] tracking-tight text-white">{s.title}</Up>
      {s.text && <Up at={1.2} className="mt-4 max-w-[560px] text-[19px] text-white/60">{s.text}</Up>}
      <Pop at={1.6} className="mt-8 flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-[18px] font-semibold text-[#0a1430]">{s.label || 'Let’s talk'}<span className="grid size-10 place-items-center rounded-full bg-brand text-white"><Icon name="arrow" className="size-5" /></span></Pop>
    </div>
  );
}

const SCENES = { intro: Intro, web: Web, shop: Shop, mobile: Mobile, ai: Ai, erp: Erp, tracking: Tracking, cloud: Cloud, outro: Outro };
export const SCENE_KINDS = Object.keys(SCENES);

/* ---------- player ---------- */
export function ShowreelPlayer({ data, className = '' }) {
  const scenes = (data.scenes || []).filter((x) => x.visible !== false && SCENES[x.kind]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);

  const running = playing && inView && scenes.length > 1;
  const clock = useRef(0);
  useEffect(() => {
    if (!running) return;
    let raf; let last = performance.now();
    const tick = (now) => {
      clock.current += now - last; last = now;
      if (clock.current >= SCENE_MS) { clock.current = 0; setI((x) => (x + 1) % scenes.length); }
      setElapsed(clock.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, scenes.length]);

  if (!scenes.length) return null;
  const cur = scenes[Math.min(i, scenes.length - 1)];
  const S = SCENES[cur.kind];
  const go = (n) => { clock.current = 0; setI(n); setElapsed(0); };

  if (data.videoUrl) {
    return (
      <div className={`overflow-hidden rounded-[28px] bg-night shadow-soft ring-1 ring-line ${className}`}>
        {/youtube|youtu\.be|vimeo/.test(data.videoUrl)
          ? <iframe src={data.videoUrl} title="Showreel" className="aspect-video w-full" allow="autoplay; fullscreen" allowFullScreen />
          : <video src={data.videoUrl} className="aspect-video w-full" controls playsInline poster={data.poster || undefined} />}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <div className="relative overflow-hidden rounded-[28px] bg-[#060b26] shadow-[0_40px_80px_-30px_rgba(6,11,38,.6)] ring-1 ring-white/10">
        <div className="relative aspect-video">
          <div className="pointer-events-none absolute inset-0 [background:radial-gradient(50%_60%_at_20%_10%,color-mix(in_oklab,var(--color-primary)_45%,transparent),transparent_70%),radial-gradient(45%_55%_at_90%_90%,color-mix(in_oklab,var(--color-accent)_35%,transparent),transparent_70%)]" />
          <div className="lines-bg-dark pointer-events-none absolute inset-0 opacity-60" />
          <Scaled fixedW={960} className="!absolute inset-0 !bg-transparent"><div key={`${cur.kind}-${i}`} className={`relative h-full w-full ${running ? '' : 'sr-paused'}`}><S s={cur} data={data} /></div></Scaled>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'} className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25">
            {playing ? <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg> : <svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>}
          </button>
        </div>
        <div className="flex gap-1.5 px-4 pb-4 pt-1">
          {scenes.map((x, n) => (
            <button key={n} type="button" onClick={() => go(n)} aria-label={x.label} className="group flex-1 py-2">
              <div className="h-1 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-white" style={{ width: n < i ? '100%' : n === i ? `${(elapsed / SCENE_MS) * 100}%` : '0%' }} /></div>
            </button>
          ))}
        </div>
      </div>
      <div key={i} className="fade-in mt-4 rounded-2xl bg-card p-4 ring-1 ring-line sm:hidden">
        <div className="text-xs font-semibold uppercase tracking-wider text-primary">{cur.label}</div>
        <div className="mt-1 font-semibold">{cur.title}</div>
        {cur.text && <p className="mt-1 text-sm text-muted">{cur.text}</p>}
      </div>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {scenes.map((x, n) => (
          <button key={n} type="button" onClick={() => go(n)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${n === i ? 'bg-night text-white' : 'bg-card text-muted ring-1 ring-line hover:text-ink'}`}>{x.label}</button>
        ))}
      </div>
    </div>
  );
}

/** Showreel section. On the home page the heading comes from the "showreel" section settings. */
export function Showreel({ eyebrow, title, subtitle, compact }) {
  const { content } = useContent();
  const sec = useSection('showreel');
  const data = { ...(content.showreel || {}), logo: content.settings?.logo };
  if (!data.scenes?.length) return null;
  return (
    <section className={`${compact ? 'bg-paper' : 'tint-wash'} py-24 lg:py-28`}>
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[.8fr_1.6fr]">
          <div className="min-w-0">
            <SectionHead eyebrow={eyebrow || sec.eyebrow || 'Showreel'} title={title || sec.title || data.title} subtitle={subtitle ?? (sec.subtitle || data.subtitle)} className="!mb-0" />
            <div className="mt-8 hidden grid-cols-2 gap-3 sm:grid">
              {(data.stats || []).slice(0, 4).map((st) => <div key={st.label} className="rounded-2xl bg-card p-4 ring-1 ring-line"><div className="text-2xl font-semibold text-brand">{st.value}</div><div className="text-xs text-muted">{st.label}</div></div>)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3"><Button to="/portfolio" icon="arrow">See our work</Button><Button to="/contact" variant="white">Talk to us</Button></div>
          </div>
          <ShowreelPlayer data={data} className="min-w-0" />
        </div>
      </Container>
    </section>
  );
}
