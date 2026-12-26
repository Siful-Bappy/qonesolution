// Premium business card for Q1 Solution: front (brand) and back (contact), print-ready.
//
// Version 2: sky-blue front with the three offices (Seoul, Dhaka, Narayanganj), same white back.
// Same steps as build-card.mjs, but step 3 is: conda run -n venv_qonesolution node build-card-sky.mjs
// (it writes to this folder only; copy the files into versions/ to keep them).
//
// Writes: q1-card-print.pdf (2 pages, 95×57 mm = 89×51 mm card + 3 mm bleed each side, vector text),
//         q1-card-front.png / q1-card-back.png (600 dpi, with bleed) and q1-card-preview.jpg (both sides on a desk).
// Print on 450–600 gsm white stock, full-colour front with soft-touch lamination, white back;
// optional spot UV on the front logo.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../src/main');
const require = createRequire(path.join(site, 'package.json'));
const puppeteer = require('puppeteer-core');
const c = JSON.parse(readFileSync(path.join(here, 'card.json'), 'utf8'));
const logo = readFileSync(path.join(site, 'public/brand/logo.svg'), 'utf8').replace(/<\?xml[^>]*>/, '').replace(/<title>.*?<\/title>/, '');
const qr = `<img src="data:image/png;base64,${readFileSync(path.join(here, 'qr.png')).toString('base64')}" alt="" style="display:block;width:100%;height:100%;image-rendering:pixelated">`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const icon = {
  phone: '<path d="M5 3h3l1.5 4-2 1.2a10 10 0 0 0 5.3 5.3L14 11.5l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const ico = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon[k]}</svg>`;
const [first, ...rest] = c.company.split(' ');
// paper grain: very fine noise, so the black reads as real soft-touch stock and not flat screen black
const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
// the Q ring of the logo, drawn as a single fine line (foil / spot UV on the real card)
const ring = (cx, cy, r, w, id) => `
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#8fb4ff" stop-opacity=".05"/><stop offset=".45" stop-color="#9cc0ff" stop-opacity=".55"/>
    <stop offset=".55" stop-color="#e6f0ff" stop-opacity=".9"/><stop offset=".7" stop-color="#5aa0ff" stop-opacity=".45"/><stop offset="1" stop-color="#22d3ee" stop-opacity=".05"/></linearGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${w}"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.61}" fill="none" stroke="url(#${id})" stroke-width="${w * 0.7}" opacity=".6"/>
  <path d="M${cx + r * 0.05} ${cy + r * 0.02} L${cx + r * 1.02} ${cy + r * 1.32}" stroke="url(#${id})" stroke-width="${w}" />`;

// white version of the logo for the coloured front: ring solid white, the "1" white fading to ice blue
const logoWhite = logo
  .replace(/id="q1-ring"/, 'id="w-ring"').replace(/id="q1-tail"/, 'id="w-tail"').replace(/id="q1-cut"/, 'id="w-cut"')
  .replace(/url\(#q1-cut\)/, 'url(#w-cut)').replace(/url\(#q1-ring\)/, '#ffffff').replace(/url\(#q1-tail\)/, 'url(#w-tail)')
  .replace(/(<linearGradient id="w-tail"[^>]*>)[\s\S]*?(<\/linearGradient>)/, '$1<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bdf3ff"/>$2');
// big Q used as a watermark: same shapes, one flat colour
const qShape = (fill) => `<svg viewBox="196 196 632 632"><defs><mask id="wm-cut-${fill.slice(1)}" maskUnits="userSpaceOnUse" x="196" y="196" width="632" height="632"><rect x="196" y="196" width="632" height="632" fill="#fff"/><path d="M429.7 500 L722.3 900 L910.2 900 L617.6 500 Z" fill="#000"/></mask></defs>
  <path mask="url(#wm-cut-${fill.slice(1)})" fill="${fill}" fill-rule="evenodd" d="M511.5 204 a307.5 307.5 0 1 0 0.01 0 Z M511.5 324 a187.5 187.5 0 1 1 -0.01 0 Z"/>
  <path fill="${fill}" d="M527 519 L599.5 519 L818 818 L695 818 L555.5 626 L487 626 L471 604 A87 87 0 0 0 527 519 Z"/></svg>`;

// fine flowing light lines across the front (like silk / a data wave), fading in from the left
const waves = (() => {
  let d = '';
  for (let i = 0; i < 26; i++) {
    const o = i * 1.05;
    d += `<path d="M-5 ${44 + o * 0.35} C 22 ${30 + o}, 48 ${62 - o * 0.6}, 100 ${18 + o * 0.9}" />`;
  }
  return `<svg class="waves" viewBox="0 0 95 57" preserveAspectRatio="none"><defs><linearGradient id="wv" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".14"/><stop offset=".7" stop-color="#bdf3ff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient></defs>
    <g fill="none" stroke="url(#wv)" stroke-width=".09">${d}</g></svg>`;
})();
const offices = [['Seoul', 'South Korea'], ['Dhaka', 'Bangladesh'], ['Narayanganj', 'Bangladesh']];

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
@page { size: 95mm 57mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #777; }
body { font-family: Geist, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.card { position: relative; width: 95mm; height: 57mm; overflow: hidden; page-break-after: always; }
.mono { font-family: 'Geist Mono', monospace; text-transform: uppercase; }
/* trim is 3 mm in; text stays at least 4.5 mm inside the trim */

/* front: the brand colours, deep royal blue into electric blue into cyan, with soft light */
.front { color: #fff;
  background:
    radial-gradient(55% 75% at 92% 100%, rgba(34,211,238,.95) 0%, rgba(34,211,238,0) 70%),
    radial-gradient(60% 80% at 8% 0%, rgba(8,20,80,.95) 0%, rgba(8,20,80,0) 70%),
    radial-gradient(45% 60% at 70% 20%, rgba(120,170,255,.55) 0%, rgba(120,170,255,0) 70%),
    linear-gradient(125deg, #0a1a5c 0%, #0f3bc4 38%, #1f6bff 62%, #1aa6ef 100%); }
.front::before { /* diagonal light sweep, the angle of the "1" */
  content: ''; position: absolute; inset: -20%; background: linear-gradient(126deg, transparent 44%, rgba(255,255,255,.16) 50%, transparent 56%); }
.front::after { content: ''; position: absolute; inset: 0; background-image: ${grain}; background-size: 300px 300px; opacity: .10; mix-blend-mode: overlay; }
.front .wm { position: absolute; width: 74mm; height: 74mm; right: -16mm; top: -9mm; opacity: .09; }
.front .wm svg, .front .logo svg { width: 100%; height: 100%; display: block; }
.front .mid { position: absolute; left: 0; right: 0; top: 8.4mm; display: flex; flex-direction: column; align-items: center; z-index: 2; }
.front .logo { width: 13mm; height: 13mm; filter: drop-shadow(0 .8mm 2.2mm rgba(4,20,80,.45)); }
.front .wordmark { margin-top: 2.8mm; font-size: 15pt; font-weight: 600; letter-spacing: -.02em; line-height: 1; text-shadow: 0 .4mm 1.6mm rgba(4,20,80,.35); }
.front .wordmark span { font-weight: 300; }
.front .waves { position: absolute; inset: 0; width: 100%; height: 100%; }
.front .tag { margin-top: 3.2mm; padding: 1.15mm 3.2mm; border-radius: 99px; font-size: 5.4pt; font-weight: 400; letter-spacing: .01em; color: #fff;
  background: linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,.08)); box-shadow: inset 0 0 0 .14mm rgba(255,255,255,.45), 0 .6mm 1.8mm rgba(4,20,80,.25); }
.front .tag b { font-weight: 600; }
.front .net { position: absolute; left: 50%; bottom: 6.6mm; transform: translateX(-50%); width: 58mm; z-index: 2; }
.front .net .line { position: absolute; z-index: 1; left: 9mm; right: 9mm; top: .7mm; height: .2mm; background: linear-gradient(90deg, rgba(255,255,255,.25), rgba(255,255,255,.8), rgba(255,255,255,.25)); }
.front .net .nodes { position: relative; z-index: 2; display: flex; justify-content: space-between; }
.front .net .node { width: 18mm; text-align: center; }
.front .net .dot { margin: 0 auto; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #fff; box-shadow: 0 0 0 .5mm rgba(255,255,255,.22), 0 0 1.6mm rgba(190,240,255,.9); position: relative; }
.front .net .city { margin-top: 1.3mm; font-size: 5pt; font-weight: 600; letter-spacing: .02em; line-height: 1; }
.front .net .ctry { margin-top: .55mm; font-size: 3.1pt; letter-spacing: .26em; color: rgba(255,255,255,.66); }
/* back: bright white stock, navy type, brand blue accents */
.back { color: #0a1430; background: linear-gradient(160deg, #ffffff 0%, #f6f8fc 100%); }
.back::after { content: ''; position: absolute; inset: 0; background-image: ${grain}; background-size: 300px 300px; opacity: .05; mix-blend-mode: multiply; pointer-events: none; }
.back .wm { position: absolute; width: 46mm; height: 46mm; right: -12mm; top: -12mm; opacity: .045; }
.back .wm svg { width: 100%; height: 100%; display: block; }
.back .edge { position: absolute; left: 0; right: 0; bottom: 0; height: 3.9mm; background: linear-gradient(90deg, #0f3bc4, #1f6bff 55%, #22d3ee); }
.back .mark { position: absolute; right: 10.5mm; top: 9.5mm; width: 6.5mm; height: 6.5mm; }
.back .mark svg { width: 100%; height: 100%; }
.back .who { position: absolute; left: 10.5mm; top: 9.6mm; }
.back .who .n { font-size: 15pt; font-weight: 600; letter-spacing: -.025em; line-height: 1; }
.back .who .t { margin-top: 1.9mm; font-size: 4.6pt; font-weight: 500; letter-spacing: .34em;
  background: linear-gradient(90deg, #0f3bc4, #1f6bff 60%, #0ea5d8); -webkit-background-clip: text; color: transparent; }
.back .who .co { margin-top: .9mm; font-size: 4.6pt; letter-spacing: .34em; color: rgba(10,20,48,.45); }
.back .hair { position: absolute; left: 10.5mm; top: 26.2mm; width: 50mm; height: .2mm; background: linear-gradient(90deg, #1f6bff, rgba(31,107,255,0)); }
.back .rows { position: absolute; left: 10.5mm; top: 29mm; display: grid; gap: 1.35mm; }
.back .row { display: flex; align-items: center; gap: 1.9mm; font-size: 6.1pt; letter-spacing: .01em; color: #14203f; white-space: nowrap; }
.back .row i { width: 3.4mm; height: 3.4mm; border-radius: 50%; background: linear-gradient(135deg, #0f3bc4, #1f9bff); display: grid; place-items: center; flex: none; }
.back .row svg { width: 1.9mm; height: 1.9mm; color: #fff; }
.back .row small { font-family: 'Geist Mono', monospace; font-size: 3.7pt; letter-spacing: .2em; color: rgba(10,20,48,.45); text-transform: uppercase; margin-left: .8mm; }
.back .qr { position: absolute; right: 10.5mm; bottom: 9.8mm; width: 14.5mm; height: 14.5mm; padding: .55mm; background: #fff; border-radius: 1.1mm; box-shadow: 0 0 0 .15mm rgba(10,20,48,.12); }
.back .qrnote { position: absolute; right: 10.5mm; bottom: 7.2mm; width: 14.5mm; text-align: center; font-size: 3.4pt; letter-spacing: .22em; color: rgba(10,20,48,.5); }
</style></head><body>
<section class="card front" id="front">
  ${waves}
  <div class="wm">${qShape('#ffffff')}</div>
  <div class="mid">
    <div class="logo">${logoWhite}</div>
    <div class="wordmark">${esc(first)} <span>${esc(rest.join(' '))}</span></div>
    <div class="tag">Technology partner for <b>growing businesses</b></div>
  </div>
  <div class="net"><div class="line"></div><div class="nodes">
    ${offices.map(([city, ctry]) => `<div class="node"><div class="dot"></div><div class="city">${city}</div><div class="ctry mono">${ctry}</div></div>`).join('')}
  </div></div>
</section>
<section class="card back" id="back">
  <div class="wm">${qShape('#0f3bc4')}</div>
  <div class="mark">${logo}</div>
  <div class="who">
    <div class="n">${esc(c.name)}</div>
    <div class="t mono">${esc(c.title)}</div>
    <div class="co mono">${esc(c.company)}</div>
  </div>
  <div class="hair"></div>
  <div class="rows">
    ${c.phones.map(([l, n]) => `<div class="row"><i>${ico('phone')}</i>${esc(n)}<small>${esc(l)}</small></div>`).join('')}
    <div class="row"><i>${ico('mail')}</i>${esc(c.email)}</div>
    <div class="row"><i>${ico('web')}</i>${esc(c.web)}</div>
    <div class="row"><i>${ico('pin')}</i>${esc(c.location)}</div>
  </div>
  <div class="qr">${qr}</div>
  <div class="qrnote mono">Save contact</div>
  <div class="edge"></div>
</section>
</body></html>`;

writeFileSync(path.join(here, 'card.html'), html);
const chrome = process.env.CHROME || '/usr/bin/google-chrome';
const b = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'] });
const p = await b.newPage();
p.setDefaultTimeout(240000);
p.setDefaultTimeout(240000);
await p.goto('file://' + path.join(here, 'card.html'), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: path.join(here, 'q1-card-print.pdf'), width: '95mm', height: '57mm', printBackground: true, pageRanges: '1-2' });
// 600 dpi images: CSS px are 96 per inch, so scale = 600/96.
await p.setViewport({ width: 400, height: 500, deviceScaleFactor: 600 / 96 });
for (const side of ['front', 'back']) await (await p.$('#' + side)).screenshot({ path: path.join(here, `q1-card-${side}.png`) });

// preview: both sides trimmed, on a dark stone desk under a soft key light
const img = (f) => 'data:image/png;base64,' + readFileSync(path.join(here, f)).toString('base64');
const CW = 760; const CH = Math.round((CW * 51) / 89);
const cardDiv = (s, x, y, r, tilt) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${CW}px;height:${CH}px;transform:perspective(2400px) rotateX(${tilt}deg) rotate(${r}deg);border-radius:12px;overflow:hidden;
  box-shadow:0 60px 90px -30px rgba(0,0,0,.85),0 18px 30px -10px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.06)">
  <img src="${img(`q1-card-${s}.png`)}" style="position:absolute;left:${(-CW * 3) / 89}px;top:${(-CH * 3) / 51}px;width:${(CW * 95) / 89}px;height:${(CH * 57) / 51}px">
  <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.10),rgba(255,255,255,0) 40%,rgba(255,255,255,0) 70%,rgba(255,255,255,.05))"></div></div>`;
await p.setViewport({ width: 1800, height: 1100, deviceScaleFactor: 1 });
await p.setContent(`<body style="margin:0;width:1800px;height:1100px;overflow:hidden;background:#15171c">
  <div style="position:absolute;inset:0;background:radial-gradient(60% 70% at 35% 30%,#3a3f4a 0%,#1d2027 55%,#0c0d10 100%)"></div>
  <div style="position:absolute;inset:0;background-image:${grain};background-size:300px;opacity:.12;mix-blend-mode:overlay"></div>
  ${cardDiv('front', 150, 170, -8, 8)}${cardDiv('back', 860, 470, 4, 8)}
</body>`, { waitUntil: 'domcontentloaded' }); await new Promise((r) => setTimeout(r, 1500));
await p.screenshot({ path: path.join(here, 'q1-card-preview.jpg'), quality: 93 });
await b.close();
console.log('wrote q1-card-print.pdf, q1-card-front.png, q1-card-back.png, q1-card-preview.jpg');
