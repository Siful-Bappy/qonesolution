var M = function (c1, c2, bg1, bg2) { return { c1: c1, c2: c2, bg1: bg1 || '#fff5ef', bg2: bg2 || '#ffe5d6', deco: false }; };
var P = [
  { id: 'm-phone', name: 'Nova Note 12 (8/256GB) Official Warranty', category: 'Electronics', price: 24999, was: 31999, art: 'phone', look: M('#fb923c', '#f85606', '#ffffff', '#ffe9dc'), seller: 'Nova Official', sold: 2140, left: 72, rating: 4.8 },
  { id: 'm-buds', name: 'AirBeat TWS Earbuds with ENC', category: 'Electronics', price: 1299, was: 2999, art: 'headphones', look: M('#374151', '#111827'), seller: 'TechPoint', sold: 8930, left: 85, rating: 4.6 },
  { id: 'm-shirt', name: 'Men’s Premium Cotton Polo Shirt', category: 'Fashion', price: 549, was: 990, art: 'shirt', look: M('#3b82f6', '#1d4ed8', '#eff6ff', '#dbeafe'), seller: 'Urban Thread', sold: 5120, left: 60, rating: 4.7 },
  { id: 'm-shoe', name: 'Running Sneakers Lightweight Mesh', category: 'Sports', price: 1890, was: 3200, art: 'sneaker', look: M('#ef4444', '#b91c1c', '#fff1f1', '#fde2e2'), seller: 'SportMax', sold: 1980, left: 45, rating: 4.5 },
  { id: 'm-watch', name: 'Smart Watch Pro Bluetooth Calling', category: 'Electronics', price: 2499, was: 4999, art: 'watch', look: M('#111827', '#4b5563'), seller: 'TechPoint', sold: 3410, left: 66, rating: 4.4 },
  { id: 'm-bag', name: 'Women’s Leather Shoulder Bag', category: 'Fashion', price: 1450, was: 2400, art: 'bag', look: M('#b45309', '#78350f', '#fff7ed', '#fde7cf'), seller: 'Style Hub', sold: 1240, left: 38, rating: 4.6 },
  { id: 'm-serum', name: 'Vitamin C Brightening Serum 30ml', category: 'Beauty', price: 890, was: 1350, art: 'serum', look: { c1: '#f4c27a', c2: '#e39a3b', bg1: '#fffaf0', bg2: '#fdeccc', label: 'AURELLE', sub: 'VITAMIN C', deco: false }, seller: 'Aurelle', sold: 4410, left: 52, rating: 4.9 },
  { id: 'm-leaf', name: 'Organic Green Tea 100 bags', category: 'Grocery', price: 320, was: 450, art: 'leaf', look: M('#16a34a', '#15803d', '#f0fdf4', '#dcfce7'), seller: 'FreshCart', sold: 6720, left: 80, rating: 4.7 },
  { id: 'm-laptop', name: 'UltraBook 14 i5 16GB 512GB SSD', category: 'Electronics', price: 68500, was: 79000, art: 'laptop', look: M('#6366f1', '#22d3ee', '#eef2ff', '#e0e7ff'), seller: 'TechPoint', sold: 320, left: 30, rating: 4.8 },
  { id: 'm-speaker', name: 'Portable Bluetooth Speaker Bass', category: 'Electronics', price: 1650, was: 2800, art: 'speaker', look: M('#0ea5e9', '#0369a1', '#f0f9ff', '#e0f2fe'), seller: 'TechPoint', sold: 2210, left: 58, rating: 4.5 },
  { id: 'm-sofa', name: 'Fabric 3-Seater Sofa (Grey)', category: 'Home', price: 28500, was: 36000, art: 'box', look: M('#9ca3af', '#6b7280', '#f9fafb', '#f3f4f6'), seller: 'HomeNest', sold: 140, left: 20, rating: 4.6 },
  { id: 'm-lip', name: 'Velvet Matte Lipstick · Rosewood', category: 'Beauty', price: 450, was: 750, art: 'lipstick', look: { c1: '#a6475a', cap: '#d4af6a', bg1: '#fff1f3', bg2: '#fde2e6', deco: false }, seller: 'Aurelle', sold: 3900, left: 64, rating: 4.7 },
];
// Real product photos (img/), used instead of the drawings
var PHOTOS = {"m-phone": "img/phone.jpg", "m-buds": "img/buds.jpg", "m-shirt": "img/polo.jpg", "m-shoe": "img/sneakers.jpg", "m-watch": "img/smartwatch.jpg", "m-bag": "img/bag.jpg", "m-serum": "img/serum.jpg", "m-leaf": "img/tea.jpg", "m-laptop": "img/laptop.jpg", "m-speaker": "img/speaker.jpg", "m-sofa": "img/sofa.jpg", "m-lip": "img/lipstick.jpg"};
P.forEach(function (p) { if (PHOTOS[p.id]) p.photo = PHOTOS[p.id]; });

var CATS = [['Mobiles', 'phone', 'Electronics'], ['Audio', 'headphones', 'Electronics'], ['Men’s fashion', 'shirt', 'Fashion'], ['Shoes', 'sneaker', 'Sports'], ['Watches', 'watch', 'Electronics'], ['Bags', 'bag', 'Fashion'], ['Beauty', 'serum', 'Beauty'], ['Groceries', 'leaf', 'Grocery'], ['Laptops', 'laptop', 'Electronics'], ['Speakers', 'speaker', 'Electronics'], ['Furniture', 'box', 'Home'], ['Makeup', 'lipstick', 'Beauty'], ['Cameras', 'camera', 'Electronics'], ['Perfume', 'perfume', 'Beauty'], ['Jackets', 'coat', 'Fashion'], ['Pharmacy', 'pills', 'Beauty']];
var off = function (p) { return '-' + Math.round((1 - p.price / p.was) * 100) + '%'; };
Q1.init({ products: P, currency: '৳', shippingNote: 'Free delivery with today’s voucher.', checkoutLabel: 'Proceed to checkout' });
document.getElementById('flash').innerHTML = P.slice(0, 6).map(function (p) { return '<div class="fi" data-quick="' + p.id + '"><div class="img">' + Q1.art(p) + '</div><h3>' + p.name + '</h3><div class="pr">' + Q1.money(p.price) + '</div><s>' + Q1.money(p.was) + '</s><span class="pc">' + off(p) + '</span><div class="left"><i style="width:' + p.left + '%"></i></div></div>'; }).join('');
document.getElementById('catgrid').innerHTML = CATS.map(function (c) { return '<div class="ct" data-cat="' + c[2] + '"><div class="ico">' + Q1.draw(c[1], { c1: '#fb923c', c2: '#f85606', bg1: '#fff7f2', bg2: '#ffe9dc', deco: false, photo: ({ camera: 'img/cameras.jpg', perfume: 'img/perfume.jpg', coat: 'img/jacket.jpg', pills: 'img/pharmacy.jpg' })[c[1]] || (P.filter(function (p) { return p.art === c[1] && p.photo; })[0] || {}).photo }) + '</div>' + c[0] + '</div>'; }).join('');
function jfy(list, title) {
  document.getElementById('jt').textContent = title || 'Just For You';
  document.getElementById('jfy').innerHTML = list.map(function (p) { return '<div class="jc"><div class="img" data-quick="' + p.id + '">' + Q1.art(p) + '</div><div class="in"><h3>' + p.name + '</h3><div class="pr">' + Q1.money(p.price) + ' <s style="color:#999;font-weight:400;font-size:12px">' + off(p) + '</s></div><small><span>★ ' + p.rating + ' · ' + p.sold.toLocaleString() + ' sold</span></small><small><span>🏪 ' + p.seller + '</span></small><button class="add" data-add="' + p.id + '">Add to cart</button></div></div>'; }).join('') || '<p>No products found.</p>';
}
jfy(P);
document.addEventListener('click', function (e) {
  var c = e.target.closest('[data-cat]'); if (c) { e.preventDefault(); var k = c.getAttribute('data-cat'); jfy(P.filter(function (p) { return p.category === k; }), k); document.getElementById('all').scrollIntoView(); }
  var v = e.target.closest('[data-v]'); if (v && !v.classList.contains('got')) { v.classList.add('got'); v.textContent = 'Collected'; Q1.toast('Voucher collected'); }
});
function search() { var q = document.getElementById('q').value.trim().toLowerCase(); jfy(P.filter(function (p) { return p.name.toLowerCase().indexOf(q) > -1; }), q ? 'Results for “' + q + '”' : ''); document.getElementById('all').scrollIntoView(); }
document.getElementById('qb').onclick = search; document.getElementById('q').onkeydown = function (e) { if (e.key === 'Enter') search(); };
// Slider and countdown.
var si = 0, slides = document.querySelectorAll('.slide'), dots = document.querySelectorAll('.dots i');
function show(i) { si = i; slides.forEach(function (s, k) { s.classList.toggle('on', k === i); }); dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); }
dots.forEach(function (d, k) { d.onclick = function () { show(k); }; });
setInterval(function () { show((si + 1) % slides.length); }, 4500);
function tick() { var n = new Date(), e = new Date(n); e.setHours(24, 0, 0, 0); var s = Math.floor((e - n) / 1000); document.getElementById('h').textContent = String(Math.floor(s / 3600)).padStart(2, '0'); document.getElementById('m').textContent = String(Math.floor(s / 60) % 60).padStart(2, '0'); document.getElementById('s').textContent = String(s % 60).padStart(2, '0'); }
tick(); setInterval(tick, 1000);
