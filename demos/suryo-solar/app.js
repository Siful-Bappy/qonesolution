/* Suryo Energy demo: solar + electronics shop with stories, kits, load calculator, category blocks and cart. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tk = function (n) { return '৳' + Math.round(n).toLocaleString('en-IN'); };
  var BG = { bg1: '#eef2f6', bg2: '#dfe6ee' };
  var L = function (o) { return Object.assign({}, BG, o); };

  /* ---------- catalogue (brands invented) ---------- */
  var CATS = [
    { id: 'panels', name: 'Solar panels', icon: '▦', color: 'linear-gradient(160deg,#0b2f4a,#1d5a86)', sub: ['Mono PERC', 'Bifacial', 'Flexible'], art: 'solar' },
    { id: 'inverters', name: 'Inverters', icon: '⚡', color: 'linear-gradient(160deg,#0f3d3a,#127369)', sub: ['Hybrid', 'On-grid', 'Off-grid'], art: 'inverter' },
    { id: 'batteries', name: 'Batteries', icon: '▮', color: 'linear-gradient(160deg,#3b1f6b,#5b3aa8)', sub: ['Lithium (LiFePO4)', 'Tubular', 'Wall-mount'], art: 'battery' },
    { id: 'lights', name: 'Solar lights & smart home', icon: '☀', color: 'linear-gradient(160deg,#7a4300,#d98a00)', sub: ['Street lights', 'Smart bulbs', 'Flood lights'], art: 'bulb' },
    { id: 'gadgets', name: 'Gadgets & audio', icon: '◎', color: 'linear-gradient(160deg,#2a2f3a,#4a5262)', sub: ['Power banks', 'Speakers', 'Wearables'], art: 'speaker' },
  ];
  function P(id, cat, name, brand, spec, price, was, art, look, stock, isNew) { return { id: id, cat: cat, name: name, brand: brand, spec: spec, price: price, was: was, art: art, look: L(look), stock: stock, isNew: !!isNew, category: brand, variant: spec }; }
  var PRODUCTS = [
    P('s1', 'panels', '550W Mono PERC solar panel', 'Helion', 'Half-cut · 21.3% eff. · 25 yr', 14500, 16800, 'solar', { c1: '#13263d', c2: '#1f3e63' }, 64),
    P('s2', 'panels', '450W Mono solar panel', 'Helion', 'Tier-1 cells · 20.8% eff.', 11800, 13200, 'solar', { c1: '#16223a', c2: '#263a5c' }, 41),
    P('s3', 'panels', '600W Bifacial glass-glass panel', 'Sunvia', 'Bifacial · 30 yr warranty', 18900, 21500, 'solar', { c1: '#0d2f45', c2: '#245a7e' }, 9, true),
    P('s4', 'panels', 'Rooftop starter set, 4 × 400W', 'Sunvia', 'Rails & clamps included', 7400, 8600, 'solar', { c1: '#1f2937', c2: '#374151' }, 3),
    P('i1', 'inverters', '5.2kW Hybrid inverter, WiFi', 'VoltEdge', 'MPPT 6.5kW · 48V', 68500, 79000, 'inverter', { c1: '#e8edf2', c2: '#c9d3dd', label: '5.2kW' }, 18),
    P('i2', 'inverters', '3.6kW Hybrid inverter', 'VoltEdge', 'MPPT 4kW · 24V', 46900, 54000, 'inverter', { c1: '#f1f5f9', c2: '#d3dbe4', label: '3.6kW' }, 25),
    P('i3', 'inverters', '10kW 3-phase on-grid inverter', 'Gridline', 'Net-metering ready', 128000, 145000, 'inverter', { c1: '#dbe7f3', c2: '#a9c1da', label: '10kW', sub: 'ON-GRID · 3PH' }, 4, true),
    P('i4', 'inverters', '1.5kVA Pure sine IPS', 'Ampere One', 'For fans, lights, TV', 15900, 18500, 'inverter', { c1: '#fef3c7', c2: '#f5d27a', label: '1.5kVA', sub: 'IPS · SINE' }, 52),
    P('b1', 'batteries', '5kWh LiFePO4 wall battery', 'Ampere One', '51.2V 100Ah · 6000 cycles', 115000, 132000, 'battery', { c1: '#e2e8f0', c2: '#b7c4d4', label: '5 kWh', sub: '51.2V LiFePO4' }, 11),
    P('b2', 'batteries', '2.5kWh LiFePO4 battery', 'Ampere One', '25.6V 100Ah · BMS', 62000, 70000, 'battery', { c1: '#ede9fe', c2: '#c4b5fd', label: '2.5 kWh', sub: '25.6V LiFePO4' }, 23),
    P('b3', 'batteries', 'LiFePO4 prismatic cells, 4-pack', 'PowerKhana', '3.2V 280Ah · grade A', 21500, 24000, 'battery', { c1: '#fee2e2', c2: '#f3a5a5', label: '200Ah', sub: 'TUBULAR' }, 37),
    P('b4', 'batteries', '10kWh Stackable battery bank', 'Gridline', 'Expandable to 30kWh', 218000, 245000, 'battery', { c1: '#d1fae5', c2: '#86d9b5', label: '10 kWh', sub: 'STACKABLE' }, 2, true),
    P('l1', 'lights', '100W All-in-one solar street light', 'Lumio', 'Dusk-to-dawn · radar sensor', 6900, 8500, 'bulb', { c1: '#fde68a', c2: '#f59e0b' }, 80),
    P('l2', 'lights', 'Smart WiFi bulb, 12W (pack of 2)', 'Lumio', 'App + voice control', 1450, 1900, 'bulb', { c1: '#c7d2fe', c2: '#818cf8' }, 120),
    P('l3', 'lights', '200W Solar flood light', 'Lumio', 'IP67 · remote', 4800, 6200, 'bulb', { c1: '#fef9c3', c2: '#facc15' }, 6),
    P('l4', 'lights', 'Solar camping lantern (pack of 2)', 'Sunvia', 'USB + solar · 10 hr', 2200, 2900, 'bulb', { c1: '#ffedd5', c2: '#fb923c' }, 44),
    P('g1', 'gadgets', 'Wireless earbuds, ANC', 'Sonic Bay', '30 hr case · IPX4', 54000, 62000, 'battery', { c1: '#fde68a', c2: '#d9a400', label: '512Wh', sub: 'POWER STATION' }, 14, true),
    P('g2', 'gadgets', 'Bluetooth speaker, 30W', 'Sonic Bay', '20 hr battery · IPX7', 4900, 6500, 'speaker', { c1: '#1e3a5f', c2: '#0b2f4a' }, 33),
    P('g3', 'gadgets', 'ANC headphones', 'Sonic Bay', '40 hr · fast charge', 5900, 7900, 'headphones', { c1: '#3a3f4b', c2: '#1f232b' }, 8),
    P('g4', 'gadgets', 'Smart watch, AMOLED', 'Pulse', 'Calling · SpO2 · 7 day', 3990, 5500, 'watch', { c1: '#334155', c2: '#0f172a' }, 57),
  ];
  var KITS = [
    { id: 'k1', tag: 'Home Lite', size: '1.5 kW', for: '2–3 room flat: lights, fans, TV, router', items: ['2 × 550W Mono panels', '1.5kVA pure sine inverter', '2.5kWh LiFePO4 battery', 'Mounting, wiring, installation'], price: 145000, was: 168000, panels: 2 },
    { id: 'k2', tag: 'Home Plus', size: '3.6 kW', for: 'Family home: + fridge, laptop, water pump', items: ['6 × 550W Mono panels', '3.6kW hybrid inverter (WiFi)', '5kWh LiFePO4 wall battery', 'Net-metering paperwork'], price: 285000, was: 330000, panels: 6, pop: true },
    { id: 'k3', tag: 'Home Max', size: '5.2 kW', for: 'Large home or office: + 1 ton AC', items: ['10 × 550W Mono panels', '5.2kW hybrid inverter (WiFi)', '10kWh stackable battery', 'App monitoring, 5 yr care'], price: 495000, was: 560000, panels: 10 },
  ];
  KITS.forEach(function (k) { PRODUCTS.push({ id: k.id, name: 'Solar kit · ' + k.tag + ' ' + k.size, category: 'Complete kit', variant: k.size + ' · installed', price: k.price, was: k.was, art: 'solar', look: L({ c1: '#13263d', c2: '#1f3e63' }) }); });
  /* real product photos: Burst (Shopify) and Wikimedia Commons, see credits.html */
  PRODUCTS.forEach(function (p) { p.look = Object.assign({}, p.look, { photo: 'img/' + (/^k/.test(p.id) ? 'hero-roof' : p.id) + '.jpg' }); });
  var byId = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var draw = function (p) { return Q1.draw(p.art, Object.assign({ deco: false }, p.look)); };

  /* ---------- menu + search select ---------- */
  $('#menu').innerHTML = CATS.map(function (c) { return '<li><a href="#blk-' + c.id + '"><i>' + c.icon + '</i>' + c.name + '<span>' + PRODUCTS.filter(function (p) { return p.cat === c.id; }).length * 12 + '</span></a></li>'; }).join('') +
    '<li><a href="#kits"><i>⌂</i>Complete solar kits<span>3</span></a></li><li><a href="#calc"><i>∑</i>Load calculator</a></li>';
  $('#qc').innerHTML += CATS.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('');

  /* ---------- banner slider ---------- */
  var SL = [
    { bg: 'linear-gradient(120deg,#0b2f4a,#155a85)', tag: 'POWER THROUGH LOAD-SHEDDING', h: 'Hybrid solar,<br>zero downtime', p: '5.2kW hybrid inverter with WiFi monitoring. Runs your home on sun, battery and grid.', id: 'i1' },
    { bg: 'linear-gradient(120deg,#13263d,#1f4a3d)', tag: 'NEW · BIFACIAL', h: 'More power<br>from both sides', p: 'Glass-glass bifacial panels with a 30-year warranty.', id: 's3' },
    { bg: 'linear-gradient(120deg,#2b1858,#4b2e9a)', tag: 'LITHIUM BATTERIES', h: '6000 cycles.<br>15 years of backup.', p: 'LiFePO4 wall batteries that charge in 2 hours and need no maintenance.', id: 'b1' },
  ];
  $('#bslides').innerHTML = SL.map(function (s) {
    var p = byId(s.id);
    return '<div class="bs" style="background:' + s.bg + '"><div><small>' + s.tag + '</small><h3>' + s.h + '</h3><p>' + s.p + '</p><div class="price"><b>' + tk(p.price) + '</b><s>' + tk(p.was) + '</s></div><button class="btn" data-add="' + p.id + '">Add to order</button></div><div class="im">' + Q1.draw(p.art, Object.assign({}, p.look, { bg1: 'rgba(0,0,0,0)', bg2: 'rgba(0,0,0,0)', deco: false })) + '</div></div>';
  }).join('');
  $('#bdots').innerHTML = SL.map(function (_, i) { return '<button data-b="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>'; }).join('');
  var bi = 0, bt;
  function bgo(i) { bi = (i + SL.length) % SL.length; $('#bslides').style.transform = 'translateX(' + (-bi * 100) + '%)'; $$('#bdots button').forEach(function (b, j) { b.classList.toggle('on', j === bi); }); }
  function bauto() { clearInterval(bt); bt = setInterval(function () { bgo(bi + 1); }, 5500); }
  bgo(0); bauto();
  $('#bdots').addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) { bgo(+b.getAttribute('data-b')); bauto(); } });

  /* ---------- stories ---------- */
  var STORIES = [
    { t: 'Rooftop installs', h: '12 kW on a Mirpur rooftop', p: 'A 6-storey building now runs its lifts and pumps on solar in the day.', id: 's1', bg: 'linear-gradient(180deg,#155a85,#0b2f4a)' },
    { t: 'New arrivals', h: 'Bifacial 600W is here', p: 'Up to 25% more power on white roofs. Limited first batch.', id: 's3', bg: 'linear-gradient(180deg,#1f4a3d,#13263d)' },
    { t: 'Deals of the week', h: 'Hybrid inverters −13%', p: 'Free WiFi dongle and installation with every 5.2kW unit this week.', id: 'i1', bg: 'linear-gradient(180deg,#127369,#0f3d3a)' },
    { t: 'Battery guide', h: 'Lithium or tubular?', p: 'Lithium lasts 4× longer and needs no water. Tubular costs less upfront.', id: 'b2', bg: 'linear-gradient(180deg,#5b3aa8,#2b1858)' },
    { t: 'Street lights', h: 'Light your lane', p: 'All-in-one 100W solar street lights, no wiring needed.', id: 'l1', bg: 'linear-gradient(180deg,#d98a00,#7a4300)' },
    { t: 'Power stations', h: 'Camping? Covered.', p: '512Wh portable power with solar input. Runs a fan for 10 hours.', id: 'g1', bg: 'linear-gradient(180deg,#b7791f,#3b2a0a)' },
    { t: 'Customer stories', h: '“Bill dropped 70%”', p: 'A Gazipur garment owner on their 50 kW on-grid system. (demo story)', id: 'i3', bg: 'linear-gradient(180deg,#1d5a86,#0b2f4a)' },
  ];
  var seen = {};
  function drawStories() { $('#stories').innerHTML = STORIES.map(function (s, i) { var p = byId(s.id); return '<button class="story' + (seen[i] ? ' seen' : '') + '" data-story="' + i + '"><i><span>' + Q1.draw(p.art, Object.assign({}, p.look, { bg1: '#fff', bg2: '#eaf0f6', deco: false })) + '</span></i>' + s.t + '</button>'; }).join(''); }
  drawStories();
  var stTimer;
  function openStory(i) {
    clearTimeout(stTimer);
    if (i >= STORIES.length || !$('.q1-modal') ) { $('.q1-modal').classList.remove('on'); drawStories(); return; }
    seen[i] = true;
    var s = STORIES[i], p = byId(s.id);
    Q1.modal('<div class="st-view" data-st-next="' + (i + 1) + '" style="background:' + s.bg + '"><div class="art">' + Q1.draw(p.art, Object.assign({}, p.look, { bg1: 'rgba(0,0,0,0)', bg2: 'rgba(0,0,0,0)', deco: false })) + '</div><div class="bars">' + STORIES.map(function (_, j) { return '<i class="' + (j < i ? 'done' : j === i ? 'run' : '') + '"><b></b></i>'; }).join('') + '</div><h4>' + s.h + '</h4><p>' + s.p + '</p><button class="btn" data-add="' + p.id + '">Add to order · ' + tk(p.price) + '</button></div>');
    stTimer = setTimeout(function () { if ($('.q1-modal').classList.contains('on') && $('.st-view')) openStory(i + 1); else drawStories(); }, 4000);
  }

  /* ---------- kits ---------- */
  $('#kitGrid').innerHTML = KITS.map(function (k) {
    var save = k.was - k.price;
    return '<article class="kit' + (k.pop ? ' pop' : '') + '"><div class="im">' + Q1.draw('solar', { photo: 'img/s1.jpg', alt: 'Solar panels' }) + Q1.draw('solar', { photo: 'img/' + (k.id === 'k1' ? 'i4' : 'i1') + '.jpg', alt: 'Inverter' }) + Q1.draw('solar', { photo: 'img/' + (k.id === 'k3' ? 'b4' : 'b1') + '.jpg', alt: 'Battery' }) + '</div>' +
      '<div class="bd"><small>' + k.tag + '</small><h3>' + k.size + ' solar home system</h3><div class="for">' + k.for + '</div><ul>' + k.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="pr"><b>' + tk(k.price) + '</b><s>' + tk(k.was) + '</s><em>Save ' + tk(save) + '</em></div><div class="emi">or ' + tk(k.price / 12) + '/month on 0% EMI (12 months)</div>' +
      '<div class="row"><button class="btn" data-add="' + k.id + '">Add to order</button><button class="btn o" data-demo-form>Free survey</button></div></div></article>';
  }).join('');

  /* ---------- load calculator ---------- */
  var APPS = [
    { n: 'LED light', w: 10, q: 6, f: 1 }, { n: 'Ceiling fan', w: 60, q: 3, f: 1 }, { n: 'LED TV 43"', w: 80, q: 1, f: 1 }, { n: 'WiFi router', w: 12, q: 1, f: 1 },
    { n: 'Refrigerator', w: 150, q: 1, f: 0.5, s: 'runs ~50% of the time' }, { n: 'Laptop', w: 65, q: 0, f: 1 }, { n: 'Water pump (1 HP)', w: 750, q: 0, f: 0.15, s: '~10 min an hour' }, { n: 'Air conditioner (1 ton)', w: 1100, q: 0, f: 0.7, s: 'inverter AC' },
  ];
  $('#apps').innerHTML = APPS.map(function (a, i) { return '<div class="app" data-i="' + i + '"><b>' + a.n + '<small>' + a.w + ' W' + (a.s ? ' · ' + a.s : '') + '</small></b><span class="q"><button data-dq="' + i + '" aria-label="Less">−</button><span>' + a.q + '</span><button data-iq="' + i + '" aria-label="More">+</button></span></div>'; }).join('');
  function calc() {
    var hrs = +$('#hrs').value; $('#hrsV').textContent = hrs + ' h';
    var peak = 0, avg = 0;
    APPS.forEach(function (a, i) { peak += a.w * a.q; avg += a.w * a.q * a.f; var el = $('.app[data-i="' + i + '"]'); el.classList.toggle('on', a.q > 0); el.querySelector('.q span').textContent = a.q; });
    var surge = APPS.some(function (a) { return a.q && (a.n.indexOf('pump') >= 0 || a.n.indexOf('Refrig') >= 0); }) ? 1.5 : 1.25;
    var invKw = peak * surge / 1000;
    var INV = [1.5, 3.6, 5.2, 8, 10, 15];
    var inv = INV.filter(function (x) { return x >= invKw; })[0];
    var batKwh = avg * hrs / 0.8 / 1000;
    var bat = Math.max(2.5, Math.ceil(batKwh / 2.5) * 2.5);
    var dayKwh = (avg * 10 + avg * hrs) / 1000;
    var panels = Math.max(2, Math.ceil(dayKwh / 4.2 / 0.55));
    $('#rLoad').textContent = peak.toLocaleString('en-IN') + ' W';
    $('#rKwh').textContent = dayKwh.toFixed(1) + ' kWh';
    $('#rInv').textContent = peak ? (inv ? inv + ' kW' : '15 kW+') : '–';
    $('#rBat').textContent = peak ? bat + ' kWh' : '–';
    $('#rPv').textContent = peak ? panels + ' × 550W' : '–';
    var kit = !peak ? null : inv <= 1.5 ? KITS[0] : inv <= 3.6 ? KITS[1] : inv <= 5.2 ? KITS[2] : null;
    $('#rec').innerHTML = !peak ? '<small>Recommendation</small><h4>Add an appliance</h4><p>Use the + buttons to add what you want to run.</p>' :
      kit ? '<small>We recommend</small><h4>' + kit.tag + ' · ' + kit.size + '</h4><p>Kit includes ' + kit.items[0] + ', ' + kit.items[1] + ' and ' + kit.items[2] + '. ' + tk(kit.price) + ' installed. Add more panels any time for extra daytime power.</p><button class="btn" data-add="' + kit.id + '">Add kit to order</button>' :
      '<small>We recommend</small><h4>A custom commercial system</h4><p>Your load needs more than 5.2 kW. Our engineers will design a 3-phase system for you.</p><button class="btn" data-demo-form>Request a quote</button>';
  }
  $('#apps').addEventListener('click', function (e) {
    var b = e.target.closest('[data-iq],[data-dq]'); if (!b) return;
    var i = +(b.getAttribute('data-iq') || b.getAttribute('data-dq'));
    APPS[i].q = Math.max(0, Math.min(20, APPS[i].q + (b.hasAttribute('data-iq') ? 1 : -1))); calc();
  });
  $('#hrs').addEventListener('input', calc);
  calc();

  /* ---------- category blocks ---------- */
  function pcard(p) {
    var save = p.was - p.price, pct = Math.round(save / p.was * 100);
    return '<div class="pc"><div class="im" data-quick="' + p.id + '">' + draw(p) + '<span class="off">-' + pct + '% OFF</span>' + (p.isNew ? '<span class="new">NEW</span>' : '') + '</div><div class="brand">' + esc(p.brand) + '</div><h4>' + esc(p.name) + '</h4><div class="spec">' + esc(p.spec) + '</div>' +
      '<div class="pr"><b>' + tk(p.price) + '</b><s>' + tk(p.was) + '</s></div><div class="save">Save ' + tk(save) + '</div><div class="stock' + (p.stock < 10 ? ' low' : '') + '">' + (p.stock < 10 ? 'Only ' + p.stock + ' left' : 'In stock') + '</div><button class="order" data-add="' + p.id + '">Add to order</button></div>';
  }
  function blocks() {
    var q = $('#q').value.trim().toLowerCase(), c = $('#qc').value;
    if (q || c) {
      var list = PRODUCTS.filter(function (p) { return p.cat && (!c || p.cat === c) && (!q || (p.name + ' ' + p.brand + ' ' + p.spec).toLowerCase().indexOf(q) >= 0); });
      $('#blocks').innerHTML = '<section class="wrap block" id="blk-results"><div class="block-h" style="background:linear-gradient(160deg,#0b2f4a,#1d5a86)"><div><small>Search</small><h3>' + list.length + ' result' + (list.length === 1 ? '' : 's') + '</h3><ul><li>' + esc(q || 'All') + (c ? ' in ' + CATS.filter(function (x) { return x.id === c; })[0].name : '') + '</li></ul></div><a href="#" id="clearQ">Clear search ×</a></div><div class="grid">' + (list.length ? list.map(pcard).join('') : '<div class="noresult">No products found. Try “inverter”, “550W” or “battery”.</div>') + '</div></section>';
      $('#clearQ').onclick = function (e) { e.preventDefault(); $('#q').value = ''; $('#qc').value = ''; blocks(); };
      return;
    }
    $('#blocks').innerHTML = CATS.map(function (c) {
      var list = PRODUCTS.filter(function (p) { return p.cat === c.id; });
      return '<section class="wrap block" id="blk-' + c.id + '"><div class="block-h" style="background:' + c.color + '"><div><small>Category</small><h3>' + c.name + '</h3><ul>' + c.sub.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div><a href="#" data-cat-all="' + c.id + '">View all →</a><i>' + Q1.draw(c.art, { bg1: 'rgba(0,0,0,0)', bg2: 'rgba(0,0,0,0)', c1: '#ffffff', c2: '#dddddd', deco: false }) + '</i></div><div class="grid">' + list.map(pcard).join('') + '</div></section>';
    }).join('');
  }
  blocks();
  function doSearch() { blocks(); $('#blocks').scrollIntoView({ behavior: 'smooth' }); }
  $('#qb').onclick = function (e) { e.preventDefault(); doSearch(); };
  $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });
  $('#qc').addEventListener('change', doSearch);

  /* ---------- brands + FAQ ---------- */
  $('#brands').innerHTML = [['Helion', 'Solar panels'], ['VoltEdge', 'Inverters'], ['Ampere One', 'Batteries'], ['Sunvia', 'Panels & lights'], ['Gridline', 'Commercial'], ['Lumio', 'Smart lighting']]
    .map(function (b) { return '<div><span>' + b[0] + '<small>' + b[1] + '</small></span></div>'; }).join('');
  var FAQ = [
    ['How much does a home solar system cost?', 'A 1.5 kW home kit starts from ৳1,45,000 installed. Most families choose 3.6 kW, which costs about ৳2,85,000 with a lithium battery.'],
    ['Can I run my AC on solar?', 'Yes. A 1-ton inverter AC needs about 5.2 kW of inverter and 8–10 panels. Use the load calculator above to check.'],
    ['What is net metering?', 'With an on-grid or hybrid system you can sell extra power to the grid. We handle the application with your distribution company.'],
    ['How long do panels and batteries last?', 'Panels carry a 25–30 year performance warranty. LiFePO4 batteries last 6000 cycles, about 15 years of daily use.'],
    ['Do you offer EMI?', 'Yes, 0% EMI for up to 12 months on cards from 20+ banks, and easy instalments for businesses.'],
  ];
  $('#faq').innerHTML = FAQ.map(function (f, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>'; }).join('');

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-story]');
    if (s) { openStory(+s.getAttribute('data-story')); return; }
    var n = e.target.closest('[data-st-next]');
    if (n && !e.target.closest('[data-add]')) { openStory(+n.getAttribute('data-st-next')); return; }
    var all = e.target.closest('[data-cat-all]');
    if (all) { e.preventDefault(); $('#qc').value = all.getAttribute('data-cat-all'); doSearch(); }
  });

  Q1.init({
    products: PRODUCTS, currency: '৳', locale: 'en-IN', cartLabel: 'My order', checkoutLabel: 'Confirm order', addLabel: 'Add to order', addedText: 'Added to order',
    shippingNote: 'Delivery and installation are scheduled after a free site survey.',
    demoText: 'Demo website for a solar and electronics shop, built by Q1 Solution. Orders are not processed.',
  });
})();
