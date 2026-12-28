/* Maple & Stone demo: buy/rent search, listing detail with gallery, saved homes, mortgage calculator. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var AREAS = [['Leslieville', 'n2', 'Leafy streets, brunch spots and quick access downtown.'], ['The Annex', 'n4', 'Victorian homes near the university and Bloor Street.'], ['Liberty Village', 'n1', 'Modern condos, parks and offices for young professionals.'], ['Etobicoke', 'n3', 'Lakeside parks, larger lots and good schools.']];
  // id, mode, title, area, type, beds, baths, sqft, price, days, extra
  var L = [
    ['l1', 'buy', 'Modern family home with garden studio', 'Etobicoke', 'House', 4, 3, 2650, 1489000, 2, 'Open-plan kitchen, floor-to-ceiling windows, detached studio.'],
    ['l2', 'buy', 'Bright detached house, double garage', 'Etobicoke', 'House', 4, 3, 2400, 1249000, 5, 'Renovated kitchen, finished basement, south-facing garden.'],
    ['l3', 'buy', 'Stone-front classic on a quiet crescent', 'The Annex', 'House', 5, 4, 3200, 2195000, 9, 'Original details, arched entry, landscaped front garden.'],
    ['l4', 'buy', 'Custom-built home with arched windows', 'Etobicoke', 'House', 5, 5, 3900, 2650000, 1, 'Built 2019, heated floors, three-car driveway.'],
    ['l5', 'buy', 'Brick bungalow-style cottage', 'Leslieville', 'House', 3, 2, 1650, 1095000, 12, 'Renovated bathrooms, large back garden, steps to the park.'],
    ['l6', 'buy', 'Tudor-style home with red front door', 'Leslieville', 'House', 3, 2, 1820, 1179000, 6, 'Fireplace, new roof 2024, walk to schools.'],
    ['l7', 'rent', 'Georgian brick house, fully furnished', 'The Annex', 'House', 4, 3, 2300, 6200, 3, 'Furnished, 12-month lease, parking for two.'],
    ['l8', 'buy', 'Lake-view boathouse home', 'Etobicoke', 'House', 3, 3, 2100, 1890000, 15, 'Private dock, wraparound deck, water views from every room.'],
    ['l9', 'rent', 'Two-bed condo with bay windows', 'Liberty Village', 'Condo', 2, 2, 980, 3350, 1, 'Gym, concierge, locker and one parking spot.'],
    ['l10', 'buy', 'Corner condo with floor-to-ceiling glass', 'Liberty Village', 'Condo', 2, 2, 1040, 789000, 4, 'Wraparound balcony, new appliances, 24 h concierge.'],
    ['l11', 'buy', 'Stone manor on a ravine lot', 'The Annex', 'House', 6, 5, 4600, 3450000, 21, 'Turret, chef’s kitchen, backs onto a ravine.'],
    ['l12', 'rent', 'Modern townhouse, two entrances', 'Leslieville', 'Townhouse', 3, 3, 1500, 4600, 2, 'Rooftop terrace, EV charger, pet friendly.'],
  ].map(function (r) { return { id: r[0], mode: r[1], title: r[2], area: r[3], type: r[4], beds: r[5], baths: r[6], sqft: r[7], price: r[8], days: r[9], text: r[10] }; });
  var mode = 'buy', saved = {};
  try { saved = JSON.parse(localStorage.getItem('ms-saved') || '{}'); } catch (e) {}
  $('#fArea').innerHTML += AREAS.map(function (a) { return '<option>' + a[0] + '</option>'; }).join('');
  var fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-CA'); };
  var priceOf = function (l) { return l.mode === 'rent' ? fmt(l.price) + '<small>/month</small>' : fmt(l.price); };
  function list() {
    var a = $('#fArea').value, t = $('#fType').value, b = +$('#fBeds').value, s = $('#sort').value;
    var r = L.filter(function (l) { return l.mode === mode && (!a || l.area === a) && (!t || l.type === t) && l.beds >= b; });
    r.sort(function (x, y) { return s === 'low' ? x.price - y.price : s === 'high' ? y.price - x.price : x.days - y.days; });
    return r;
  }
  function render() {
    var r = list();
    $('#lEye').textContent = mode === 'buy' ? 'Homes for sale' : 'Homes for rent';
    $('#count').textContent = r.length + (r.length === 1 ? ' home' : ' homes');
    $('#grid').innerHTML = r.length ? r.map(function (l) {
      return '<article class="lc" data-reveal><div class="im" data-open="' + l.id + '"><img loading="lazy" src="img/' + l.id + '.jpg" alt="' + l.title + '"><span class="tag">' + (l.days <= 3 ? 'New · ' + l.days + 'd ago' : l.type) + '</span><button class="heart' + (saved[l.id] ? ' on' : '') + '" data-save="' + l.id + '" aria-label="Save">♥</button></div>' +
        '<div class="bd" data-open="' + l.id + '"><div class="p">' + priceOf(l) + '</div><h3>' + l.title + '</h3><span class="loc">' + l.area + ', Toronto</span><div class="specs"><span>' + l.beds + ' bd</span><span>' + l.baths + ' ba</span><span>' + l.sqft.toLocaleString() + ' sq ft</span></div></div></article>';
    }).join('') : '<div class="empty">No homes match. Try fewer filters.</div>';
    $('#savedN').textContent = Object.keys(saved).length;
  }
  $('#areaGrid').innerHTML = AREAS.map(function (a) { var n = L.filter(function (l) { return l.area === a[0]; }).length; return '<a href="#listings" class="ar" data-area="' + a[0] + '"><img loading="lazy" src="img/' + a[1] + '.jpg" alt="' + a[0] + '"><div><b>' + a[0] + '</b><span>' + a[2] + '</span><em>' + n + ' listings →</em></div></a>'; }).join('');
  function open(id) {
    var l = L.filter(function (x) { return x.id === id; })[0];
    var pics = [l.id, 'in-kitchen', 'in-living', 'in-bed', 'in-bath'];
    var pay = l.mode === 'buy' ? monthly(l.price, 20, 4.79) : 0;
    Q1.modal('<div class="ld"><div class="gal"><img loading="lazy" id="gMain" src="img/' + pics[0] + '.jpg" alt=""><div class="th">' + pics.map(function (p, i) { return '<img loading="lazy" src="img/' + p + '.jpg" data-g="' + p + '"' + (i ? '' : ' class="on"') + ' alt="">'; }).join('') + '</div></div>' +
      '<div class="info"><span class="eyebrow">' + l.area + ' · ' + l.type + '</span><h3>' + l.title + '</h3><div class="p">' + priceOf(l) + '</div><div class="specs"><span>' + l.beds + ' bedrooms</span><span>' + l.baths + ' bathrooms</span><span>' + l.sqft.toLocaleString() + ' sq ft</span></div><p>' + l.text + ' Listed ' + l.days + ' day' + (l.days > 1 ? 's' : '') + ' ago.</p>' +
      (pay ? '<div class="est">Est. ' + fmt(pay) + '/month with 20% down</div>' : '<div class="est">1st month + deposit. Credit check required.</div>') +
      '<form data-demo-form="form" class="tour"><b>Book a viewing</b><div class="f2"><input type="date" required><select><option>In person</option><option>Video tour</option></select></div><input required placeholder="Your name"><input required type="email" placeholder="Email"><button class="btn">Request viewing</button></form></div></div>');
  }
  function monthly(price, downPct, rate) { var P = price * (1 - downPct / 100), r = rate / 100 / 12, n = 300; return P * r / (1 - Math.pow(1 + r, -n)); }
  function ltt(p) { var t = 0, b = [[55000, .005], [250000, .01], [400000, .015], [2000000, .02], [Infinity, .025]], prev = 0; b.forEach(function (x) { if (p > prev) { t += (Math.min(p, x[0]) - prev) * x[1]; prev = x[0]; } }); return t * 2; }
  function calc() {
    var p = +$('#mPrice').value, d = +$('#mDown').value, r = +$('#mRate').value;
    $('#vPrice').textContent = fmt(p); $('#vDown').textContent = d + '%'; $('#vRate').textContent = r.toFixed(2) + '%';
    $('#mPay').textContent = fmt(monthly(p, d, r)) + '/mo'; $('#mAmt').textContent = fmt(p * (1 - d / 100)); $('#mLtt').textContent = fmt(ltt(p)); $('#mDp').textContent = fmt(p * d / 100);
  }
  ['#mPrice', '#mDown', '#mRate'].forEach(function (s) { $(s).addEventListener('input', calc); });
  ['#fArea', '#fType', '#fBeds', '#sort'].forEach(function (s) { $(s).addEventListener('change', render); });
  function setMode(m) { mode = m; document.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); render(); }
  $('#search').addEventListener('submit', function (e) { e.preventDefault(); render(); $('#listings').scrollIntoView({ behavior: 'smooth' }); });
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-save]'))) { e.stopPropagation(); var id = t.getAttribute('data-save'); if (saved[id]) delete saved[id]; else saved[id] = 1; try { localStorage.setItem('ms-saved', JSON.stringify(saved)); } catch (x) {} render(); Q1.toast(saved[id] ? 'Saved to your homes' : 'Removed from saved'); }
    else if ((t = e.target.closest('[data-open]'))) open(t.getAttribute('data-open'));
    else if ((t = e.target.closest('[data-g]'))) { $('#gMain').src = 'img/' + t.getAttribute('data-g') + '.jpg'; document.querySelectorAll('[data-g]').forEach(function (x) { x.classList.toggle('on', x === t); }); }
    else if ((t = e.target.closest('[data-m]'))) setMode(t.getAttribute('data-m'));
    else if ((t = e.target.closest('[data-mode]'))) setMode(t.getAttribute('data-mode'));
    else if ((t = e.target.closest('[data-area]'))) { $('#fArea').value = t.getAttribute('data-area'); render(); }
    else if (e.target.closest('#savedBtn')) { var ids = Object.keys(saved); if (!ids.length) { Q1.toast('Tap ♥ on a home to save it'); return; } Q1.modal('<div class="enq"><h3>Saved homes</h3>' + ids.map(function (id) { var l = L.filter(function (x) { return x.id === id; })[0]; return '<div class="sv" data-open="' + id + '"><img loading="lazy" src="img/' + id + '.jpg" alt=""><span><b>' + l.title + '</b>' + l.area + ' · ' + priceOf(l) + '</span></div>'; }).join('') + '</div>'); }
  });
  Q1.init({ products: [] });
  render(); calc();
})();
