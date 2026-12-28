var D = function (c1, c2) { return { c1: c1, c2: c2, bg1: '#1b1830', bg2: '#0f0f1a', deco: false }; };
var P = [
  { id: 'nova-pro', name: 'Nova X Pro 256GB', category: 'Phones', price: 4299, was: 4699, rating: 4.9, reviews: 1820, art: 'phone', look: D('#8b5cf6', '#22d3ee'), desc: 'Titanium frame, 6.7" 120 Hz display, 50 MP triple camera and a two-day battery.', spec: { Display: '6.7" OLED 120 Hz', Chip: 'Octa-core 3.4 GHz', Camera: '50 + 48 + 12 MP', Battery: '5,000 mAh', Storage: '256 GB' }, sold: 72 },
  { id: 'nova', name: 'Nova X 128GB', category: 'Phones', price: 2899, was: 3199, rating: 4.7, reviews: 1204, art: 'phone', look: D('#38bdf8', '#6366f1'), desc: 'Everything you need in a lighter body.', spec: { Display: '6.1" OLED 90 Hz', Chip: 'Octa-core 3.0 GHz', Camera: '50 + 12 MP', Battery: '4,300 mAh', Storage: '128 GB' }, sold: 48 },
  { id: 'pixa', name: 'Pixa 8a', category: 'Phones', price: 1799, rating: 4.6, reviews: 860, art: 'phone', look: D('#34d399', '#0ea5e9'), desc: 'Clean software, brilliant camera, great price.', spec: { Display: '6.1" OLED 120 Hz', Chip: 'Tensor-class', Camera: '64 + 13 MP', Battery: '4,500 mAh', Storage: '128 GB' }, sold: 35 },
  { id: 'ultra14', name: 'UltraBook 14 OLED', category: 'Laptops', price: 5499, was: 5999, rating: 4.8, reviews: 540, art: 'laptop', look: D('#6366f1', '#22d3ee'), desc: '1.2 kg, 14" 2.8K OLED, 18-hour battery.', spec: { Display: '14" 2.8K OLED', Chip: '12-core', Memory: '16 GB', Storage: '1 TB SSD', Weight: '1.2 kg' }, sold: 61 },
  { id: 'creator16', name: 'Creator 16 Pro', category: 'Laptops', price: 8999, rating: 4.9, reviews: 210, art: 'laptop', look: D('#f43f5e', '#8b5cf6'), desc: 'RTX graphics and a colour-accurate 16" screen for creators.', spec: { Display: '16" 3.2K 165 Hz', Chip: '16-core + RTX 4070', Memory: '32 GB', Storage: '2 TB SSD', Weight: '2.1 kg' }, sold: 22 },
  { id: 'anc', name: 'Hush ANC Headphones', category: 'Audio', price: 899, was: 1199, rating: 4.8, reviews: 2310, art: 'headphones', look: D('#e5e7eb', '#9ca3af'), desc: 'Industry-leading noise cancelling and 40-hour battery.', spec: { Type: 'Over-ear', ANC: 'Adaptive', Battery: '40 h', Codec: 'LDAC / AAC', Weight: '250 g' }, sold: 84 },
  { id: 'buds', name: 'AirBeat Buds 3', category: 'Audio', price: 549, rating: 4.6, reviews: 3100, art: 'speaker', look: D('#f8fafc', '#cbd5e1'), desc: 'Spatial audio earbuds with wireless charging case.', spec: { Type: 'In-ear', ANC: 'Yes', Battery: '6 + 24 h', Codec: 'AAC', Weight: '5 g each' }, sold: 57 },
  { id: 'watch', name: 'Pulse Watch S', category: 'Wearables', price: 1299, was: 1499, rating: 4.7, reviews: 990, art: 'watch', look: D('#0ea5e9', '#6366f1'), desc: 'Always-on display, ECG and 7-day battery.', spec: { Display: '1.9" AMOLED', Health: 'ECG, SpO2, sleep', Battery: '7 days', Water: '5 ATM', GPS: 'Dual-band' }, sold: 66 },
  { id: 'cam', name: 'Lumo Z50 Camera', category: 'Cameras', price: 3799, rating: 4.8, reviews: 320, art: 'camera', look: D('#fbbf24', '#f97316'), desc: 'Mirrorless 24 MP with 4K60 video and in-body stabilisation.', spec: { Sensor: '24 MP APS-C', Video: '4K 60p', Stabilisation: '5-axis IBIS', Screen: '3" flip', Weight: '450 g' }, sold: 18 },
  { id: 'boom', name: 'BoomBox Go Speaker', category: 'Audio', price: 399, was: 499, rating: 4.7, reviews: 1450, art: 'speaker', look: D('#f43f5e', '#fb923c'), desc: 'Waterproof speaker with 20-hour battery and deep bass.', spec: { Type: 'Portable', Battery: '20 h', Water: 'IP67', Pairing: 'Stereo pair', Weight: '540 g' }, sold: 40 },
  { id: 'band', name: 'Pulse Band 2', category: 'Wearables', price: 299, rating: 4.5, reviews: 2210, art: 'watch', look: D('#22c55e', '#14b8a6'), desc: 'Slim fitness band with sleep and stress tracking.', spec: { Display: '1.5" AMOLED', Health: 'HR, SpO2, sleep', Battery: '14 days', Water: '5 ATM', GPS: 'Connected' }, sold: 30 },
  { id: 'action', name: 'GoAction 4K Cam', category: 'Cameras', price: 1199, rating: 4.6, reviews: 610, art: 'camera', look: D('#38bdf8', '#0ea5e9'), desc: 'Rugged 4K action camera with HyperSmooth-style stabilisation.', spec: { Sensor: '27 MP', Video: '5.3K 60p', Stabilisation: 'Electronic', Screen: 'Dual screens', Weight: '150 g' }, sold: 25 },
];
// Real product photos (img/), used instead of the drawings
var PHOTOS = {"nova-pro": "img/nova-pro.jpg", "nova": "img/nova.jpg", "pixa": "img/pixa.jpg", "ultra14": "img/ultra14.jpg", "creator16": "img/creator16.jpg", "anc": "img/anc.jpg", "buds": "img/buds.jpg", "watch": "img/watch.jpg", "cam": "img/cam.jpg", "boom": "img/boom.jpg", "band": "img/band.jpg", "action": "img/action.jpg"};
P.forEach(function (p) { if (PHOTOS[p.id]) p.photo = PHOTOS[p.id]; });

var cats = ['all', 'Phones', 'Laptops', 'Audio', 'Wearables', 'Cameras'], cur = 'all', cmp = [];
function card(p) {
  return '<article class="card" data-reveal><div class="img" data-quick="' + p.id + '">' + Q1.art(p) + '</div><h3>' + p.name + '</h3><div class="meta"><span class="rate">★ ' + p.rating + '</span> · ' + p.reviews.toLocaleString() + ' reviews</div>' +
    '<div class="price">' + Q1.money(p.price) + (p.was ? '<s>' + Q1.money(p.was) + '</s>' : '') + '</div><div class="meta">or ' + Q1.money(Math.ceil(p.price / 12)) + '/mo · 0% EMI</div>' +
    '<label class="cmp"><input type="checkbox" data-cmp="' + p.id + '"' + (cmp.indexOf(p.id) > -1 ? ' checked' : '') + '> Compare</label><div class="actions"><button class="btn" data-add="' + p.id + '">Add to cart</button></div></article>';
}
function grid() { document.getElementById('grid').innerHTML = P.filter(function (p) { return cur === 'all' || p.category === cur; }).map(card).join(''); }
function filters() { document.getElementById('filters').innerHTML = cats.map(function (c) { return '<button data-f="' + c + '" class="' + (c === cur ? 'on' : '') + '">' + (c === 'all' ? 'All' : c) + '</button>'; }).join(''); }
function deals() { document.getElementById('deals-row').innerHTML = P.filter(function (p) { return p.was; }).slice(0, 4).map(function (p) {
  return '<div class="deal"><span class="off">-' + Math.round((1 - p.price / p.was) * 100) + '%</span><div class="img" data-quick="' + p.id + '">' + Q1.art(p) + '</div><h3>' + p.name + '</h3><div class="price">' + Q1.money(p.price) + '<s>' + Q1.money(p.was) + '</s></div><div class="bar"><i style="width:' + p.sold + '%"></i></div><div class="sold">' + p.sold + '% claimed</div></div>';
}).join(''); }
// Countdown to midnight.
function tick() { var n = new Date(), e = new Date(n); e.setHours(24, 0, 0, 0); var s = Math.floor((e - n) / 1000); ['h', 'm', 's'].forEach(function (k, i) { document.getElementById(k).textContent = String([Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60][i]).padStart(2, '0'); }); }
tick(); setInterval(tick, 1000);
// Compare up to 3 products.
function cmpBar() { var bar = document.getElementById('cmpBar'); bar.classList.toggle('on', cmp.length > 0); document.getElementById('cmpTxt').textContent = cmp.length + ' of 3 selected'; }
document.addEventListener('change', function (e) {
  var id = e.target.getAttribute('data-cmp'); if (!id) return;
  if (e.target.checked) { if (cmp.length >= 3) { e.target.checked = false; Q1.toast('Compare up to 3 products'); return; } cmp.push(id); } else cmp = cmp.filter(function (x) { return x !== id; });
  cmpBar();
});
document.getElementById('cmpClear').onclick = function () { cmp = []; cmpBar(); grid(); };
document.getElementById('cmpGo').onclick = function () {
  var ps = P.filter(function (p) { return cmp.indexOf(p.id) > -1; }); if (ps.length < 2) { Q1.toast('Pick at least 2 products'); return; }
  var keys = []; ps.forEach(function (p) { Object.keys(p.spec).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
  Q1.modal('<div style="padding:1.5rem;overflow:auto"><h3 style="margin:0 0 1rem;font-family:Space Grotesk">Compare</h3><table class="cmp-table"><tr><th></th>' + ps.map(function (p) { return '<td><div class="cmp-head"><div class="img">' + Q1.art(p) + '</div><b>' + p.name + '</b>' + Q1.money(p.price) + '</div></td>'; }).join('') + '</tr>' +
    keys.map(function (k) { return '<tr><th>' + k + '</th>' + ps.map(function (p) { return '<td>' + (p.spec[k] || '—') + '</td>'; }).join('') + '</tr>'; }).join('') +
    '<tr><th></th>' + ps.map(function (p) { return '<td><button class="btn" data-add="' + p.id + '" style="width:100%">Add</button></td>'; }).join('') + '</tr></table></div>');
};
Q1.init({ products: P.map(function (p) { p.points = Object.keys(p.spec).map(function (k) { return k + ': ' + p.spec[k]; }); return p; }), currency: 'AED ', locale: 'en-US', shippingNote: 'Free same-day delivery in Dubai on orders over AED 200.' });
// EMI calculator.
var months = 6, sel = document.getElementById('emiProd');
sel.innerHTML = P.map(function (p) { return '<option value="' + p.id + '">' + p.name + ' · ' + Q1.money(p.price) + '</option>'; }).join('');
function emi() { var p = P.filter(function (x) { return x.id === sel.value; })[0]; document.getElementById('emiOut').textContent = Q1.money(Math.ceil(p.price / months)); }
sel.onchange = emi;
document.getElementById('months').onclick = function (e) { var b = e.target.closest('[data-m]'); if (!b) return; months = +b.getAttribute('data-m'); this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); emi(); };
deals(); filters(); grid(); emi();
document.getElementById('filters').onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b) return; cur = b.getAttribute('data-f'); filters(); grid(); };
document.querySelectorAll('[data-cat]').forEach(function (a) { a.addEventListener('click', function () { cur = a.getAttribute('data-cat'); filters(); grid(); }); });
