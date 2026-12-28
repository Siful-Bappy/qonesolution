/* Shustho Pharmacy demo: medicine search with generic names, Rx badges, pack sizes, prescription upload,
   generic price comparison, doctor consult and refill plan. Brand and company names are fictional. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tk = function (n) { return '৳' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); };
  var ic = function (d) { return '<svg viewBox="0 0 24 24"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };

  /* ---------- medicines ---------- */
  // [id, brand, strength, generic, company, form, rx, concern, strip price, units per strip, strips per box, art, look]
  var RAW = [
    ['m1', 'Feverin', '500 mg', 'Paracetamol', 'Nirmal Pharma', 'Tablet', false, 'fever', 12, 10, 20, 'box', { c1: '#1546b8', c2: '#0f3793', label: 'FEVERIN', bg1: '#eef3ff', bg2: '#dfe7fb' }],
    ['m2', 'Gastrozol', '20 mg', 'Omeprazole', 'Arogya Labs', 'Capsule', false, 'gastric', 60, 10, 10, 'capsule', { c1: '#7c3aed', bg1: '#f3efff', bg2: '#e5dcfc' }],
    ['m3', 'Glucoset', '500 mg', 'Metformin', 'Shefa Pharmaceuticals', 'Tablet', true, 'diabetes', 45, 10, 10, 'pills', { c1: '#0f9b6c', c2: '#0b7a55', label: 'GLUCOSET', sub: 'Metformin 500', bg1: '#e9f8f1', bg2: '#d3f0e3' }],
    ['m4', 'Amlocard', '5 mg', 'Amlodipine', 'Biomed Bangla', 'Tablet', true, 'heart', 50, 10, 10, 'box', { c1: '#c81e24', c2: '#9b1419', label: 'AMLOCARD', bg1: '#fff0f0', bg2: '#fbdcdc' }],
    ['m5', 'Allerfree', '10 mg', 'Cetirizine', 'Nirmal Pharma', 'Tablet', false, 'allergy', 30, 10, 10, 'box', { c1: '#0891b2', c2: '#0e7490', label: 'ALLERFREE', bg1: '#e8f7fb', bg2: '#d2eef6' }],
    ['m6', 'Breathon', '10 mg', 'Montelukast', 'Ruposhi Pharma', 'Tablet', true, 'allergy', 160, 10, 3, 'pills', { c1: '#f59e0b', c2: '#d97706', label: 'BREATHON', sub: 'Montelukast 10', bg1: '#fff6e5', bg2: '#fde9bf' }],
    ['m7', 'D-Sun', '20000 IU', 'Vitamin D3', 'Arogya Labs', 'Capsule', false, 'vitamins', 90, 4, 5, 'capsule', { c1: '#eab308', bg1: '#fffbe6', bg2: '#fdf1b8' }],
    ['m8', 'Losacor', '50 mg', 'Losartan Potassium', 'Shefa Pharmaceuticals', 'Tablet', true, 'heart', 80, 10, 10, 'pills', { c1: '#1d4ed8', c2: '#1e3a8a', label: 'LOSACOR', sub: 'Losartan 50', bg1: '#eef3ff', bg2: '#dce6fd' }],
    ['m9', 'Zinkid', '20 mg/5 ml', 'Zinc sulfate syrup', 'Pashe Health', 'Syrup', false, 'baby', 55, 1, 1, 'pills', { c1: '#f97316', c2: '#c2410c', cap: '#fff', label: 'ZINKID', sub: '100 ml syrup', bg1: '#fff2e8', bg2: '#fde0cb' }],
    ['m10', 'Azimed', '500 mg', 'Azithromycin', 'Biomed Bangla', 'Tablet', true, 'fever', 105, 3, 10, 'box', { c1: '#0f766e', c2: '#115e59', label: 'AZIMED', bg1: '#e7f7f4', bg2: '#cdeee7' }],
    ['m11', 'Calbon-D', '500 mg + 200 IU', 'Calcium + Vitamin D3', 'Ruposhi Pharma', 'Tablet', false, 'vitamins', 120, 15, 2, 'pills', { c1: '#64748b', c2: '#475569', label: 'CALBON-D', sub: '30 tablets', bg1: '#f1f4f8', bg2: '#e1e7ef' }],
    ['m12', 'Fungex', '1%', 'Clotrimazole cream', 'Pashe Health', 'Cream', false, 'skin', 85, 1, 1, 'tube', { c1: '#db2777', c2: '#9d174d', label: 'FUNGEX', bg1: '#fff0f6', bg2: '#fbdbe9' }],
    ['m13', 'Esoral', '40 mg', 'Esomeprazole', 'Nirmal Pharma', 'Tablet', false, 'gastric', 98, 10, 5, 'box', { c1: '#4f46e5', c2: '#3730a3', label: 'ESORAL', bg1: '#f0f0ff', bg2: '#dfdffb' }],
    ['m14', 'Sitaglip', '50 mg', 'Sitagliptin', 'Shefa Pharmaceuticals', 'Tablet', true, 'diabetes', 230, 10, 3, 'box', { c1: '#16a34a', c2: '#15803d', label: 'SITAGLIP', bg1: '#ecfaf0', bg2: '#d4f2dd' }],
    ['m15', 'ORS-Plus', '10.25 g', 'Oral rehydration salts', 'Pashe Health', 'Sachet', false, 'baby', 6, 1, 20, 'box', { c1: '#0ea5e9', c2: '#0369a1', label: 'ORS', bg1: '#e9f6fe', bg2: '#d2ebfb' }],
  ];
  /* real photos (Burst by Shopify, free licence) */
  RAW.forEach(function (r) { r[12] = Object.assign({}, r[12], { photo: 'img/' + r[0] + '.jpg' }); });
  var MEDS = RAW.map(function (r) { return { id: r[0], brand: r[1], str: r[2], gen: r[3], co: r[4], form: r[5], rx: r[6], concern: r[7], strip: r[8], units: r[9], box: r[10], art: r[11], look: r[12] }; });
  var unitName = function (m) { return m.form === 'Syrup' ? 'bottle' : m.form === 'Cream' ? 'tube' : m.form === 'Sachet' ? 'sachet' : 'strip'; };
  // Two cart products per medicine: one strip (or bottle) and one box
  var PRODUCTS = [];
  MEDS.forEach(function (m) {
    var base = { art: m.art, look: m.look, rating: null, desc: m.gen + ' ' + m.str + ' by ' + m.co + '. ' + (m.rx ? 'Prescription medicine: a pharmacist checks your prescription before dispatch.' : 'Over-the-counter. Read the leaflet and ask a pharmacist if unsure.'),
      points: ['Generic: ' + m.gen, 'Form: ' + m.form + (m.units > 1 ? ' · ' + m.units + ' per ' + unitName(m) : ''), 'Manufacturer: ' + m.co] };
    PRODUCTS.push(Object.assign({ id: m.id, name: m.brand + ' ' + m.str, category: m.gen, variant: '1 ' + unitName(m), price: m.strip, was: Math.round(m.strip * 1.12) }, base));
    if (m.box > 1) PRODUCTS.push(Object.assign({ id: m.id + 'b', name: m.brand + ' ' + m.str, category: m.gen, variant: 'Box of ' + m.box + ' ' + unitName(m) + 's', price: Math.round(m.strip * m.box * 0.95), was: m.strip * m.box }, base));
  });
  var CARE = [
    { id: 'c1', name: 'Digital thermometer', category: 'Devices', price: 290, was: 350, art: 'box', look: { c1: '#0ea5e9', c2: '#0369a1', label: 'TEMP', bg1: '#e9f6fe', bg2: '#d2ebfb' } },
    { id: 'c2', name: 'Baby lotion, 200 ml', category: 'Baby & mom', price: 420, was: 480, art: 'jar', look: { c1: '#fde7f0', c2: '#f9c9dc', cap: '#f472b6', label: 'BABY', sub: 'GENTLE', bg1: '#fff4f8', bg2: '#fde3ee' } },
    { id: 'c3', name: 'Sunscreen SPF 50, 50 ml', category: 'Skin care', price: 650, was: 790, art: 'tube', look: { c1: '#f59e0b', c2: '#b45309', label: 'SPF50', bg1: '#fff8e8', bg2: '#fdebc4' } },
    { id: 'c4', name: 'Hand sanitiser, 500 ml', category: 'Personal care', price: 240, was: 300, art: 'serum', look: { c1: '#a7f3d0', c2: '#34d399', label: 'CLEAN', sub: '70% ALCOHOL', cap: '#0f766e', bg1: '#ecfdf5', bg2: '#d1fae5' } },
    { id: 'c5', name: 'Weekly pill organiser, 7 days', category: 'Devices', price: 390, was: 490, art: 'jar', look: { c1: '#fb923c', c2: '#ea580c', cap: '#fff', label: 'MULTI', sub: 'GUMMIES', bg1: '#fff3ea', bg2: '#fde1cc' } },
  ];
  CARE.forEach(function (c) { c.look = Object.assign({}, c.look, { photo: 'img/' + c.id + '.jpg' }); });
  CARE.forEach(function (c) { c.desc = 'Healthcare product sold by Shustho Pharmacy.'; c.points = ['Genuine product', 'Delivery in 60 minutes in Dhaka']; PRODUCTS.push(c); });
  var med = function (id) { return MEDS.filter(function (m) { return m.id === id; })[0]; };
  var draw = function (art, look) { return Q1.draw(art, Object.assign({ deco: false }, look)); };

  /* ---------- concerns + tabs ---------- */
  var CONCERNS = [
    ['diabetes', 'Diabetes', '#e9f8f1', '#0f9b6c', 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z'],
    ['heart', 'Heart & BP', '#fff0f0', '#c81e24', 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM5 12h4l2-3 2 6 2-3h4'],
    ['fever', 'Fever & pain', '#fff6e5', '#d97706', 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z'],
    ['gastric', 'Gastric', '#f3efff', '#7c3aed', 'M8 4v5a4 4 0 0 0 4 4h1a3 3 0 0 1 0 6H9a4 4 0 0 1-4-4'],
    ['allergy', 'Allergy & cold', '#e8f7fb', '#0891b2', 'M4 12c2-3 5-3 8 0s6 3 8 0M4 17c2-3 5-3 8 0s6 3 8 0M4 7c2-3 5-3 8 0s6 3 8 0'],
    ['vitamins', 'Vitamins', '#fffbe6', '#ca8a04', 'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
    ['skin', 'Skin care', '#fff0f6', '#db2777', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 10h.01M15 10h.01M9 15c1.7 1.3 4.3 1.3 6 0'],
    ['baby', 'Baby care', '#e9f6fe', '#0369a1', 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM6 20c0-3.3 2.7-6 6-6s6 2.7 6 6'],
  ];
  $('#concerns').innerHTML = CONCERNS.map(function (c) { return '<button class="cn" data-concern="' + c[0] + '" style="--cc:' + c[2] + ';--ci:' + c[3] + '"><i>' + ic(c[4]) + '</i>' + c[1] + '</button>'; }).join('');
  var TABS = [['all', 'All'], ['otc', 'No prescription'], ['rx', 'Rx only']];
  $('#ftabs').innerHTML = TABS.map(function (t) { return '<button data-ft="' + t[0] + '">' + t[1] + '</button>'; }).join('');
  var state = { ft: 'all', concern: '', q: '' }, pack = {};

  function medCard(m) {
    var isBox = pack[m.id] === 'box' && m.box > 1, pid = isBox ? m.id + 'b' : m.id, p = PRODUCTS.filter(function (x) { return x.id === pid; })[0];
    return '<article class="med"><div class="im" data-quick="' + pid + '">' + draw(m.art, m.look) + (m.rx ? '<span class="rxk">Rx</span>' : '') + (isBox ? '<span class="off">Save 5%</span>' : '') + '</div>' +
      '<h4>' + m.brand + ' <small>' + m.str + '</small></h4><div class="gn">' + m.gen + '</div><div class="co">' + m.co + ' · ' + m.form + '</div>' +
      (m.box > 1 ? '<select data-pack="' + m.id + '" aria-label="Pack size"><option value="strip"' + (isBox ? '' : ' selected') + '>1 ' + unitName(m) + (m.units > 1 ? ' (' + m.units + ' ' + m.form.toLowerCase() + 's)' : '') + '</option><option value="box"' + (isBox ? ' selected' : '') + '>Box (' + m.box + ' ' + unitName(m) + 's)</option></select>' : '<select disabled><option>1 ' + unitName(m) + '</option></select>') +
      '<div class="pr"><b>' + tk(p.price) + '</b><s>' + tk(p.was) + '</s></div><button class="add" data-add="' + pid + '"' + (m.rx ? ' data-rx' : '') + '>Add to cart</button></article>';
  }
  function drawMeds() {
    $$('#ftabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ft') === state.ft); });
    $$('.cn').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-concern') === state.concern); });
    var q = state.q.toLowerCase();
    var list = MEDS.filter(function (m) {
      return (state.ft === 'all' || (state.ft === 'rx') === m.rx) && (!state.concern || m.concern === state.concern) && (!q || (m.brand + ' ' + m.gen + ' ' + m.co).toLowerCase().indexOf(q) >= 0);
    });
    var c = CONCERNS.filter(function (x) { return x[0] === state.concern; })[0];
    $('#medTitle').textContent = q ? 'Results for “' + state.q + '”' : c ? c[1] + ' medicines' : 'Frequently ordered medicines';
    $('#medGrid').innerHTML = list.length ? list.map(medCard).join('') : '<div class="none">No medicine found. Try the generic name, or <a href="#upload" style="color:var(--b);font-weight:700">upload your prescription</a> and we will find it for you.</div>';
  }
  drawMeds();
  $('#careGrid').innerHTML = CARE.map(function (c) { return '<article class="med"><div class="im" data-quick="' + c.id + '">' + draw(c.art, c.look) + '</div><h4>' + c.name + '</h4><div class="co">' + c.category + '</div><div class="pr"><b>' + tk(c.price) + '</b><s>' + tk(c.was) + '</s></div><button class="add" data-add="' + c.id + '">Add to cart</button></article>'; }).join('');

  /* ---------- search suggestions ---------- */
  var hl = -1;
  function suggest() {
    var q = $('#q').value.trim().toLowerCase(), box = $('#sugg');
    if (q.length < 2) { box.classList.remove('on'); return; }
    var list = MEDS.filter(function (m) { return (m.brand + ' ' + m.gen).toLowerCase().indexOf(q) >= 0; }).slice(0, 6);
    hl = -1;
    box.innerHTML = list.length ? list.map(function (m) { return '<button data-quick="' + m.id + '"><span class="sa">' + draw(m.art, m.look) + '</span><span><b>' + m.brand + ' ' + m.str + (m.rx ? ' <span class="rxk">Rx</span>' : '') + '</b><small>' + m.gen + ' · ' + m.co + '</small></span><em>' + tk(m.strip) + '</em></button>'; }).join('') + '<button data-allres><span><b>See all results for “' + esc($('#q').value.trim()) + '”</b></span></button>'
      : '<div class="none">No match. Upload your prescription and our pharmacist will find it.</div>';
    box.classList.add('on');
  }
  function runSearch() { state.q = $('#q').value.trim(); state.concern = ''; state.ft = 'all'; drawMeds(); $('#sugg').classList.remove('on'); $('#meds').scrollIntoView({ behavior: 'smooth' }); }
  $('#q').addEventListener('input', suggest);
  $('#q').addEventListener('focus', suggest);
  $('#q').addEventListener('keydown', function (e) {
    var items = $$('#sugg button');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hl = Math.max(0, Math.min(items.length - 1, hl + (e.key === 'ArrowDown' ? 1 : -1))); items.forEach(function (b, i) { b.classList.toggle('hl', i === hl); }); }
    else if (e.key === 'Enter') { e.preventDefault(); if (hl >= 0 && items[hl]) items[hl].click(); else runSearch(); }
    else if (e.key === 'Escape') $('#sugg').classList.remove('on');
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('#searchBox')) $('#sugg').classList.remove('on'); });

  /* ---------- prescription upload ---------- */
  var file = null;
  function showFile(f) {
    file = f;
    $('#fileRow').hidden = !f; $('#drop').hidden = !!f;
    if (!f) { $('#rxFile').value = ''; return; }
    $('#fileName').textContent = f.name;
    $('#fileSize').textContent = (f.size / 1024 / 1024).toFixed(2) + ' MB · ready to send';
    var th = $('#fileThumb');
    if (f.type.indexOf('image/') === 0) { var url = URL.createObjectURL(f); th.style.backgroundImage = 'url(' + url + ')'; th.textContent = ''; }
    else { th.style.backgroundImage = ''; th.textContent = 'PDF'; }
  }
  $('#rxFile').addEventListener('change', function () { var f = this.files[0]; if (f && f.size > 10 * 1024 * 1024) { Q1.toast('File is larger than 10 MB'); return; } showFile(f || null); });
  $('#fileX').onclick = function () { showFile(null); };
  ['dragenter', 'dragover'].forEach(function (ev) { $('#drop').addEventListener(ev, function (e) { e.preventDefault(); this.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { $('#drop').addEventListener(ev, function (e) { e.preventDefault(); this.classList.remove('over'); }); });
  $('#drop').addEventListener('drop', function (e) { var f = e.dataTransfer.files[0]; if (f) showFile(f); });
  $('#rxForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!file) { Q1.toast('Please add a photo or PDF of your prescription'); $('#drop').classList.add('over'); setTimeout(function () { $('#drop').classList.remove('over'); }, 900); return; }
    Q1.notice('form');
  });

  /* ---------- generic comparison ---------- */
  var GEN = [
    { g: 'Paracetamol 500 mg', use: 'Fever and pain', rows: [['Feverin', 'Nirmal Pharma', 12], ['Paramol', 'Arogya Labs', 10], ['Temfree', 'Biomed Bangla', 11], ['Acetol', 'Pashe Health', 9]] },
    { g: 'Omeprazole 20 mg', use: 'Acidity and ulcer', rows: [['Gastrozol', 'Arogya Labs', 60], ['Omicap', 'Shefa Pharmaceuticals', 55], ['Prazol', 'Ruposhi Pharma', 48], ['Acidnil', 'Biomed Bangla', 50]] },
    { g: 'Metformin 500 mg', use: 'Type 2 diabetes', rows: [['Glucoset', 'Shefa Pharmaceuticals', 45], ['Metfo', 'Nirmal Pharma', 40], ['Diamet', 'Arogya Labs', 42], ['Glyform', 'Pashe Health', 36]] },
    { g: 'Montelukast 10 mg', use: 'Asthma and allergy', rows: [['Breathon', 'Ruposhi Pharma', 160], ['Monas', 'Biomed Bangla', 150], ['Airlukast', 'Nirmal Pharma', 140], ['Lukair', 'Shefa Pharmaceuticals', 155]] },
    { g: 'Amlodipine 5 mg', use: 'High blood pressure', rows: [['Amlocard', 'Biomed Bangla', 50], ['Amdocal', 'Arogya Labs', 45], ['Pressnil', 'Pashe Health', 32], ['Vasocard', 'Ruposhi Pharma', 40]] },
  ];
  var gi = 0;
  function drawGen() {
    $('#genList').innerHTML = GEN.map(function (g, i) { return '<button class="' + (i === gi ? 'on' : '') + '" data-gen="' + i + '"><b>' + g.g + '</b><span>' + g.use + ' · ' + g.rows.length + ' brands</span></button>'; }).join('');
    var g = GEN[gi], max = Math.max.apply(null, g.rows.map(function (r) { return r[2]; })), min = Math.min.apply(null, g.rows.map(function (r) { return r[2]; }));
    var rows = g.rows.slice().sort(function (a, b) { return a[2] - b[2]; });
    $('#genTable').innerHTML = '<div class="gen-h"><b>' + g.g + '</b><span>Price per strip of 10 · save up to ' + Math.round((1 - min / max) * 100) + '% (' + tk((max - min) * 3) + ' a month at 1 tablet a day)</span></div><table><tr><th>Brand</th><th>Per strip</th><th>Per tablet</th><th>You save</th><th></th></tr>' +
      rows.map(function (r) { var own = med(MEDS.filter(function (m) { return m.brand === r[0]; }).length ? MEDS.filter(function (m) { return m.brand === r[0]; })[0].id : ''); return '<tr><td><b>' + r[0] + '</b>' + (r[2] === min ? '<span class="best">Lowest price</span>' : '') + '<small>' + r[1] + '</small></td><td><b>' + tk(r[2]) + '</b></td><td>' + tk(r[2] / 10) + '</td><td class="sv">' + (r[2] < max ? tk(max - r[2]) : '–') + '</td><td style="text-align:right">' + (own ? '<button class="btn" data-add="' + own.id + '">Add</button>' : '<button class="btn" data-genadd="' + r[0] + '">Add</button>') + '</td></tr>'; }).join('') + '</table>';
  }
  drawGen();

  /* ---------- doctors (roles only, no real people) ---------- */
  var DOCS = [['GP', 'General physician', 'MBBS · 12 yrs experience', '#3b82f6'], ['CH', 'Child specialist', 'MBBS, FCPS · 9 yrs', '#f59e0b'], ['GY', 'Gynaecologist', 'MBBS, FCPS · 14 yrs', '#ec4899'], ['SK', 'Skin specialist', 'MBBS, DDV · 8 yrs', '#10b981']];
  $('#docs').innerHTML = DOCS.map(function (d) { return '<div class="doc"><i style="--dc:' + d[3] + '">' + d[0] + '</i><div><b>' + d[1] + '</b><span>' + d[2] + '</span><em>Available now</em></div><button data-demo-form>Call</button></div>'; }).join('');

  /* ---------- location ---------- */
  var AREAS = [['Dhanmondi', '45 min'], ['Gulshan', '50 min'], ['Mirpur', '60 min'], ['Uttara', '60 min'], ['Mohammadpur', '50 min'], ['Banani', '45 min'], ['Agrabad, Ctg', '60 min'], ['Nasirabad, Ctg', '60 min'], ['Other area', 'Next day']];
  $('#loc').onclick = function () { Q1.modal('<div class="lmodal"><h3>Where should we deliver?</h3><p>Delivery time depends on your area.</p><div class="areas">' + AREAS.map(function (a) { return '<button data-area="' + a[0] + '">' + a[0] + '<small>' + a[1] + '</small></button>'; }).join('') + '</div></div>'); };

  /* ---------- refill segmented controls + FAQ ---------- */
  $$('.seg').forEach(function (s) { s.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$('button', s).forEach(function (x) { x.classList.toggle('on', x === b); }); }); });
  var FAQ = [
    ['Do I need a prescription?', 'Only for medicines marked Rx. Upload a clear photo of a valid prescription and a pharmacist will check it before your order is packed.'],
    ['How fast is delivery?', 'Within 60 minutes in most areas of Dhaka and Chattogram, and next day for the rest of the country.'],
    ['Can I return medicines?', 'Unopened, sealed items can be returned within 3 days. Cold-chain items like insulin cannot be returned once delivered.'],
    ['Are cheaper brands as good?', 'Brands with the same generic and strength are approved for the same use. Ask your doctor before you switch a regular medicine.'],
    ['Is my prescription private?', 'Yes. Only our licensed pharmacists can see it, and it is used only for your order.'],
  ];
  $('#faq').innerHTML = FAQ.map(function (f, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>'; }).join('');

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-concern]'))) { var c = t.getAttribute('data-concern'); state.concern = state.concern === c ? '' : c; state.q = ''; $('#q').value = ''; drawMeds(); $('#meds').scrollIntoView({ behavior: 'smooth' }); return; }
    if ((t = e.target.closest('[data-ft]'))) { state.ft = t.getAttribute('data-ft'); drawMeds(); return; }
    if ((t = e.target.closest('[data-gen]'))) { gi = +t.getAttribute('data-gen'); drawGen(); return; }
    if ((t = e.target.closest('[data-genadd]'))) { Q1.toast(t.getAttribute('data-genadd') + ': we will confirm stock by phone (demo)'); return; }
    if ((t = e.target.closest('[data-allres]'))) { runSearch(); return; }
    if ((t = e.target.closest('[data-area]'))) { $('#locName').textContent = t.getAttribute('data-area') + (t.getAttribute('data-area').indexOf('Ctg') > 0 || t.getAttribute('data-area') === 'Other area' ? '' : ', Dhaka'); $('.q1-modal').classList.remove('on'); Q1.toast('Delivery area updated'); return; }
    if ((t = e.target.closest('[data-rx]'))) { setTimeout(function () { Q1.toast('Rx medicine: upload your prescription at checkout'); }, 1950); }
    if (e.target.closest('#sugg [data-quick]')) $('#sugg').classList.remove('on');
  });
  document.addEventListener('change', function (e) { var s = e.target.closest('[data-pack]'); if (!s) return; pack[s.getAttribute('data-pack')] = s.value; drawMeds(); });

  Q1.init({
    products: PRODUCTS, currency: '৳', locale: 'en-IN', cartLabel: 'Your cart', checkoutLabel: 'Place order', addLabel: 'Add to cart',
    shippingNote: 'Free delivery over ৳999. Rx medicines need a valid prescription.',
    demoText: 'Demo website for an online pharmacy, built by Q1 Solution. Orders are not processed.',
  });
})();
