/* Nordhem demo: furniture store with room filter, currency switch, shop-the-room hotspots and cart. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var RATES = { EUR: { s: '€', r: 1 }, SEK: { s: ' kr', r: 11.4, after: true }, GBP: { s: '£', r: 0.86 } };
  var cur = 'EUR';
  // id, name, room, price (EUR), was, desc, options
  var RAW = [
    ['p1', 'Saga 3-seat sofa, mustard wool', 'Living room', 1890, 2190, 'Deep seat, feather-wrapped cushions and a solid ash frame. Covers are removable and washable.', ['Wool bouclé', 'W 214 · D 92 cm'], 4.9, 812],
    ['p2', 'Ylva lounge chair, ochre', 'Living room', 690, 0, 'A soft, rounded shell on slim oiled-oak legs. Small enough for a flat, big enough to curl up in.', ['Recycled velvet', 'W 76 · D 70 cm'], 4.8, 344],
    ['p3', 'Moln swivel chair, cream', 'Living room', 940, 1090, 'Swivels 360°, with a weighted base and a high, supportive back.', ['Teddy fabric', 'Steel base'], 4.7, 205],
    ['p4', 'Ek wishbone dining chair', 'Dining', 320, 0, 'Steam-bent solid oak and a hand-woven paper-cord seat. Made in Småland.', ['Solid oak', 'Paper cord'], 4.9, 1204],
    ['p5', 'Lund cantilever chair', 'Dining', 410, 460, 'Chrome tube frame with a cognac leather seat. Stackable up to 4.', ['Full-grain leather', 'Chrome'], 4.6, 98],
    ['p6', 'Vik 2-seat sofa, stone grey', 'Living room', 1290, 0, 'Compact sofa with a low back and a loose linen-look cover.', ['Linen blend', 'W 168 · D 88 cm'], 4.7, 431],
    ['p7', 'Lera vases, set of 3', 'Decor', 89, 0, 'Matte stoneware vases in sage, stone and sand. Each one is slightly different.', ['Stoneware', 'H 12–24 cm'], 4.8, 618],
    ['p8', 'Ask bedside table & lamp', 'Bedroom', 360, 410, 'Round oak bedside table with a drawer, sold with the Glimt brass table lamp.', ['Oiled oak', 'Brass lamp'], 4.6, 152],
    ['p9', 'Fjord tableware, 16 pieces', 'Dining', 149, 179, 'Speckled stoneware plates and bowls for four, dishwasher safe.', ['Stoneware', 'Service for 4'], 4.8, 527],
    ['p10', 'Retro lounge pair + table', 'Living room', 1480, 1720, 'Two red mid-century lounge chairs and a white triangle side table.', ['Wool', 'Lacquered birch'], 4.5, 64],
    ['p11', 'Kanna pitcher & dried flowers', 'Decor', 45, 0, 'Hand-thrown white pitcher with a bunch of dried bunny-tail grass.', ['Ceramic', 'H 22 cm'], 4.7, 233],
    ['p12', 'Linne bed linen set, white', 'Bedroom', 159, 189, 'Stonewashed French linen. Duvet cover and two pillowcases, gets softer with every wash.', ['100% linen', 'Double'], 4.9, 902],
  ];
  var P = RAW.map(function (r) { return { id: r[0], name: r[1], category: r[2], base: r[3], baseWas: r[4], desc: r[5], points: r[6].concat(['100-day returns', 'Delivery in 2–4 weeks']), variant: r[6].join(' · '), rating: r[7], reviews: r[8], photo: 'img/' + r[0] + '.jpg' }; });
  function reprice() { var x = RATES[cur]; P.forEach(function (p) { p.price = Math.round(p.base * x.r); p.was = p.baseWas ? Math.round(p.baseWas * x.r) : 0; }); }
  function fmt(n) { var x = RATES[cur]; var v = n.toLocaleString('en-US'); return x.after ? v + x.s : x.s + v; }
  var room = '';
  var ROOMS = ['', 'Living room', 'Dining', 'Bedroom', 'Decor'];
  function renderFilters() { $('#filters').innerHTML = ROOMS.map(function (r) { return '<button data-f="' + r + '"' + (r === room ? ' class="on"' : '') + '>' + (r || 'All') + '</button>'; }).join(''); }
  function card(p) {
    return '<article class="pc" data-reveal><div class="im" data-quick="' + p.id + '"><img loading="lazy" src="' + p.photo + '" alt="' + Q1.esc(p.name) + '">' + (p.was ? '<span class="tag">Sale</span>' : '') + '<button class="qa" data-add="' + p.id + '">Add to bag</button></div>' +
      '<div class="bd"><h3>' + p.name + '</h3><small>' + p.variant + '</small><div class="pr"><b>' + fmt(p.price) + '</b>' + (p.was ? '<s>' + fmt(p.was) + '</s>' : '') + '<span class="st">★ ' + p.rating + '</span></div></div></article>';
  }
  function renderGrid() { $('#grid').innerHTML = P.filter(function (p) { return !room || p.category === room; }).map(card).join(''); }
  // shop the room
  var SPOTS = [['p6', 74, 26], ['p11', 45, 45]];
  function renderRoom() {
    $('#dots').innerHTML = SPOTS.map(function (s, i) { return '<button class="dot" style="left:' + s[1] + '%;top:' + s[2] + '%" data-spot="' + i + '" aria-label="Show product"><i></i></button>'; }).join('');
    $('#roomList').innerHTML = SPOTS.map(function (s, i) { var p = P.filter(function (x) { return x.id === s[0]; })[0]; return '<li data-li="' + i + '"><img loading="lazy" src="' + p.photo + '" alt=""><span><b>' + p.name + '</b>' + fmt(p.price) + '</span><button data-add="' + p.id + '">Add</button></li>'; }).join('');
  }
  var REV = [['Saga sofa', '“Delivered and assembled in 20 minutes. The wool feels amazing and our cat has not managed to ruin it yet.”', 'Elin, Göteborg'], ['Ek dining chairs', '“Bought 6. Beautiful joinery, very comfortable for long dinners. Worth every krona.”', 'Mikkel, Copenhagen'], ['Design studio', '“The free 3D plan changed how we used our tiny living room. The designer was so patient.”', 'Sarah, London']];
  $('#rv').innerHTML = REV.map(function (r) { return '<div class="r" data-reveal><div class="stars">★★★★★</div><p>' + r[1] + '</p><b>' + r[2] + '</b><small>' + r[0] + '</small></div>'; }).join('');
  function all() { reprice(); renderFilters(); renderGrid(); renderRoom(); Q1.set({ currency: RATES[cur].s.trim(), currencyAfter: !!RATES[cur].after }); }
  reprice();
  Q1.init({ products: P, currency: '€', cartLabel: 'Your bag', addLabel: 'Add to bag', shippingNote: 'Free delivery over €500. White-glove assembly included.', checkoutLabel: 'Checkout' });
  all();
  function count() { $('#bagN').textContent = Q1.cart().reduce(function (a, x) { return a + x.q; }, 0); }
  setInterval(count, 600);
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-f]'))) { room = t.getAttribute('data-f'); renderFilters(); renderGrid(); }
    else if ((t = e.target.closest('[data-room]'))) { room = t.getAttribute('data-room'); renderFilters(); renderGrid(); }
    else if ((t = e.target.closest('[data-spot]'))) { var i = t.getAttribute('data-spot'); document.querySelectorAll('[data-li]').forEach(function (li) { li.classList.toggle('hi', li.getAttribute('data-li') === i); }); }
    else if (e.target.id === 'addRoom') { SPOTS.forEach(function (s) { Q1.add(s[0]); }); Q1.toast('The whole room is in your bag'); }
  });
  $('#cur').addEventListener('change', function () { cur = this.value; all(); });
})();
