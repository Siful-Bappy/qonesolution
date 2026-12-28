var K = function (c1, c2, bg1, bg2, label, sub, cap) { return { c1: c1, c2: c2, bg1: bg1, bg2: bg2, label: label, sub: sub, cap: cap, deco: false }; };
var P = [
  { id: 'vitd', name: 'Vitamin D3 1000 IU, 90 softgels', category: 'Vitamins', price: 8.9, art: 'pills', look: K('#f59e0b', '#d97706', '#fff7e6', '#fdebc8', 'VITAMIN D3', '1000 IU'), desc: 'Supports bones, teeth and immunity. One softgel daily with food.' },
  { id: 'para', name: 'Paracetamol 500 mg, 20 tablets', category: 'Pain relief', price: 3.2, art: 'pills', look: K('#3b82f6', '#2563eb', '#eef4ff', '#dce8fd', 'PARACETAMOL', '500 mg · 20 tabs'), desc: 'For headache, fever and body pain. Follow the dose on the label.' },
  { id: 'omega', name: 'Omega-3 Fish Oil, 60 capsules', category: 'Vitamins', price: 14, art: 'capsule', look: { c1: '#f59e0b', bg1: '#fff8eb', bg2: '#fdecc9', deco: false }, desc: 'EPA and DHA for heart and brain health.' },
  { id: 'gluco', name: 'Digital Thermometer, 10-second', category: 'Devices', price: 12, was: 16, art: 'watch', look: K('#14b8a6', '#0f9d7a', '#e8f8f4', '#d2efe7'), desc: 'Flexible tip, fever alarm and memory of the last reading. Oral or underarm.' },
  { id: 'amox', name: 'Amoxicillin 500 mg', category: 'Prescription', price: 6.5, rx: true, art: 'pills', look: K('#ef4444', '#dc2626', '#fff1f1', '#fddede', 'AMOXICILLIN', '500 mg · Rx only'), desc: 'Antibiotic. Requires a valid prescription.' },
  { id: 'cetir', name: 'Cetirizine 10 mg, 30 tablets', category: 'Allergy', price: 5.4, art: 'pills', look: K('#8b5cf6', '#7c3aed', '#f4efff', '#e6dcfd', 'CETIRIZINE', '10 mg · 30 tabs'), desc: 'Non-drowsy relief from sneezing, runny nose and itchy eyes.' },
  { id: 'sunscreen', name: 'Mineral Sunscreen SPF 50', category: 'Skin care', price: 18, art: 'tube', look: K('#fde68a', '#fbbf24', '#fffbeb', '#fef3c7', 'SPF 50', '', '#0f9d7a'), desc: 'Gentle zinc formula for sensitive skin and kids.' },
  { id: 'baby', name: 'Baby Diaper Rash Cream', category: 'Baby care', price: 7.9, art: 'tube', look: K('#bfdbfe', '#93c5fd', '#eff6ff', '#dbeafe', 'BABY', '', '#2563eb'), desc: 'Zinc oxide barrier cream, fragrance-free.' },
  { id: 'bp', name: 'Home First Aid Kit, 42 pieces', category: 'Devices', price: 24, art: 'box', look: K('#0f9d7a', '#0d8a6b', '#e8f8f4', '#d2efe7', 'BP'), desc: 'Plasters, gauze, antiseptic wipes, tape and scissors in a sturdy case.' },
  { id: 'metf', name: 'Metformin 500 mg', category: 'Prescription', price: 4.8, rx: true, art: 'pills', look: K('#10b981', '#059669', '#ecfdf5', '#d1fae5', 'METFORMIN', '500 mg · Rx only'), desc: 'For type 2 diabetes. Requires a valid prescription.' },
];
// Real product photos (img/), used instead of the drawings
var PHOTOS = {"vitd": "img/vitd.jpg", "para": "img/para.jpg", "omega": "img/omega.jpg", "gluco": "img/thermo.jpg", "amox": "img/amox.jpg", "cetir": "img/cetir.jpg", "sunscreen": "img/sunscreen.jpg", "baby": "img/baby.jpg", "bp": "img/firstaid.jpg", "metf": "img/metf.jpg"};
P.forEach(function (p) { if (PHOTOS[p.id]) p.photo = PHOTOS[p.id]; });

var CATS = [['all', 'All', 'box', K('#0f9d7a', '#0d8a6b', '#e7f6f1', '#d2efe7')], ['Pain relief', 'Pain relief', 'pills', K('#3b82f6', '#2563eb', '#eef4ff', '#dce8fd')], ['Vitamins', 'Vitamins', 'capsule', { c1: '#f59e0b', bg1: '#fff7e6', bg2: '#fdebc8', deco: false }], ['Devices', 'Devices', 'watch', K('#14b8a6', '#0f9d7a', '#e8f8f4', '#d2efe7')], ['Baby care', 'Baby care', 'tube', K('#93c5fd', '#60a5fa', '#eff6ff', '#dbeafe', '', '', '#2563eb')], ['Prescription', 'Prescription', 'pills', K('#ef4444', '#dc2626', '#fff1f1', '#fddede')]];
var cur = 'all', query = '';
function card(p) {
  return '<article class="card"><div class="img" data-quick="' + p.id + '">' + Q1.art(p) + (p.rx ? '<span class="rxb">Rx</span>' : '') + '</div><h3>' + p.name + '</h3><small>' + p.category + '</small>' +
    '<div class="pr"><b>' + Q1.money(p.price) + '</b>' + (p.rx ? '<a class="add" href="#rx">Upload Rx</a>' : '<button class="add" data-add="' + p.id + '">Add</button>') + '</div></article>';
}
function grid() {
  var list = P.filter(function (p) { return (cur === 'all' || p.category === cur) && (!query || p.name.toLowerCase().indexOf(query) > -1); });
  document.getElementById('gridTitle').textContent = query ? 'Results for “' + query + '”' : cur === 'all' ? 'Popular right now' : cur;
  document.getElementById('grid').innerHTML = list.length ? list.map(card).join('') : '<p>No products found. Try another search or <a href="#rx" style="color:var(--g);font-weight:700">upload a prescription</a>.</p>';
}
Q1.init({ products: P, currency: 'RM ', shippingNote: 'Free 60-minute delivery on orders over RM 40.', checkoutLabel: 'Checkout · Cash or card on delivery' });
document.getElementById('cats').innerHTML = CATS.map(function (c) { return '<div class="cat' + (c[0] === 'all' ? ' on' : '') + '" data-cat="' + c[0] + '"><div class="ico">' + Q1.draw(c[2], Object.assign({}, c[3], { photo: ({ all: 'img/all.jpg', Prescription: 'img/rx.jpg' })[c[0]] || (P.filter(function (p) { return p.category === c[0] && p.photo; })[0] || {}).photo })) + '</div>' + c[1] + '</div>'; }).join('');
document.getElementById('cats').onclick = function (e) { var c = e.target.closest('[data-cat]'); if (!c) return; cur = c.getAttribute('data-cat'); this.querySelectorAll('.cat').forEach(function (x) { x.classList.toggle('on', x === c); }); grid(); };
function search() { query = document.getElementById('q').value.trim().toLowerCase(); cur = 'all'; grid(); document.getElementById('gridTitle').scrollIntoView({ block: 'center' }); }
document.getElementById('qbtn').onclick = search; document.getElementById('q').onkeydown = function (e) { if (e.key === 'Enter') search(); };
document.getElementById('file').onchange = function () { if (this.files[0]) document.getElementById('fname').textContent = '✓ ' + this.files[0].name; };
var eta = 38; setInterval(function () { eta = eta > 12 ? eta - 1 : 38; document.getElementById('eta').textContent = eta; }, 4000);
grid();
