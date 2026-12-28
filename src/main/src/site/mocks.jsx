import { useLayoutEffect, useRef, useState } from 'react';
// Illustrated UI screens. Used for case studies, portfolio and products until real screenshots are uploaded.
// Each mock fills its parent; give the parent a size (e.g. aspect-[16/10]).
import { Icon } from '../lib/icons.jsx';
import { WEB_MOCKS } from './webmocks.jsx';

const Bar = ({ w = '100%', c = 'bg-black/10', h = 'h-1.5' }) => <div className={`${h} rounded-full ${c}`} style={{ width: w }} />;

/* ---------- OLD: a crowded page inbox, nobody replying ---------- */
function InboxOld() {
  const rows = [
    ['Rahim', 'Price koto? L size ache?', '6h', 3], ['Nusrat', 'Hello?? anyone there', '5h', 5], ['Customer', 'Delivery charge?', '5h', 1],
    ['Tanvir', 'Blue ta available?', '4h', 2], ['Mitu', 'COD hobe?', '4h', 1], ['Arif', 'Reply den please', '3h', 4], ['Sadia', 'Order korte chai', '2h', 2],
  ];
  return (
    <div className="flex h-full w-full bg-[#f0f2f5] font-[Arial,sans-serif] text-[10px] text-[#333]">
      <div className="w-[42%] border-r border-[#ccc] bg-white">
        <div className="flex items-center justify-between border-b border-[#ddd] bg-[#4267b2] px-2 py-1.5 text-white"><b>Page Inbox</b><span className="rounded bg-red-600 px-1.5">47</span></div>
        {rows.map(([n, m, t, c]) => (
          <div key={n} className="flex items-center gap-1.5 border-b border-[#eee] px-2 py-1.5">
            <span className="size-5 shrink-0 rounded-full bg-[#ccd0d5]" />
            <div className="min-w-0 flex-1"><div className="font-bold">{n}</div><div className="truncate text-[#666]">{m}</div></div>
            <div className="text-right"><div className="text-[#999]">{t}</div><span className="rounded-full bg-red-600 px-1 text-[8px] text-white">{c}</span></div>
          </div>
        ))}
      </div>
      <div className="flex flex-1 flex-col">
        <div className="border-b border-[#ddd] bg-white px-2 py-1.5 font-bold">Nusrat</div>
        <div className="flex-1 space-y-1.5 p-2">
          {['Assalamu alaikum', 'Ei dress tar price koto?', 'Hello??', 'Anyone there?'].map((m) => <div key={m} className="w-fit rounded-lg bg-white px-2 py-1 shadow-sm">{m}</div>)}
          <div className="pt-1 text-center text-[9px] text-[#999]">Seen · 5 hours ago</div>
          <div className="mx-auto w-fit rounded bg-[#fff3cd] px-2 py-1 text-[9px] text-[#856404]">⚠ 32 chats waiting for a reply</div>
        </div>
        <div className="m-2 rounded border border-[#ccc] bg-white px-2 py-1 text-[#aaa]">Type a message…</div>
      </div>
    </div>
  );
}

/* ---------- NEW: AI agent inbox ---------- */
function InboxAi() {
  return (
    <div className="flex h-full w-full bg-[#070b1d] text-[10px] text-white">
      <div className="w-[38%] border-r border-white/10 p-2">
        <div className="mb-2 flex items-center gap-1.5"><span className="grid size-5 place-items-center rounded-md bg-brand"><Icon name="bot" className="size-3" /></span><b>AI Inbox</b><span className="ml-auto rounded-full bg-emerald-400/15 px-1.5 text-[8px] text-emerald-300">● live</span></div>
        {[['Nusrat', 'Order #4821 confirmed ✓', 'AI · 4s'], ['Rahim', 'L size in stock, ৳1,450', 'AI · 2s'], ['Tanvir', 'Blue available, sent photos', 'AI · 3s'], ['Arif', 'Return request', 'Staff']].map(([n, m, t], i) => (
          <div key={n} className={`mb-1 rounded-lg p-1.5 ${i === 0 ? 'bg-white/10' : ''}`}>
            <div className="flex justify-between"><b>{n}</b><span className={t === 'Staff' ? 'text-amber-300' : 'text-emerald-300'}>{t}</span></div>
            <div className="truncate text-white/50">{m}</div>
          </div>
        ))}
        <div className="mt-2 grid grid-cols-2 gap-1">
          <div className="rounded-lg bg-white/5 p-1.5"><div className="text-[13px] font-bold">1,284</div><div className="text-[8px] text-white/50">chats today</div></div>
          <div className="rounded-lg bg-white/5 p-1.5"><div className="text-[13px] font-bold text-sky-300">68%</div><div className="text-[8px] text-white/50">solved by AI</div></div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-2">
        <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5"><b>Nusrat</b><span className="text-white/40">WhatsApp</span></div>
        <div className="flex-1 space-y-1.5">
          <div className="ml-auto w-fit max-w-[80%] rounded-xl rounded-tr-sm bg-white/10 px-2 py-1">Ei dress tar price koto? M size</div>
          <div className="w-fit max-w-[85%] rounded-xl rounded-tl-sm bg-brand px-2 py-1">৳1,450, M size in stock 🙂 Free delivery in Dhaka. Shall I place the order?</div>
          <div className="ml-auto w-fit rounded-xl rounded-tr-sm bg-white/10 px-2 py-1">Yes, COD</div>
          <div className="w-fit rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-2 py-1.5">
            <div className="font-bold text-emerald-300">✓ Order #4821 confirmed</div>
            <div className="text-white/60">Delivery tomorrow before 6pm</div>
          </div>
        </div>
        <div className="mt-1 flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1 text-white/40"><Icon name="sparkles" className="size-3 text-sky-300" />AI is handling this chat</div>
      </div>
    </div>
  );
}

/* ---------- OLD: spreadsheet ---------- */
function SheetOld() {
  const head = ['Item', 'Batch', 'Qty', 'Expiry', 'Branch'];
  const rows = [['Napa 500', 'B-221', '340', '03/25', 'Mirpur'], ['Seclo 20', 'S-118', '12', '01/25', 'Uttara'], ['Ace Plus', 'A-090', '0', '—', 'Mirpur'], ['Fexo 120', 'F-332', '85', '02/25', 'Banani'], ['Monas 10', 'M-201', '230', '??', 'Uttara'], ['Napa Extra', 'B-245', '19', '12/24', 'Gulshan'], ['Losectil', 'L-077', '150', '06/25', 'Mirpur']];
  return (
    <div className="flex h-full w-full flex-col bg-white font-[Arial,sans-serif] text-[10px] text-[#222]">
      <div className="flex items-center gap-2 bg-[#217346] px-2 py-1 text-white"><b>X</b><span>Stock_final_v3 (2).xlsx</span><span className="ml-auto text-white/70">Read-only</span></div>
      <div className="flex gap-3 border-b border-[#ddd] bg-[#f3f3f3] px-2 py-0.5 text-[#555]"><span>File</span><span>Home</span><span>Insert</span><span>Data</span></div>
      <div className="flex-1 overflow-hidden">
        <div className="grid grid-cols-[18px_repeat(5,1fr)] border-b border-[#ccc] bg-[#efefef] text-center text-[#666]"><span /> {['A', 'B', 'C', 'D', 'E'].map((c) => <span key={c} className="border-l border-[#ccc]">{c}</span>)}</div>
        {[head, ...rows].map((r, i) => (
          <div key={i} className={`grid grid-cols-[18px_repeat(5,1fr)] border-b border-[#e3e3e3] ${i === 0 ? 'font-bold bg-[#fafafa]' : ''}`}>
            <span className="bg-[#efefef] text-center text-[#666]">{i + 1}</span>
            {r.map((c, j) => <span key={j} className={`truncate border-l border-[#e3e3e3] px-1 py-0.5 ${c === '0' || c === '12/24' ? 'bg-[#ffc7ce] text-[#9c0006]' : c === '??' ? 'bg-[#ffeb9c]' : ''}`}>{c}</span>)}
          </div>
        ))}
      </div>
      <div className="flex gap-1 border-t border-[#ccc] bg-[#f3f3f3] px-2 py-0.5 text-[9px]">{['Mirpur', 'Uttara', 'Banani', 'Gulshan', '+8 more'].map((t, i) => <span key={t} className={`rounded-t px-1.5 ${i === 0 ? 'bg-white font-bold' : 'text-[#666]'}`}>{t}</span>)}</div>
    </div>
  );
}

/* ---------- NEW: ERP dashboard ---------- */
function Erp() {
  return (
    <div className="flex h-full w-full bg-[#f5f7fd] text-[10px] text-ink">
      <div className="w-[17%] bg-ink p-2 text-white/70">
        <div className="mb-3 flex items-center gap-1 font-bold text-white"><span className="size-3 rounded bg-brand" />Q1 ERP</div>
        {['Dashboard', 'Stock', 'POS', 'Purchase', 'Accounts', 'Reports'].map((m, i) => <div key={m} className={`mb-1 rounded px-1.5 py-1 ${i === 0 ? 'bg-white/10 text-white' : ''}`}>{m}</div>)}
      </div>
      <div className="flex-1 p-2.5">
        <div className="mb-2 flex items-center justify-between"><b className="text-[12px]">Today · All branches</b><span className="rounded-full bg-white px-2 py-0.5 shadow-sm">12 branches</span></div>
        <div className="mb-2 grid grid-cols-4 gap-1.5">
          {[['Sales', '৳4.8L', '+12%'], ['Orders', '1,326', '+8%'], ['Low stock', '14', ''], ['Expiring', '6', '30d']].map(([l, v, d]) => (
            <div key={l} className="rounded-lg bg-white p-1.5 shadow-sm"><div className="text-black/50">{l}</div><div className="text-[13px] font-bold">{v}</div>{d && <div className="text-[8px] text-emerald-600">{d}</div>}</div>
          ))}
        </div>
        <div className="grid grid-cols-[1.4fr_1fr] gap-1.5">
          <div className="rounded-lg bg-white p-2 shadow-sm">
            <div className="mb-1 font-semibold">Sales this week</div>
            <div className="flex h-16 items-end gap-1">{[45, 60, 40, 75, 65, 90, 80].map((h, i) => <div key={i} className="flex-1 rounded-t bg-brand" style={{ height: `${h}%`, opacity: 0.45 + i * 0.08 }} />)}</div>
          </div>
          <div className="rounded-lg bg-white p-2 shadow-sm">
            <div className="mb-1 font-semibold">Expiry alerts</div>
            {[['Napa Extra', '12d', 'bg-red-500'], ['Seclo 20', '28d', 'bg-amber-500'], ['Fexo 120', '55d', 'bg-amber-400']].map(([n, d, c]) => (
              <div key={n} className="flex items-center gap-1 py-0.5"><span className={`size-1.5 rounded-full ${c}`} />{n}<span className="ml-auto text-black/40">{d}</span></div>
            ))}
            <div className="mt-1 rounded bg-tint px-1 py-0.5 text-[8px] text-primary">Suggest transfer → Uttara</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- OLD: paper invoices typed by hand ---------- */
function InvoiceOld() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e9e4da] font-[Georgia,serif] text-[10px] text-[#333]">
      {[[-6, 8, 6], [4, 22, 14], [-2, 40, 4]].map(([r, l, t], i) => (
        <div key={i} className="absolute w-[46%] rounded-sm bg-[#fffdf7] p-2 shadow-md" style={{ transform: `rotate(${r}deg)`, left: `${l}%`, top: `${t}%` }}>
          <div className="mb-1 font-bold">INVOICE #{2280 + i}</div>
          <Bar w="70%" c="bg-black/15" /><div className="h-1" /><Bar w="50%" c="bg-black/10" />
          <div className="mt-2 space-y-1">{[1, 2, 3].map((k) => <div key={k} className="flex justify-between"><Bar w="55%" c="bg-black/10" /><Bar w="20%" c="bg-black/15" /></div>)}</div>
          <div className="mt-2 text-right font-bold">Tk. 48,500</div>
        </div>
      ))}
      <div className="absolute bottom-2 right-2 w-[44%] rounded bg-white p-2 font-sans shadow-lg">
        <div className="mb-1 font-bold text-[#555]">Accounts entry</div>
        <div className="rounded border border-[#ccc] px-1 py-0.5">Supplier: <span className="text-[#999]">typing…|</span></div>
        <div className="mt-1 text-[9px] text-red-600">⚠ 143 invoices pending</div>
      </div>
    </div>
  );
}

/* ---------- NEW: automation workflow ---------- */
function Workflow() {
  const nodes = [['mail', 'Invoice email', 'trigger'], ['file', 'AI reads PDF', 'Document AI'], ['check', 'Check totals', 'rules'], ['database', 'Post to accounts', 'Tally / ERP']];
  return (
    <div className="relative flex h-full w-full flex-col justify-center gap-2 bg-[#070b1d] p-3 text-[10px] text-white">
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:14px_14px]" />
      <div className="relative flex items-center justify-between"><b className="text-[12px]">Invoice automation</b><span className="rounded-full bg-emerald-400/15 px-2 text-emerald-300">● 1,204 runs this month</span></div>
      <div className="relative flex items-center gap-1.5">
        {nodes.map(([ic, t, s], i) => (
          <div key={t} className="flex flex-1 items-center gap-1.5">
            <div className="flex-1 rounded-xl border border-white/10 bg-white/5 p-2">
              <span className={`mb-1 grid size-6 place-items-center rounded-lg ${i === 1 ? 'bg-brand' : 'bg-white/10'}`}><Icon name={ic} className="size-3.5" /></span>
              <div className="font-semibold">{t}</div><div className="text-[8px] text-white/50">{s}</div>
            </div>
            {i < nodes.length - 1 && <Icon name="arrow" className="size-3 shrink-0 text-sky-300" />}
          </div>
        ))}
      </div>
      <div className="relative grid grid-cols-3 gap-1.5">
        {[['30h', 'saved / week'], ['99.2%', 'field accuracy'], ['2 min', 'per invoice → 6s']].map(([v, l]) => <div key={l} className="rounded-lg bg-white/5 p-1.5"><div className="text-[13px] font-bold text-sky-300">{v}</div><div className="text-[8px] text-white/50">{l}</div></div>)}
      </div>
    </div>
  );
}

/* ---------- Generic website ---------- */
function Site({ title = 'LearnHub' }) {
  return (
    <div className="flex h-full w-full flex-col bg-white text-[10px] text-ink">
      <div className="flex items-center justify-between px-3 py-2"><b className="text-[12px]">{title}</b><div className="flex gap-2 text-black/50"><span>Courses</span><span>Live</span><span>Pricing</span></div><span className="rounded-full bg-brand px-2 py-0.5 text-white">Join</span></div>
      <div className="grid flex-1 grid-cols-2 items-center gap-3 bg-tint px-3">
        <div><div className="text-[15px] font-bold leading-tight">Learn skills that<br /><span className="text-brand">get you hired</span></div><div className="mt-1.5 space-y-1"><Bar w="90%" /><Bar w="70%" /></div><span className="mt-2 inline-block rounded-full bg-ink px-2 py-0.5 text-white">Start free</span></div>
        <div className="grid grid-cols-2 gap-1.5">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/3] rounded-lg bg-white p-1 shadow-sm"><div className="h-[55%] rounded bg-brand" style={{ opacity: 0.25 + i * 0.18 }} /><div className="mt-1"><Bar w="80%" /></div></div>)}</div>
      </div>
    </div>
  );
}

/* ---------- Mobile app ---------- */
function Mobile() {
  return (
    <div className="flex h-full w-full items-center justify-center gap-4 bg-tint p-3 text-[9px]">
      {[0, 1].map((k) => (
        <div key={k} className="relative h-[92%] aspect-[9/18] overflow-hidden rounded-[18px] border-4 border-ink bg-white shadow-xl">
          {k === 0 ? (
            <>
              <div className="h-[45%] bg-[linear-gradient(135deg,#dbe7ff,#c9f1ff)] p-2"><div className="rounded-md bg-white/80 p-1 font-semibold">📍 Rider is 3 min away</div><div className="mx-auto mt-3 size-5 rounded-full border-4 border-primary bg-white" /></div>
              <div className="space-y-1 p-2"><b>Order #RD-2201</b><Bar w="80%" /><Bar w="60%" /><div className="mt-1 rounded-md bg-brand py-1 text-center text-white">Track live</div></div>
            </>
          ) : (
            <div className="space-y-1.5 p-2"><b className="text-[11px]">Today</b>{['Picked up', 'On the way', 'Delivered ✓'].map((t, i) => <div key={t} className="flex items-center gap-1.5 rounded-md bg-paper p-1"><span className={`size-2 rounded-full ${i < 2 ? 'bg-primary' : 'bg-emerald-500'}`} />{t}</div>)}<div className="rounded-md bg-ink p-1.5 text-white"><div className="text-white/60">Cash collected</div><b className="text-[12px]">৳18,450</b></div></div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------- Cloud monitoring ---------- */
function Cloud() {
  return (
    <div className="h-full w-full bg-[#070b1d] p-3 text-[10px] text-white">
      <div className="mb-2 flex items-center justify-between"><b className="text-[12px]">Infrastructure</b><span className="rounded-full bg-emerald-400/15 px-2 text-emerald-300">All systems operational</span></div>
      <div className="mb-2 grid grid-cols-3 gap-1.5">{[['99.98%', 'Uptime'], ['142ms', 'Avg response'], ['-35%', 'Monthly cost']].map(([v, l]) => <div key={l} className="rounded-lg bg-white/5 p-1.5"><div className="text-[13px] font-bold text-sky-300">{v}</div><div className="text-[8px] text-white/50">{l}</div></div>)}</div>
      <div className="rounded-lg bg-white/5 p-2">
        <div className="mb-1 text-white/60">Requests / min</div>
        <svg viewBox="0 0 200 50" className="h-14 w-full"><defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#38bdf8" stopOpacity=".5" /><stop offset="1" stopColor="#38bdf8" stopOpacity="0" /></linearGradient></defs><path d="M0 40 L20 32 L40 35 L60 22 L80 26 L100 15 L120 20 L140 10 L160 16 L180 8 L200 12 L200 50 L0 50Z" fill="url(#cg)" /><path d="M0 40 L20 32 L40 35 L60 22 L80 26 L100 15 L120 20 L140 10 L160 16 L180 8 L200 12" fill="none" stroke="#38bdf8" strokeWidth="1.5" /></svg>
      </div>
      <div className="mt-1.5 flex gap-1.5">{['api-1', 'api-2', 'db-main', 'cdn'].map((n) => <span key={n} className="flex items-center gap-1 rounded bg-white/5 px-1.5 py-0.5"><span className="size-1.5 rounded-full bg-emerald-400" />{n}</span>)}</div>
    </div>
  );
}


/* Baccarat table (Q Baccarat). Cards, bets and a Big Road scoreboard. */
const SUIT = { s: '♠', h: '♥', d: '♦', c: '♣' };
export function PlayingCard({ r, su, tilt = 0 }) {
  const red = su === 'h' || su === 'd';
  return (
    <div className="relative h-[58px] w-[42px] rounded-md bg-white shadow-[0_6px_14px_rgba(0,0,0,.35)] ring-1 ring-black/10" style={{ transform: `rotate(${tilt}deg)` }}>
      <span className={`absolute left-1 top-0.5 text-[11px] font-bold leading-none ${red ? 'text-red-600' : 'text-black'}`}>{r}<br />{SUIT[su]}</span>
      <span className={`absolute inset-0 grid place-items-center text-xl ${red ? 'text-red-600' : 'text-black'}`}>{SUIT[su]}</span>
    </div>
  );
}
export function Chip({ v, c }) {
  return <span className={`grid size-7 place-items-center rounded-full border-[3px] border-dashed border-white/70 text-[8px] font-bold text-white shadow ${c}`}>{v}</span>;
}
function Baccarat() {
  const road = ['B', 'B', 'P', 'B', 'T', 'P', 'P', 'B', 'B', 'B', 'P', 'B', 'P', 'P', 'B', 'B', 'P', 'B', 'B', 'P', 'T', 'B', 'P', 'P', 'B', 'B', 'B', 'P', 'B', 'P'];
  return (
    <div className="flex h-full w-full flex-col bg-[#071a12] text-[10px] text-white">
      <div className="flex items-center gap-2 border-b border-white/10 bg-black/40 px-3 py-2">
        <span className="grid size-5 place-items-center rounded bg-gradient-to-br from-amber-300 to-amber-600 text-[9px] font-black text-black">Q</span>
        <b className="text-[11px]">Q Baccarat</b><span className="text-white/50">· Table 07 · Speed</span>
        <span className="ml-2 flex items-center gap-1 rounded-full bg-red-600 px-1.5 py-0.5 text-[8px] font-bold"><span className="size-1.5 rounded-full bg-white" />LIVE</span>
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5">Balance <b className="text-amber-300">12,450</b></span>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="relative flex flex-1 flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_50%_20%,#1d7a4c,#0c3d26_60%,#072416)] px-4 py-3">
          <div className="absolute inset-x-8 top-3 text-center text-[9px] uppercase tracking-[.3em] text-amber-200/60">Banker pays 0.95 to 1 · Tie pays 8 to 1</div>
          <div className="mt-4 flex items-end gap-10">
            <div className="flex flex-col items-center gap-2">
              <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[9px] font-bold tracking-wider">PLAYER · 7</span>
              <div className="flex gap-1.5"><PlayingCard r="4" su="s" tilt={-4} /><PlayingCard r="3" su="h" tilt={3} /></div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[9px] font-bold tracking-wider ring-2 ring-amber-300">BANKER · 9 ✓</span>
              <div className="flex gap-1.5"><PlayingCard r="K" su="d" tilt={-3} /><PlayingCard r="9" su="c" tilt={2} /><PlayingCard r="A" su="h" tilt={6} /></div>
            </div>
          </div>
          <div className="grid w-full max-w-[420px] grid-cols-[1fr_.7fr_1fr] gap-2">
            {[['PLAYER', '1 : 1', 'border-blue-400/60 bg-blue-500/15', <Chip key="c" v="100" c="bg-blue-600" />], ['TIE', '8 : 1', 'border-emerald-300/60 bg-emerald-400/10', null], ['BANKER', '0.95 : 1', 'border-red-400/70 bg-red-500/20', <Chip key="c" v="500" c="bg-red-600" />]].map(([t, o, c, chip]) => (
              <div key={t} className={`relative flex h-14 flex-col items-center justify-center rounded-xl border ${c}`}>
                <b className="text-[11px] tracking-wider">{t}</b><span className="text-white/60">{o}</span>
                {chip && <span className="absolute -top-3 right-2">{chip}</span>}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {[['10', 'bg-slate-500'], ['50', 'bg-emerald-600'], ['100', 'bg-blue-600'], ['500', 'bg-red-600'], ['1K', 'bg-amber-500']].map(([v, c]) => <Chip key={v} v={v} c={c} />)}
            <span className="ml-2 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold text-black">Confirm bet</span>
          </div>
        </div>
        <div className="flex w-[34%] flex-col gap-2 border-l border-white/10 bg-black/30 p-2.5">
          <div className="flex items-center justify-between"><b>Big Road</b><span className="text-white/50">Shoe 3 · Hand 42</span></div>
          <div className="grid grid-cols-6 gap-1 rounded-lg bg-white p-1.5">
            {road.map((r, i) => <span key={i} className={`grid aspect-square place-items-center rounded-full border-2 text-[7px] font-bold ${r === 'B' ? 'border-red-500 text-red-500' : r === 'P' ? 'border-blue-500 text-blue-500' : 'border-emerald-500 text-emerald-600'}`}>{r}</span>)}
          </div>
          <div className="grid grid-cols-3 gap-1 text-center">
            {[['Banker', '16', 'text-red-400'], ['Player', '12', 'text-blue-400'], ['Tie', '2', 'text-emerald-400']].map(([t, n, c]) => <div key={t} className="rounded-md bg-white/5 py-1"><b className={`block text-[13px] ${c}`}>{n}</b><span className="text-white/50">{t}</span></div>)}
          </div>
          <div className="mt-auto rounded-lg bg-white/5 p-2 text-white/70"><span className="text-emerald-400">●</span> 1,284 players online</div>
        </div>
      </div>
    </div>
  );
}

export const MOCKS = {
  'inbox-old': InboxOld, 'inbox-ai': InboxAi, 'sheet-old': SheetOld, erp: Erp,
  'invoice-old': InvoiceOld, workflow: Workflow, site: Site, mobile: Mobile, cloud: Cloud, baccarat: Baccarat,
  ...WEB_MOCKS,
};
export const MOCK_NAMES = Object.keys(MOCKS);

/** Shows an uploaded image if there is one, otherwise the named mock screen. */
export function Screen({ image, mock, alt = '', className = '' }) {
  if (image) return <img src={image} alt={alt} loading="lazy" className={`h-full w-full object-cover object-top ${className}`} />;
  const M = MOCKS[mock] || Site;
  return <Scaled className={className} fixedW={M.designW}><M /></Scaled>;
}

/* ---------- portfolio previews ---------- */
// Free public screenshot service (WordPress mShots). The project's address is sent to it when the image loads.
export const shotUrl = (url) => `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=1280&h=800`;
export const isAbsUrl = (u) => /^https?:\/\//i.test(u || '');

/** The picture for a portfolio project, chosen by its "preview" setting in the dashboard:
 *  image = cover image, shot = automatic screenshot of the live link, live = the website itself, mock = illustration.
 *  Empty = cover image if there is one, otherwise the illustration. */
export function ProjectScreen({ project: p, alt, className = '' }) {
  const mode = p.preview || '';
  const [failed, setFailed] = useState(false);
  if (mode === 'live' && p.url) return <LiveFrame src={p.url} title={alt || p.title} className={className} />;
  if (mode === 'shot' && p.url && !failed) {
    if (!isAbsUrl(p.url)) return <LiveFrame src={p.url} title={alt || p.title} className={className} />;
    return <img src={shotUrl(p.url)} alt={alt || p.title || ''} loading="lazy" onError={() => setFailed(true)} className={`h-full w-full bg-white object-cover object-top ${className}`} />;
  }
  if (mode === 'mock') return <Screen mock={p.mock} alt={alt || p.title} className={className} />;
  return <Screen image={p.image} mock={p.mock} alt={alt || p.title} className={className} />;
}

/** A website shown inside the frame at desktop width (1280px) and scaled to fit. Clicks go to the card, not the site. */
export function LiveFrame({ src, title = '', className = '' }) {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => { setW(el.clientWidth); setH(el.clientHeight); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = w ? w / 1280 : 1;
  return (
    <div ref={ref} className={`relative h-full w-full overflow-hidden bg-white ${className}`}>
      {w > 0 && (
        <iframe src={src} title={title} loading="lazy" tabIndex={-1} aria-hidden="true" sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0" style={{ width: 1280, height: h / scale, transform: `scale(${scale})` }} />
      )}
    </div>
  );
}

/** Renders a mock at a capped design width and scales it to fill its box, so big frames are not left half empty. */
const DESIGN_W = 720;
export function Scaled({ children, className = '', fixedW }) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Natural size between 380px and 720px wide; scaled down below, scaled up above.
  const designW = fixedW || (box?.w ? Math.min(Math.max(box.w, 380), DESIGN_W) : DESIGN_W);
  const scale = box?.w ? box.w / designW : 1;
  return (
    <div ref={ref} className={`theme-light relative h-full w-full overflow-hidden ${className}`}>
      {box?.w > 0 && (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: designW, height: box.h / scale, transform: `scale(${scale})` }}>
          {children}
        </div>
      )}
    </div>
  );
}

/** Browser window frame with an address bar. */
export function BrowserFrame({ url, children, className = '', dark }) {
  return (
    <div className={`overflow-hidden rounded-2xl border ${dark ? 'border-white/10 bg-[#0d1226]' : 'theme-light border-line bg-white'} shadow-soft ${className}`}>
      <div className={`flex items-center gap-1.5 border-b px-3 py-2 ${dark ? 'border-white/10' : 'border-line bg-paper/70'}`}>
        <span className="size-2 rounded-full bg-black/15" /><span className="size-2 rounded-full bg-black/15" /><span className="size-2 rounded-full bg-black/15" />
        {url && <span className={`mx-auto flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono text-[10px] ${dark ? 'bg-white/10 text-white/60' : 'bg-white text-muted ring-1 ring-line'}`}><span className="size-1.5 rounded-full bg-emerald-500" />{url}</span>}
      </div>
      {children}
    </div>
  );
}
