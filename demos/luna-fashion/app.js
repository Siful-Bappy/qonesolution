var L = function (c1, c2, bg1, bg2) { return { c1: c1, c2: c2, bg1: bg1 || '#efe9e0', bg2: bg2 || '#e2d9cc', deco: false }; };
var P = [
  { id: 'coat-camel', name: 'Wool Wrap Coat', variant: 'Rust', photo: 'img/coat-camel.jpg', category: 'Women', price: 389, art: 'coat', look: L('#c69a72', '#a87650', '#efe5d8', '#e0cfba'), tag: 'New', colors: ['#a5573a', '#c69a72', '#1d1d1d'], desc: 'Double-faced merino-cashmere, hand-finished seams, relaxed shoulder.' },
  { id: 'dress-olive', name: 'Silk Slip Dress', variant: 'Midnight', photo: 'img/dress-midnight.jpg', category: 'Women', price: 245, was: 290, art: 'dress', look: L('#8a8f6a', '#6c7150', '#ecebe1', '#dcdcca'), colors: ['#1c2a4a', '#e8dccb', '#8a8f6a'], desc: 'Bias-cut mulberry silk that moves with you.' },
  { id: 'coat-black', name: 'City Overcoat', variant: 'Tobacco', photo: 'img/coat-tobacco.jpg', category: 'Men', price: 450, art: 'coat', look: L('#2b2b2b', '#151515', '#e9e4db', '#d6cfc3'), tag: 'Bestseller', colors: ['#6b5232', '#1d1d1d'], desc: 'Italian wool, tailored fit, fully lined.' },
  { id: 'shirt-white', name: 'Poplin Shirt', variant: 'White', photo: 'img/shirt-white.jpg', category: 'Men', price: 120, art: 'shirt', look: L('#f8f6f1', '#e6e1d7', '#eee9e1', '#ddd6ca'), colors: ['#f8f6f1', '#b8c7d9'], desc: 'Crisp organic cotton poplin, mother-of-pearl buttons.' },
  { id: 'knit', name: 'Merino Crew Knit', variant: 'Cream', photo: 'img/knit-oat.jpg', category: 'Women', price: 160, art: 'shirt', look: L('#dccbb2', '#c4ae8f', '#f1ebe1', '#e3d8c6'), colors: ['#dccbb2', '#6b4f3a', '#2b2b2b'], desc: 'Extra-fine merino, ribbed trims, made to last years.' },
  { id: 'tote', name: 'Leather Market Tote', variant: 'Cognac', photo: 'img/tote-cognac.jpg', category: 'Accessories', price: 295, art: 'bag', look: L('#9a5b33', '#7a4322', '#efe6dc', '#e0d0bf'), cap: '#d4af6a', colors: ['#9a5b33', '#1d1d1d'], desc: 'Vegetable-tanned leather that ages beautifully.' },
  { id: 'heel', name: 'Suede Mary Jane Pump', variant: 'Black', photo: 'img/slingback-black.jpg', category: 'Accessories', price: 210, art: 'heel', look: L('#1f1f1f', '#0f0f0f', '#ede7de', '#dcd3c6'), colors: ['#1f1f1f', '#c69a72'], desc: 'Soft Italian suede on a 95 mm heel, cushioned insole.' },
  { id: 'trench', name: 'Fine Merino Rollneck', variant: 'Black', photo: 'img/rollneck-black.jpg', category: 'Men', price: 180, art: 'coat', look: L('#cbbd9f', '#ad9d7b', '#f0ebe2', '#e1d8c8'), tag: 'New', colors: ['#1d1d1d', '#6b5232'], desc: 'Extra-fine merino rollneck, slim fit, made in Portugal.' },
];
var LOOKS = [['coat-black', 'shirt-white', 'heel'], ['coat-camel', 'knit', 'tote'], ['coat-black', 'dress-olive', 'heel']];
var by = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
function card(p) {
  return '<article class="card"><div class="img" data-quick="' + p.id + '">' + Q1.art(p) + (p.tag ? '<span class="tag">' + p.tag + '</span>' : '') +
    '<div class="sizes">' + ['XS', 'S', 'M', 'L', 'XL'].map(function (s) { return '<button data-size-add="' + p.id + '" data-s="' + s + '">' + s + '</button>'; }).join('') + '</div></div>' +
    '<h3>' + p.name + '</h3><div class="p">' + Q1.money(p.price) + (p.was ? '<s>' + Q1.money(p.was) + '</s>' : '') + '</div><div class="swatches">' + p.colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div></article>';
}
function grid(c) { document.getElementById('grid').innerHTML = P.filter(function (p) { return c === 'all' || p.category === c; }).map(card).join(''); }
function look(i) { document.getElementById('lookItems').innerHTML = LOOKS[i].map(function (id) { var p = by(id); return '<div class="li" data-quick="' + id + '"><div class="img">' + Q1.art(p) + '</div><b>' + p.name + '</b><span>' + Q1.money(p.price) + '</span></div>'; }).join(''); }
Q1.init({ products: P, currency: '$', cartLabel: 'Shopping bag', addLabel: 'Add to bag', addedText: 'Added to bag', shippingNote: 'Complimentary shipping over $150.' });
grid('all'); look(0);
document.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { var c = b.getAttribute('data-c'); document.querySelectorAll('.tabs [data-c]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-c') === c); }); grid(c); }); });
document.querySelectorAll('[data-look]').forEach(function (b) { b.onclick = function () { document.querySelectorAll('[data-look]').forEach(function (x) { x.classList.toggle('on', x === b); }); look(+b.getAttribute('data-look')); }; });
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-size-add]'); if (b) { e.stopPropagation(); var p = by(b.getAttribute('data-size-add')); p.variant = p.variant.split(' · ')[0] + ' · ' + b.getAttribute('data-s'); Q1.add(p.id); document.querySelector('[data-open-cart]').click(); }
  var s = e.target.closest('[data-size]'); if (s) { e.preventDefault(); Q1.modal('<div style="padding:2rem"><h3 style="font-family:Playfair Display;font-size:1.8rem;margin:0 0 1rem">Size guide</h3><table class="size-table"><tr><th>Size</th><th>UK</th><th>EU</th><th>Bust (cm)</th><th>Waist (cm)</th></tr>' + [['XS', 6, 34, 80, 62], ['S', 8, 36, 84, 66], ['M', 10, 38, 88, 70], ['L', 12, 40, 93, 75], ['XL', 14, 42, 98, 80]].map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'); }
}, true);
