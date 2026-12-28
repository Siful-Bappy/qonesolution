/* Costa Azul demo: date-based room pricing, promo codes, add rooms and extras to a stay, gallery lightbox. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var ROOMS = [
    { id: 'r1', name: 'Garden Double', size: '28 m²', bed: 'King or twin', view: 'Garden view', rate: 210, left: 6, perks: ['Breakfast', 'Rain shower', 'Terrace'] },
    { id: 'r2', name: 'Sea View Deluxe', size: '34 m²', bed: 'King', view: 'Ocean view', rate: 285, left: 3, perks: ['Breakfast', 'Balcony', 'Nespresso'] },
    { id: 'r3', name: 'Cliff Junior Suite', size: '48 m²', bed: 'King + sofa bed', view: 'Ocean view', rate: 390, left: 2, perks: ['Breakfast', 'Lounge', 'Bathtub'] },
    { id: 'r4', name: 'Family Suite', size: '62 m²', bed: '2 bedrooms', view: 'Pool view', rate: 460, left: 4, perks: ['Breakfast', 'Kids club', 'Kitchenette'] },
  ];
  var EXTRAS = [{ id: 'x1', name: 'Atlantic spa ritual, 90 min', price: 145 }, { id: 'x2', name: 'Dinner for two at Maré', price: 120 }, { id: 'x3', name: 'Sea caves boat trip', price: 45 }];
  var today = new Date(); var a = new Date(today); a.setDate(a.getDate() + 30); var b = new Date(a); b.setDate(b.getDate() + 4);
  var iso = function (d) { return d.toISOString().slice(0, 10); };
  $('#cin').value = iso(a); $('#cout').value = iso(b); $('#cin').min = iso(today);
  function nights() { var n = Math.round((new Date($('#cout').value) - new Date($('#cin').value)) / 864e5); return n > 0 ? n : 1; }
  function season(rate) { var m = new Date($('#cin').value).getMonth(); return Math.round(rate * (m >= 6 && m <= 7 ? 1.35 : m === 5 || m === 8 ? 1.15 : m <= 1 || m >= 10 ? 0.8 : 1)); }
  function discount(n) { var c = ($('#promo').value || '').trim().toUpperCase(); if (c === 'EARLY15') return 0.15; if (c === 'SEVEN' && n >= 7) return 1 / 7; return 0; }
  var PRODUCTS = EXTRAS.map(function (x) { return { id: x.id, name: x.name, price: x.price, category: 'Experience', variant: 'Add-on', photo: 'img/' + (x.id === 'x1' ? 'spa' : x.id === 'x2' ? 'dine' : 'beach') + '.jpg' }; });
  function render() {
    var n = nights(), d = discount(n);
    $('#nightsNote').textContent = n + ' night' + (n > 1 ? 's' : '') + ' · ' + new Date($('#cin').value).toDateString().slice(4) + ' → ' + new Date($('#cout').value).toDateString().slice(4) + (d ? ' · promo applied' : '');
    $('#roomGrid').innerHTML = ROOMS.map(function (r) {
      var nightly = season(r.rate), total = Math.round(nightly * n * (1 - d));
      return '<article class="rm" data-reveal><div class="im"><img loading="lazy" src="img/' + r.id + '.jpg" alt="' + r.name + '"><span>' + r.view + '</span></div><div class="bd"><h3>' + r.name + '</h3><div class="meta"><span>' + r.size + '</span><span>' + r.bed + '</span></div><ul>' + r.perks.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>' +
        '<div class="pr"><div><b>€' + nightly + '</b><small> / night</small><em>€' + total.toLocaleString() + ' total for ' + n + ' night' + (n > 1 ? 's' : '') + (d ? ' (−' + Math.round(d * 100) + '%)' : '') + '</em></div><button class="btn" data-room="' + r.id + '">Select</button></div>' + (r.left <= 3 ? '<div class="left">Only ' + r.left + ' left for your dates</div>' : '') + '</div></article>';
    }).join('');
  }
  var G = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'spa2', 'r2'];
  $('#gal').innerHTML = G.map(function (g, i) { return '<button data-pic="' + g + '" class="gp' + (i === 0 || i === 5 ? ' big' : '') + '"><img loading="lazy" src="img/' + g + '.jpg" alt="Resort photo"></button>'; }).join('');
  Q1.init({ products: PRODUCTS, currency: '€', cartLabel: 'Your stay', checkoutLabel: 'Continue to payment', addLabel: 'Add to stay', shippingNote: 'Free cancellation up to 14 days before arrival.' });
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-room]'))) {
      var r = ROOMS.filter(function (x) { return x.id === t.getAttribute('data-room'); })[0], n = nights(), d = discount(n);
      var id = 'stay-' + r.id + '-' + $('#cin').value + '-' + n;
      if (!Q1.products().some(function (p) { return p.id === id; })) Q1.products().push({ id: id, name: r.name + ', ' + n + ' night' + (n > 1 ? 's' : ''), price: Math.round(season(r.rate) * n * (1 - d)), variant: $('#cin').value + ' · ' + $('#gst').value, category: 'Room', photo: 'img/' + r.id + '.jpg' });
      Q1.add(id); Q1.toast(r.name + ' added to your stay');
      Q1.modal('<div class="q1-notice" style="margin:auto"><span class="q1-badge">✓</span><h3>' + r.name + ' selected</h3><p>' + n + ' night' + (n > 1 ? 's' : '') + ', ' + $('#gst').value + '. Add an experience below or continue to payment from your stay.</p><div class="xs">' + EXTRAS.map(function (x) { return '<button class="q1-btn ghostx" data-add="' + x.id + '">+ ' + x.name + ' · €' + x.price + '</button>'; }).join('') + '</div></div>');
    }
    else if ((t = e.target.closest('[data-pic]'))) { Q1.modal('<img loading="lazy" src="img/' + t.getAttribute('data-pic') + '.jpg" alt="" style="width:100%;border-radius:12px">'); }
  });
  $('#book').addEventListener('submit', function (e) { e.preventDefault(); if (new Date($('#cout').value) <= new Date($('#cin').value)) { Q1.toast('Check-out must be after check-in'); return; } render(); $('#rooms').scrollIntoView({ behavior: 'smooth' }); });
  ['#cin', '#cout', '#promo'].forEach(function (s) { $(s).addEventListener('change', render); });
  $('#lang').addEventListener('change', function () { Q1.toast('Language switching is part of real projects (demo)'); });
  render();
})();
