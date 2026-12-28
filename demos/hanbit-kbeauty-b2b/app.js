/* Hanbit Trade demo: K-beauty B2B wholesale with MOQ, tier pricing, quote cart, currency switch,
   landed-cost shipping estimator and trade account / RFQ forms. Brands and figures are fictional. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- currency ---------- */
  var CUR = { USD: { s: '$', r: 1 }, EUR: { s: '€', r: 0.92 }, GBP: { s: '£', r: 0.79 } };
  var cur = 'USD';
  try { cur = localStorage.getItem('hanbit-cur') || 'USD'; } catch (e) {}
  if (!CUR[cur]) cur = 'USD';
  var fx = function (usd) { return usd * CUR[cur].r; };
  var m = function (usd, dp) { var v = fx(usd); return CUR[cur].s + v.toLocaleString('en-US', { minimumFractionDigits: dp == null ? 2 : dp, maximumFractionDigits: dp == null ? 2 : dp }); };

  /* ---------- brands ---------- */
  var BRANDS = [
    { id: 'dalbit', n: 'Dalbit Lab', kr: '달빛 · moonlight', st: 'font-family:Fraunces,serif;font-size:27px;font-weight:600', line: 'Rice & ferment skincare', skus: 64, art: 'serum', look: { c1: '#f3ece2', c2: '#e0d2bf', cap: '#c9a46a' } },
    { id: 'soom', n: 'SOOMGYEOL', kr: '숨결 · breath', st: 'font-weight:700;letter-spacing:.2em;font-size:17px', line: 'Cica calming care', skus: 48, art: 'jar', look: { c1: '#cfe3d4', c2: '#a9c9b1', cap: '#ffffff' } },
    { id: 'haneul', n: 'haneul skin', kr: '하늘 · sky', st: 'font-weight:600;font-size:25px;letter-spacing:-.03em;color:#2b6cb0', line: 'Sun care & UV', skus: 32, art: 'tube', look: { c1: '#cfe3f7', c2: '#8fb8e6', cap: '#1e3a5f' } },
    { id: 'mul', n: 'Mulgyeol', kr: '물결 · wave', st: 'font-family:Fraunces,serif;font-style:italic;font-size:27px;color:#0e7490', line: 'Deep hydration', skus: 41, art: 'jar', look: { c1: '#d6f0f5', c2: '#9fd8e4', cap: '#0e7490' } },
    { id: 'banjjak', n: 'BANJJAK', kr: '반짝 · sparkle', st: 'font-weight:800;font-size:22px;letter-spacing:.04em;color:#be185d', line: 'Colour cosmetics', skus: 120, art: 'lipstick', look: { c1: '#be185d', cap: '#e5c07b' } },
    { id: 'ondo', n: 'ondo.', kr: '온도 · warmth', st: 'font-weight:700;font-size:28px;letter-spacing:-.05em;color:#b45309', line: 'Masks & sleeping packs', skus: 36, art: 'box', look: { c1: '#f6d7b0', c2: '#e3ae6c' } },
    { id: 'pureum', n: 'Pureum', kr: '푸름 · green', st: 'font-family:Fraunces,serif;font-size:26px;font-weight:500;color:#3f6212', line: 'Green tea & mugwort', skus: 52, art: 'serum', look: { c1: '#d9e8c4', c2: '#a8c784', cap: '#3f6212' } },
    { id: 'seoulglow', n: 'Seoul Glow Co.', kr: '서울 · Seoul', st: 'font-weight:600;font-size:20px;letter-spacing:.02em', line: 'Clean everyday basics', skus: 29, art: 'tube', look: { c1: '#f4e1dc', c2: '#e6bfb5', cap: '#161a1d' } },
  ];
  var BPH = { dalbit: 'h1', soom: 'h4', haneul: 'h5', mul: 'h7', banjjak: 'h9', ondo: 'h11', pureum: 'h12', seoulglow: 'h2' };
  BRANDS.forEach(function (b) { b.look = Object.assign({}, b.look, { photo: 'img/' + BPH[b.id] + '.jpg' }); });
  $('#brandGrid').innerHTML = BRANDS.map(function (b) { return '<div class="brand" data-brand="' + b.id + '"><div><span class="wm" style="' + b.st + '">' + b.n + '</span><div class="kr">' + b.kr + '</div></div><div class="bt"><span>' + b.line + '<br><b>' + b.skus + ' SKUs</b></span></div><i>' + Q1.draw(b.art, Object.assign({ bg1: '#ffffff', bg2: '#ffffff', deco: false }, b.look)) + '</i></div>'; }).join('');
  var brandName = function (id) { return BRANDS.filter(function (b) { return b.id === id; })[0].n; };

  /* ---------- SKUs ---------- */
  // base = USD unit price at the first tier (24–119 units)
  function S(id, brand, name, size, cat, base, carton, stock, art, look, tag) { return { id: id, brand: brand, title: name, size: size, cat: cat, base: base, carton: carton, stock: stock, art: art, look: look, tag: tag }; }
  var SKUS = [
    S('h1', 'dalbit', 'Rice Toner', '150 ml', 'Toners', 4.8, 60, 380, 'serum', { c1: '#f3ece2', c2: '#e0d2bf', cap: '#c9a46a', label: 'RICE', sub: 'TONER 150ML', bg1: '#f7f0e6', bg2: '#ecdfcd' }, 'Best seller'),
    S('h2', 'dalbit', 'Rice Cleansing Foam', '120 ml', 'Cleansers', 3.6, 72, 420, 'tube', { c1: '#f1e6d6', c2: '#d9c4a6', cap: '#c9a46a', label: 'RICE', bg1: '#f7f0e6', bg2: '#ecdfcd' }),
    S('h3', 'soom', 'Cica Calming Ampoule', '50 ml', 'Serums & ampoules', 6.9, 80, 210, 'serum', { c1: '#cfe3d4', c2: '#a9c9b1', cap: '#2f5d3a', label: 'CICA', sub: 'AMPOULE', bg1: '#eef6f0', bg2: '#d9eadd' }, 'Trending'),
    S('h4', 'soom', 'Cica Barrier Cream', '50 ml', 'Creams', 7.4, 60, 160, 'jar', { c1: '#dcebdf', c2: '#b7d3bd', cap: '#2f5d3a', label: 'CICA', sub: 'CREAM', bg1: '#eef6f0', bg2: '#d9eadd' }),
    S('h5', 'haneul', 'Aqua Sun Gel SPF50+ PA++++', '50 ml', 'Sun care', 5.2, 100, 540, 'tube', { c1: '#cfe3f7', c2: '#8fb8e6', cap: '#1e3a5f', label: 'SPF50+', bg1: '#eef5fd', bg2: '#d8e7f8' }, 'Best seller'),
    S('h6', 'haneul', 'Mineral Sun Balm', '50 g', 'Sun care', 5.9, 120, 48, 'lipstick', { c1: '#e8eef6', cap: '#8fb8e6', bg1: '#eef5fd', bg2: '#d8e7f8' }),
    S('h7', 'mul', 'Hyaluronic Water Cream', '80 ml', 'Creams', 6.6, 48, 300, 'jar', { c1: '#d6f0f5', c2: '#9fd8e4', cap: '#0e7490', label: 'WATER', sub: 'CREAM', bg1: '#ecf8fa', bg2: '#d3eef3' }),
    S('h8', 'mul', 'Toner Pads (70 pads)', '160 ml', 'Toners', 7.9, 40, 90, 'jar', { c1: '#e6f5f8', c2: '#bfe3ea', cap: '#ffffff', label: 'PADS', sub: '70 SHEETS', bg1: '#ecf8fa', bg2: '#d3eef3' }),
    S('h9', 'banjjak', 'Velvet Lip Tint', '4 g', 'Makeup', 2.9, 200, 1200, 'lipstick', { c1: '#be185d', cap: '#e5c07b', bg1: '#fdf0f5', bg2: '#f8d9e6' }, 'New'),
    S('h10', 'banjjak', 'Glow Blush Palette', '6 shades', 'Makeup', 8.8, 48, 140, 'palette', { shades: ['#f4d6c3', '#ecc6ae', '#e2b496', '#d6a07f', '#f7e0d0', '#e8bfa3'], bg1: '#fdf0f5', bg2: '#f8d9e6' }),
    S('h11', 'ondo', 'Mugwort Clay Mask', '100 ml', 'Masks', 4.4, 60, 610, 'box', { c1: '#f6d7b0', c2: '#e3ae6c', label: 'ONDO', bg1: '#fbf1e4', bg2: '#f3dfc4' }),
    S('h12', 'pureum', 'Green Tea Seed Serum', '80 ml', 'Serums & ampoules', 6.2, 60, 260, 'serum', { c1: '#d9e8c4', c2: '#a8c784', cap: '#3f6212', label: 'GREEN', sub: 'TEA SERUM', bg1: '#f2f7ea', bg2: '#e1ecd0' }),
  ];
  /* real product photos (Burst by Shopify, free licence) */
  SKUS.forEach(function (s) { s.look = Object.assign({}, s.look, { photo: 'img/' + s.id + '.jpg' }); });
  var TIERS = [[24, 1], [120, 0.875], [600, 0.77]];
  var tierIdx = function (q) { return q >= 600 ? 2 : q >= 120 ? 1 : 0; };
  var unitUsd = function (s, q) { return Math.round(s.base * TIERS[tierIdx(q)][1] * 100) / 100; };
  var sku = function (id) { return SKUS.filter(function (s) { return s.id === id; })[0]; };

  // kit products (prices follow currency and tier; updated by reprice())
  var PRODUCTS = SKUS.map(function (s) { return { id: s.id, name: brandName(s.brand) + ' ' + s.title, category: s.size, variant: s.size, price: fx(s.base), art: s.art, look: s.look, desc: s.size + ' · MOQ 24 units · carton of ' + s.carton + '. Tier prices: ' + TIERS.map(function (t) { return t[0] + '+ ' + m(s.base * t[1]); }).join(', ') + ' per unit.', points: ['Authentic, with brand authorisation', 'Expiry 18+ months at dispatch', 'Mix with other SKUs of the same brand'] }; });
  function cartQty(id) { var l = Q1.cart().filter(function (x) { return x.id === id; })[0]; return l ? l.q : 0; }
  function reprice() {
    PRODUCTS.forEach(function (p) { var s = sku(p.id); p.price = Math.round(fx(unitUsd(s, Math.max(24, cartQty(p.id)))) * 100) / 100; p.variant = s.size + ' · ' + m(unitUsd(s, Math.max(24, cartQty(p.id)))) + '/unit'; });
    Q1.set({ currency: CUR[cur].s });
  }

  /* ---------- catalogue ---------- */
  var CATS = ['All', 'Cleansers', 'Toners', 'Serums & ampoules', 'Creams', 'Sun care', 'Masks', 'Makeup'];
  var cat = 'All', q = '', brandF = '', qty = {};
  SKUS.forEach(function (s) { qty[s.id] = 24; });
  $('#cats').innerHTML = CATS.map(function (c) { return '<button data-cat="' + c + '">' + c + '</button>'; }).join('');
  function skuCard(s) {
    var n = qty[s.id], ti = tierIdx(n), u = unitUsd(s, n);
    return '<article class="sku"><div class="im" data-quick="' + s.id + '">' + Q1.draw(s.art, Object.assign({ deco: false }, s.look)) + (s.tag ? '<span class="badge">' + s.tag + '</span>' : '') + '<span class="stock' + (s.stock < 100 ? ' low' : '') + '">' + s.stock.toLocaleString('en-US') + ' in stock</span></div>' +
      '<div class="bd"><span class="br">' + brandName(s.brand) + '</span><h4>' + esc(s.title) + '</h4><span class="sz">' + s.size + '</span>' +
      '<div class="tiers">' + TIERS.map(function (t, i) { return '<div class="' + (i === ti ? 'on' : '') + '"><small>' + t[0] + '+ units</small><b>' + m(s.base * t[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="meta"><span>MOQ 24 · carton ' + s.carton + '</span><span>RRP ₩' + (Math.round(s.base * 3.8 * 1350 / 1000) * 1000).toLocaleString('en-US') + '</span></div>' +
      '<div class="row"><div class="qty"><button data-dq="' + s.id + '" aria-label="Less">−</button><span>' + n + '</span><button data-iq="' + s.id + '" aria-label="More">+</button></div><button class="btn" data-addq="' + s.id + '">Add to quote</button></div>' +
      '<div class="line">' + n + ' × ' + m(u) + ' = <b>' + m(u * n) + '</b>' + (ti < 2 ? ' · ' + (TIERS[ti + 1][0] - n) + ' more for ' + m(s.base * TIERS[ti + 1][1]) : ' · best price') + '</div></div></article>';
  }
  function drawGrid() {
    $$('#cats button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cat') === cat); });
    var ql = q.toLowerCase();
    var list = SKUS.filter(function (s) { return (cat === 'All' || s.cat === cat) && (!brandF || s.brand === brandF) && (!ql || (brandName(s.brand) + ' ' + s.title + ' ' + s.cat).toLowerCase().indexOf(ql) >= 0); });
    $('#grid').innerHTML = list.length ? list.map(skuCard).join('') : '<div class="none">No products match. Send us an RFQ and we will source it for you.</div>';
  }
  drawGrid();
  $('#q').addEventListener('input', function () { q = this.value.trim(); brandF = ''; drawGrid(); });

  /* ---------- hero shelf + OEM art ---------- */
  $('#shelf').innerHTML = ['h1', 'h5', 'h3', 'h9', 'h7'].map(function (id) { var s = sku(id); return '<span>' + Q1.draw(s.art, Object.assign({ deco: false }, s.look)) + '</span>'; }).join('');
  $('#oemArt').innerHTML = '<img loading="lazy" class="oemph" src="img/oem.jpg" alt="Blank cosmetic bottles ready for your label"><div class="lab"><b>Made in Korea</b>CGMP certified partner labs</div>';

  /* ---------- shipping estimator ---------- */
  // [country, express $/kg, air $/kg, sea $/cbm, days express, days air, days sea, duty+VAT % for DDP]
  var DEST = [['Bangladesh', 6.8, 3.4, 110, '4–6', '6–9', '20–28', 37], ['United Arab Emirates', 6.2, 3.0, 95, '3–5', '5–7', '18–24', 10], ['Saudi Arabia', 6.6, 3.3, 105, '4–6', '6–8', '20–26', 20], ['United States', 7.4, 4.1, 140, '3–5', '6–9', '25–35', 6], ['United Kingdom', 7.1, 3.9, 130, '3–5', '6–9', '30–40', 20], ['Germany', 7.0, 3.8, 125, '3–5', '6–9', '30–40', 19], ['Australia', 7.2, 3.9, 120, '4–6', '6–9', '18–25', 10], ['Malaysia', 5.2, 2.6, 80, '2–4', '4–6', '10–14', 10], ['Nepal', 7.8, 4.2, 150, '5–8', '8–12', '30–40', 30], ['Canada', 7.6, 4.2, 145, '4–6', '7–10', '28–38', 13]];
  var ctnKg = 12.5, ctnCbm = 0.055, ctnValue = 420, mode = 'express', term = 'DDP';
  ['#sDest', '#aCountry', '#rCountry'].forEach(function (id) { $(id).innerHTML = DEST.map(function (d) { return '<option>' + d[0] + '</option>'; }).join(''); });
  function ship() {
    var d = DEST[$('#sDest').selectedIndex], n = Math.max(1, Math.min(500, parseInt($('#sCtn').value, 10) || 1));
    $('#sCtn').value = n;
    var kg = n * ctnKg, cbm = n * ctnCbm, goods = n * ctnValue;
    var freight = mode === 'express' ? kg * d[1] : mode === 'air' ? Math.max(180, kg * d[2] + 75) : Math.max(260, Math.max(1, cbm) * d[3] + 180);
    var days = mode === 'express' ? d[4] : mode === 'air' ? d[5] : d[6];
    var origin = term === 'EXW' ? 0 : 45 + n * 1.5;
    if (term === 'EXW') freight = 0;
    var duty = term === 'DDP' ? (goods + freight) * d[7] / 100 : 0;
    var clearance = term === 'DDP' ? 85 : 0;
    var total = freight + origin + duty + clearance;
    var units = n * 60;
    $('#shipOut').innerHTML = '<small>Estimated ' + (term === 'EXW' ? 'pickup cost' : 'landed shipping cost') + '</small><div class="big">' + m(total, 0) + '</div><div class="sub">' + n + ' cartons · ' + kg.toFixed(0) + ' kg · ' + cbm.toFixed(2) + ' cbm · ' + term + ' ' + d[0] + '</div>' +
      '<dl><dt>Freight (' + (mode === 'express' ? 'express courier' : mode === 'air' ? 'air cargo' : 'sea LCL') + ')</dt><dd>' + (term === 'EXW' ? 'Arranged by you' : m(freight, 0)) + '</dd>' +
      '<dt>Export docs &amp; handling</dt><dd>' + (term === 'EXW' ? 'Not included' : m(origin, 0)) + '</dd>' +
      '<dt>Import duty &amp; taxes (~' + d[7] + '%)</dt><dd>' + (term === 'DDP' ? m(duty, 0) : 'Paid by you on arrival') + '</dd>' +
      '<dt>Customs clearance</dt><dd>' + (term === 'DDP' ? m(clearance, 0) : '–') + '</dd>' +
      '<dt>Transit time</dt><dd>' + (term === 'EXW' ? 'Your forwarder' : days + ' days') + '</dd>' +
      '<dt>Per unit (≈' + units.toLocaleString('en-US') + ' units)</dt><dd>' + m(total / units) + '</dd></dl>' +
      '<div class="tip">' + (mode !== 'sea' && n >= 40 ? 'Tip: at ' + n + ' cartons, sea freight is usually much cheaper per unit.' : mode === 'sea' && n < 15 ? 'Tip: under 15 cartons, air cargo is often close in price and 3× faster.' : 'Estimates assume goods worth about ' + m(ctnValue, 0) + ' per carton. Duty rates are indicative.') + '</div>';
  }
  $('#sDest').addEventListener('change', ship);
  $('#sCtn').addEventListener('input', ship);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sc]'); if (b) { $('#sCtn').value = (parseInt($('#sCtn').value, 10) || 1) + +b.getAttribute('data-sc') * 5; ship(); return; }
    var md = e.target.closest('[data-m]'); if (md) { mode = md.getAttribute('data-m'); $$('#sMode button').forEach(function (x) { x.classList.toggle('on', x === md); }); ship(); return; }
    var tm = e.target.closest('[data-t]'); if (tm) { term = tm.getAttribute('data-t'); $$('#sTerm button').forEach(function (x) { x.classList.toggle('on', x === tm); }); ship(); }
  });
  ship();

  /* ---------- forms + FAQ ---------- */
  $('#apTabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ap]'); if (!b) return;
    $$('#apTabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    $('#fAcct').hidden = b.getAttribute('data-ap') !== 'acct'; $('#fRfq').hidden = b.getAttribute('data-ap') !== 'rfq';
  });
  var FAQ = [
    ['What is the minimum order?', 'MOQ is 24 units per SKU and a first order of $1,500. You can mix SKUs within a brand to fill a carton.'],
    ['How do tier prices work?', 'The unit price drops at 120 and 600 units of the same SKU. Your proforma invoice applies the best tier automatically.'],
    ['Which payment terms do you accept?', 'T/T bank transfer (30% deposit, 70% before dispatch), irrevocable L/C at sight for orders above $20,000, and card payment for first orders.'],
    ['Do you provide documents for import?', 'Yes: commercial invoice, packing list, certificate of origin, MFDS certificates, COA and MSDS where needed.'],
    ['Can I see samples first?', 'Trade account holders can order a sample kit of up to 10 SKUs. The sample cost is credited on your first order.'],
  ];
  $('#faq').innerHTML = FAQ.map(function (f, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>'; }).join('');

  /* ---------- currency switch ---------- */
  function applyCur() {
    $('#cur').value = cur;
    $$('[data-usd]').forEach(function (el) { el.textContent = m(+el.getAttribute('data-usd')); });
    PRODUCTS.forEach(function (p) { var s = sku(p.id); p.desc = s.size + ' · MOQ 24 units · carton of ' + s.carton + '. Tier prices: ' + TIERS.map(function (t) { return t[0] + '+ ' + m(s.base * t[1]); }).join(', ') + ' per unit.'; });
    drawGrid(); ship(); reprice();
  }
  $('#cur').addEventListener('change', function () { cur = this.value; try { localStorage.setItem('hanbit-cur', cur); } catch (e) {} applyCur(); });

  /* ---------- catalogue clicks ---------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-cat]'))) { cat = t.getAttribute('data-cat'); brandF = ''; drawGrid(); return; }
    if ((t = e.target.closest('[data-brand]'))) { brandF = t.getAttribute('data-brand'); cat = 'All'; q = ''; $('#q').value = ''; drawGrid(); $('#catalog').scrollIntoView({ behavior: 'smooth' }); return; }
    if ((t = e.target.closest('[data-iq]'))) { var a = t.getAttribute('data-iq'); qty[a] = Math.min(5000, qty[a] + (qty[a] >= 600 ? 60 : qty[a] >= 120 ? 24 : 12)); drawGrid(); return; }
    if ((t = e.target.closest('[data-dq]'))) { var d = t.getAttribute('data-dq'); qty[d] = Math.max(24, qty[d] - (qty[d] > 600 ? 60 : qty[d] > 120 ? 24 : 12)); drawGrid(); return; }
    if ((t = e.target.closest('[data-addq]'))) { var id = t.getAttribute('data-addq'); Q1.add(id, qty[id]); reprice(); $('.quote').click(); return; }
    // cart drawer +/- buttons change quantity by 1; reprice after the kit has updated
    if (e.target.closest('[data-q1-inc],[data-q1-dec]')) setTimeout(reprice, 0);
  });

  // The quick-view button adds one unit; in B2B the minimum is the MOQ, so add 24 instead.
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.getAttribute('data-add'); Q1.add(id, Math.max(24, qty[id] || 24)); reprice(); $('.q1-modal').classList.remove('on'); $('.quote').click();
  }, true);

  Q1.init({
    products: PRODUCTS, currency: CUR[cur].s, locale: 'en-US', cartLabel: 'Quote request', checkoutLabel: 'Send quote request', addLabel: 'Add to quote', addedText: 'Added to quote', emptyText: 'Your quote is empty. Add products at MOQ (24 units).',
    shippingNote: 'Unit prices update with tier discounts. Freight and duties are added in your formal quote.',
    demoText: 'Demo website for a B2B K-beauty wholesaler, built by Q1 Solution. Quotes are not sent.',
  });
  applyCur();
})();
