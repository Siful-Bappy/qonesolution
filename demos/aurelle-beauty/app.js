var P = [
  { id: 'serum-glow', name: 'Vitamin C Glow Serum', variant: '30 ml', category: 'Skincare', price: 38, rating: 4.9, reviews: 2140, art: 'serum', concerns: ['Glow', 'Aging'], badge: 'Bestseller', look: { c1: '#f4c27a', c2: '#e39a3b', label: 'AURELLE', sub: 'VITAMIN C 15%', bg1: '#fbe9d2', bg2: '#f3d3ae' }, desc: '15% stabilised vitamin C with ferulic acid for brighter, more even skin.', points: ['Fades dark spots in 4 weeks', 'Antioxidant protection', 'Fragrance-free'] },
  { id: 'cream-barrier', name: 'Barrier Repair Cream', variant: '50 ml', category: 'Skincare', price: 42, rating: 4.8, reviews: 1890, art: 'jar', concerns: ['Dryness', 'Sensitive'], badge: 'New', look: { c1: '#f6ede6', c2: '#e8d6c8', cap: '#b4846c', label: 'AURELLE', sub: 'BARRIER REPAIR', bg1: '#f3e5dc', bg2: '#e9d3c4' }, desc: 'Ceramides, squalane and oat for skin that feels calm and comfortable all day.', points: ['72h hydration', 'Calms redness', 'For sensitive skin'] },
  { id: 'serum-niacin', name: 'Niacinamide 10% + Zinc', variant: '30 ml', category: 'Skincare', price: 24, rating: 4.8, reviews: 3320, art: 'serum', concerns: ['Acne', 'Glow'], look: { c1: '#e9eef2', c2: '#c8d3dc', cap: '#2a211c', label: 'AURELLE', sub: 'NIACINAMIDE 10%', bg1: '#e9eef0', bg2: '#d5dfe4' }, desc: 'Visibly refines pores, balances oil and calms breakouts.', points: ['Smaller-looking pores', 'Oil control', 'pH 5.5'] },
  { id: 'cleanser', name: 'Gentle Gel Cleanser', variant: '150 ml', category: 'Skincare', price: 18, rating: 4.7, reviews: 1204, art: 'tube', concerns: ['Acne', 'Sensitive'], look: { c1: '#d9e4d4', c2: '#b9ccb0', cap: '#2a211c', label: 'AURELLE', bg1: '#e9f0e5', bg2: '#d5e2cf' }, desc: 'Low-foam cleanser that removes sunscreen and makeup without the tight feeling.' },
  { id: 'spf', name: 'Invisible Fluid SPF 50', variant: '50 ml', category: 'Skincare', price: 29, rating: 4.9, reviews: 2788, art: 'tube', concerns: ['Aging', 'Glow'], badge: 'Award winner', look: { c1: '#fde2c4', c2: '#f7c48f', cap: '#b4846c', label: 'SPF 50', bg1: '#fdf0e1', bg2: '#f8dfc2' }, desc: 'No white cast, no greasy finish. Works under makeup on every skin tone.' },
  { id: 'retinal', name: 'Night Retinal Serum', variant: '30 ml', category: 'Skincare', price: 46, was: 54, rating: 4.7, reviews: 860, art: 'serum', concerns: ['Aging'], look: { c1: '#c9a5d6', c2: '#9c6fb0', cap: '#d4af6a', label: 'AURELLE', sub: 'RETINAL 0.1%', bg1: '#efe3f3', bg2: '#ddc9e5' }, desc: 'Next-generation retinal for smoother skin, with less irritation than retinol.' },
  { id: 'lip-rose', name: 'Velvet Lip · Rosewood', variant: 'Matte', category: 'Makeup', price: 22, rating: 4.8, reviews: 940, art: 'lipstick', concerns: [], look: { c1: '#a6475a', cap: '#d4af6a', bg1: '#f6e2e3', bg2: '#ecc8cc' }, desc: 'Weightless matte colour with hyaluronic acid, lasts 8 hours.' },
  { id: 'palette', name: 'Warm Nudes Palette', variant: '6 shades', category: 'Makeup', price: 36, rating: 4.6, reviews: 512, art: 'palette', concerns: [], look: { bg1: '#f5e6dc', bg2: '#e8cfc0' }, desc: 'Six buttery mattes and shimmers for every day and every evening.' },
  { id: 'tint', name: 'Skin Tint SPF 30', variant: '12 shades', category: 'Makeup', price: 32, rating: 4.7, reviews: 1320, art: 'tube', concerns: ['Glow'], look: { c1: '#e2b896', c2: '#c9926b', cap: '#2a211c', label: 'TINT', bg1: '#f5e3d4', bg2: '#e6c8b0' }, desc: 'Sheer, dewy coverage that evens tone and protects.' },
  { id: 'eau', name: 'Eau de Parfum · Fig & Amber', variant: '50 ml', category: 'Fragrance', price: 68, rating: 4.9, reviews: 410, art: 'perfume', concerns: [], badge: 'Limited', look: { c1: '#e8c8a0', c2: '#c99a63', cap: '#2a211c', label: 'FIG & AMBER', sub: 'EAU DE PARFUM', bg1: '#f6eadb', bg2: '#e7d1b6' }, desc: 'Warm green fig over amber and soft musk.' },
  { id: 'eau2', name: 'Eau de Parfum · Rose Petal', variant: '50 ml', category: 'Fragrance', price: 68, rating: 4.8, reviews: 288, art: 'perfume', concerns: [], look: { c1: '#eef0ea', c2: '#d5dacb', cap: '#c9a46a', label: 'WHITE TEA', sub: 'EAU DE PARFUM', bg1: '#f1f3ee', bg2: '#dfe3d6' }, desc: 'Clean white tea, bergamot and cedar.' },
  { id: 'oil', name: 'Overnight Recovery Oil', variant: '30 ml', category: 'Skincare', price: 34, rating: 4.7, reviews: 640, art: 'serum', concerns: ['Dryness', 'Aging'], look: { c1: '#f0c463', c2: '#d99a2b', cap: '#2a211c', label: 'AURELLE', sub: 'RECOVERY OIL', bg1: '#fbefd6', bg2: '#f2dbab' }, desc: 'Squalane and rosehip for skin that wakes up soft and glowing.' },
];
// Real product photos (img/), used instead of the drawings
var PHOTOS = {"serum-glow": "img/serum-glow.jpg", "cream-barrier": "img/cream-barrier.jpg", "serum-niacin": "img/serum-niacin.jpg", "cleanser": "img/cleanser.jpg", "spf": "img/spf.jpg", "retinal": "img/retinal.jpg", "lip-rose": "img/lip-rose.jpg", "palette": "img/palette.jpg", "tint": "img/tint.jpg", "eau": "img/eau-fig.jpg", "eau2": "img/eau-rose.jpg", "oil": "img/oil.jpg"};
P.forEach(function (p) { if (PHOTOS[p.id]) p.photo = PHOTOS[p.id]; });


function card(p) {
  return '<article class="card" data-reveal><div class="img" data-quick="' + p.id + '">' + Q1.art(p) + (p.badge ? '<span class="badge">' + p.badge + '</span>' : '') +
    '<button class="add" data-add="' + p.id + '">Add to bag</button></div><h3>' + p.name + '</h3><div class="sub">' + p.variant + ' · <span class="stars">★</span> ' + p.rating + '</div>' +
    '<div class="price">' + Q1.money(p.price) + (p.was ? '<s>' + Q1.money(p.was) + '</s>' : '') + '</div></article>';
}
function showGrid(tab) {
  var list = P.filter(function (p) { return tab === 'all' || p.category === tab; }).slice(0, 8);
  document.getElementById('grid').innerHTML = list.map(card).join('');
}
function mini(p) { return '<div class="mini"><div class="img">' + Q1.art(p) + '</div><div><b>' + p.name + '</b><small>' + Q1.money(p.price) + ' · ★ ' + p.rating + '</small><br><button data-add="' + p.id + '">Add to bag →</button></div></div>'; }
var ROUTINE = {
  am: [['Cleanse', 'cleanser', 'A gentle wash that keeps your barrier intact.'], ['Treat', 'serum-glow', 'Vitamin C for brightness and protection.'], ['Protect', 'spf', 'SPF 50 every morning, rain or shine.']],
  pm: [['Cleanse', 'cleanser', 'Remove sunscreen, makeup and the day.'], ['Treat', 'retinal', 'Retinal for smoother skin overnight.'], ['Repair', 'cream-barrier', 'Lock it all in with ceramides.']],
};
function showRoutine(t) {
  document.getElementById('routineList').innerHTML = ROUTINE[t].map(function (r, i) {
    var p = P.filter(function (x) { return x.id === r[1]; })[0];
    return '<div class="step"><div class="img" data-quick="' + p.id + '">' + Q1.art(p) + '</div><div><small>Step ' + (i + 1) + ' · ' + r[0] + '</small><b>' + p.name + '</b><p>' + r[2] + '</p></div></div>';
  }).join('');
}

/* Skin quiz: three quick questions, then a suggested routine. */
var QUIZ = [
  ['How does your skin feel by midday?', [['Shiny all over', 'Acne'], ['Tight or flaky', 'Dryness'], ['Shiny T-zone only', 'Glow'], ['Red or itchy', 'Sensitive']]],
  ['What would you most like to change?', [['Breakouts', 'Acne'], ['Dullness & dark spots', 'Glow'], ['Fine lines', 'Aging'], ['Redness', 'Sensitive']]],
  ['How many steps do you want?', [['Just the essentials', '3'], ['I love a routine', '5']]],
];
function quiz(step, answers) {
  answers = answers || [];
  if (step >= QUIZ.length) {
    var tally = {}; answers.slice(0, 2).forEach(function (a) { tally[a] = (tally[a] || 0) + 1; });
    var top = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; })[0];
    var recs = P.filter(function (p) { return p.concerns.indexOf(top) > -1; }).slice(0, answers[2] === '5' ? 4 : 3);
    Q1.modal('<div class="quiz"><p class="eyebrow">Your Aurelle routine</p><h3>Made for ' + { Acne: 'clearer', Dryness: 'comfortable', Glow: 'brighter', Aging: 'smoother', Sensitive: 'calmer' }[top] + ' skin</h3><div style="display:grid;gap:.6rem">' + recs.map(mini).join('') + '</div></div>');
    return;
  }
  var q = QUIZ[step];
  Q1.modal('<div class="quiz"><div class="bar"><i style="width:' + ((step + 1) / QUIZ.length) * 100 + '%"></i></div><p class="eyebrow">Question ' + (step + 1) + ' of ' + QUIZ.length + '</p><h3>' + q[0] + '</h3><div class="opts">' +
    q[1].map(function (o) { return '<button data-ans="' + o[1] + '">' + o[0] + '</button>'; }).join('') + '</div></div>');
  document.querySelectorAll('[data-ans]').forEach(function (b) { b.onclick = function () { quiz(step + 1, answers.concat(b.getAttribute('data-ans'))); }; });
}

Q1.init({ products: P, currency: '$', cartLabel: 'Your bag', addLabel: 'Add to bag', addedText: 'Added to bag', shippingNote: 'Free shipping on orders over $50.' });
showGrid('all'); showRoutine('am');
document.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { document.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); }); showGrid(b.getAttribute('data-tab')); }; });
document.querySelectorAll('[data-time]').forEach(function (b) { b.onclick = function () { document.querySelectorAll('[data-time]').forEach(function (x) { x.classList.toggle('on', x === b); }); showRoutine(b.getAttribute('data-time')); }; });
document.querySelectorAll('[data-concern]').forEach(function (b) {
  b.onclick = function () {
    document.querySelectorAll('[data-concern]').forEach(function (x) { x.classList.toggle('on', x === b); });
    var c = b.getAttribute('data-concern');
    document.getElementById('concernResult').innerHTML = P.filter(function (p) { return p.concerns.indexOf(c) > -1; }).slice(0, 3).map(mini).join('');
  };
});
document.querySelector('[data-concern]').click();
document.querySelectorAll('[data-quiz]').forEach(function (b) { b.onclick = function () { quiz(0); }; });
