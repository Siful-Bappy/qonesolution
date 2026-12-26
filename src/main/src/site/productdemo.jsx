// Live product demos: a Baccarat table that deals real hands, and the Q ERP data flow.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { Container, SectionHead } from './ui.jsx';
import { Scaled } from './mocks.jsx';

/* ====================================================================== Baccarat rules */
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['s', 'h', 'd', 'c'];
const SUIT = { s: '♠', h: '♥', d: '♦', c: '♣' };
const val = (c) => (c.r === 'A' ? 1 : ['10', 'J', 'Q', 'K'].includes(c.r) ? 0 : Number(c.r));
const total = (cards) => cards.reduce((t, c) => t + val(c), 0) % 10;

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An 8-deck shoe, shuffled with a fixed seed so the demo is the same for everyone. */
function makeShoe(seed) {
  const r = rng(seed);
  const cards = [];
  for (let d = 0; d < 8; d++) for (const s of SUITS) for (const rk of RANKS) cards.push({ r: rk, s });
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
  return cards;
}

/** Banker's third-card rule when the Player drew a third card. */
function bankerDraws(b, p3) {
  if (b <= 2) return true;
  if (b === 3) return p3 !== 8;
  if (b === 4) return p3 >= 2 && p3 <= 7;
  if (b === 5) return p3 >= 4 && p3 <= 7;
  if (b === 6) return p3 === 6 || p3 === 7;
  return false;
}

/** Plays one hand and returns every step with a plain-English note. */
function playHand(draw) {
  const P = [], B = [];
  const steps = [{ type: 'bet', phase: 0, note: 'Bets are placed on Player, Banker or Tie.' }];
  const deal = (side, phase, note) => { (side === 'P' ? P : B).push(draw()); steps.push({ type: 'card', side, idx: (side === 'P' ? P : B).length - 1, phase, note }); };
  deal('P', 1, 'First card to the Player.'); deal('B', 1, 'First card to the Banker.');
  deal('P', 1, 'Second card to the Player.'); deal('B', 1, 'Second card to the Banker.');
  let p = total(P), b = total(B);
  const natural = p >= 8 || b >= 8;
  if (natural) {
    steps.push({ type: 'check', phase: 2, note: `Natural ${Math.max(p, b)}! With an 8 or 9 on two cards, nobody draws.` });
  } else {
    let p3 = null;
    if (p <= 5) {
      deal('P', 2, `Player has ${p} (0–5), so the Player draws a third card.`);
      p3 = val(P[2]); p = total(P);
    } else steps.push({ type: 'check', phase: 2, note: `Player has ${p} (6–7) and stands.` });
    const bDraw = p3 === null ? b <= 5 : bankerDraws(b, p3);
    if (bDraw) deal('B', 2, p3 === null ? `Banker has ${b} (0–5), so the Banker draws.` : `Banker has ${b} and the Player’s third card is ${p3}, so the Banker draws.`);
    else steps.push({ type: 'check', phase: 2, note: p3 === null ? `Banker has ${b} and stands.` : `Banker has ${b}; with a Player third card of ${p3}, the Banker stands.` });
    b = total(B);
  }
  const winner = p > b ? 'P' : b > p ? 'B' : 'T';
  steps.push({ type: 'result', phase: 3, note: winner === 'T' ? `Tie at ${p}! Tie bets pay 8 to 1; Player and Banker bets are returned.` : `${winner === 'P' ? 'Player' : 'Banker'} wins, ${Math.max(p, b)} against ${Math.min(p, b)}.` });
  steps.push({ type: 'road', phase: 4, note: 'The result is added to the Big Road and the statistics.' });
  return { P, B, p, b, winner, natural, steps };
}

const PHASES = [
  ['Place bets', 'Players choose Player, Banker or Tie and place chips.'],
  ['Deal 2 + 2', 'Cards alternate: Player, Banker, Player, Banker.'],
  ['Third-card rule', 'Fixed rules decide automatically whether a third card is drawn.'],
  ['Result & payout', 'Closest to 9 wins. Banker pays 0.95:1, Player 1:1, Tie 8:1.'],
  ['Roadmap & stats', 'Big Road, bead plate and statistics update for every hand.'],
];
const NAME = { P: 'Player', B: 'Banker', T: 'Tie' };
const PAY = { P: 1, B: 0.95, T: 8 };

function Card({ c, show }) {
  const red = c.s === 'h' || c.s === 'd';
  return (
    <div className="bac-card relative h-[104px] w-[74px] [perspective:600px]">
      <div className={`bac-flip absolute inset-0 rounded-lg [transform-style:preserve-3d] ${show ? 'bac-in' : ''}`}>
        <div className="absolute inset-0 rounded-lg bg-white shadow-[0_10px_22px_rgba(0,0,0,.4)] ring-1 ring-black/10 [backface-visibility:hidden]">
          <span className={`absolute left-1.5 top-1 text-[17px] font-bold leading-[1.05] ${red ? 'text-red-600' : 'text-[#111]'}`}>{c.r}<br />{SUIT[c.s]}</span>
          <span className={`absolute inset-0 grid place-items-center text-[40px] ${red ? 'text-red-600' : 'text-[#111]'}`}>{SUIT[c.s]}</span>
          <span className={`absolute bottom-1 right-1.5 rotate-180 text-[17px] font-bold leading-[1.05] ${red ? 'text-red-600' : 'text-[#111]'}`}>{c.r}<br />{SUIT[c.s]}</span>
        </div>
        <div className="absolute inset-0 rounded-lg bg-[repeating-linear-gradient(45deg,#7f1d1d,#7f1d1d_6px,#991b1b_6px,#991b1b_12px)] shadow-lg ring-4 ring-inset ring-white [backface-visibility:hidden] [transform:rotateY(180deg)]" />
      </div>
    </div>
  );
}

function ChipToken({ v, c, className = '' }) {
  return <span className={`grid size-11 place-items-center rounded-full border-[4px] border-dashed border-white/80 text-[12px] font-black text-white shadow-[0_4px_10px_rgba(0,0,0,.4)] ${c} ${className}`}>{v}</span>;
}

function Road({ results }) {
  // Big Road: a new column whenever the winner changes; ties are marked on the last circle.
  const cols = [];
  for (const r of results) {
    if (r === 'T') { if (cols.length) { const col = cols[cols.length - 1]; col[col.length - 1].t += 1; } continue; }
    const last = cols[cols.length - 1];
    if (last && last[0].r === r && last.length < 6) last.push({ r, t: 0 });
    else cols.push([{ r, t: 0 }]);
  }
  const shown = cols.slice(-12);
  return (
    <div className="grid h-[150px] grid-flow-col grid-cols-[repeat(12,1fr)] grid-rows-6 gap-[3px] rounded-lg bg-white p-1.5">
      {Array.from({ length: 12 }).map((_, ci) => Array.from({ length: 6 }).map((__, ri) => {
        const cell = shown[ci]?.[ri];
        return (
          <span key={`${ci}-${ri}`} className="relative grid place-items-center rounded-full" style={{ gridColumn: ci + 1, gridRow: ri + 1 }}>
            {cell && <span className={`bac-pop relative size-full rounded-full border-[3px] ${cell.r === 'B' ? 'border-red-500' : 'border-blue-500'}`}>{cell.t > 0 && <span className="absolute left-1/2 top-1/2 h-[3px] w-[130%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-emerald-500" />}</span>}
          </span>
        );
      }))}
    </div>
  );
}

/* ====================================================================== Baccarat demo */
export function BaccaratDemo() {
  const shoe = useRef({ cards: makeShoe(20260101), pos: 0 });
  const draw = () => {
    const s = shoe.current;
    if (s.pos > s.cards.length - 12) { s.cards = makeShoe(s.pos + 7); s.pos = 0; }
    return s.cards[s.pos++];
  };
  const [hand, setHand] = useState(() => playHand(draw));
  const [step, setStep] = useState(0);
  const [results, setResults] = useState(['B', 'P', 'P', 'B', 'B', 'T', 'B', 'P', 'B', 'B', 'P', 'P', 'P', 'B']);
  const [balance, setBalance] = useState(10000);
  const [bet, setBet] = useState('B');
  const [nextBet, setNextBet] = useState(null);
  const [playing, setPlaying] = useState(true);
  const [win, setWin] = useState(null);
  const [inView, setInView] = useState(false);
  const ref = useRef(null);
  const AUTO = ['B', 'P', 'B', 'T', 'P', 'B'];
  const handNo = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const s = hand.steps[step];
  useEffect(() => {
    if (!playing || !inView) return;
    const last = step >= hand.steps.length - 1;
    const wait = last ? 2600 : s.type === 'result' ? 1500 : s.type === 'bet' ? 1200 : s.type === 'check' ? 1700 : 900;
    const t = setTimeout(() => {
      if (!last) {
        const ns = hand.steps[step + 1];
        if (ns.type === 'result') {
          const stake = 100;
          const won = hand.winner === bet ? Math.round(stake * PAY[bet]) : hand.winner === 'T' && bet !== 'T' ? 0 : -stake;
          setWin(won); setBalance((x) => x + won);
        }
        if (ns.type === 'road') setResults((r) => [...r, hand.winner].slice(-60));
        setStep(step + 1);
      } else {
        handNo.current += 1;
        setBet(nextBet || AUTO[handNo.current % AUTO.length]); setNextBet(null);
        setWin(null); setHand(playHand(draw)); setStep(0);
      }
    }, wait);
    return () => clearTimeout(t);
  }, [step, hand, playing, inView, bet, nextBet]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cards visible so far.
  const seen = { P: 0, B: 0 };
  hand.steps.slice(0, step + 1).forEach((x) => { if (x.type === 'card') seen[x.side] = x.idx + 1; });
  const pT = total(hand.P.slice(0, seen.P));
  const bT = total(hand.B.slice(0, seen.B));
  const done = s.type === 'result' || s.type === 'road';
  const counts = useMemo(() => ({ B: results.filter((r) => r === 'B').length, P: results.filter((r) => r === 'P').length, T: results.filter((r) => r === 'T').length }), [results]);

  const zone = (k, label, odds, cls) => (
    <button type="button" onClick={() => setNextBet(k)} className={`relative flex h-[78px] flex-col items-center justify-center rounded-2xl border-2 transition ${cls} ${done && hand.winner === k ? 'bac-win' : ''}`}>
      <b className="text-[17px] tracking-[.15em]">{label}</b><span className="text-[12px] text-white/60">pays {odds}</span>
      {bet === k && <span className="bac-chip absolute -top-5 right-4"><ChipToken v="100" c={k === 'B' ? 'bg-red-600' : k === 'P' ? 'bg-blue-600' : 'bg-emerald-600'} /></span>}
      {nextBet === k && nextBet !== bet && <span className="absolute -bottom-2 rounded-full bg-amber-400 px-2 text-[10px] font-bold text-black">next hand</span>}
    </button>
  );

  return (
    <div ref={ref} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="overflow-hidden rounded-[28px] ring-1 ring-line shadow-soft">
        <div className="aspect-[16/10]">
          <Scaled fixedW={900}>
            <div className="flex h-full w-full flex-col bg-[#06140e] text-white">
              <div className="flex items-center gap-3 border-b border-white/10 bg-black/40 px-5 py-3 text-[14px]">
                <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-600 text-[14px] font-black text-black">Q</span>
                <b className="text-[16px]">Q Baccarat</b><span className="text-white/50">Table 07 · Demo coins</span>
                <span className="flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold"><span className="size-1.5 animate-pulse rounded-full bg-white" />LIVE</span>
                <span className="ml-auto text-white/60">Hand #{1042 + handNo.current}</span>
                <span className="rounded-full bg-white/10 px-3 py-1">Balance <b className="text-amber-300 tabular-nums">{balance.toLocaleString()}</b></span>
              </div>
              <div className="relative flex flex-1 flex-col items-center justify-between bg-[radial-gradient(ellipse_at_50%_15%,#1f8a55,#0d4a2d_55%,#06261a)] px-8 pb-6 pt-5">
                <div className="text-[12px] uppercase tracking-[.35em] text-amber-200/60">Banker pays 0.95 to 1 · Tie pays 8 to 1</div>
                <div className="flex w-full items-start justify-center gap-16">
                  {[['P', 'PLAYER', hand.P, seen.P, pT, 'bg-blue-600'], ['B', 'BANKER', hand.B, seen.B, bT, 'bg-red-600']].map(([k, label, cards, n, t, c]) => (
                    <div key={k} className="flex flex-col items-center gap-3">
                      <span className={`flex items-center gap-2 rounded-full ${c} px-4 py-1 text-[14px] font-bold tracking-wider ${done && hand.winner === k ? 'ring-4 ring-amber-300' : ''}`}>{label}<span className="grid min-w-7 place-items-center rounded-full bg-white px-1.5 text-[15px] text-[#111]">{n ? t : '–'}</span></span>
                      <div className="flex h-[112px] gap-2">
                        {cards.map((cd, i) => i < n && <div key={`${handNo.current}-${i}`} className={`bac-deal ${i === 2 ? 'bac-side' : ''}`}><Card c={cd} show /></div>)}
                        {n === 0 && [0, 1].map((i) => <div key={i} className="h-[104px] w-[74px] rounded-lg border-2 border-dashed border-white/15" />)}
                      </div>
                    </div>
                  ))}
                </div>
                {done && <div className="bac-pop absolute left-1/2 top-[45%] -translate-x-1/2 rounded-2xl bg-black/70 px-6 py-3 text-center shadow-2xl ring-1 ring-amber-300/40 backdrop-blur"><div className="text-[13px] uppercase tracking-[.25em] text-amber-200">{hand.natural ? 'Natural' : 'Result'}</div><div className="text-[30px] font-bold">{hand.winner === 'T' ? 'TIE' : `${NAME[hand.winner].toUpperCase()} WINS`}</div>{win !== null && <div className={`text-[16px] font-semibold ${win > 0 ? 'text-emerald-300' : win < 0 ? 'text-red-300' : 'text-white/70'}`}>{win > 0 ? `+${win}` : win < 0 ? win : 'Bet returned'} on {NAME[bet]}</div>}</div>}
                <div className="grid w-full max-w-[640px] grid-cols-[1fr_.75fr_1fr] gap-3">
                  {zone('P', 'PLAYER', '1 : 1', 'border-blue-400/60 bg-blue-500/15')}
                  {zone('T', 'TIE', '8 : 1', 'border-emerald-300/60 bg-emerald-400/10')}
                  {zone('B', 'BANKER', '0.95 : 1', 'border-red-400/70 bg-red-500/20')}
                </div>
              </div>
            </div>
          </Scaled>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-line bg-card px-5 py-3 text-sm">
          <button type="button" onClick={() => setPlaying((p) => !p)} className="inline-flex items-center gap-1.5 rounded-full bg-night px-4 py-2 font-semibold text-white">{playing ? 'Pause' : 'Play'}</button>
          <span className="text-muted">Tap Player, Tie or Banker on the table to choose the next bet. Demo coins only.</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-[24px] bg-card p-5 ring-1 ring-line">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">How a hand works</div>
          <ol className="mt-3 space-y-1.5">
            {PHASES.map(([t], i) => {
              const on = s.phase === i;
              const past = s.phase > i;
              return (
                <li key={t} className={`rounded-xl p-2.5 transition ${on ? 'bg-tint ring-1 ring-primary/20' : ''}`}>
                  <div className="flex items-center gap-2.5"><span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${on ? 'bg-brand text-white' : past ? 'bg-emerald-500 text-white' : 'bg-paper text-muted ring-1 ring-line'}`}>{past ? '✓' : i + 1}</span><span className={`text-sm font-semibold ${on ? '' : 'text-ink/70'}`}>{t}</span></div>
                  {on && <p className="mt-1.5 pl-[34px] text-[13px] leading-snug text-muted">{s.note}</p>}
                </li>
              );
            })}
          </ol>
        </div>
        <div className="rounded-[24px] bg-night p-4 text-white">
          <div className="mb-2 flex items-center justify-between text-sm"><b>Big Road</b><span className="text-white/50">{results.length} hands</span></div>
          <Road results={results} />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
            {[['Banker', counts.B, 'text-red-400'], ['Player', counts.P, 'text-blue-400'], ['Tie', counts.T, 'text-emerald-400']].map(([t, n, c]) => <div key={t} className="rounded-lg bg-white/5 py-1.5"><b className={`block text-lg ${c}`}>{n}</b><span className="text-white/50">{t}</span></div>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ====================================================================== ERP flow demo */
const FLOW = [
  ['cart', 'POS sale', 'Counter 2 sells 3 × Napa Extra', (n) => `Sale #${5120 + n} · ৳${(360 + n * 15).toLocaleString()}`],
  ['database', 'Stock', 'Branch stock drops and reorder level is checked', (n) => `Napa Extra: ${148 - n * 3} left`],
  ['file', 'Invoice', 'Invoice created and sent by SMS / email', (n) => `INV-${88420 + n} sent`],
  ['chart', 'Accounts', 'Sales, VAT and cash posted to the ledger', (n) => `Cash +৳${(360 + n * 15).toLocaleString()}`],
  ['layout', 'Dashboard', 'Owner sees it live, from any branch', (n) => `Today ৳${(48200 + n * 375).toLocaleString()}`],
];

export function ErpFlowDemo() {
  const [k, setK] = useState(0);
  const [n, setN] = useState(0);
  const [log, setLog] = useState([]);
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => {
      setLog((l) => [{ id: `${n}-${k}`, icon: FLOW[k][0], text: FLOW[k][3](n), at: FLOW[k][1] }, ...l].slice(0, 6));
      if (k === FLOW.length - 1) { setK(0); setN((x) => x + 1); } else setK(k + 1);
    }, 1300);
    return () => clearTimeout(t);
  }, [k, n, inView]);
  return (
    <div ref={ref} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-[28px] bg-night p-6 text-white sm:p-8">
        <div className="flex items-center justify-between text-sm"><b>One sale, everywhere at once</b><span className="flex items-center gap-1.5 text-emerald-300"><span className="size-2 animate-pulse rounded-full bg-emerald-400" />live</span></div>
        <div className="relative mt-8 grid gap-3 sm:grid-cols-5">
          <div className="absolute left-[10%] right-[10%] top-7 hidden h-0.5 bg-white/10 sm:block"><div className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-700" style={{ width: `${(k / (FLOW.length - 1)) * 100}%` }} /></div>
          {FLOW.map(([ic, t, d, v], i) => {
            const on = i === k, past = i < k;
            return (
              <div key={t} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                <span className={`relative z-10 grid size-14 shrink-0 place-items-center rounded-2xl transition duration-500 ${on ? 'scale-110 bg-brand shadow-brand' : past ? 'bg-white/15' : 'bg-white/5 ring-1 ring-white/10'}`}><Icon name={ic} className="size-6" />{on && <span className="absolute inset-0 animate-ping rounded-2xl bg-primary/40" />}</span>
                <div className="sm:mt-3">
                  <div className="font-semibold">{t}</div>
                  <div className="mt-0.5 text-xs leading-snug text-white/50">{d}</div>
                  <div className={`mt-2 inline-block rounded-full px-2.5 py-1 font-mono text-[11px] transition ${on || past ? 'bg-white/10 text-sky-200' : 'text-white/20'}`}>{v(past || on ? n : Math.max(0, n - 1))}</div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-8 border-t border-white/10 pt-5 text-sm text-white/60">No double entry, no end-of-day spreadsheets: every module updates the others the moment something happens.</p>
      </div>
      <div className="rounded-[24px] bg-card p-5 ring-1 ring-line">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Activity</div>
        <ul className="mt-3 space-y-2">
          {log.map((l) => <li key={l.id} className="fade-in flex items-center gap-3 rounded-xl bg-paper p-2.5 text-sm ring-1 ring-line"><span className="grid size-8 place-items-center rounded-lg bg-tint text-primary"><Icon name={l.icon} className="size-4" /></span><div className="min-w-0"><div className="truncate font-medium">{l.text}</div><div className="text-xs text-muted">{l.at} · just now</div></div></li>)}
          {!log.length && <li className="text-sm text-muted">Waiting for the first sale…</li>}
        </ul>
      </div>
    </div>
  );
}

export const DEMOS = { baccarat: BaccaratDemo, 'erp-flow': ErpFlowDemo };

/** "See how it works" section for a product page. */
export function ProductDemo({ product }) {
  const D = DEMOS[product.demo];
  if (!D) return null;
  return (
    <section className="bg-paper py-24">
      <Container>
        <SectionHead eyebrow={product.demoEyebrow || 'Live demo'} title={product.demoTitle || `See *${product.name}* in action`} subtitle={product.demoText} />
        <D />
      </Container>
    </section>
  );
}
