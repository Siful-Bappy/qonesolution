// Speed case study: two browsers loading side by side, score gauges and Core Web Vitals.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { BrowserFrame, Screen } from './mocks.jsx';

/** True once the element has scrolled into view (and stays true). */
export function useInView(ref, threshold = 0.35) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}

/** Seconds since start, running while `on`, up to `max`. */
function useClock(on, max, runId) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on) return;
    setT(0);
    let raf; const start = performance.now();
    const tick = (now) => {
      const s = (now - start) / 1000;
      setT(Math.min(s, max));
      if (s < max) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, max, runId]);
  return t;
}

function LoadingBrowser({ label, time, t, mock, image, url, good }) {
  const p = Math.min(t / time, 1);
  const done = p >= 1;
  // The slow site paints in jerky steps; the fast one appears almost at once.
  const shown = p < 0.18 ? 0 : done ? 100 : Math.floor(p * 5) * 20;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${good ? 'bg-brand text-white' : 'bg-night/80 text-white'}`}>{label}</span>
        <span className={`font-mono text-2xl font-semibold tabular-nums ${done ? (good ? 'text-emerald-500' : 'text-red-500') : ''}`}>{Math.min(t, time).toFixed(1)}s</span>
      </div>
      <BrowserFrame url={url}>
        <div className="relative aspect-[16/10] bg-white">
          {shown > 0 && <div className="absolute inset-0" style={{ clipPath: `inset(0 0 ${100 - shown}% 0)` }}><Screen mock={mock} image={image} /></div>}
          {!done && shown < 100 && (
            <div className="absolute inset-x-0 bottom-0 space-y-2 p-4" style={{ top: `${shown}%` }}>
              {shown > 0 && [70, 90, 55].map((w, i) => <div key={i} className="h-3 animate-pulse rounded bg-black/[.06]" style={{ width: `${w}%` }} />)}
            </div>
          )}
          {shown === 0 && <div className="absolute inset-0 grid place-items-center"><span className="size-8 animate-spin rounded-full border-[3px] border-black/10 border-t-black/40" /></div>}
          {done && <span className={`absolute bottom-3 right-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow ${good ? 'bg-emerald-500' : 'bg-red-500'}`}><Icon name="check" className="size-3.5" strokeWidth={3} />Loaded in {time}s</span>}
        </div>
      </BrowserFrame>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"><div className={`h-full rounded-full ${good ? 'bg-brand' : 'bg-red-400'}`} style={{ width: `${p * 100}%` }} /></div>
    </div>
  );
}

/** Before and after loading side by side, started when scrolled into view. */
export function SpeedRace({ speed = {} }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  const [run, setRun] = useState(0);
  const before = Number(speed.beforeTime) || 7;
  const after = Number(speed.afterTime) || 1;
  const t = useClock(seen, before + 0.3, run);
  return (
    <div ref={ref}>
      <div className="grid gap-6 md:grid-cols-2">
        <LoadingBrowser label="Before" time={before} t={t} mock={speed.beforeMock} image={speed.beforeImage} url={speed.url} />
        <LoadingBrowser label="After" time={after} t={t} mock={speed.afterMock} image={speed.afterImage} url={speed.url} good />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm text-muted">
        <span>Same page, same 4G phone connection.</span>
        <button type="button" onClick={() => setRun((r) => r + 1)} className="inline-flex items-center gap-1.5 rounded-full bg-card px-3.5 py-1.5 font-semibold text-ink ring-1 ring-line hover:ring-ink/30"><Icon name="redesign" className="size-4" />Replay</button>
      </div>
    </div>
  );
}

const scoreColor = (s) => (s >= 90 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444');

function Gauge({ score, label, start }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf; const t0 = performance.now();
    const tick = (now) => { const k = Math.min((now - t0) / 1400, 1); setV(Math.round(score * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, score]);
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 120 120" className="size-32 sm:size-36">
        <circle cx="60" cy="60" r={r} fill="none" stroke={scoreColor(v)} strokeOpacity=".15" strokeWidth="9" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={scoreColor(v)} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(c * v) / 100} ${c}`} transform="rotate(-90 60 60)" />
        <text x="60" y="68" textAnchor="middle" fontSize="30" fontWeight="700" fill={scoreColor(v)}>{v}</text>
      </svg>
      <div className="mt-2 text-sm font-semibold text-white/80">{label}</div>
    </div>
  );
}

/** Lighthouse-style scores and Core Web Vitals, for a dark section. */
export function SpeedScores({ speed = {} }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-[auto_1fr]">
      <div className="flex items-center justify-center gap-4 sm:gap-8">
        <Gauge score={Number(speed.beforeScore) || 30} label="Before" start={seen} />
        <Icon name="arrow" className="size-6 text-accent" />
        <Gauge score={Number(speed.afterScore) || 95} label="After" start={seen} />
      </div>
      {(speed.vitals || []).length > 0 && (
        <div className="overflow-hidden rounded-[24px] ring-1 ring-white/10">
          {speed.vitals.map((v, i) => (
            <div key={v.label} className={`grid grid-cols-[1fr_auto_auto] items-center gap-4 px-5 py-4 ${i ? 'border-t border-white/10' : ''} bg-white/5`}>
              <div><div className="font-semibold">{v.short}</div><div className="text-xs text-white/50">{v.label}</div></div>
              <div className="text-right font-mono text-sm text-red-300 line-through decoration-red-300/50">{v.before}</div>
              <div className="min-w-[72px] rounded-full bg-emerald-400/15 px-3 py-1 text-center font-mono text-sm font-semibold text-emerald-300">{v.after}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
