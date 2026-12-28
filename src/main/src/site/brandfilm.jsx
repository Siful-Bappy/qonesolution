// Brand film for the About page: a documentary-style animated film drawn in code (no video file to download).
// Everything runs on one timeline (seconds), so the film can be paused, scrubbed and exported frame by frame.
// Texts, screenshots, countries and numbers come from content.film and can be changed in the dashboard.
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { useContent, visible } from '../lib/content.jsx';
import { Scaled, Screen } from './mocks.jsx';
import { Button, Container, Title } from './ui.jsx';

/* ---------------------------------------------------------------- timing helpers */
const W = 1280;
const H = 720;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eOut = (x) => 1 - (1 - x) ** 3;
const eInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
/** Eased progress 0 → 1 while t goes from a to b. */
const k = (t, a, b, e = eOut) => e(clamp((t - a) / (b - a)));
const lerp = (a, b, x) => a + (b - a) * x;
/** Small deterministic random numbers, so every play (and the exported video) looks the same. */
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BLUE = '#1f6bff';
const CYAN = '#22d3ee';

const DUR = { logo: 8, story: 9, office: 15, korea: 12, founder: 13, world: 11, build: 26, improve: 11, saas: 22, solutions: 10, numbers: 8, outro: 9 };
const SHOT_S = 4.8;
const durationOf = (ch, data) => (ch.kind === 'work' ? 1.4 + Math.max(1, (data.shots || []).length) * SHOT_S : DUR[ch.kind] || 7);

/* ---------------------------------------------------------------- shared pieces */
/** "01 — WHO WE ARE" mark in the top-left corner, like a documentary chapter card. */
function Chapter({ n, label, t }) {
  const o = k(t, 0.3, 1.1);
  return (
    <div className="absolute left-14 top-12 flex items-center gap-4 font-mono text-[15px] uppercase tracking-[.3em] text-white/70" style={{ opacity: o }}>
      <span className="text-white">{String(n).padStart(2, '0')}</span>
      <span className="h-px bg-white/50" style={{ width: lerp(0, 56, k(t, 0.4, 1.3)) }} />
      <span>{label}</span>
    </div>
  );
}

/** Words that rise out of a blur one after another. */
function Words({ text = '', t, at = 0, per = 0.11, className = '', style }) {
  const words = String(text).replace(/\*/g, '').split(/\s+/).filter(Boolean);
  return (
    <div className={className} style={style}>
      {words.map((w, i) => {
        const x = k(t, at + i * per, at + i * per + 0.7);
        return <span key={i} className="inline-block whitespace-pre" style={{ opacity: x, transform: `translateY(${(1 - x) * 26}px)`, filter: `blur(${(1 - x) * 8}px)` }}>{w}{i < words.length - 1 ? ' ' : ''}</span>;
      })}
    </div>
  );
}

/** Lower third: accent bar, small label and a title, as in news and documentaries. */
function Lower({ t, at = 1, label, title, sub, until = 99 }) {
  const x = k(t, at, at + 0.7);
  const out = 1 - k(t, until, until + 0.5);
  return (
    <div className="absolute bottom-14 left-14 max-w-[640px]" style={{ opacity: Math.min(x, out) }}>
      <div className="mb-3 h-[3px] rounded-full" style={{ width: lerp(0, 72, x), background: `linear-gradient(90deg, ${BLUE}, ${CYAN})` }} />
      {label && <div className="font-mono text-[14px] uppercase tracking-[.28em] text-sky-300" style={{ transform: `translateX(${(1 - x) * -20}px)` }}>{label}</div>}
      {title && <div className="mt-1.5 text-[34px] font-semibold leading-tight text-white" style={{ transform: `translateX(${(1 - x) * -30}px)` }}>{title}</div>}
      {sub && <div className="mt-1.5 text-[18px] text-white/60" style={{ opacity: k(t, at + 0.4, at + 1.1) }}>{sub}</div>}
    </div>
  );
}

const BrandWord = ({ name = 'Q1 Solution', className = '', style }) => {
  const [first, ...rest] = name.split(' ');
  return <span className={className} style={style}><span className="bg-gradient-to-r from-[#3b82ff] to-[#22d3ee] bg-clip-text text-transparent">{first}</span>{rest.length ? ` ${rest.join(' ')}` : ''}</span>;
};

/** Number with suffix ("120+") counted up from zero. */
function Count({ value = '', t, at = 0, dur = 1.8 }) {
  const m = String(value).match(/^([^\d]*)([\d.,]+)(.*)$/);
  if (!m) return <>{value}</>;
  const n = parseFloat(m[2].replace(/,/g, ''));
  const x = k(t, at, at + dur);
  const dec = (m[2].split('.')[1] || '').length;
  const v = (n * x).toFixed(dec);
  return <>{m[1]}{Number(v).toLocaleString('en-US', { minimumFractionDigits: dec })}{m[3]}</>;
}

/* ---------------------------------------------------------------- 1. logo reveal: the Q is drawn, then the "1" flies in and cuts into it */
// Geometry of /brand/logo.svg (viewBox 196 196 632 632): a ring (the Q) and a tail (the 1) with a cut in the ring around it.
const LOGO_RING = 'M511.5 204 a307.5 307.5 0 1 0 0.01 0 Z M511.5 324 a187.5 187.5 0 1 1 -0.01 0 Z';
const LOGO_TAIL = 'M527 519 L599.5 519 L818 818 L695 818 L555.5 626 L487 626 L471 604 A87 87 0 0 0 527 519 Z';
const LOGO_CUT = 'M429.7 500 L722.3 900 L910.2 900 L617.6 500 Z';
const TAIL_DIR = [0.59, 0.807]; // the tail's own slant, so the 1 slides in along it

function LogoMark({ draw, fly, glow }) {
  const R = 247.5; const C = 2 * Math.PI * R;
  const off = (1 - fly) * 620;
  const dx = TAIL_DIR[0] * off; const dy = TAIL_DIR[1] * off;
  const head = (-110 + 360 * draw) * (Math.PI / 180);
  const hx = 511.5 + Math.cos(head) * R; const hy = 511.5 + Math.sin(head) * R;
  return (
    <svg viewBox="146 146 732 732" className="absolute inset-0 size-full overflow-visible">
      <defs>
        <linearGradient id="lm-ring" gradientUnits="userSpaceOnUse" x1="204" y1="204" x2="819" y2="819">
          <stop offset="0" stopColor="#1a3266" /><stop offset=".3" stopColor="#0b3378" /><stop offset=".47" stopColor="#005cf3" /><stop offset=".53" stopColor="#0a6bff" />
          <stop offset=".64" stopColor="#044ac3" /><stop offset=".78" stopColor="#14295a" /><stop offset="1" stopColor="#1a3266" />
        </linearGradient>
        <linearGradient id="lm-tail" gradientUnits="userSpaceOnUse" x1="560" y1="519" x2="780" y2="818">
          <stop offset="0" stopColor="#0543a8" /><stop offset=".3" stopColor="#0159ef" /><stop offset=".6" stopColor="#009dfe" /><stop offset="1" stopColor="#05d6ff" />
        </linearGradient>
        <mask id="lm-draw" maskUnits="userSpaceOnUse" x="0" y="0" width="1100" height="1100">
          <circle cx="511.5" cy="511.5" r={R} fill="none" stroke="#fff" strokeWidth="140" strokeDasharray={`${C * draw} ${C}`} transform="rotate(-110 511.5 511.5)" />
        </mask>
        <mask id="lm-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="1400">
          <rect x="0" y="0" width="1400" height="1400" fill="#fff" />
          <path d={LOGO_CUT} fill="#000" transform={`translate(${dx} ${dy})`} />
        </mask>
        <filter id="lm-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      {/* soft glow copy behind */}
      <g opacity={0.55 * glow} filter="url(#lm-blur)">
        <path d={LOGO_RING} fillRule="evenodd" fill="#1f6bff" mask="url(#lm-cut)" />
        <path d={LOGO_TAIL} fill="#22d3ee" />
      </g>
      <g mask="url(#lm-draw)"><path d={LOGO_RING} fillRule="evenodd" fill="url(#lm-ring)" mask="url(#lm-cut)" /></g>
      {/* the drawing spark */}
      {draw > 0.01 && draw < 0.995 && (
        <g>
          <circle cx={hx} cy={hy} r="70" fill="#7cc4ff" opacity=".35" filter="url(#lm-blur)" />
          <circle cx={hx} cy={hy} r="16" fill="#fff" />
        </g>
      )}
      {/* the 1: motion trail while flying, then the solid tail */}
      {fly > 0 && fly < 1 && [0.18, 0.1, 0.05].map((g, i) => (
        <path key={i} d={LOGO_TAIL} fill="#22d3ee" opacity={0.28 - i * 0.08} transform={`translate(${dx + TAIL_DIR[0] * g * 620} ${dy + TAIL_DIR[1] * g * 620})`} />
      ))}
      {fly > 0 && <path d={LOGO_TAIL} fill="url(#lm-tail)" transform={`translate(${dx} ${dy})`} />}
    </svg>
  );
}

function SceneLogo({ t, ch, data }) {
  const name = data.brandName || 'Q1 Solution';
  const sp = name.indexOf(' ') < 0 ? 2 : name.indexOf(' ');
  const src = data.logo || '/brand/logo.svg';
  const custom = data.logo && !/\/brand\/logo\.(svg|png)$/.test(data.logo); // an uploaded logo: fade it in instead
  const hit = 2.0; // the 1 locks into the Q exactly on the music's boom
  const draw = k(t, 0.25, 1.45, eInOut);
  const fly = k(t, 1.45, hit, (x) => x * x * x);
  const flash = t >= hit ? Math.exp(-(t - hit) * 4.5) : 0;
  const shake = flash * 5;
  const wave = k(t, hit, hit + 1.5);
  const glint = k(t, hit + 1.2, hit + 2.2, eInOut);
  const tilt = lerp(14, 0, k(t, 0, hit + 2.2));
  const settle = t < hit ? 1 : 1 + Math.sin((t - hit) * 18) * Math.exp(-(t - hit) * 6) * 0.03;
  const push = lerp(1, 1.06, clamp(t / 8));
  const parts = Array.from({ length: 70 }, (_, i) => {
    const a = rnd(i + 11) * Math.PI * 2;
    const r0 = 380 + rnd(i) * 420;
    const outX = k(t, hit, hit + 2);
    const r = t < hit ? r0 - t * 40 : lerp(r0 - hit * 40, r0 * 1.6, outX);
    return { x: 640 + Math.cos(a + t * 0.05) * r, y: 290 + Math.sin(a + t * 0.05) * r * 0.62, o: (t < hit ? k(t, 0, 1.2) * 0.7 : 1 - outX), r: 1 + rnd(i + 3) * 2.2 };
  });
  const mask = { WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center' };
  return (
    <div className="absolute inset-0" style={{ transform: `scale(${push}) translate(${Math.sin(t * 61) * shake}px, ${Math.cos(t * 47) * shake}px)` }}>
      <svg className="absolute inset-0" width={W} height={H} style={{ opacity: 0.35 * k(t, 0.3, 2.2) }}>
        {Array.from({ length: 23 }, (_, i) => <line key={i} x1={640} y1={390} x2={-1560 + i * 200} y2={H} stroke="#1f6bff" strokeOpacity=".3" />)}
        {Array.from({ length: 9 }, (_, i) => { const y = 390 + (H - 390) * ((i + ((t * 0.3) % 1)) / 9) ** 2; return <line key={`h${i}`} x1={0} x2={W} y1={y} y2={y} stroke="#1f6bff" strokeOpacity={0.35 * ((y - 390) / 330)} />; })}
      </svg>
      <div className="absolute inset-0" style={{ background: `radial-gradient(34% 40% at 50% 40%, rgba(31,107,255,${0.06 + 0.22 * draw + 0.12 * k(t, hit, hit + 1)}), transparent 72%)` }} />
      <svg className="absolute inset-0" width={W} height={H}>
        {parts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={i % 3 ? '#7cc4ff' : '#fff'} opacity={clamp(p.o)} />)}
        {t >= hit && <circle cx="640" cy="290" r={lerp(120, 860, wave)} fill="none" stroke="#9fd0ff" strokeWidth={lerp(6, 0.5, wave)} opacity={(1 - wave) * 0.8} />}
        {t >= hit + 0.12 && <circle cx="640" cy="290" r={lerp(80, 600, k(t, hit + 0.12, hit + 1.6))} fill="none" stroke="#22d3ee" strokeWidth="2" opacity={(1 - k(t, hit + 0.12, hit + 1.6)) * 0.55} />}
      </svg>
      <div className="absolute inset-0" style={{ perspective: 1000 }}>
        <div className="absolute left-1/2 top-[290px] size-[300px]" style={{ transform: `translate(-50%,-50%) rotateX(${tilt}deg) rotateY(${-tilt * 0.6}deg) scale(${lerp(1.12, 1, k(t, 0, hit + 2)) * settle})` }}>
          {custom
            ? <img src={src} alt="" className="absolute inset-0 size-full object-contain" style={{ opacity: k(t, hit - 0.3, hit + 0.6) }} />
            : <LogoMark draw={draw} fly={fly} glow={k(t, hit - 0.1, hit + 0.5) * (0.6 + 0.4 * flash)} />}
          <div className="absolute inset-[34px]" style={{ ...mask, background: 'linear-gradient(115deg, transparent 38%, rgba(255,255,255,.95) 50%, transparent 62%)', backgroundSize: '260% 100%', backgroundPosition: `${lerp(115, -15, glint)}% 0`, opacity: glint > 0 && glint < 1 ? 0.85 : 0 }} />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(40% 45% at 50% 40%, #fff, rgba(160,210,255,.4) 60%, transparent)', opacity: flash * 0.55 }} />
      <div className="absolute left-1/2 top-[290px] h-[3px] -translate-x-1/2 rounded-full bg-white" style={{ width: lerp(0, 1240, k(t, hit, hit + 0.6)), opacity: flash, boxShadow: '0 0 40px 8px rgba(120,190,255,.85)' }} />
      <div className="absolute inset-x-0 top-[470px] text-center text-[68px] font-bold tracking-tight text-white" style={{ perspective: 600 }}>
        {name.split('').map((c, i) => {
          const x = k(t, hit + 1.0 + i * 0.05, hit + 1.65 + i * 0.05);
          return <span key={i} className="inline-block whitespace-pre" style={{ opacity: x, transform: `translateY(${(1 - x) * 26}px) rotateX(${(1 - x) * 70}deg)`, filter: `blur(${(1 - x) * 6}px)`, color: i < sp ? '#4c95ff' : '#fff' }}>{c}</span>;
        })}
      </div>
      <div className="absolute inset-x-0 top-[564px] text-center font-mono text-[17px] uppercase text-white/65" style={{ opacity: k(t, hit + 2.3, hit + 3.1), letterSpacing: `${lerp(0.8, 0.4, k(t, hit + 2.3, hit + 4))}em` }}>{ch.title}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- the offices (drawn once, moved by the camera) */
const OFFICE_W = 2600;
const PAL = {
  dusk: { sky: ['#081633', '#24315f', '#c0607a', '#f2a65e'], tower: ['#0e1630', '#131c3a'], win: '#ffd98a', ceil: '#070b18', strip: '#dff1ff', mull: '#0b1020', floor: ['#141a2e', '#05070f'], desk: '#2a3352', leg: '#1b2238', mon: '#0a0f1e', body: '#2b3663', head: '#36436f', rim: '#7fb2ff', lamp: 0.55, room: ['#9cc2ff', 0.07], roomLine: '#bcd6ff', chair: '#161d38' },
  day: { sky: ['#7fbff0', '#b7defa', '#e2f2fd', '#f5fbff'], ceil: '#e8ecf2', strip: '#ffffff', mull: '#c4ccd8', floor: ['#e7ebf1', '#c7cfdb'], desk: '#ffffff', leg: '#aeb8c6', mon: '#1d2433', body: '#55627f', head: '#6b7796', rim: '#ffffff', lamp: 0.12, room: ['#ffffff', 0.22], roomLine: '#9fb4cf', chair: '#3f4a66' },
};
const OfficeArt = memo(function OfficeArt({ logo, day = false }) {
  const P = day ? PAL.day : PAL.dusk;
  const id = day ? 'd' : 'n';
  const towers = Array.from({ length: 34 }, (_, i) => ({ x: i * 78 + rnd(i) * 30, w: 50 + rnd(i + 5) * 46, h: 110 + rnd(i + 9) * 210 }));
  const desks = [140, 620, 1700, 2180];
  return (
    <svg width={OFFICE_W} height={H} viewBox={`0 0 ${OFFICE_W} ${H}`} className="absolute left-0 top-0">
      <defs>
        <linearGradient id={`bf-sky-${id}`} x1="0" y1="0" x2="0" y2="1">{P.sky.map((c, i) => <stop key={i} offset={[0, 0.55, 0.85, 1][i]} stopColor={c} />)}</linearGradient>
        <linearGradient id={`bf-floor-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.floor[0]} /><stop offset="1" stopColor={P.floor[1]} /></linearGradient>
        <linearGradient id={`bf-glass-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={day ? 0.22 : 0.16} /><stop offset=".5" stopColor="#fff" stopOpacity=".03" /><stop offset="1" stopColor="#fff" stopOpacity=".1" /></linearGradient>
        <radialGradient id={`bf-lamp-${id}`}><stop offset="0" stopColor="#ffd9a0" stopOpacity={P.lamp} /><stop offset="1" stopColor="#ffd9a0" stopOpacity="0" /></radialGradient>
        <linearGradient id="bf-screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1f6bff" /><stop offset="1" stopColor="#22d3ee" /></linearGradient>
        <linearGradient id="bf-river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8cc3df" /><stop offset="1" stopColor="#4f8fb8" /></linearGradient>
      </defs>
      <rect width={OFFICE_W} height="470" fill={`url(#bf-sky-${id})`} />
      {day ? (
        <g>
          {/* the river outside the Narayanganj office */}
          <circle cx="2100" cy="150" r="70" fill="#fff8e1" opacity=".8" />
          {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={200 + i * 300 + rnd(i) * 80} cy={120 + rnd(i + 4) * 60} rx={70 + rnd(i) * 40} ry="16" fill="#fff" opacity=".75" />)}
          {Array.from({ length: 70 }, (_, i) => <ellipse key={`t${i}`} cx={i * 38 + rnd(i) * 20} cy={350 - rnd(i + 2) * 18} rx={24 + rnd(i + 1) * 16} ry={22 + rnd(i + 7) * 18} fill={i % 3 ? '#5f9a5e' : '#76ad6f'} />)}
          {Array.from({ length: 16 }, (_, i) => { const x = 60 + i * 165 + rnd(i) * 40; const h = 30 + rnd(i + 3) * 40; return <g key={`b${i}`}><rect x={x} y={360 - h} width={44 + rnd(i) * 26} height={h} fill={['#e7dfcf', '#d4cab6', '#f1ece2'][i % 3]} /><rect x={x + 6} y={366 - h} width="8" height="7" fill="#9fb3c8" /><rect x={x + 22} y={366 - h} width="8" height="7" fill="#9fb3c8" /></g>; })}
          <rect y="362" width={OFFICE_W} height="108" fill="url(#bf-river)" />
          {Array.from({ length: 40 }, (_, i) => <rect key={`w${i}`} x={rnd(i) * OFFICE_W} y={372 + rnd(i + 9) * 90} width={30 + rnd(i + 2) * 70} height="2" rx="1" fill="#fff" opacity=".45" />)}
          {[300, 980, 1520, 2300].map((x, i) => (
            <g key={x} transform={`translate(${x} ${400 + (i % 2) * 28})`}>
              <path d="M-46 0 L46 0 L34 14 L-34 14 Z" fill="#6b4a2f" />
              <path d="M-26 0 Q0 -26 26 0 Z" fill={['#e4572e', '#2e86ab', '#f3a712', '#3bb273'][i]} />
              <rect x="-2" y="-30" width="3" height="30" fill="#4a3322" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <circle cx="1960" cy="330" r="60" fill="#ffcf8a" opacity=".55" />
          {towers.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={430 - b.h} width={b.w} height={b.h} fill={P.tower[i % 2]} />
              {Array.from({ length: Math.floor(b.h / 22) }, (_, r) => Array.from({ length: Math.floor(b.w / 14) }, (_, c) => (
                rnd(i * 31 + r * 7 + c) > 0.62 ? <rect key={`${r}-${c}`} x={b.x + 5 + c * 14} y={430 - b.h + 8 + r * 22} width="6" height="9" fill={P.win} opacity={0.35 + rnd(r + c + i) * 0.5} /> : null
              )))}
            </g>
          ))}
        </g>
      )}
      <rect width={OFFICE_W} height="64" fill={P.ceil} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={60 + i * 215} y="40" width="150" height="5" rx="2.5" fill={P.strip} opacity=".9" />)}
      <rect y="64" width={OFFICE_W} height="406" fill={`url(#bf-glass-${id})`} />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 200} y="64" width="7" height="406" fill={P.mull} />)}
      <rect y="150" width={OFFICE_W} height="4" fill={P.mull} opacity=".8" />
      <rect y="470" width={OFFICE_W} height="250" fill={`url(#bf-floor-${id})`} />
      <rect y="470" width={OFFICE_W} height="90" fill={day ? '#ffffff' : '#7aa6ff'} opacity={day ? 0.25 : 0.05} />
      {[360, 860, 1900, 2380].map((x) => <g key={x}><line x1={x} y1="64" x2={x} y2="170" stroke={day ? '#8b95a5' : '#2a3350'} strokeWidth="2" /><ellipse cx={x} cy="176" rx="34" ry="10" fill={day ? '#2b3242' : '#1d2540'} /><circle cx={x} cy="200" r="120" fill={`url(#bf-lamp-${id})`} /></g>)}
      {desks.map((x, d) => (
        <g key={x}>
          {[0, 1, 2].map((s) => {
            const sx = x + s * 140;
            const hue = (d + s) % 3;
            return (
              <g key={s}>
                <rect x={sx + 20} y="395" width="96" height="60" rx="5" fill={P.mon} />
                <rect x={sx + 24} y="399" width="88" height="52" rx="3" fill={hue === 0 ? 'url(#bf-screen)' : hue === 1 ? '#0f1a3a' : '#141b33'} />
                {hue === 1 && [0, 1, 2, 3].map((l) => <rect key={l} x={sx + 30} y={406 + l * 10} width={20 + rnd(d * 9 + s * 3 + l) * 50} height="4" rx="2" fill={['#7dd3fc', '#a78bfa', '#4ade80', '#fbbf24'][l]} opacity=".9" />)}
                {hue === 2 && [0, 1, 2, 3, 4].map((l) => <rect key={l} x={sx + 32 + l * 15} y={445 - (12 + rnd(d + s + l) * 30)} width="10" height={12 + rnd(d + s + l) * 30} rx="2" fill="#38bdf8" />)}
                {hue === 0 && <rect x={sx + 34} y="412" width="60" height="7" rx="3.5" fill="#fff" opacity=".85" />}
                <rect x={sx + 62} y="455" width="12" height="16" fill={P.mon} />
                <path d={`M${sx + 40} 520 q0-38 28-40 q28 2 28 40z`} fill={P.body} />
                <path d={`M${sx + 44} 506 q2-22 24-24`} fill="none" stroke={P.rim} strokeOpacity=".45" strokeWidth="2" />
                <circle cx={sx + 68} cy="468" r="14" fill={P.head} />
                <path d={`M${sx + 56} 462 a13 13 0 0 1 16 -8`} fill="none" stroke={P.rim} strokeOpacity=".5" strokeWidth="2" />
                <rect x={sx + 44} y="510" width="48" height="40" rx="10" fill={P.chair} />
              </g>
            );
          })}
          <rect x={x} y="470" width="440" height="12" rx="3" fill={P.desk} />
          <rect x={x + 14} y="482" width="8" height="70" fill={P.leg} /><rect x={x + 418} y="482" width="8" height="70" fill={P.leg} />
        </g>
      ))}
      <g>
        <rect x="1150" y="120" width="460" height="430" fill={P.room[0]} opacity={P.room[1]} />
        <rect x="1150" y="120" width="460" height="430" fill="none" stroke={P.roomLine} strokeOpacity=".5" strokeWidth="3" />
        <rect x="1376" y="120" width="4" height="430" fill={P.roomLine} opacity=".35" />
        <rect x="1210" y="190" width="200" height="118" rx="6" fill="#0b1124" stroke="#2c3a66" />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={1226 + i * 30} y={290 - (20 + rnd(i + 40) * 70)} width="18" height={20 + rnd(i + 40) * 70} rx="3" fill={i === 5 ? '#22d3ee' : '#1f6bff'} />)}
        <image href={logo || '/brand/logo.svg'} x="1450" y="200" width="110" height="110" opacity={day ? 0.85 : 0.55} />
        <text x="1505" y="345" textAnchor="middle" fill={day ? '#1b2a4a' : '#e6efff'} opacity=".65" fontSize="22" fontWeight="700" fontFamily="system-ui, sans-serif">Q1 Solution</text>
        <ellipse cx="1380" cy="470" rx="170" ry="24" fill={P.desk} stroke={day ? '#c7cfdb' : 'none'} />
        {[1240, 1310, 1450, 1520].map((x, i) => <g key={x}><circle cx={x} cy={430 + (i % 2) * 6} r="13" fill={P.head} /><path d={`M${x - 22} 470 q0-30 22-32 q22 2 22 32z`} fill={P.body} /></g>)}
        <rect x="1150" y="120" width="460" height="430" fill={`url(#bf-glass-${id})`} />
      </g>
      {[90, 1080, 1660, 2560].map((x, i) => (
        <g key={x}>
          <rect x={x - 22} y="500" width="44" height="52" rx="8" fill="#e8e2d6" opacity=".95" />
          {Array.from({ length: 7 }, (_, l) => <ellipse key={l} cx={x + Math.cos(l) * 24} cy={470 - l * 9} rx="11" ry="30" fill={l % 2 ? '#2f7d4f' : '#3f9d63'} transform={`rotate(${-40 + l * 14 + i * 5} ${x} 500)`} />)}
        </g>
      ))}
    </svg>
  );
});

/** Dhaka headquarters lobby: backlit logo wall, reception, city view. */
const LobbyArt = memo(function LobbyArt({ logo, name }) {
  const towers = Array.from({ length: 22 }, (_, i) => ({ x: i * 64 + rnd(i + 50) * 20, w: 40 + rnd(i + 55) * 30, h: 90 + rnd(i + 59) * 190 }));
  const sky = (x0, x1, key) => (
    <g key={key}>
      <rect x={x0} y="120" width={x1 - x0} height="400" fill="url(#lb-sky)" />
      {towers.filter((b) => b.x > x0 - 60 && b.x < x1).map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={470 - b.h} width={b.w} height={b.h} fill={i % 2 ? '#0e1630' : '#151f40'} />
          {Array.from({ length: Math.floor(b.h / 20) }, (_, r) => Array.from({ length: Math.floor(b.w / 12) }, (_, c) => (rnd(i * 17 + r * 5 + c + x0) > 0.6 ? <rect key={`${r}-${c}`} x={b.x + 4 + c * 12} y={470 - b.h + 6 + r * 20} width="5" height="8" fill="#ffd98a" opacity={0.3 + rnd(r + c + i) * 0.5} /> : null)))}
        </g>
      ))}
      {Array.from({ length: Math.ceil((x1 - x0) / 110) + 1 }, (_, i) => <rect key={`m${i}`} x={x0 + i * 110} y="120" width="6" height="400" fill="#0a0f1d" />)}
      <rect x={x0} y="120" width={x1 - x0} height="400" fill="url(#lb-glass)" />
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0">
      <defs>
        <linearGradient id="lb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1838" /><stop offset=".6" stopColor="#2c3566" /><stop offset=".88" stopColor="#c56a7c" /><stop offset="1" stopColor="#f0a463" /></linearGradient>
        <linearGradient id="lb-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".14" /><stop offset=".5" stopColor="#fff" stopOpacity=".02" /><stop offset="1" stopColor="#fff" stopOpacity=".09" /></linearGradient>
        <linearGradient id="lb-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b452a" /><stop offset="1" stopColor="#3a2416" /></linearGradient>
        <linearGradient id="lb-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2136" /><stop offset="1" stopColor="#06080f" /></linearGradient>
        <linearGradient id="lb-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f6fa" /><stop offset="1" stopColor="#c9d0dd" /></linearGradient>
        <radialGradient id="lb-halo"><stop offset="0" stopColor="#5aa2ff" stopOpacity=".55" /><stop offset=".6" stopColor="#1f6bff" stopOpacity=".12" /><stop offset="1" stopColor="#1f6bff" stopOpacity="0" /></radialGradient>
        <radialGradient id="lb-pool"><stop offset="0" stopColor="#ffe3b0" stopOpacity=".35" /><stop offset="1" stopColor="#ffe3b0" stopOpacity="0" /></radialGradient>
        <filter id="lb-blur"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      {sky(0, 330, 'l')}
      {sky(950, W, 'r')}
      {/* walnut feature wall */}
      <rect x="330" y="120" width="620" height="400" fill="url(#lb-wood)" />
      {Array.from({ length: 29 }, (_, i) => <rect key={i} x={336 + i * 21.4} y="120" width="11" height="400" fill="#000" opacity=".22" />)}
      <rect x="330" y="120" width="620" height="400" fill="url(#lb-halo)" />
      <circle cx="640" cy="262" r="150" fill="url(#lb-halo)" />
      <image href={logo || '/brand/logo.svg'} x="572" y="190" width="136" height="136" style={{ filter: 'drop-shadow(0 0 18px rgba(90,162,255,.9))' }} />
      <text x="640" y="378" textAnchor="middle" fill="#fff" fontSize="40" fontWeight="700" fontFamily="system-ui, sans-serif" style={{ filter: 'drop-shadow(0 0 10px rgba(120,180,255,.7))' }}>{name}</text>
      <text x="640" y="408" textAnchor="middle" fill="#c9d6f0" fontSize="13" letterSpacing="6" fontFamily="ui-monospace, monospace">DHAKA HEADQUARTERS</text>
      {/* ceiling with light lines running to the back */}
      <rect width={W} height="120" fill="#080c18" />
      {Array.from({ length: 9 }, (_, i) => { const xt = -280 + i * 230; const xb = 640 + (xt - 640) * 0.55; return <path key={i} d={`M${xt} 0 L${xt + 26} 0 L${xb + 14} 120 L${xb} 120 Z`} fill="#e8f3ff" opacity=".75" />; })}
      <ellipse cx="640" cy="150" rx="230" ry="24" fill="none" stroke="#fff" strokeWidth="5" opacity=".9" style={{ filter: 'drop-shadow(0 0 14px rgba(255,255,255,.9))' }} />
      <line x1="470" y1="0" x2="470" y2="140" stroke="#2a3350" strokeWidth="2" /><line x1="810" y1="0" x2="810" y2="140" stroke="#2a3350" strokeWidth="2" />
      {/* glossy floor and reflections */}
      <rect y="520" width={W} height="200" fill="url(#lb-floor)" />
      <ellipse cx="640" cy="640" rx="260" ry="40" fill="#1f6bff" opacity=".18" filter="url(#lb-blur)" />
      <image href={logo || '/brand/logo.svg'} x="590" y="575" width="100" height="100" opacity=".12" transform="scale(1,-1) translate(0,-1250)" />
      {[60, 180, 1000, 1120, 1220].map((x, i) => <rect key={i} x={x} y="520" width="40" height="200" fill="#ffd9a0" opacity=".05" />)}
      {/* reception desk with light underneath */}
      <ellipse cx="640" cy="572" rx="300" ry="14" fill="#60a5fa" opacity=".55" filter="url(#lb-blur)" />
      <path d="M360 470 Q640 440 920 470 L900 566 Q640 590 380 566 Z" fill="url(#lb-desk)" />
      <path d="M360 470 Q640 440 920 470 L916 482 Q640 454 364 482 Z" fill="#ffffff" />
      <image href={logo || '/brand/logo.svg'} x="616" y="492" width="48" height="48" opacity=".85" />
      <rect x="470" y="430" width="70" height="44" rx="4" fill="#0d1325" /><rect x="740" y="430" width="70" height="44" rx="4" fill="#0d1325" />
      <circle cx="610" cy="432" r="15" fill="#36436f" /><path d="M586 470 q0-26 24-28 q24 2 24 28z" fill="#2b3663" />
      {/* plants and lounge chairs */}
      {[300, 980].map((x, i) => (
        <g key={x}>
          <rect x={x - 26} y="452" width="52" height="68" rx="10" fill="#ece6da" />
          {Array.from({ length: 9 }, (_, l) => <ellipse key={l} cx={x + Math.cos(l * 1.3) * 26} cy={420 - l * 12} rx="12" ry="36" fill={l % 2 ? '#2f7d4f' : '#40a065'} transform={`rotate(${-48 + l * 12 + i * 8} ${x} 452)`} />)}
        </g>
      ))}
      {[[110, 1], [1170, -1]].map(([x, f]) => (
        <g key={x} transform={`translate(${x} 0) scale(${f} 1)`}>
          <path d="M-60 600 Q-60 540 0 540 L50 540 Q70 540 70 560 L70 600 Z" fill="#1e3a8a" />
          <rect x="-66" y="596" width="142" height="16" rx="6" fill="#172c66" />
        </g>
      ))}
      <ellipse cx="640" cy="240" rx="200" ry="200" fill="url(#lb-pool)" opacity=".25" />
    </svg>
  );
});

/** Two people walking through the lobby (drawn every frame). */
function Walkers({ t }) {
  const walker = (x, dir, seed) => {
    const step = Math.sin(t * 6 + seed) * 10;
    return (
      <g transform={`translate(${x} 0) scale(${dir} 1)`}>
        <circle cx="0" cy="452" r="13" fill="#2c375e" />
        <path d="M-17 470 Q0 458 17 470 L14 532 L-14 532 Z" fill="#24305a" />
        <path d={`M-8 530 L${-10 + step} 586 M8 530 L${10 - step} 586`} stroke="#1c2547" strokeWidth="9" strokeLinecap="round" />
      </g>
    );
  };
  return <svg width={W} height={H} className="absolute inset-0">{walker(170 + t * 42, 1, 0)}{walker(1150 - t * 36, -1, 2)}</svg>;
}

const Reflections = () => (
  <div className="pointer-events-none absolute inset-0">
    {[180, 900, 1700, 2400].map((x) => <div key={x} className="absolute top-0 h-full w-[160px] -skew-x-[18deg]" style={{ left: x, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.07), transparent)' }} />)}
  </div>
);

/* ---------------------------------------------------------------- 2. who we are */
function SceneStory({ t, ch, data, n }) {
  const stats = (data.stats || []).slice(0, 3);
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0" style={{ transform: `translateX(${-300 - t * 30}px) scale(1.25)`, transformOrigin: '0 50%', filter: 'blur(7px) brightness(.45)' }}><OfficeArt logo={data.logo} /></div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#050916] via-[#050916]/85 to-transparent" />
      <Chapter n={n} label={ch.label} t={t} />
      <div className="absolute left-14 top-[190px] w-[900px]">
        <Words text={ch.title} t={t} at={0.7} per={0.13} className="text-[60px] font-semibold leading-[1.08] tracking-tight text-white" />
        {ch.text && <Words text={ch.text} t={t} at={3.2} per={0.035} className="mt-8 max-w-[760px] text-[23px] leading-relaxed text-white/70" />}
        <div className="mt-10 flex gap-4">
          {stats.map((s, i) => {
            const x = k(t, 5.4 + i * 0.25, 6.2 + i * 0.25);
            return (
              <div key={i} className="rounded-2xl border border-white/15 bg-white/[.08] px-6 py-4" style={{ opacity: x, transform: `translateY(${(1 - x) * 20}px)` }}>
                <div className="text-[34px] font-bold text-white"><Count value={s.value} t={t} at={5.5 + i * 0.25} /></div>
                <div className="text-[14px] text-white/55">{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 3. our offices: Dhaka lobby, Dhaka floor, Narayanganj floor */
function FloorShot({ t, d, data, day, from, to }) {
  const x = k(t, 0, d, eInOut);
  const pan = lerp(from, to, x);
  const zoom = lerp(1.1, 1.0, x);
  const tags = day ? [['Delivery team', 560], ['Client calls', 1380], ['QA & testing', 1960]] : [['Design studio', 300], ['Engineering', 760], ['Meeting room', 1380], ['AI lab', 1900]];
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ transform: `scale(${zoom})`, transformOrigin: '50% 60%' }}>
        <div className="absolute inset-0" style={{ transform: `translateX(${-pan}px)` }}>
          <div className="absolute left-0 top-0" style={{ filter: 'blur(1.3px) saturate(.88) contrast(1.05)' }}><OfficeArt logo={data.logo} day={day} /></div>
          {tags.map(([label, tx], i) => {
            const o = clamp(1 - Math.abs(tx - pan - 640) / 520);
            return (
              <div key={label} className="absolute top-[150px] flex -translate-x-1/2 flex-col items-center" style={{ left: tx, opacity: o * k(t, 0.6, 1.3) }}>
                <div className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-[15px] font-medium shadow-sm ${day ? 'border-white/70 bg-white/70 text-slate-800' : 'border-white/25 bg-white/10 text-white'}`}>{label}</div>
                <div className={`h-24 w-px bg-gradient-to-b ${day ? 'from-slate-500/60' : 'from-white/60'} to-transparent`} />
                <div className="size-2.5 rounded-full bg-sky-400 shadow-[0_0_14px_4px_rgba(56,189,248,.6)]" style={{ transform: `scale(${1 + 0.25 * Math.sin(t * 4 + i)})` }} />
              </div>
            );
          })}
        </div>
        <div className="absolute inset-0" style={{ transform: `translateX(${-pan * 1.35}px)` }}><Reflections /></div>
      </div>
      {day && <div className="pointer-events-none absolute inset-x-0 top-0 h-[130px] bg-gradient-to-b from-[#050916]/75 to-transparent" />}
    </div>
  );
}

function LobbyShot({ t, d, data }) {
  const x = k(t, 0, d, eInOut);
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ transform: `scale(${lerp(1.16, 1.02, x)}) translateY(${lerp(18, 0, x)}px)`, transformOrigin: '50% 45%' }}>
        <div className="absolute inset-0" style={{ filter: 'blur(0.9px) saturate(.9) contrast(1.05)' }}><LobbyArt logo={data.logo} name={data.brandName} /></div>
        <Walkers t={t} />
      </div>
    </div>
  );
}

function SceneOffice({ t, ch, n, D, data }) {
  const third = D / 3;
  const shots = [
    { a: 0, el: (lt, d) => <LobbyShot t={lt} d={d} data={data} />, label: 'Dhaka · Headquarters', title: ch.title },
    { a: third, el: (lt, d) => <FloorShot t={lt} d={d} data={data} from={180} to={820} />, label: 'Dhaka · Engineering floor', title: 'Designers and engineers, side by side' },
    { a: third * 2, el: (lt, d) => <FloorShot t={lt} d={d} data={data} day from={1300} to={640} />, label: 'Narayanganj · Delivery centre', title: 'Building and supporting products, every day' },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden">
      {shots.map((s, i) => {
        const end = i < 2 ? shots[i + 1].a + 0.7 : D + 1;
        if (t < s.a || t > end) return null;
        const lt = t - s.a;
        return <div key={i} className="absolute inset-0" style={{ opacity: i === 0 ? 1 : k(lt, 0, 0.7, eInOut) }}>{s.el(lt, end - s.a)}</div>;
      })}
      <Bokeh seed={11} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050916]/95 via-transparent to-[#050916]/30" />
      <Chapter n={n} label={ch.label} t={t} />
      <Loc t={t} at={0.8} until={third * 2 - 0.4} note="Headquarters" place="Dhaka, Bangladesh" coords="23.8103° N · 90.4125° E" className="absolute right-14 top-12 text-right" />
      <Loc t={t} at={third * 2 + 0.6} note="Delivery centre" place="Narayanganj, Bangladesh" coords="23.6238° N · 90.5000° E" className="absolute right-14 top-12 text-right" />
      {shots.map((s, i) => <Lower key={i} t={t} at={s.a + 0.5} until={i < 2 ? shots[i + 1].a - 0.3 : 99} label={s.label} title={s.title} />)}
    </div>
  );
}

/* ---------------------------------------------------------------- documentary pieces */
/** Location stamp, typed out like a documentary caption: note, place, coordinates. */
function Loc({ t, at = 0.6, until = 99, note, place = '', coords, className = 'absolute left-14 top-[100px]' }) {
  const chars = Math.round(clamp((t - at) / 0.8) * place.length);
  const o = k(t, at, at + 0.25) * (1 - k(t, until, until + 0.5));
  const typing = chars < place.length;
  return (
    <div className={className} style={{ opacity: o }}>
      {note && <div className="font-mono text-[13px] uppercase tracking-[.32em] text-amber-300/90">{note}</div>}
      <div className="mt-1.5 whitespace-nowrap font-mono text-[25px] font-semibold uppercase tracking-[.14em] text-white [text-shadow:0_2px_16px_rgba(0,0,0,.6)]">
        {place.slice(0, chars)}<span className="ml-0.5 inline-block w-[0.55em] bg-white align-middle" style={{ height: '0.9em', opacity: typing || Math.floor(t * 2.4) % 2 ? 0.85 : 0 }} />
      </div>
      {coords && <div className="mt-1 font-mono text-[13px] tracking-[.22em] text-white/60" style={{ opacity: k(t, at + 0.8, at + 1.3) }}>{coords}</div>}
    </div>
  );
}

/** Out-of-focus lights drifting in front of a shot, as if filmed through a lens. */
const Bokeh = memo(function Bokeh({ seed = 1, n = 14, warm = false }) {
  return (
    <svg width={W} height={H} className="pointer-events-none absolute inset-0">
      <defs><filter id={`bk-${seed}`}><feGaussianBlur stdDeviation="9" /></filter></defs>
      <g filter={`url(#bk-${seed})`}>
        {Array.from({ length: n }, (_, i) => (
          <circle key={i} cx={rnd(i * 7 + seed) * W} cy={rnd(i * 13 + seed) * H} r={18 + rnd(i * 3 + seed) * 46}
            fill={warm && i % 3 === 0 ? '#fbbf24' : i % 2 ? '#60a5fa' : '#a5f3fc'} opacity={0.06 + rnd(i + seed * 5) * 0.12} />
        ))}
      </g>
    </svg>
  );
});

/** Start times of the parts of a chapter: from the narration's sentence times when present, else evenly spread. */
function partStarts(ch, D, count, cueIndex, lead = 0.45) {
  const cues = ch.cues || [];
  if (cueIndex.every((i) => cues[i])) return cueIndex.map((i, j) => (j === 0 ? 0 : Math.max(0, cues[i].t - lead)));
  return Array.from({ length: count }, (_, i) => (i * D) / count);
}
function partAt(starts, t) {
  let i = 0;
  while (i + 1 < starts.length && t >= starts[i + 1]) i++;
  return i;
}

/* ---------------------------------------------------------------- South Korea: client office in Seoul */
const SeoulArt = memo(function SeoulArt() {
  const blds = [];
  let x = -40;
  for (let i = 0; x < 1500; i++) {
    const w = 34 + rnd(i * 3 + 1) * 60;
    const h = 90 + rnd(i * 5 + 2) ** 1.6 * 230;
    blds.push({ x, w, h, i });
    x += w + 4 + rnd(i) * 10;
  }
  const lotte = { x: 1060, w: 46, h: 470 };
  return (
    <svg width={1500} height={H} className="absolute left-0 top-0">
      <defs>
        <linearGradient id="se-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#040817" /><stop offset=".55" stopColor="#0e1c46" /><stop offset=".8" stopColor="#3b2a5e" /><stop offset="1" stopColor="#7a4a6a" /></linearGradient>
        <linearGradient id="se-river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2350" /><stop offset="1" stopColor="#050916" /></linearGradient>
        <linearGradient id="se-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16204a" /><stop offset="1" stopColor="#0a1130" /></linearGradient>
        <linearGradient id="se-lotte" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1d2a5c" /><stop offset=".5" stopColor="#3a4d8f" /><stop offset="1" stopColor="#141d44" /></linearGradient>
        <filter id="se-glow"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="se-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
      </defs>
      <rect width={1500} height={H} fill="url(#se-sky)" />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i + 3) * 1500} cy={rnd(i + 40) * 300} r={rnd(i + 7) * 1.2 + 0.3} fill="#fff" opacity={0.25 + rnd(i) * 0.5} />)}
      <path d="M0 470 L120 400 L230 430 L360 360 L470 410 L560 380 L700 430 L820 390 L940 430 L1100 380 L1240 420 L1500 390 L1500 520 L0 520 Z" fill="#141a3d" opacity=".9" />
      {/* Namsan hill and N Seoul Tower */}
      <path d="M180 520 Q330 330 520 520 Z" fill="#0d1435" />
      <g transform="translate(350 352)">
        <rect x="-4" y="-150" width="8" height="150" fill="#2a3a78" />
        <rect x="-18" y="-160" width="36" height="16" rx="5" fill="#3d58b8" />
        <rect x="-22" y="-176" width="44" height="18" rx="6" fill="#4b6be0" />
        <rect x="-1.5" y="-250" width="3" height="76" fill="#8aa4ff" />
        <circle cx="0" cy="-252" r="4" fill="#ff5a6a" filter="url(#se-glow)" />
        <rect x="-22" y="-170" width="44" height="4" fill="#9fd0ff" opacity=".9" />
      </g>
      {blds.map((b) => (
        <g key={b.i}>
          <rect x={b.x} y={520 - b.h} width={b.w} height={b.h} fill="url(#se-b)" />
          {Array.from({ length: Math.floor(b.h / 16) * Math.floor(b.w / 12) }, (_, j) => {
            const cols = Math.floor(b.w / 12);
            const r = Math.floor(j / cols); const c = j % cols;
            if (rnd(b.i * 97 + j) > 0.34) return null;
            return <rect key={j} x={b.x + 5 + c * 12} y={520 - b.h + 8 + r * 16} width="6" height="8" fill={rnd(j + b.i) > 0.7 ? '#ffd58a' : '#9cc3ff'} opacity={0.5 + rnd(j * 3 + b.i) * 0.45} />;
          })}
        </g>
      ))}
      {/* Lotte World Tower */}
      <path d={`M${lotte.x} 520 L${lotte.x + 8} ${520 - lotte.h} L${lotte.x + lotte.w - 8} ${520 - lotte.h} L${lotte.x + lotte.w} 520 Z`} fill="url(#se-lotte)" />
      <path d={`M${lotte.x + lotte.w / 2} ${520 - lotte.h - 40} L${lotte.x + 8} ${520 - lotte.h} L${lotte.x + lotte.w - 8} ${520 - lotte.h} Z`} fill="#4a62b0" />
      <rect x={lotte.x + lotte.w / 2 - 1} y={520 - lotte.h} width="2" height={lotte.h} fill="#bcd2ff" opacity=".7" />
      <circle cx={lotte.x + lotte.w / 2} cy={520 - lotte.h - 44} r="3.5" fill="#ff5a6a" filter="url(#se-glow)" />
      {/* the Han river with a lit bridge and reflections */}
      <rect y="520" width={1500} height="200" fill="url(#se-river)" />
      <rect y="540" width={1500} height="8" fill="#0b1230" />
      {Array.from({ length: 48 }, (_, i) => <circle key={i} cx={i * 32 + 6} cy="540" r="2.2" fill={i % 2 ? '#ffd58a' : '#7dd3fc'} filter="url(#se-glow)" />)}
      {Array.from({ length: 24 }, (_, i) => <rect key={`p${i}`} x={i * 64} y="544" width="6" height="34" fill="#0b1230" />)}
      <g filter="url(#se-soft)" opacity=".5">
        {blds.filter((b) => b.i % 2 === 0).map((b) => <rect key={b.i} x={b.x + b.w * 0.3} y={560 + rnd(b.i) * 20} width={b.w * 0.4} height={2 + rnd(b.i + 1) * 3} fill={rnd(b.i + 2) > 0.6 ? '#ffd58a' : '#7dd3fc'} />)}
        {Array.from({ length: 60 }, (_, i) => <rect key={`r${i}`} x={rnd(i + 9) * 1500} y={590 + rnd(i + 19) * 120} width={20 + rnd(i) * 70} height="2" fill="#9cc3ff" opacity=".5" />)}
      </g>
    </svg>
  );
});

const ZONES = [['London', 0], ['Dubai', 4], ['Dhaka', 6], ['Seoul', 9]];
function SceneKorea({ t, ch, n, D }) {
  const pan = lerp(0, 200, k(t, 0, D, eInOut));
  const zoom = lerp(1.12, 1.02, k(t, 0, D, eInOut));
  const card = k(t, 2.2, 3.2);
  const tiles = [['UK', 'Retail client', '#f472b6', 'UK'], ['UAE', 'Logistics', '#fbbf24', 'AE'], ['Seoul', 'Our team', '#22d3ee', 'KR'], ['Singapore', 'Fintech', '#a78bfa', 'SG']];
  const base = 8.5; // a time of day in UTC, so the clocks tick a little through the shot
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ transform: `scale(${zoom}) translateX(${-pan}px)`, transformOrigin: '40% 60%', filter: 'brightness(1.35) saturate(1.1)' }}><SeoulArt /></div>
      <Bokeh seed={7} warm />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050916]/60 via-transparent to-transparent" style={{ width: '55%' }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050916]/80 via-transparent to-transparent" />
      <Chapter n={n} label={ch.label} t={t} />
      <Loc t={t} at={0.7} note={ch.text || 'Client office'} place="Seoul, South Korea" coords="37.5665° N · 126.9780° E" />
      {/* the client desk: a video call with clients in other time zones */}
      <div className="absolute right-14 top-[120px] w-[520px] overflow-hidden rounded-[22px] border border-white/15 bg-[#0b1430]/85 shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]"
        style={{ opacity: card, transform: `translateY(${(1 - card) * 40}px) perspective(1200px) rotateY(${(1 - card) * -12}deg)` }}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-white"><span className="size-2 rounded-full bg-red-500" style={{ opacity: Math.floor(t * 2) % 2 ? 1 : 0.4 }} />Project review · live</div>
          <div className="font-mono text-[12px] text-white/50">{fmt(Math.max(0, t - 2.2) + 754)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3">
          {tiles.map(([city, who, c, code], i) => {
            const x = k(t, 2.6 + i * 0.25, 3.2 + i * 0.25);
            const talk = i === Math.floor(t / 1.6) % 4;
            return (
              <div key={city} className="relative grid aspect-[16/10] place-items-center rounded-xl bg-gradient-to-br from-white/[.08] to-white/[.02]" style={{ opacity: x, boxShadow: talk ? `inset 0 0 0 2px ${c}` : 'none' }}>
                <div className="grid size-14 place-items-center rounded-full text-[18px] font-bold text-[#0a1430]" style={{ background: c }}>{code}</div>
                <div className="absolute bottom-2 left-3 text-[12px] text-white/80"><b className="text-white">{city}</b> · {who}</div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-4 border-t border-white/10">
          {ZONES.map(([city, off]) => {
            const h = (base + off + (t / 60)) % 24;
            return <div key={city} className="px-3 py-3 text-center"><div className="font-mono text-[18px] font-semibold text-white">{String(Math.floor(h)).padStart(2, '0')}:{String(Math.floor((h % 1) * 60)).padStart(2, '0')}</div><div className="text-[11px] uppercase tracking-[.16em] text-white/45">{city}</div></div>;
          })}
        </div>
      </div>
      <Lower t={t} at={1.6} label="Client success" title={ch.title} sub="One team across time zones, from the first call to launch" />
    </div>
  );
}

/* ---------------------------------------------------------------- the founder, filmed like an interview */
// Client visits from Dhaka: city, coordinates, meeting card text, where the card sits next to the city.
const VISITS = [
  { city: 'Dubai', at: [25.2, 55.3], what: 'Strategy session', who: 'Logistics client', dx: -96, dy: -96 },
  { city: 'Bangkok', at: [13.75, 100.5], what: 'Discovery workshop', who: 'Retail brand', dx: 34, dy: -58 },
  { city: 'Kuala Lumpur', at: [3.14, 101.7], what: 'Product demo', who: 'Healthcare group', dx: -228, dy: 6 },
  { city: 'Singapore', at: [1.35, 103.8], what: 'Project kick-off', who: 'Fintech start-up', dx: 34, dy: 22 },
  { city: 'Seoul', at: [37.5, 127], what: 'Quarterly review', who: 'With our Korea office', dx: -104, dy: -104 },
];
const HUB = [23.8, 90.4];
function SceneFounder({ t, ch, data, n, D }) {
  const s = lerp(1.84, 1.96, k(t, 0, D, eInOut));
  const c = proj(22, 95);
  const scr = (lat, lon) => { const p = proj(lat, lon); return [960 + (p[0] - c[0]) * s, 350 + (p[1] - c[1]) * s]; };
  const hub = scr(...HUB);
  const step = Math.min(2.2, (D - 3.5) / VISITS.length);
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute left-0 top-0" style={{ width: W, height: H, transform: `translate(${960 - c[0] * s}px, ${350 - c[1] * s}px) scale(${s})`, transformOrigin: '0 0', opacity: 0.75 * k(t, 0, 1) }}><WorldDots /></div>
      <div className="absolute inset-0 bg-[radial-gradient(45%_55%_at_72%_55%,rgba(31,107,255,.18),transparent_70%)]" />
      <svg width={W} height={H} className="absolute inset-0 overflow-visible">
        <defs><filter id="fd-glow"><feGaussianBlur stdDeviation="4" /></filter></defs>
        {VISITS.map((v, i) => {
          const a = 1.4 + i * step;
          const p = k(t, a, a + 1.1, eInOut);
          if (p <= 0) return null;
          const to = scr(...v.at);
          const mx = (hub[0] + to[0]) / 2; const my = Math.min(hub[1], to[1]) - 60 - Math.hypot(to[0] - hub[0], to[1] - hub[1]) * 0.18;
          const q = (u) => [(1 - u) ** 2 * hub[0] + 2 * (1 - u) * u * mx + u * u * to[0], (1 - u) ** 2 * hub[1] + 2 * (1 - u) * u * my + u * u * to[1]];
          const [px, py] = q(p); const [nx, ny] = q(Math.min(1, p + 0.02));
          const ang = (Math.atan2(ny - py, nx - px) * 180) / Math.PI;
          const done = p >= 1;
          return (
            <g key={v.city}>
              <path d={`M${hub[0]} ${hub[1]} Q${mx} ${my} ${to[0]} ${to[1]}`} fill="none" stroke="#7dd3fc" strokeWidth="2" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity=".85" />
              {!done && <g transform={`translate(${px} ${py}) rotate(${ang})`}><path d="M9 0 L-7 -6 L-3.5 0 L-7 6 Z" fill="#fff" /></g>}
              {done && <circle cx={to[0]} cy={to[1]} r={10 + 6 * Math.sin((t - a) * 3)} fill="#fbbf24" opacity=".25" />}
              <circle cx={to[0]} cy={to[1]} r={done ? 5 : 3} fill="#fbbf24" />
            </g>
          );
        })}
        <circle cx={hub[0]} cy={hub[1]} r={16 + 4 * Math.sin(t * 2.4)} fill="#1f6bff" opacity=".35" filter="url(#fd-glow)" />
        <circle cx={hub[0]} cy={hub[1]} r="7" fill="#fff" />
      </svg>
      <div className="absolute whitespace-nowrap font-mono text-[13px] font-semibold uppercase tracking-[.22em] text-white" style={{ left: hub[0] - 14, top: hub[1] + 10, transform: 'translateX(-100%)', opacity: k(t, 0.8, 1.4) }}>Dhaka · HQ</div>
      {VISITS.map((v, i) => {
        const a = 1.4 + i * step + 1.0;
        const x = k(t, a, a + 0.5);
        if (x <= 0) return null;
        const to = scr(...v.at);
        const later = k(t, a + step, a + step + 0.6);
        return (
          <div key={v.city} className="absolute w-[200px] rounded-xl border border-white/15 bg-[#0b1430]/90 px-3.5 py-2.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,.9)]"
            style={{ left: to[0] + v.dx, top: to[1] + v.dy, opacity: x * lerp(1, 0.6, later), transform: `translateY(${(1 - x) * 10}px) scale(${lerp(0.94, 1, x)})` }}>
            <div className="font-mono text-[11px] uppercase tracking-[.2em] text-amber-300">{v.city}</div>
            <div className="mt-0.5 text-[15px] font-semibold text-white">{v.what}</div>
            <div className="text-[12px] text-white/55">{v.who}</div>
          </div>
        );
      })}
      <div className="absolute inset-y-0 left-0 w-[600px] bg-gradient-to-r from-[#050916] via-[#050916]/80 to-transparent" />
      <Chapter n={n} label={ch.label} t={t} />
      <div className="absolute left-14 top-[190px] w-[520px]">
        <div className="font-mono text-[13px] uppercase tracking-[.32em] text-amber-300/90" style={{ opacity: k(t, 0.6, 1.1) }}>{data.founderName ? `${data.founderName} · Founder & CEO` : 'A founder-led company'}</div>
        <div className="mt-6 text-[64px] font-semibold leading-none text-sky-300/60" style={{ opacity: k(t, 0.9, 1.5) }}>“</div>
        <Words text={ch.title} t={t} at={1.1} per={0.14} className="-mt-4 text-[48px] font-semibold leading-[1.08] tracking-tight text-white" />
        {ch.text && <div className="mt-5 max-w-[480px] text-[19px] leading-relaxed text-white/65" style={{ opacity: k(t, 2.4, 3.2) }}>{ch.text}</div>}
        <div className="mt-8 flex items-baseline gap-3" style={{ opacity: k(t, 3.2, 3.8) }}>
          <span className="font-mono text-[40px] font-semibold text-white">{VISITS.filter((v, i) => t >= 1.4 + i * step + 1.1).length + 1}</span>
          <span className="text-[16px] text-white/55">cities, one way of working: in the room with the client</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- what we build: five short parts */
const BUILD = [
  { key: 'web', no: '01', title: 'Websites that sell', sub: 'Fast, beautiful sites built to turn visitors into customers.' },
  { key: 'mobile', no: '02', title: 'Mobile apps', sub: 'iOS and Android apps people actually enjoy using.' },
  { key: 'speed', no: '03', title: 'Speed & optimisation', sub: 'Slow pages rebuilt to load in under a second.' },
  { key: 'chat', no: '04', title: 'AI chatbots', sub: 'Answers for your customers, day and night, in seconds.' },
  { key: 'flow', no: '05', title: 'Automation', sub: 'Repetitive work handled by software, not people.' },
];

function Browser({ url, children, className = '', style }) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-white shadow-[0_50px_90px_-30px_rgba(0,0,0,.85)] ring-1 ring-white/20 ${className}`} style={style}>
      <div className="flex items-center gap-1.5 border-b border-black/5 bg-[#f3f4f8] px-3.5 py-2.5">
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} className="size-3 rounded-full" style={{ background: c }} />)}
        <span className="mx-auto rounded-full bg-white px-4 py-0.5 font-mono text-[12px] text-black/50 ring-1 ring-black/5">{url}</span>
      </div>
      {children}
    </div>
  );
}

function BuildVisual({ kind, u }) {
  if (kind === 'web') {
    const real = k(u, 1.2, 2.6, eInOut);
    return (
      <div className="absolute inset-0">
        <Browser url="yourbrand.com" className="absolute left-0 top-0 w-[640px]">
          <div className="relative aspect-[16/10]">
            <FrozenScreen mock="landing-agency" image="/portfolio/nordhem-furniture.jpg" />
            <div className="absolute inset-0 bg-[#f6f7fb] p-6" style={{ opacity: 1 - real }}>
              {[[0, 0, 40, 6], [0, 12, 60, 14], [0, 30, 50, 6], [0, 40, 22, 9], [62, 12, 36, 48], [0, 66, 30, 22], [35, 66, 30, 22], [70, 66, 28, 22]].map(([x, y, w, h], i) => (
                <div key={i} className="absolute rounded-md border-2 border-dashed border-blue-300 bg-blue-50" style={{ left: `${x + 4}%`, top: `${y + 6}%`, width: `${w}%`, height: `${h}%`, opacity: k(u, 0.1 + i * 0.08, 0.4 + i * 0.08) }} />
              ))}
            </div>
          </div>
        </Browser>
        <div className="absolute left-[400px] top-[300px] w-[300px] rounded-xl bg-[#0b1020] p-4 font-mono text-[12px] leading-[1.7] shadow-2xl ring-1 ring-white/10" style={{ opacity: k(u, 0.4, 0.9), transform: `translateY(${(1 - k(u, 0.4, 0.9)) * 20}px)` }}>
          {['<Hero title="Grow faster" />', '<Products grid={3} />', '<Reviews stars={4.9} />', '<Checkout fast />'].map((l, i) => {
            const c = Math.round(clamp((u - 0.6 - i * 0.45) / 0.4) * l.length);
            return <div key={i} className="whitespace-pre text-sky-300">{l.slice(0, c)}</div>;
          })}
        </div>
      </div>
    );
  }
  if (kind === 'mobile') {
    const a = k(u, 0, 1);
    const b = k(u, 0.5, 1.5);
    return (
      <div className="absolute inset-0" style={{ perspective: 1400 }}>
        <div className="absolute left-[170px] top-[70px] w-[520px] overflow-hidden rounded-[24px] shadow-[0_50px_90px_-30px_rgba(0,0,0,.9)] ring-1 ring-white/15" style={{ opacity: b, transform: `translateY(${(1 - b) * 50}px) rotateY(${lerp(25, 8, b)}deg)` }}>
          <div className="aspect-[16/10]"><FrozenScreen mock="app-health" image="/screens/logistics.jpg" /></div>
        </div>
        <div className="absolute left-0 top-[0px] w-[520px] overflow-hidden rounded-[24px] shadow-[0_50px_90px_-30px_rgba(0,0,0,.9)] ring-1 ring-white/15" style={{ opacity: a, transform: `translateY(${(1 - a) * 50 + Math.sin(u * 1.3) * 5}px) rotateY(${lerp(-25, -6, a)}deg)` }}>
          <div className="aspect-[16/10]"><FrozenScreen mock="app-food" image="/screens/mobile.jpg" /></div>
        </div>
        <div className="absolute left-[30px] top-[360px] flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-2xl" style={{ opacity: k(u, 1.4, 1.9), transform: `translateX(${(1 - k(u, 1.4, 1.9)) * -30}px)` }}>
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-500 text-[13px] font-bold text-white">✓</span><div><div className="text-[14px] font-semibold text-[#0a1430]">Order on the way</div><div className="text-[12px] text-slate-500">Rider arrives in 12 min</div></div>
        </div>
        <div className="absolute left-[330px] top-[388px] rounded-full bg-white/10 px-4 py-2 text-[13px] text-white ring-1 ring-white/20" style={{ opacity: k(u, 2, 2.5) }}>★ 4.8 · App Store & Google Play</div>
      </div>
    );
  }
  if (kind === 'speed') {
    const x = k(u, 0.3, 2.4, eInOut);
    const score = Math.round(lerp(34, 98, x));
    const col = score >= 90 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
    const R = 110; const C = 2 * Math.PI * R;
    return (
      <div className="absolute inset-0">
        <svg viewBox="0 0 280 280" className="absolute left-[20px] top-[20px] size-[300px]">
          <circle cx="140" cy="140" r={R} fill="none" stroke={col} strokeOpacity=".15" strokeWidth="18" />
          <circle cx="140" cy="140" r={R} fill="none" stroke={col} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${(C * score) / 100} ${C}`} transform="rotate(-90 140 140)" />
          <text x="140" y="158" textAnchor="middle" fontSize="64" fontWeight="700" fill={col}>{score}</text>
          <text x="140" y="196" textAnchor="middle" fontSize="13" letterSpacing="3" fill="#ffffff99">PERFORMANCE</text>
        </svg>
        <div className="absolute left-[380px] top-[40px] w-[300px] space-y-5">
          {[['Before', 7.8, '#ef4444', 0], ['After', 0.9, '#10b981', 1]].map(([l, s, c, i]) => {
            const v = k(u, 0.5 + i * 0.9, 1.6 + i * 0.9);
            return (
              <div key={l}>
                <div className="flex items-baseline justify-between text-white"><span className="font-mono text-[13px] uppercase tracking-[.2em] text-white/60">{l}</span><span className="font-mono text-[30px] font-semibold" style={{ color: c }}>{(s * v).toFixed(1)}s</span></div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${(s / 7.8) * 100 * v}%`, background: c }} /></div>
              </div>
            );
          })}
          <div className="flex gap-2 pt-2" style={{ opacity: k(u, 2.2, 2.8) }}>
            {[['LCP', '0.8s'], ['CLS', '0.01'], ['INP', '90ms']].map(([a, b]) => <span key={a} className="rounded-full bg-emerald-400/15 px-3 py-1 font-mono text-[13px] text-emerald-300">{a} {b}</span>)}
          </div>
        </div>
      </div>
    );
  }
  if (kind === 'chat') {
    const msgs = [
      ['in', 'Hi! Do you have this jacket in size M?', 0.2],
      ['ai', 'Yes, size M is in stock. ৳4,250 with free delivery in Dhaka. Shall I place the order?', 1.1],
      ['in', 'Yes please, cash on delivery', 2.2],
      ['ai', '✓ Done! Order #4821 confirmed. It arrives tomorrow.', 2.9],
    ];
    return (
      <div className="absolute left-[60px] top-0 w-[520px] overflow-hidden rounded-[26px] bg-[#0b1430] shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)] ring-1 ring-white/15">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3.5">
          <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#1f6bff] to-[#22d3ee] text-[13px] font-bold text-white">AI</span>
          <div><div className="text-[15px] font-semibold text-white">Store assistant</div><div className="text-[12px] text-emerald-300">● online 24/7</div></div>
          <span className="ml-auto rounded-full bg-white/10 px-3 py-1 font-mono text-[12px] text-white/70">replies in 3s</span>
        </div>
        <div className="space-y-3 p-5" style={{ minHeight: 330 }}>
          {msgs.map(([who, text, at], i) => {
            const typing = who === 'ai' && u > at - 0.6 && u < at;
            const x = k(u, at, at + 0.35);
            if (typing) return <div key={i} className="flex gap-1 rounded-2xl rounded-bl-md bg-white/10 px-4 py-3" style={{ width: 70 }}>{[0, 1, 2].map((d) => <span key={d} className="size-2 rounded-full bg-white/60" style={{ opacity: 0.3 + 0.7 * Math.abs(Math.sin(u * 6 + d)) }} />)}</div>;
            if (u < at) return null;
            return (
              <div key={i} className={`flex ${who === 'in' ? 'justify-end' : ''}`} style={{ opacity: x, transform: `translateY(${(1 - x) * 12}px)` }}>
                <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[15px] leading-snug ${who === 'in' ? 'rounded-br-md bg-[#1f6bff] text-white' : 'rounded-bl-md bg-white text-[#0a1430]'}`}>{text}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  // automation: the real workflow screen, with the flow running across it
  const nodes = [['New order', 0], ['Check stock', 1], ['Create invoice', 2], ['Notify team', 3], ['Update CRM', 4]];
  const flow = (u - 0.4) / 0.6;
  const sc = k(u, 0, 0.8);
  return (
    <div className="absolute inset-0">
      <Browser url="flows.qonesolution.com" className="absolute left-[60px] top-[-30px] w-[600px]" style={{ opacity: sc, transform: `translateY(${(1 - sc) * 30}px)` }}>
        <div className="aspect-[16/10]"><FrozenScreen mock="workflow" image="/screens/automation.jpg" /></div>
      </Browser>
      <div className="absolute -left-[10px] top-[95px] h-[250px] w-[720px] rounded-[28px] bg-[#050916]/80 ring-1 ring-white/10 backdrop-blur-sm" style={{ opacity: k(u, 0.3, 0.8) }} />
      <svg width="700" height="440" className="absolute left-0 top-0 overflow-visible">
        {nodes.slice(1).map((_, i) => {
          const x1 = 70 + i * 140; const x2 = x1 + 140; const y = i % 2 ? 230 : 150; const y2 = i % 2 ? 150 : 230;
          const p = clamp(flow - i);
          return (
            <g key={i}>
              <path d={`M${x1 + 50} ${y} C${x1 + 95} ${y} ${x2 - 95} ${y2} ${x2 - 50} ${y2}`} fill="none" stroke="#ffffff22" strokeWidth="3" />
              <path d={`M${x1 + 50} ${y} C${x1 + 95} ${y} ${x2 - 95} ${y2} ${x2 - 50} ${y2}`} fill="none" stroke="#22d3ee" strokeWidth="3" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - p} />
            </g>
          );
        })}
      </svg>
      {nodes.map(([label, i]) => {
        const done = flow >= i;
        const x = k(u, 0.1 + i * 0.12, 0.5 + i * 0.12);
        return (
          <div key={label} className="absolute w-[120px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-[#0b1430] p-3 text-center shadow-xl" style={{ left: 70 + i * 140, top: i % 2 ? 230 : 150, opacity: x, borderColor: done ? '#22d3ee' : '#ffffff22', boxShadow: done ? '0 0 30px -6px rgba(34,211,238,.6)' : 'none' }}>
            <div className={`mx-auto grid size-9 place-items-center rounded-xl text-[15px] font-bold ${done ? 'bg-cyan-400 text-[#0a1430]' : 'bg-white/10 text-white/60'}`}>{done ? '✓' : i + 1}</div>
            <div className="mt-2 text-[13px] font-semibold text-white">{label}</div>
          </div>
        );
      })}
      <div className="absolute left-[40px] top-[360px] flex items-baseline gap-3 rounded-2xl bg-[#050916]/85 px-5 py-2 ring-1 ring-white/10" style={{ opacity: k(u, 2.6, 3.2) }}>
        <span className="font-mono text-[44px] font-semibold text-white"><Count value="1,284" t={u} at={2.6} dur={1.4} /></span><span className="text-[16px] text-white/60">tasks done automatically today</span>
      </div>
    </div>
  );
}

function SceneBuild({ t, ch, n, D }) {
  const starts = partStarts(ch, D, BUILD.length, [0, 1, 2, 3, 4]);
  const cur = partAt(starts, t);
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(55%_65%_at_70%_50%,rgba(31,107,255,.22),transparent_70%)]" />
      <Chapter n={n} label={ch.label} t={t} />
      <div className="absolute right-14 top-12 flex gap-2" style={{ opacity: k(t, 0.4, 1) }}>
        {BUILD.map((b, i) => <span key={b.key} className="h-1 rounded-full" style={{ width: i === cur ? 40 : 14, background: i === cur ? '#fff' : 'rgba(255,255,255,.25)' }} />)}
      </div>
      {BUILD.map((b, i) => {
        const a = starts[i]; const e = i + 1 < starts.length ? starts[i + 1] : D + 1;
        if (t < a - 0.1 || t > e + 0.7) return null;
        const u = t - a;
        const inX = i === 0 ? k(u, 0.2, 0.9) : k(u, 0, 0.7, eInOut);
        const outX = k(t, e, e + 0.7, eInOut);
        const o = Math.min(inX, 1 - outX);
        return (
          <div key={b.key} className="absolute inset-0" style={{ opacity: o }}>
            <div className="absolute left-14 top-[200px] w-[420px]" style={{ transform: `translateX(${(1 - inX) * 40 - outX * 40}px)` }}>
              <div className="font-mono text-[15px] tracking-[.3em] text-sky-300">{b.no} / 05</div>
              <div className="mt-3 text-[52px] font-semibold leading-[1.05] tracking-tight text-white">{b.title}</div>
              <div className="mt-4 text-[20px] leading-relaxed text-white/60">{b.sub}</div>
            </div>
            <div className="absolute left-[540px] top-[130px] h-[480px] w-[700px]" style={{ transform: `translateX(${(1 - inX) * 80 - outX * 80}px) scale(${lerp(0.96, 1, inX)})` }}>
              <BuildVisual kind={b.key} u={u} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- our own products: ERP and the baccarat AI vision system */
const SUITC = { '♥': '#dc2626', '♦': '#dc2626', '♠': '#111827', '♣': '#111827' };
function PCard({ r, s, x, y, o = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x="-27" y="-38" width="54" height="76" rx="6" fill="#fff" stroke="#cbd5e1" />
      <text x="-19" y="-17" fontSize="17" fontWeight="700" fill={SUITC[s]}>{r}</text>
      <text x="0" y="16" textAnchor="middle" fontSize="28" fill={SUITC[s]}>{s}</text>
    </g>
  );
}

const HANDS = [
  { p: [['6', '♥'], ['2', '♣']], b: [['K', '♠'], ['5', '♦']], res: 'PLAYER 8 · BANKER 5 → PLAYER WINS', win: 'P' },
  { p: [['J', '♦'], ['4', '♠']], b: [['3', '♥'], ['6', '♣']], res: 'PLAYER 4 · BANKER 9 → BANKER WINS', win: 'B' },
  { p: [['9', '♣'], ['Q', '♥']], b: [['7', '♠'], ['A', '♦']], res: 'PLAYER 9 · BANKER 8 → PLAYER WINS', win: 'P' },
  { p: [['5', '♠'], ['2', '♦']], b: [['4', '♣'], ['3', '♥']], res: 'PLAYER 7 · BANKER 7 → TIE', win: 'T' },
];
const HAND_S = 5.5;
function VisionTable({ u }) {
  const hi = Math.min(HANDS.length - 1, Math.floor(Math.max(0, u) / HAND_S));
  const h = HANDS[hi];
  const lu = u - hi * HAND_S;
  const clear = hi < HANDS.length - 1 ? k(lu, HAND_S - 0.6, HAND_S - 0.1) : 0;
  const cards = [
    { side: 'P', c: h.p[0], x: 170, y: 190, at: 0.8 }, { side: 'B', c: h.b[0], x: 450, y: 190, at: 1.2 },
    { side: 'P', c: h.p[1], x: 236, y: 190, at: 1.6 }, { side: 'B', c: h.b[1], x: 516, y: 190, at: 2.0 },
  ];
  const scan = ((u * 0.45) % 1) * 340;
  const conf = ['0.99', '0.98', '0.99', '0.97'];
  const done = HANDS.slice(0, hi + (lu > 3 ? 1 : 0));
  return (
    <svg viewBox="0 0 680 380" className="absolute inset-0 size-full">
      <defs>
        <radialGradient id="vt-felt" cx="50%" cy="20%" r="80%"><stop offset="0" stopColor="#1f7a4d" /><stop offset="1" stopColor="#0b3b26" /></radialGradient>
        <linearGradient id="vt-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22d3ee" stopOpacity="0" /><stop offset="1" stopColor="#22d3ee" stopOpacity=".35" /></linearGradient>
      </defs>
      <rect width="680" height="380" fill="#06140f" />
      <path d="M20 40 Q340 -10 660 40 L640 380 L40 380 Z" fill="url(#vt-felt)" />
      <path d="M60 90 Q340 50 620 90" fill="none" stroke="#e8d38a" strokeOpacity=".5" strokeWidth="2" />
      <text x="203" y="120" textAnchor="middle" fontSize="18" letterSpacing="5" fill="#e8d38a" opacity=".75">PLAYER</text>
      <text x="483" y="120" textAnchor="middle" fontSize="18" letterSpacing="5" fill="#e8d38a" opacity=".75">BANKER</text>
      <g opacity={1 - clear} transform={`translate(${clear * 80} ${-clear * 40})`}>
        {cards.map((cd, i) => {
          const x = k(lu, cd.at, cd.at + 0.35);
          const box = k(lu, cd.at + 0.45, cd.at + 0.75);
          const [r, su] = cd.c;
          return (
            <g key={`${hi}-${i}`}>
              <PCard r={r} s={su} x={lerp(640, cd.x, x)} y={lerp(30, cd.y, x)} o={x} rot={(1 - x) * -25} />
              {box > 0 && (
                <g opacity={box}>
                  <rect x={cd.x - 34} y={cd.y - 45} width="68" height="90" fill="none" stroke="#22d3ee" strokeWidth="2" />
                  {[[-34, -45, 1, 1], [34, -45, -1, 1], [-34, 45, 1, -1], [34, 45, -1, -1]].map(([dx, dy, sx, sy], j) => <path key={j} d={`M${cd.x + dx} ${cd.y + dy + sy * 12} V${cd.y + dy} H${cd.x + dx + sx * 12}`} fill="none" stroke="#fff" strokeWidth="3" />)}
                  <rect x={cd.x - 34} y={cd.y - 66} width="68" height="19" fill="#22d3ee" />
                  <text x={cd.x} y={cd.y - 52} textAnchor="middle" fontSize="12" fontWeight="700" fill="#06140f">{r}{su} {conf[(i + hi) % 4]}</text>
                </g>
              )}
            </g>
          );
        })}
        {lu > 3 && (
          <g opacity={k(lu, 3, 3.4)}>
            <rect x="150" y="296" width="380" height="50" rx="25" fill="#0b1430" stroke="#22d3ee" />
            <text x="340" y="327" textAnchor="middle" fontSize="17" fontWeight="700" fill="#fff">{h.res}</text>
          </g>
        )}
      </g>
      <rect x="0" y={scan} width="680" height="40" fill="url(#vt-scan)" />
      <text x="16" y="26" fontSize="13" fontFamily="monospace" fill="#fff"><tspan fill="#ef4444">●</tspan> CAM 01 · LIVE · 30 FPS</text>
      <text x="664" y="26" textAnchor="end" fontSize="13" fontFamily="monospace" fill="#a5f3fc">latency 38 ms</text>
      {/* results history, like the scoreboard the system fills in by itself */}
      <g transform="translate(560 50)">
        {done.map((d, i) => <circle key={i} cx={i * 22} cy="0" r="8" fill={d.win === 'P' ? '#3b82f6' : d.win === 'B' ? '#ef4444' : '#10b981'} />)}
      </g>
    </svg>
  );
}

function SceneSaas({ t, ch, data, n, D }) {
  const starts = partStarts(ch, D, 2, [0, 2]);
  const cur = partAt(starts, t);
  const erpName = data.products?.erp || 'Q ERP';
  const visName = data.products?.vision || 'Q Baccarat';
  const parts = [
    {
      key: 'erp', no: 'Product 01', title: erpName, sub: 'One system to run the whole company: stock, sales, accounts, payroll and people.',
      chips: ['Inventory', 'Sales & POS', 'Accounts', 'HR & Payroll', 'Reports'],
      visual: (u) => (
        <div className="absolute inset-0">
          <Browser url="erp.qonesolution.com" className="absolute left-0 top-0 w-[640px]"><div className="aspect-[16/10]"><FrozenScreen mock="erp" image="/screens/erp.jpg" /></div></Browser>
          {[['Sales today', '৳4.8L', '+12%', 380, 300], ['Low stock', '3 items', 'reorder sent', 40, 330], ['Payroll', 'Ready', '27 staff', 480, 40]].map(([a, b, c, x, y], i) => {
            const v = k(u, 0.8 + i * 0.4, 1.3 + i * 0.4);
            return <div key={a} className="absolute rounded-2xl bg-white px-4 py-3 shadow-2xl" style={{ left: x, top: y, opacity: v, transform: `translateY(${(1 - v) * 20}px)` }}><div className="text-[12px] text-slate-500">{a}</div><div className="text-[22px] font-semibold text-[#0a1430]">{b}</div><div className="text-[12px] font-semibold text-emerald-600">{c}</div></div>;
          })}
        </div>
      ),
    },
    {
      key: 'vision', no: 'Product 02 · AI vision system', title: visName, sub: 'End-to-end card detection: a camera watches the table and the system reads every card and the result in real time.',
      chips: ['Camera', 'Card detection', 'Recognition', 'Game logic', 'Result'],
      visual: (u) => (
        <div className="absolute left-0 top-0 h-[380px] w-[680px] overflow-hidden rounded-2xl shadow-[0_50px_90px_-30px_rgba(0,0,0,.9)] ring-1 ring-white/15"><VisionTable u={u} /></div>
      ),
    },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(55%_65%_at_72%_45%,rgba(34,211,238,.16),transparent_70%)]" />
      <Chapter n={n} label={ch.label} t={t} />
      <Words text={ch.title} t={t} at={0.4} per={0.1} className="absolute right-14 top-12 text-right text-[16px] font-medium uppercase tracking-[.2em] text-white/60" />
      {parts.map((p, i) => {
        const a = starts[i]; const e = i + 1 < starts.length ? starts[i + 1] : D + 1;
        if (t < a - 0.1 || t > e + 0.7) return null;
        const u = t - a;
        const inX = i === 0 ? k(u, 0.3, 1) : k(u, 0, 0.7, eInOut);
        const outX = k(t, e, e + 0.7, eInOut);
        const o = Math.min(inX, 1 - outX);
        // in the vision part, the pipeline chips light up one after another as the system works
        const lit = p.key === 'vision' ? Math.floor(clamp((u - 0.8) / 0.55, 0, 5)) : 5;
        return (
          <div key={p.key} className="absolute inset-0" style={{ opacity: o }}>
            <div className="absolute left-14 top-[170px] w-[440px]" style={{ transform: `translateX(${(1 - inX) * 40 - outX * 40}px)` }}>
              <div className="font-mono text-[14px] uppercase tracking-[.3em] text-sky-300">{p.no}</div>
              <div className="mt-3 text-[48px] font-semibold leading-[1.05] tracking-tight text-white">{p.title}</div>
              <div className="mt-4 text-[19px] leading-relaxed text-white/60">{p.sub}</div>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {p.chips.map((c, j) => (
                  <span key={c} className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-[13px] font-medium ring-1 ${j < lit ? 'bg-cyan-400/15 text-cyan-200 ring-cyan-300/40' : 'bg-white/[.05] text-white/45 ring-white/10'}`} style={{ opacity: k(u, 0.6 + j * 0.12, 1 + j * 0.12) }}>{c}</span>
                    {p.key === 'vision' && j < p.chips.length - 1 && <span className="text-white/30">→</span>}
                  </span>
                ))}
              </div>
              {p.key === 'vision' && <div className="mt-6 flex items-baseline gap-3" style={{ opacity: k(u, 2.4, 3) }}><span className="font-mono text-[40px] font-semibold text-white"><Count value="12,408" t={u} at={2.4} dur={D - a - 3} /></span><span className="text-[15px] text-white/55">hands read automatically today</span></div>}
              {p.key === 'vision' && <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3.5 py-1.5 text-[14px] font-medium text-amber-200 ring-1 ring-amber-300/30" style={{ opacity: k(u, 3.4, 4) }}><span className="size-1.5 rounded-full bg-amber-300" />Delivered to companies as a complete product</div>}
            </div>
            <div className="absolute left-[560px] top-[150px] h-[420px] w-[680px]" style={{ transform: `translateX(${(1 - inX) * 80 - outX * 80}px)` }}>{p.visual(u)}</div>
          </div>
        );
      })}
      <div className="absolute bottom-12 right-14 flex gap-2" style={{ opacity: k(t, 0.4, 1) }}>
        {parts.map((p, i) => <span key={p.key} className="h-1 rounded-full" style={{ width: i === cur ? 40 : 14, background: i === cur ? '#fff' : 'rgba(255,255,255,.25)' }} />)}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 4. around the world */
// Rough outlines of the continents (longitude, latitude). Only used to place the dots of the map.
export const LAND = [
  [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-62, 58], [-55, 50], [-66, 44], [-76, 35], [-81, 25], [-90, 29], [-97, 26], [-97, 19], [-87, 15], [-83, 9], [-78, 8], [-90, 14], [-105, 20], [-112, 30], [-118, 34], [-124, 40], [-125, 48], [-133, 56], [-150, 60], [-165, 60]],
  [[-52, 60], [-40, 62], [-22, 70], [-20, 80], [-60, 82], [-70, 77], [-55, 70]],
  [[-78, 8], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-73, -38], [-71, -18], [-81, -5], [-79, 2]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [5, 53], [8, 57], [5, 62], [12, 67], [25, 71], [40, 68], [45, 55], [40, 45], [28, 41], [22, 37], [15, 38], [12, 44], [5, 43], [0, 39]],
  [[-6, 50], [1.5, 51], [0, 54], [-2, 57], [-5, 58.5], [-6, 56], [-3, 54], [-5, 52]],
  [[-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [40, -2], [40, -15], [35, -25], [27, -34], [18, -35], [12, -17], [13, -5], [9, 4], [-8, 5], [-17, 14]],
  [[28, 41], [35, 36], [36, 30], [43, 13], [52, 16], [58, 23], [60, 25], [67, 25], [73, 20], [77, 8], [80, 15], [87, 22], [92, 22], [98, 16], [100, 13], [104, 1], [104, 10], [109, 12], [108, 21], [117, 24], [122, 31], [121, 40], [127, 35], [129, 42], [135, 44], [142, 53], [155, 60], [170, 65], [180, 68], [180, 72], [140, 73], [110, 77], [80, 73], [68, 70], [60, 68], [45, 55], [40, 45]],
  [[130, 31], [135, 34], [140, 36], [142, 40], [141, 44], [145, 44], [141, 38], [136, 33]],
  [[95, 5], [105, -6], [115, -8], [120, -9], [125, -8], [120, -4], [118, 1], [110, 2], [100, 1]],
  [[109, 1], [118, 7], [119, 0], [115, -4], [110, -3]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [151, -34], [146, -39], [138, -35], [131, -31], [115, -34]],
  [[172, -34], [178, -38], [174, -41], [167, -46], [172, -43]],
];
export const PLACES = {
  bangladesh: [23.8, 90.4], dhaka: [23.8, 90.4], narayanganj: [23.62, 90.5], 'south korea': [37.5, 127], korea: [37.5, 127], seoul: [37.5, 127],
  'united kingdom': [51.5, -0.1], uk: [51.5, -0.1], 'united states': [40.7, -74], usa: [40.7, -74], canada: [43.7, -79.4], 'united arab emirates': [25.2, 55.3], uae: [25.2, 55.3],
  'saudi arabia': [24.7, 46.7], qatar: [25.3, 51.5], malaysia: [3.1, 101.7], singapore: [1.35, 103.8], australia: [-33.9, 151.2], sweden: [59.3, 18.1], germany: [52.5, 13.4],
  japan: [35.7, 139.7], india: [28.6, 77.2], france: [48.9, 2.35], netherlands: [52.4, 4.9], italy: [41.9, 12.5], spain: [40.4, -3.7], turkey: [41, 29], egypt: [30, 31.2],
  nigeria: [6.5, 3.4], kenya: [-1.3, 36.8], 'south africa': [-33.9, 18.4], brazil: [-23.5, -46.6], mexico: [19.4, -99.1], china: [31.2, 121.5], 'hong kong': [22.3, 114.2],
  indonesia: [-6.2, 106.8], thailand: [13.75, 100.5], vietnam: [21, 105.8], philippines: [14.6, 121], pakistan: [24.9, 67], nepal: [27.7, 85.3], 'sri lanka': [6.9, 79.9],
  oman: [23.6, 58.4], kuwait: [29.4, 48], bahrain: [26.2, 50.6], 'new zealand': [-36.8, 174.8], ireland: [53.3, -6.3], norway: [59.9, 10.75], denmark: [55.7, 12.6],
  switzerland: [47.4, 8.5], poland: [52.2, 21], maldives: [4.2, 73.5],
};
const MAP = { x: 60, y: 120, w: 1160 };
MAP.h = (MAP.w * 140) / 360;
export const proj = (lat, lon) => [MAP.x + ((lon + 180) / 360) * MAP.w, MAP.y + ((80 - lat) / 140) * MAP.h];
const inPoly = (x, y, poly) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
let DOTS;
export const mapDots = () => {
  if (DOTS) return DOTS;
  DOTS = [];
  for (let lat = 78; lat > -58; lat -= 2.4) for (let lon = -178; lon < 180; lon += 2.4) if (LAND.some((p) => inPoly(lon, lat, p))) DOTS.push(proj(lat, lon));
  return DOTS;
};
const WorldDots = memo(function WorldDots() {
  return <svg width={W} height={H} className="absolute inset-0">{mapDots().map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.1" fill="#5b7bbf" opacity=".42" />)}</svg>;
});
const place = (name = '') => PLACES[String(name).trim().toLowerCase()];

function SceneWorld({ t, ch, data, n }) {
  const home = proj(...PLACES.dhaka);
  const offices = (data.officePlaces || []).map((o) => ({ name: o, p: place(o) })).filter((o) => o.p);
  const countries = (data.countries || []).map((c) => ({ name: c, p: place(c) })).filter((c) => c.p);
  const zoom = lerp(1.14, 1, k(t, 0, 6, eInOut));
  const countStat = (data.stats || []).find((s) => /countr/i.test(s.label));
  // Place each country label above, below or not at all, so nearby countries do not overlap.
  const placed = [];
  const labelPos = countries.map((c) => {
    const [x, y] = proj(...c.p);
    const w = c.name.length * 7.4;
    const tries = [[10, -8], [10, 24], [-w - 10, -8], [-w - 10, 24]];
    for (const [dx, dy] of tries) {
      const box = { x: x + dx, y: y + dy - 14, w, h: 20 };
      if (!placed.some((b) => box.x < b.x + b.w + 4 && box.x + box.w + 4 > b.x && box.y < b.y + b.h && box.y + box.h > b.y)) { placed.push(box); return [dx, dy]; }
    }
    return null;
  });
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0" style={{ transform: `scale(${zoom})`, transformOrigin: `${home[0]}px ${home[1]}px` }}>
        <WorldDots />
        <svg width={W} height={H} className="absolute inset-0 overflow-visible">
          <defs><linearGradient id="bf-arc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={CYAN} /><stop offset="1" stopColor={BLUE} /></linearGradient></defs>
          {countries.map((c, i) => {
            const [x2, y2] = proj(...c.p);
            const [x1, y1] = home;
            const mx = (x1 + x2) / 2; const my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.28 - 30;
            const at = 1.4 + i * 0.42;
            const x = k(t, at, at + 1.1, eInOut);
            const len = Math.hypot(x2 - x1, y2 - y1) * 1.35 + 60;
            const end = k(t, at + 0.9, at + 1.3);
            return (
              <g key={c.name}>
                <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke="url(#bf-arc)" strokeWidth="2" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - x)} opacity=".9" />
                <circle cx={x2} cy={y2} r={4 * end} fill="#fff" />
                <circle cx={x2} cy={y2} r={4 + 14 * end} fill="none" stroke={CYAN} strokeOpacity={0.6 * (1 - end * 0.6)} />
                {labelPos[i] && <text x={x2 + labelPos[i][0]} y={y2 + labelPos[i][1]} fill="#e6efff" fontSize="14" fontFamily="system-ui, sans-serif" opacity={end * 0.9}>{c.name}</text>}
              </g>
            );
          })}
          {offices.map((o, i) => {
            const [x, y] = proj(...o.p);
            const a = k(t, 0.6 + i * 0.2, 1.3 + i * 0.2);
            const pulse = (t * 0.8 + i * 0.3) % 1;
            return (
              <g key={o.name} opacity={a}>
                <circle cx={x} cy={y} r={8 + pulse * 26} fill="none" stroke="#fbbf24" strokeOpacity={1 - pulse} strokeWidth="2" />
                <circle cx={x} cy={y} r="7" fill="#fbbf24" />
              </g>
            );
          })}
        </svg>
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_45%,transparent,#050916_95%)]" />
      <Chapter n={n} label={ch.label} t={t} />
      {countStat && (
        <div className="absolute right-14 top-12 text-right" style={{ opacity: k(t, 1, 1.8) }}>
          <div className="text-[64px] font-bold leading-none text-white"><Count value={countStat.value} t={t} at={1.2} dur={3} /></div>
          <div className="mt-1 text-[16px] uppercase tracking-[.2em] text-white/55">{countStat.label}</div>
        </div>
      )}
      <div className="absolute bottom-14 right-14 flex flex-col items-end gap-2" style={{ opacity: k(t, 1.2, 2) }}>
        {(data.offices || []).map((o) => <div key={o} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 text-[14px] text-white/80"><span className="size-2 rounded-full bg-amber-400" />{o}</div>)}
      </div>
      <Lower t={t} at={0.9} label={ch.label} title={ch.title} sub={ch.text} />
    </div>
  );
}

/* ---------------------------------------------------------------- 5. selected work (real product clips, or scrolling screenshots) */
const FilmCtx = createContext({ playing: false, exportMode: false });
const pendingSeeks = new Set();

/** A product clip that follows the film clock: plays along when the film plays, and seeks exactly when exported. */
function ShotVideo({ shot, local, active }) {
  const ref = useRef(null);
  const { playing, exportMode } = useContext(FilmCtx);
  const target = (Number(shot.from) || 0) + Math.max(0, local);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const tt = Math.min(target, (v.duration || 99) - 0.05);
    if (exportMode || !playing || !active) {
      if (!v.paused) v.pause();
      if (Math.abs(v.currentTime - tt) > 0.02) {
        if (exportMode) {
          const p = new Promise((res) => { const done = () => { v.removeEventListener('seeked', done); res(); }; v.addEventListener('seeked', done); setTimeout(done, 2000); });
          pendingSeeks.add(p); p.then(() => pendingSeeks.delete(p));
        }
        try { v.currentTime = tt; } catch { /* not loaded yet */ }
      }
      return;
    }
    if (Math.abs(v.currentTime - tt) > 0.3) v.currentTime = tt;
    if (v.paused) v.play().catch(() => {});
  });
  return <video ref={ref} src={shot.video} muted playsInline preload="auto" className="block aspect-[16/10] w-full bg-white object-cover object-top" />;
}

const ShotImage = memo(function ShotImage({ shot }) {
  if (shot.image) return <img src={shot.image} alt="" className="block w-full" draggable={false} />;
  return <div className="aspect-[16/10] w-full"><Screen mock={shot.mock || 'site-new'} /></div>;
});

function SceneWork({ t, ch, data, n, D }) {
  const shots = data.shots?.length ? data.shots : [];
  const SS = D && shots.length ? Math.max(3, (D - 1.6) / shots.length) : SHOT_S;
  const s = Math.max(0, (t - 1) / SS);
  const base = Math.floor(s);
  const frac = s - base;
  const c = base + k(frac, 0.82, 1, eInOut);
  const ci = clamp(Math.round(c), 0, shots.length - 1);
  const cur = shots[ci] || {};
  const capO = 1 - Math.abs(c - Math.round(c)) * 2.2;
  const fw = 720; const vh = 450;
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgba(31,107,255,.22),transparent_70%)]" />
      <Chapter n={n} label={ch.label} t={t} />
      <div className="absolute right-14 top-12 font-mono text-[15px] tracking-[.25em] text-white/60" style={{ opacity: k(t, 0.5, 1.2) }}>
        <span className="text-white">{String(ci + 1).padStart(2, '0')}</span> / {String(shots.length).padStart(2, '0')}
      </div>
      <div className="absolute inset-0" style={{ perspective: 1600, opacity: k(t, 0.2, 1) }}>
        {shots.map((shot, j) => {
          const p = j - c;
          if (Math.abs(p) > 2.2) return null;
          const local = t - 1 - j * SS;
          const scrollP = clamp(local / (SS * 1.15));
          const ratio = shot.ratio || 2.4;
          const scroll = Math.max(0, fw * ratio - vh) * 0.55 * eInOut(scrollP);
          return (
            <div key={j} className="absolute left-1/2 top-[100px]" style={{ width: fw, transform: `translateX(calc(-50% + ${p * 620}px)) translateZ(${-Math.abs(p) * 380}px) rotateY(${-p * 30}deg)`, opacity: clamp(1.6 - Math.abs(p)), zIndex: 10 - Math.round(Math.abs(p) * 2) }}>
              <div className="overflow-hidden rounded-2xl bg-white shadow-[0_50px_90px_-30px_rgba(0,0,0,.8)] ring-1 ring-white/20">
                <div className="flex items-center gap-1.5 border-b border-black/5 bg-[#f3f4f8] px-3.5 py-2.5">
                  {[0, 1, 2].map((i) => <span key={i} className="size-3 rounded-full" style={{ background: ['#ff5f57', '#febc2e', '#28c840'][i] }} />)}
                  <span className="mx-auto flex items-center gap-1.5 rounded-full bg-white px-4 py-0.5 font-mono text-[12px] text-black/50 ring-1 ring-black/5"><span className="size-1.5 rounded-full bg-emerald-500" />{shot.url || 'q1solution.com'}</span>
                </div>
                <div className="relative overflow-hidden bg-white" style={{ height: vh }}>
                  {shot.video
                    ? <ShotVideo shot={shot} local={local} active={Math.abs(p) < 0.6} />
                    : <div style={{ transform: `translateY(${-scroll}px)` }}><ShotImage shot={shot} /></div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute bottom-12 left-14 max-w-[700px]" style={{ opacity: Math.min(capO, k(t, 0.9, 1.6)) }}>
        <div className="mb-3 h-[3px] w-[72px] rounded-full" style={{ background: `linear-gradient(90deg, ${BLUE}, ${CYAN})` }} />
        <div className="font-mono text-[14px] uppercase tracking-[.28em] text-sky-300">{cur.caption || ch.title}</div>
        <div className="mt-1.5 text-[32px] font-semibold text-white">{cur.title}</div>
      </div>
      <div className="absolute bottom-12 right-14 flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 text-[13px] text-white/70" style={{ opacity: Math.min(capO, k(t, 1, 1.8)) }}>
        <span className="size-2 rounded-full bg-emerald-400" />Live demo · built by our team
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 6. making it better: redesign + speed */
const FrozenScreen = memo(function FrozenScreen({ mock, image }) { return <Screen mock={mock} image={image} />; });

function SceneImprove({ t, ch, data, n }) {
  const cmp = data.compare || {};
  const sp = data.speed || {};
  const wipe = k(t, 1.8, 4.2, eInOut);
  const bt = Number(sp.beforeTime) || 7.8; const at = Number(sp.afterTime) || 0.9;
  const bs = Number(sp.beforeScore) || 31; const as = Number(sp.afterScore) || 98;
  const sx = k(t, 4.6, 6.8, eInOut);
  const time = lerp(bt, at, sx);
  const score = Math.round(lerp(bs, as, sx));
  const R = 54; const C = 2 * Math.PI * R;
  return (
    <div className="absolute inset-0">
      <Chapter n={n} label={ch.label} t={t} />
      <div className="absolute left-14 top-[118px] w-[540px]">
        <Words text={ch.title} t={t} at={0.5} per={0.1} className="text-[48px] font-semibold leading-[1.08] tracking-tight text-white" />
        {ch.text && <div className="mt-5 text-[19px] leading-relaxed text-white/60" style={{ opacity: k(t, 1.4, 2.2) }}>{ch.text}</div>}
        <div className="mt-10 grid grid-cols-2 gap-4" style={{ opacity: k(t, 4.2, 4.9) }}>
          <div className="rounded-2xl border border-white/12 bg-white/[.05] p-5">
            <div className="text-[13px] uppercase tracking-[.18em] text-white/50">Page load</div>
            <div className="mt-2 text-[46px] font-bold leading-none" style={{ color: sx > 0.6 ? '#4ade80' : '#fb7185' }}>{time.toFixed(1)}s</div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${(time / bt) * 100}%`, background: sx > 0.6 ? '#4ade80' : '#fb7185' }} /></div>
            <div className="mt-2 text-[13px] text-white/45">was {bt}s</div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-white/12 bg-white/[.05] p-5">
            <svg width="124" height="124" viewBox="0 0 124 124" className="-rotate-90 shrink-0">
              <circle cx="62" cy="62" r={R} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="10" />
              <circle cx="62" cy="62" r={R} fill="none" stroke={score > 89 ? '#4ade80' : score > 49 ? '#fbbf24' : '#fb7185'} strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)} />
              <text x="62" y="62" transform="rotate(90 62 62)" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="34" fontWeight="700" fontFamily="system-ui, sans-serif">{score}</text>
            </svg>
            <div><div className="text-[13px] uppercase tracking-[.18em] text-white/50">Speed score</div><div className="mt-1 text-[13px] text-white/45">was {bs}</div></div>
          </div>
        </div>
        {(sp.client || cmp.client) && <div className="mt-4 text-[14px] text-white/45" style={{ opacity: k(t, 5, 5.8) }}>{[cmp.client, sp.client].filter(Boolean).join('  ·  ')}</div>}
      </div>
      <div className="absolute right-14 top-[118px] w-[600px]" style={{ opacity: k(t, 0.6, 1.4), transform: `translateY(${(1 - k(t, 0.6, 1.4)) * 30}px)` }}>
        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_50px_90px_-30px_rgba(0,0,0,.8)] ring-1 ring-white/20">
          <div className="flex items-center gap-1.5 border-b border-black/5 bg-[#f3f4f8] px-3.5 py-2.5">
            {[0, 1, 2].map((i) => <span key={i} className="size-3 rounded-full bg-black/15" />)}
            <span className="mx-auto rounded-full bg-white px-4 py-0.5 font-mono text-[12px] text-black/50 ring-1 ring-black/5">{cmp.url || 'your-business.com'}</span>
          </div>
          <div className="relative aspect-[16/10]">
            <div className="absolute inset-0"><FrozenScreen mock={cmp.beforeMock || 'site-old'} image={cmp.beforeImage} /></div>
            <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${(1 - wipe) * 100}%)` }}><FrozenScreen mock={cmp.afterMock || 'site-new'} image={cmp.afterImage} /></div>
            <div className="absolute inset-y-0 w-[3px] bg-white shadow-[0_0_20px_4px_rgba(120,190,255,.9)]" style={{ left: `${(1 - wipe) * 100}%`, opacity: wipe > 0.01 && wipe < 0.99 ? 1 : 0 }} />
          </div>
        </div>
        <div className="mt-4 flex justify-between font-mono text-[14px] uppercase tracking-[.2em]">
          <span className="text-white/45" style={{ opacity: 1 - wipe * 0.6 }}>{cmp.beforeLabel || 'Before'}</span>
          <span className="text-sky-300" style={{ opacity: 0.3 + wipe * 0.7 }}>{cmp.afterLabel || 'After'}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 7. what we do */
function SceneSolutions({ t, ch, data, n }) {
  const items = (data.services || []).slice(0, 8);
  const sweep = k(t, 4.4, 6.4, eInOut);
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(50%_55%_at_50%_55%,rgba(31,107,255,.25),transparent_70%)]" />
      <Chapter n={n} label={ch.label} t={t} />
      <Words text={ch.title} t={t} at={0.4} per={0.1} className="absolute inset-x-0 top-[100px] text-center text-[50px] font-semibold tracking-tight text-white" />
      <div className="absolute left-1/2 top-[220px] grid w-[1100px] -translate-x-1/2 grid-cols-4 gap-5">
        {items.map((s, i) => {
          const x = k(t, 1.2 + i * 0.16, 2.1 + i * 0.16);
          return (
            <div key={s.id || i} className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[.06] p-6" style={{ opacity: x, transform: `translateY(${(1 - x) * 40}px) scale(${lerp(0.9, 1, x)})` }}>
              <div className="grid size-14 place-items-center rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${BLUE}, ${CYAN})` }}><Icon name={s.icon || 'sparkles'} className="size-7" /></div>
              <div className="mt-5 text-[21px] font-semibold leading-snug text-white">{s.title}</div>
              <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,.18) 50%, transparent 60%)', transform: `translateX(${lerp(-120, 120, sweep) + (i % 4) * -8}%)` }} />
            </div>
          );
        })}
      </div>
      {ch.text && <div className="absolute inset-x-0 bottom-14 text-center text-[19px] text-white/60" style={{ opacity: k(t, 3.6, 4.4) }}>{ch.text}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- 8. by the numbers */
function SceneNumbers({ t, ch, data, n }) {
  const stats = (data.stats || []).slice(0, 4);
  const countries = (data.countries || []).map((c) => (typeof c === 'string' ? c : c?.name)).filter(Boolean);
  const strip = countries.reduce((w, c) => w + c.length * 8.6 + 56, 0) || 1;
  return (
    <div className="absolute inset-0">
      <svg width={W} height={H} className="absolute inset-0 opacity-40">
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1="0" x2={W} y1={150 + i * 55} y2={150 + i * 55 - 80 + ((t * 30 + i * 40) % 160)} stroke="#1f6bff" strokeOpacity=".25" />)}
      </svg>
      <Chapter n={n} label={ch.label} t={t} />
      <Words text={ch.title} t={t} at={0.4} per={0.1} className="absolute inset-x-0 top-[150px] text-center text-[46px] font-semibold tracking-tight text-white" />
      <div className="absolute left-1/2 top-[290px] grid w-[1120px] -translate-x-1/2" style={{ gridTemplateColumns: `repeat(${Math.max(stats.length, 1)}, 1fr)` }}>
        {stats.map((s, i) => {
          const x = k(t, 1 + i * 0.25, 1.8 + i * 0.25);
          return (
            <div key={i} className="border-l border-white/15 px-8 text-left first:border-0" style={{ opacity: x, transform: `translateY(${(1 - x) * 30}px)` }}>
              <div className="bg-gradient-to-b from-white to-[#8fb8ff] bg-clip-text text-[92px] font-bold leading-none tracking-tight text-transparent"><Count value={s.value} t={t} at={1.1 + i * 0.25} dur={2} /></div>
              <div className="mt-4 text-[19px] text-white/60">{s.label}</div>
            </div>
          );
        })}
      </div>
      {countries.length > 0 && (
        <div className="absolute inset-x-0 top-[540px]" style={{ opacity: k(t, 2.4, 3.4) }}>
          <div className="mb-4 text-center font-mono text-[13px] uppercase tracking-[.3em] text-sky-300/80">Clients in {countries.length} countries</div>
          <div className="relative overflow-hidden" style={{ maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)' }}>
            <div className="flex w-max gap-3" style={{ transform: `translateX(${-((t * 46) % strip)}px)` }}>
              {[...countries, ...countries, ...countries].map((c, i) => (
                <span key={i} className="flex shrink-0 items-center gap-2 rounded-full border border-white/12 bg-white/[.05] px-4 py-1.5 text-[16px] text-white/80"><span className="size-1.5 rounded-full bg-amber-400" />{c}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 9. closing */
function SceneOutro({ t, ch, data, D }) {
  const a = k(t, 0.3, 1.4);
  const end = 1 - k(t, D - 1.2, D - 0.1);
  return (
    <div className="absolute inset-0" style={{ opacity: end }}>
      <div className="absolute inset-0" style={{ background: `radial-gradient(45% 50% at 50% 40%, rgba(31,107,255,${0.3 * a}), transparent 70%)` }} />
      <img src={data.logo || '/brand/logo.svg'} alt="" className="absolute left-1/2 top-[150px] size-[110px] -translate-x-1/2 object-contain" style={{ opacity: a, transform: `translateX(-50%) scale(${lerp(0.85, 1, a)})` }} />
      <Words text={ch.title} t={t} at={1} per={0.12} className="absolute inset-x-0 top-[300px] text-center text-[66px] font-semibold tracking-tight text-white" />
      {ch.text && <div className="absolute inset-x-0 top-[400px] text-center text-[21px] text-white/60" style={{ opacity: k(t, 2.2, 3) }}>{ch.text}</div>}
      <div className="absolute inset-x-0 top-[470px] flex justify-center gap-4" style={{ opacity: k(t, 2.8, 3.6) }}>
        {[data.email, data.phone, data.site].filter(Boolean).map((x) => <span key={x} className="rounded-full border border-white/15 bg-white/[.06] px-5 py-2 text-[17px] text-white/85">{x}</span>)}
      </div>
      <div className="absolute inset-x-0 bottom-14 text-center"><BrandWord name={data.brandName} className="text-[22px] font-bold text-white" style={{ opacity: k(t, 3.4, 4.2) }} /></div>
    </div>
  );
}

const SCENES = { logo: SceneLogo, story: SceneStory, office: SceneOffice, korea: SceneKorea, founder: SceneFounder, world: SceneWorld, build: SceneBuild, work: SceneWork, improve: SceneImprove, saas: SceneSaas, solutions: SceneSolutions, numbers: SceneNumbers, outro: SceneOutro };
export const FILM_KINDS = Object.keys(SCENES);

/* ---------------------------------------------------------------- the frame at time t */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")`;

/** Chapter start times. When the narration file matches the chapters, its timings are used so picture and voice stay in sync. */
export function useFilmTimeline(data, narration) {
  return useMemo(() => {
    const chapters = (data.chapters || []).filter((c) => c.visible !== false && SCENES[c.kind]);
    const nc = narration?.chapters || [];
    const synced = nc.length === chapters.length && nc.every((x, i) => x.kind === chapters[i].kind);
    let at = 0;
    const caps = synced ? narration.captions || [] : [];
    const list = chapters.map((c, i) => {
      const d = synced ? nc[i].seconds : durationOf(c, data);
      // the sentences spoken in this chapter, in chapter time, so scenes can change with the voice
      const cues = caps.filter((x) => x.t >= at && x.t < at + d).map((x) => ({ ...x, t: x.t - at }));
      const item = { ...c, start: at, d, cues }; at += d; return item;
    });
    return { list, total: at, synced };
  }, [data, narration]);
}

function FilmFrame({ t, data, timeline }) {
  const { list } = timeline;
  if (!list.length) return null;
  let i = list.findIndex((c) => t < c.start + c.d);
  if (i < 0) i = list.length - 1;
  const cur = list[i];
  const local = t - cur.start;
  const prev = i > 0 && local < 0.8 ? list[i - 1] : null;
  const render = (c, idx, lt, opacity) => {
    const S = SCENES[c.kind];
    const n = list.slice(0, idx + 1).filter((x) => x.kind !== 'logo').length;
    return <div key={`${c.kind}-${idx}`} className="absolute inset-0" style={{ opacity }}><S t={lt} D={c.d} ch={c} data={data} n={n} /></div>;
  };
  return (
    <div className="relative overflow-hidden bg-[#050916] font-sans" style={{ width: W, height: H }}>
      {prev && render(prev, i - 1, prev.d + local, 1)}
      {render(cur, i, local, prev ? k(local, 0, 0.8, eInOut) : 1)}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_80%_at_50%_50%,transparent_55%,rgba(0,0,0,.55))]" />
      <div className="pointer-events-none absolute inset-0 opacity-[.07] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
    </div>
  );
}

/* ---------------------------------------------------------------- data from the content */
export function useFilmData() {
  const { content } = useContent();
  return useMemo(() => {
    const f = content.film || {};
    const s = content.settings || {};
    const cases = visible(content.caseStudies || []);
    const speedCase = cases.find((c) => c.speed?.beforeTime);
    const cmpCase = cases.find((c) => c.compare?.beforeMock || c.compare?.beforeImage);
    const mk = visible(content.about?.makeovers || []).find((m) => m.before && m.after);
    const offices = (s.offices || []).map((o) => (o.address || o.name || '').split(',')[0].trim()).filter(Boolean);
    const phone = (s.phones || [])[0];
    const aboutName = content.about?.founder?.name;
    return {
      ...f,
      logo: s.logo,
      brandName: s.brandName || 'Q1 Solution',
      email: s.email,
      phone: typeof phone === 'string' ? phone : phone?.number,
      site: f.site,
      offices,
      officePlaces: offices,
      founderName: f.founderName || (aboutName && aboutName !== 'Founder Name' ? aboutName : ''),
      products: { erp: (content.products || []).find((p) => /erp/i.test(p.id))?.name, vision: (content.products || []).find((p) => /baccarat/i.test(p.id))?.name },
      stats: f.stats?.length ? f.stats : content.showreel?.stats || [],
      services: visible(content.services || []).map((x) => ({ id: x.id, title: x.title, icon: x.icon })),
      compare: mk ? { beforeImage: mk.before, afterImage: mk.after, url: mk.url, beforeLabel: 'Before', afterLabel: 'After', client: mk.title } : cmpCase ? { ...cmpCase.compare, client: (cmpCase.client || '').split('(')[0].trim() } : null,
      speed: speedCase ? { ...speedCase.speed, client: (speedCase.client || '').split('(')[0].trim() } : null,
      shots: (f.shots || []).filter((x) => x.video || x.image || x.mock),
    };
  }, [content]);
}

/* ---------------------------------------------------------------- player */
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const POSTER_T = 4.9;
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

/** The company's own video (uploaded MP4 or a YouTube/Vimeo link), started silently when it scrolls into view. */
function OwnVideo({ src, poster, auto, className = '' }) {
  const v = useRef(null);
  const [muted, setMuted] = useState(true);
  const embed = /youtube|youtu\.be|vimeo/.test(src);
  useEffect(() => {
    const el = v.current;
    if (!el || embed || !auto) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && e.intersectionRatio >= 0.45) el.play().catch(() => {}); else el.pause(); }, { threshold: [0, 0.45] });
    io.observe(el);
    return () => io.disconnect();
  }, [embed, auto]);
  if (embed) {
    const url = auto ? `${src}${src.includes('?') ? '&' : '?'}autoplay=1&mute=1&playsinline=1` : src;
    return <div className={`overflow-hidden rounded-[28px] bg-black shadow-2xl ring-1 ring-white/10 ${className}`}><iframe src={url} title="Our story" className="aspect-video w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /></div>;
  }
  return (
    <div className={`relative overflow-hidden rounded-[28px] bg-black shadow-2xl ring-1 ring-white/10 ${className}`}>
      <video ref={v} src={src} className="aspect-video w-full" controls playsInline muted={muted} loop={auto} preload="metadata" poster={poster || undefined} onVolumeChange={(e) => setMuted(e.currentTarget.muted)} />
      {muted && auto && (
        <button type="button" onClick={() => { const el = v.current; if (el) { el.muted = false; el.play().catch(() => {}); } setMuted(false); }} className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white py-2 pl-3 pr-4 text-sm font-semibold text-[#0a1430] shadow-2xl">
          <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m22 9-6 6M16 9l6 6" /></svg>Turn sound on
        </button>
      )}
    </div>
  );
}

export function FilmPlayer({ className = '', exportMode = false, light = false }) {
  const data = useFilmData();
  const [narration, setNarration] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    fetch(data.narration || '/film/narration.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((j) => { if (live) { setNarration(j); setReady(true); } });
    return () => { live = false; };
  }, [data.narration]);
  const timeline = useFilmTimeline(data, narration);
  const { list, total, synced } = timeline;
  const audioSrc = synced ? narration?.audio : null;

  const [t, setT] = useState(exportMode ? 0 : POSTER_T);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cc, setCc] = useState(false);
  const ref = useRef(null);
  const box = useRef(null);
  const audio = useRef(null);
  const audioOk = useRef(true);
  const tr = useRef(t);
  tr.current = t;
  const playingRef = useRef(false);
  playingRef.current = playing;

  const pause = useCallback(() => { audio.current?.pause(); setPlaying(false); }, []);
  const play = useCallback((from = tr.current) => {
    const a = audio.current;
    setT(from); setStarted(true); setEnded(false); setPlaying(true);
    if (a && audioOk.current) { try { a.currentTime = from; } catch { /* not loaded yet */ } a.play().catch(() => { audioOk.current = false; }); }
  }, []);

  // Autoplay: start silently (with captions) when the film scrolls into view, pause when it leaves,
  // and carry on when it comes back, unless the visitor paused it.
  const auto = !exportMode && data.autoplay !== false;
  const userPaused = useRef(false);
  const scrollPaused = useRef(false);
  const startedRef = useRef(false);
  startedRef.current = started;
  const endedRef = useRef(false);
  endedRef.current = ended;
  useEffect(() => {
    if (exportMode || !ready) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || e.intersectionRatio < 0.45) {
        if (playingRef.current) { pause(); scrollPaused.current = true; }
        return;
      }
      if (!auto || userPaused.current || endedRef.current || playingRef.current) return;
      if (!startedRef.current) {
        if (audio.current) audio.current.muted = true;
        setMuted(true); setCc(true); play(0);
      } else if (scrollPaused.current) { scrollPaused.current = false; play(); }
    }, { threshold: [0, 0.45, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, [exportMode, ready, auto, pause, play, list.length]);
  const soundOn = () => {
    const a = audio.current;
    setMuted(false); setCc(false);
    if (a) { a.muted = false; if (!audioOk.current || a.paused) { audioOk.current = true; try { a.currentTime = tr.current; } catch { /* not loaded yet */ } a.play().catch(() => { audioOk.current = false; }); } }
    if (!playingRef.current) play();
  };

  // The clock: the narration audio when it plays, otherwise the system clock.
  useEffect(() => {
    if (!playing || exportMode) return undefined;
    let raf; let last = performance.now();
    const tick = (now) => {
      const a = audio.current;
      const next = a && audioOk.current && !a.paused ? a.currentTime : tr.current + Math.min(0.1, (now - last) / 1000);
      last = now;
      if (next >= total - 0.03) { setT(total - 0.01); setPlaying(false); setEnded(true); audio.current?.pause(); return; }
      setT(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total, exportMode]);

  useEffect(() => { if (audio.current) audio.current.muted = muted; }, [muted, audioSrc]);

  // Export hook: the video export script moves the film to an exact time, frame by frame.
  useEffect(() => {
    if (!exportMode || !ready) return undefined;
    window.__film = {
      total,
      seek: async (s) => { setT(s); await nextFrame(); await nextFrame(); while (pendingSeeks.size) await Promise.all([...pendingSeeks]); await nextFrame(); },
    };
    return () => { delete window.__film; };
  }, [exportMode, ready, total]);

  const seek = useCallback((s) => {
    const v = clamp(s, 0, total - 0.05);
    setT(v); setEnded(false); setStarted(true);
    const a = audio.current;
    if (a && audioOk.current) { try { a.currentTime = v; } catch { /* not loaded yet */ } }
  }, [total]);
  const fromPointer = (e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * total); };
  const toggle = () => { if (ended) { userPaused.current = false; play(0); return; } if (playing) { userPaused.current = true; pause(); } else { userPaused.current = false; play(started ? tr.current : 0); } };
  const full = () => { const el = box.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen?.(); else el.requestFullscreen?.(); };

  const film = <FilmCtx.Provider value={{ playing, exportMode }}><FilmFrame t={t} data={data} timeline={timeline} /></FilmCtx.Provider>;
  if (!list.length) return null;
  if (exportMode) return <div style={{ width: '100vw', height: '100vh' }}><Scaled fixedW={W} className="!bg-[#050916]">{film}</Scaled></div>;

  if (data.videoUrl) return <OwnVideo src={data.videoUrl} poster={data.poster} auto={data.autoplay !== false} className={className} />;

  const curIdx = Math.max(0, list.findIndex((c) => t < c.start + c.d));
  const chapterNo = (i) => String(list.slice(0, i + 1).filter((x) => x.kind !== 'logo').length).padStart(2, '0');
  const cur = list[curIdx] || list[list.length - 1];
  const caption = started ? (narration?.captions || []).find((c) => t >= c.t && t < c.t + c.d + 0.4) : null;
  const icon = (d) => <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;

  return (
    <div ref={ref} className={className}>
      {audioSrc && <audio ref={audio} src={audioSrc} preload="auto" onError={() => { audioOk.current = false; }} />}
      <div ref={box} className="group relative overflow-hidden rounded-[28px] bg-[#050916] shadow-[0_50px_100px_-40px_rgba(0,0,0,.8)] ring-1 ring-white/10 [&:fullscreen]:rounded-none">
        <div className="relative aspect-video w-full">
          <Scaled fixedW={W} className="!absolute inset-0 !bg-transparent">{film}</Scaled>
          <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="absolute inset-0 cursor-pointer" />
          {cc && caption && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[9%] flex justify-center px-6">
              <span className="max-w-[80%] rounded-lg bg-black/70 px-3 py-1.5 text-center text-[clamp(12px,1.6vw,19px)] leading-snug text-white">{caption.text}</span>
            </div>
          )}
          {playing && muted && audioSrc && (
            <button type="button" onClick={soundOn} className="absolute left-1/2 top-4 z-10 -translate-x-1/2 flex items-center gap-2 rounded-full bg-white py-2 pl-3 pr-4 text-sm font-semibold text-[#0a1430] shadow-2xl ring-4 ring-white/20 transition hover:scale-[1.03]">
              {icon(<><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m22 9-6 6M16 9l6 6" /></>)}Turn sound on
            </button>
          )}
          {(!started || ended) && (
            <button type="button" onClick={toggle} className="absolute inset-0 grid place-items-center bg-black/35 transition hover:bg-black/25">
              <span className="flex flex-col items-center gap-3">
                <span className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-6 text-[15px] font-semibold text-[#0a1430] shadow-2xl">
                  <span className="grid size-11 place-items-center rounded-full bg-brand text-white"><svg viewBox="0 0 24 24" className="ml-0.5 size-5" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg></span>
                  {ended ? 'Watch again' : `Watch our story · ${fmt(total)}`}
                </span>
                {audioSrc && !ended && <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur">{icon(<><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></>)}Sound on: narrated in English</span>}
              </span>
            </button>
          )}
        </div>
        <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-10 transition-opacity duration-300 ${playing ? 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100' : started ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
          <div className="relative h-5 cursor-pointer" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e); }} onPointerMove={(e) => { if (e.buttons) fromPointer(e); }} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(t)} tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') seek(t + 5); if (e.key === 'ArrowLeft') seek(t - 5); }}>
            <div className="absolute inset-x-0 top-2 h-1 rounded-full bg-white/25" />
            <div className="absolute left-0 top-2 h-1 rounded-full bg-white" style={{ width: `${(t / total) * 100}%` }} />
            {list.slice(1).map((c) => <span key={c.start} className="absolute top-1.5 h-2 w-0.5 bg-black/60" style={{ left: `${(c.start / total) * 100}%` }} />)}
            <span className="absolute top-0.5 size-3 -translate-x-1/2 rounded-full bg-white shadow" style={{ left: `${(t / total) * 100}%` }} />
          </div>
          <div className="mt-1 flex items-center gap-2 text-white">
            <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="grid size-9 place-items-center rounded-full hover:bg-white/15">
              {playing ? <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg> : <svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>}
            </button>
            {audioSrc && (
              <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'} className="grid size-9 place-items-center rounded-full hover:bg-white/15">
                {muted ? icon(<><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m22 9-6 6M16 9l6 6" /></>) : icon(<><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></>)}
              </button>
            )}
            <span className="font-mono text-xs text-white/80">{fmt(t)} / {fmt(total)}</span>
            <span className="hidden truncate text-sm text-white/70 sm:block">{cur.label}</span>
            {narration?.captions?.length > 0 && (
              <button type="button" onClick={() => setCc((v) => !v)} aria-pressed={cc} aria-label="Captions" className={`ml-auto rounded-md px-1.5 py-0.5 text-[11px] font-bold ring-1 ${cc ? 'bg-white text-black ring-white' : 'text-white ring-white/60 hover:bg-white/15'}`}>CC</button>
            )}
            <button type="button" onClick={full} aria-label="Full screen" className={`${narration?.captions?.length ? '' : 'ml-auto '}grid size-9 place-items-center rounded-full hover:bg-white/15`}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
            </button>
          </div>
        </div>
      </div>
      <div key={curIdx} className={`fade-in mt-4 rounded-2xl p-4 text-left sm:hidden ${light ? 'bg-card ring-1 ring-line' : 'border border-white/10 bg-white/[.05]'}`}>
        <div className={`font-mono text-[11px] uppercase tracking-[.2em] ${light ? 'text-primary' : 'text-sky-300'}`}>{cur.kind === 'logo' ? '' : `${chapterNo(curIdx)} · `}{cur.label}</div>
        <div className={`mt-1 font-semibold ${light ? 'text-ink' : 'text-white'}`}>{cur.kind === 'work' ? 'Websites and apps we have built' : String(cur.title || '').replace(/\*/g, '')}</div>
        {(caption?.text || cur.text) && <p className={`mt-1 text-sm ${light ? 'text-muted' : 'text-white/60'}`}>{caption?.text || cur.text}</p>}
      </div>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1 sm:[&>*:first-child]:ml-auto sm:[&>*:last-child]:mr-auto">
        {list.map((c, n) => (
          <button key={c.start} type="button" onClick={() => play(c.start)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${n === curIdx && started ? (light ? 'bg-night text-white' : 'bg-white text-[#0a1430]') : light ? 'bg-card text-muted ring-1 ring-line hover:text-ink' : 'bg-white/[.07] text-white/70 ring-1 ring-white/10 hover:text-white'}`}>
            {c.kind !== 'logo' && <span className="font-mono text-[11px] opacity-60">{chapterNo(n)}</span>}{c.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The film on its own, for the top of the About page. Nothing when the film is switched off. */
export function AboutFilm({ className = '' }) {
  const { content } = useContent();
  const f = content.film || {};
  if (f.enabled === false || (!(f.chapters || []).length && !f.videoUrl)) return null;
  return <FilmPlayer className={className} light />;
}

/** About page section: a dark, cinematic band with the film. */
export function BrandFilm() {
  const { content } = useContent();
  const f = content.film || {};
  if (f.enabled === false || !(f.chapters || []).length) return null;
  return (
    <section className="relative overflow-hidden bg-[#050916] py-24 text-white lg:py-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_0%,rgba(31,107,255,.35),transparent_70%)]" />
      <Container className="relative">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          {f.eyebrow && <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1 text-sm font-medium text-sky-300"><span className="size-1.5 rounded-full bg-sky-300" />{f.eyebrow}</div>}
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl"><Title text={f.title || 'This is *Q1 Solution*'} /></h2>
          {f.subtitle && <p className="mt-5 text-lg text-white/60">{f.subtitle}</p>}
        </div>
        <FilmPlayer className="mx-auto max-w-[1120px]" />
        <div className="mt-10 flex flex-wrap justify-center gap-3"><Button to="/portfolio" icon="arrow">See our work</Button><Button to="/contact" variant="glass">Talk to us</Button></div>
      </Container>
    </section>
  );
}
