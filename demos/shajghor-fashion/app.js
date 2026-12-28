/* Shajghor demo: marketplace home page with carousel, flash sale, deals, brands, best sellers, shops and cart. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tk = function (n) { return '৳' + Number(n).toLocaleString('en-IN'); };
  var TICK = '<svg viewBox="0 0 24 24"><path d="M12 2l2.4 2.1 3.2-.3.8 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.8 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.8-3.1L2.8 15.5l1.2-3-1.2-3 2.8-1.6.8-3.1 3.2.3z" fill="currentColor"/><path d="M8 12l3 3 5-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  /* ---------- catalogue (all invented) ---------- */
  function P(id, name, cat, shop, art, price, was, look, extra) { return Object.assign({ id: id, name: name, category: cat, shop: shop, art: art, price: price, was: was, look: look }, extra || {}); }
  var PRODUCTS = [
    P('p1', 'Handloom cotton saree, temple border', 'Women', 'Nakshi House', 'dress', 2450, 3200, { c1: '#b4234b', c2: '#7d1435', bg1: '#fbe7ec', bg2: '#f6d2dc' }, { rating: 4.8, reviews: 412, sold: 78, flash: true }),
    P('p2', 'Embroidered three-piece, lawn', 'Women', 'Rongdhonu', 'dress', 1890, 2600, { c1: '#2f8f83', c2: '#1d6058', bg1: '#e3f3f0', bg2: '#cde9e4' }, { rating: 4.7, reviews: 268, sold: 64, flash: true }),
    P('p3', 'Wool blend overcoat, black', 'Men', 'Urban Loom', 'coat', 2990, 4200, { c1: '#2b3245', c2: '#141927', bg1: '#e9ebf1', bg2: '#d5d9e4' }, { rating: 4.6, reviews: 190, sold: 52, flash: true }),
    P('p4', 'Oxford cotton shirt, slim fit', 'Men', 'Urban Loom', 'shirt', 1290, 1650, { c1: '#9cc3e6', c2: '#6b9ccc', bg1: '#eef4fa', bg2: '#dbe7f3' }, { rating: 4.5, reviews: 341 }),
    P('p5', 'Everyday leather tote', 'Bags & shoes', 'Tusk & Co', 'bag', 3450, 4800, { c1: '#a8643a', c2: '#7a4322', cap: '#e8c27a', bg1: '#f7ece2', bg2: '#efdccb' }, { rating: 4.9, reviews: 156, sold: 81, flash: true }),
    P('p6', 'Block heel mules, black', 'Bags & shoes', 'Kanchi Footwear', 'heel', 1750, 2300, { c1: '#e8b7a3', c2: '#c98a73', bg1: '#fbf0ea', bg2: '#f3e0d6' }, { rating: 4.4, reviews: 98 }),
    P('p7', 'Knit runner sneakers', 'Bags & shoes', 'Stride Lab', 'sneaker', 2650, 3500, { c1: '#f0f0f3', c2: '#c9c9d2', bg1: '#e8f0ff', bg2: '#d4e2fb' }, { rating: 4.7, reviews: 520, sold: 45, flash: true }),
    P('p8', 'Minimal watch, tan leather, 38mm', 'Watches', 'Samay', 'watch', 4200, 5900, { c1: '#3d4a5c', c2: '#222b38', bg1: '#eceef2', bg2: '#d9dde5' }, { rating: 4.6, reviews: 87, sold: 33, flash: true }),
    P('p9', 'Oud & amber eau de parfum, 50ml', 'Beauty', 'Mehr Fragrance', 'perfume', 2850, 3600, { c1: '#c08a3e', c2: '#8a5a1e', cap: '#2b2b2b', label: 'MEHR', sub: 'OUD · AMBER', bg1: '#f7efe3', bg2: '#ecdcc4' }, { rating: 4.8, reviews: 233 }),
    P('p10', 'Vitamin C brightening serum', 'Beauty', 'Glow Theory', 'serum', 990, 1450, { c1: '#f5b84a', c2: '#e2922a', label: 'GLOW', sub: 'VIT C 15%', bg1: '#fff4e3', bg2: '#fde5c2' }, { rating: 4.7, reviews: 640, sold: 88, flash: true }),
    P('p11', 'Matte lipstick, Rose Clay', 'Beauty', 'Ayna Beauty', 'lipstick', 650, 850, { c1: '#b5485d', cap: '#d4af6a', bg1: '#fbeaee', bg2: '#f4d5dc' }, { rating: 4.5, reviews: 380 }),
    P('p12', 'Ceramide night cream', 'Beauty', 'Glow Theory', 'jar', 1150, 1500, { c1: '#f3e6dc', c2: '#e0cbbb', cap: '#b98f72', label: 'NIGHT', sub: 'CERAMIDE', bg1: '#f4efe9', bg2: '#e8ded3' }, { rating: 4.6, reviews: 205 }),
    P('p13', 'Organic cotton tee, natural', 'Men', 'Nakshi House', 'shirt', 2190, 2900, { c1: '#efe3c8', c2: '#d6c39c', bg1: '#f6f1e6', bg2: '#ebe1cc' }, { rating: 4.7, reviews: 144 }),
    P('p14', 'Wool blend long coat', 'Women', 'Bunon', 'coat', 4890, 6500, { c1: '#c9a27c', c2: '#9c7752', bg1: '#f5eee6', bg2: '#e9dccd' }, { rating: 4.8, reviews: 76 }),
    P('p15', 'Wireless earbuds, ANC', 'Gadgets', 'Sonic Bay', 'headphones', 2490, 3500, { c1: '#2d2d33', c2: '#16161a', bg1: '#eceaf3', bg2: '#d9d5e6' }, { rating: 4.4, reviews: 310 }),
    P('p16', 'Kids faux-leather biker jacket', 'Kids', 'Little Rong', 'dress', 1350, 1800, { c1: '#f2a7c3', c2: '#e47aa1', bg1: '#fff0f6', bg2: '#fbdbe8' }, { rating: 4.8, reviews: 122 }),
    P('p17', 'Crossbody mini bag, red', 'Bags & shoes', 'Tusk & Co', 'bag', 1990, 2600, { c1: '#2b2b33', c2: '#16161c', cap: '#d4af6a', bg1: '#efeef3', bg2: '#dedce6' }, { rating: 4.6, reviews: 95 }),
    P('p18', 'Embroidered cotton kurti, white', 'Women', 'Rongdhonu', 'dress', 1190, 1600, { c1: '#e9c46a', c2: '#c99a3a', bg1: '#fdf6e3', bg2: '#f7e9c2' }, { rating: 4.5, reviews: 287 }),
    P('p19', 'Classic watch, black leather', 'Watches', 'Samay', 'watch', 5600, 7200, { c1: '#7a4a2a', c2: '#52301a', bg1: '#f4ece4', bg2: '#e6d6c6' }, { rating: 4.7, reviews: 54 }),
    P('p20', 'Body mist, Rose Bakul', 'Beauty', 'Mehr Fragrance', 'perfume', 790, 1100, { c1: '#f2b5c8', c2: '#e38aa7', cap: '#ffffff', label: 'BAKUL', sub: 'BODY MIST', bg1: '#fff0f4', bg2: '#fbdce6' }, { rating: 4.4, reviews: 166 }),
  ];
  /* real product photos (Burst by Shopify, free licence) */
  PRODUCTS.forEach(function (p) { p.look = Object.assign({}, p.look, { photo: 'img/' + p.id + '.jpg' }); });
  PRODUCTS.forEach(function (p) {
    p.desc = 'Sold by ' + p.shop + ', a verified Shajghor shop. Cash on delivery and 7-day easy returns.';
    p.variant = p.shop;
    p.points = ['Original product, checked before dispatch', 'Delivery in 1–3 days inside Dhaka', '7-day easy return'];
  });
  var byId = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var off = function (p) { return Math.round((1 - p.price / p.was) * 100); };

  var wish = {};
  function card(p, flash) {
    return '<article class="pcard" data-quick="' + p.id + '"><div class="im">' + Q1.draw(p.art, Object.assign({ alt: p.name }, p.look)) + '<span class="badge">-' + off(p) + '%</span><button class="wish' + (wish[p.id] ? ' on' : '') + '" data-wish="' + p.id + '" aria-label="Wishlist">' + HEART + '</button><button class="add" data-add="' + p.id + '">Add to bag</button></div>' +
      '<div class="bd"><span class="shop">' + esc(p.shop) + TICK + '</span><h4>' + esc(p.name) + '</h4><span class="rt"><b>★ ' + p.rating + '</b> (' + p.reviews + ')</span><div class="pr"><b>' + tk(p.price) + '</b><s>' + tk(p.was) + '</s></div>' +
      (flash ? '<div class="sold">' + p.sold + '% sold<i style="--w:' + p.sold + '%"></i></div>' : '') + '</div></article>';
  }

  /* ---------- nav and categories ---------- */
  var NAV = ['Mega sale', 'Women', 'Men', 'Kids', 'Beauty', 'Bags & shoes', 'Watches', 'Jewellery', 'Home & living', 'Gadgets', 'Winter', 'Eid collection'];
  $('#nav').innerHTML = NAV.map(function (n, i) { return '<a href="#best"' + (i === 0 ? ' class="hot"' : '') + ' data-cat="' + n + '">' + n + '</a>'; }).join('');
  var CIRC = [['Sarees', 'p1'], ['Three-piece', 'p2'], ['T-shirts', 'p13'], ['Jackets', 'p3'], ['Skincare', 'p10'], ['Makeup', 'p11'], ['Fragrance', 'p9'], ['Bags', 'p5'], ['Sneakers', 'p7'], ['Watches', 'p8']];
  var CMAP = { Sarees: 'Women', 'Three-piece': 'Women', 'T-shirts': 'Men', Jackets: 'Men', Skincare: 'Beauty', Makeup: 'Beauty', Fragrance: 'Beauty', Bags: 'Bags & shoes', Sneakers: 'Bags & shoes', Watches: 'Watches' };
  $('#circles').innerHTML = CIRC.map(function (c) { return '<a class="circ" href="#best" data-cat="' + CMAP[c[0]] + '"><i>' + Q1.draw(byId(c[1]).art, Object.assign({ deco: false }, byId(c[1]).look)) + '</i>' + c[0] + '</a>'; }).join('');

  /* ---------- hero carousel ---------- */
  var SLIDES = [
    { bg: 'linear-gradient(110deg,#fde2ea,#f9c9d8)', tag: 'Winter fest', h: 'Cosy layers,<br>warm prices', p: 'Jackets, shawls and knitwear from 120+ local brands.', pct: 50, a: 'p3', b: 'p14' },
    { bg: 'linear-gradient(110deg,#fff1dc,#fbd9a8)', tag: 'Beauty week', h: 'Your skincare,<br>restocked', p: 'Serums, creams and fragrance. Original products, sealed and checked.', pct: 35, a: 'p10', b: 'p9' },
    { bg: 'linear-gradient(110deg,#e3f1ee,#c4e3dc)', tag: 'Deshi weaves', h: 'Handloom,<br>straight from the loom', p: 'Sarees and three-piece sets from weaver-owned shops.', pct: 40, a: 'p1', b: 'p2' },
  ];
  $('#track').innerHTML = SLIDES.map(function (s) {
    var a = byId(s.a), b = byId(s.b);
    return '<div class="slide" style="background:' + s.bg + '"><div><small>' + s.tag + '</small><h3>' + s.h + '</h3><p>' + s.p + '</p><a class="btn" href="#best">Shop the sale</a></div><div class="art"><span>' + Q1.draw(a.art, Object.assign({ deco: false }, a.look)) + '</span><span>' + Q1.draw(b.art, Object.assign({ deco: false }, b.look)) + '</span></div><div class="pct"><span><small>UP TO</small><br>' + s.pct + '%</span></div></div>';
  }).join('');
  $('#cdots').innerHTML = SLIDES.map(function (_, i) { return '<button data-dot="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>'; }).join('');
  var ci = 0, timer;
  function go(i) { ci = (i + SLIDES.length) % SLIDES.length; $('#track').style.transform = 'translateX(' + (-ci * 100) + '%)'; $$('#cdots button').forEach(function (b, j) { b.classList.toggle('on', j === ci); }); }
  function auto() { clearInterval(timer); timer = setInterval(function () { go(ci + 1); }, 5000); }
  go(0); auto();
  $('#sb1').innerHTML = Q1.draw('jar', { photo: 'img/p12.jpg', c1: '#f3e6dc', c2: '#e0cbbb', cap: '#b98f72', label: 'GLOW', sub: 'CERAMIDE', bg1: '#fbe9d8', bg2: '#fbe9d8', deco: false });
  $('#sb2').innerHTML = Q1.draw('coat', { photo: 'img/p14.jpg', c1: '#c9a27c', c2: '#9c7752', bg1: '#1f2433', bg2: '#1f2433', deco: false });

  /* ---------- flash sale ---------- */
  $('#flashRow').innerHTML = PRODUCTS.filter(function (p) { return p.flash; }).map(function (p) { return card(p, true); }).join('');
  var end = new Date(); end.setHours(23, 59, 59, 0);
  function tick() {
    var s = Math.max(0, Math.floor((end - new Date()) / 1000));
    var t = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(function (n) { return '<i>' + String(n).padStart(2, '0') + '</i>'; });
    $('#cd').innerHTML = t.join(':');
  }
  tick(); setInterval(tick, 1000);

  /* ---------- trending deals ---------- */
  var DEALS = [
    { bg: '#ffe4ec', fg: '#7a0f33', s: 'Women', h: 'Eid-ready three-piece', pct: 45, art: 'dress', look: { c1: '#8e2b5c', c2: '#5c1438', photo: 'img/p2.jpg' }, cat: 'Women' },
    { bg: '#1f2433', fg: '#fff', s: 'Men', h: 'Shirts & tees', pct: 30, art: 'shirt', look: { c1: '#9cc3e6', c2: '#6b9ccc', photo: 'img/p4.jpg' }, cat: 'Men' },
    { bg: '#fff3d6', fg: '#6b4100', s: 'Beauty', h: 'Skincare essentials', pct: 35, art: 'serum', look: { c1: '#f5b84a', c2: '#e2922a', label: 'GLOW', sub: 'VIT C', photo: 'img/p10.jpg' }, cat: 'Beauty' },
    { bg: '#e6efe9', fg: '#163a2a', s: 'Bags & shoes', h: 'Totes, sandals, sneakers', pct: 40, art: 'bag', look: { c1: '#a8643a', c2: '#7a4322', cap: '#e8c27a', photo: 'img/p5.jpg' }, cat: 'Bags & shoes' },
  ];
  $('#deals').innerHTML = DEALS.map(function (d) {
    return '<a class="deal" href="#best" data-cat="' + d.cat + '" style="background:' + d.bg + ';color:' + d.fg + '"><div><small>' + d.s + '</small><h3>' + d.h + '</h3><strong><em>up to</em>' + d.pct + '% off</strong></div><span>Shop now →</span><i>' + Q1.draw(d.art, Object.assign({ bg1: d.bg, bg2: d.bg, deco: false }, d.look)) + '</i></a>';
  }).join('');

  /* ---------- brands (invented wordmarks) ---------- */
  var BRANDS = [
    ['Nakshi House', 'font-family:Georgia,serif;font-style:italic;font-size:22px;color:#7d1435', 'Handloom'],
    ['URBAN LOOM', 'font-weight:800;letter-spacing:.14em;font-size:15px', 'Menswear'],
    ['rongdhonu', 'font-weight:700;font-size:22px;letter-spacing:-.04em;background:linear-gradient(90deg,#e5195e,#f59e0b,#10b981);-webkit-background-clip:text;color:transparent', 'Ethnic wear'],
    ['TUSK&CO', 'font-family:Georgia,serif;font-weight:700;letter-spacing:.08em;font-size:18px;color:#7a4322', 'Leather'],
    ['glow theory', 'font-weight:500;font-size:20px;letter-spacing:-.02em;color:#e2922a', 'Skincare'],
    ['MEHR', 'font-family:Georgia,serif;letter-spacing:.4em;font-size:19px;color:#8a5a1e', 'Fragrance'],
    ['samay', 'font-weight:800;font-size:22px;letter-spacing:-.05em;color:#222b38', 'Watches'],
    ['Ayna', 'font-family:Georgia,serif;font-size:24px;color:#b5485d', 'Beauty'],
  ];
  $('#brands').innerHTML = BRANDS.map(function (b) { return '<div class="brand"><span><b style="' + b[1] + '">' + b[0] + '</b><small>' + b[2] + '</small></span></div>'; }).join('');

  /* ---------- best selling with tabs + search ---------- */
  var TABS = ['All', 'Women', 'Men', 'Beauty', 'Bags & shoes', 'Watches'];
  var tab = 'All', query = '';
  $('#tabs').innerHTML = TABS.map(function (t) { return '<button data-tab="' + t + '">' + t + '</button>'; }).join('');
  function drawBest() {
    $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === tab); });
    var q = query.toLowerCase();
    var list = PRODUCTS.filter(function (p) { return (tab === 'All' || p.category === tab) && (!q || (p.name + ' ' + p.shop + ' ' + p.category).toLowerCase().indexOf(q) >= 0); })
      .sort(function (a, b) { return b.reviews - a.reviews; }).slice(0, 10);
    $('#bestGrid').innerHTML = list.length ? list.map(function (p) { return card(p); }).join('') : '<div class="empty">No products match “' + esc(query) + '”. Try “saree”, “serum” or “watch”.</div>';
  }
  drawBest();
  function search() { query = $('#q').value.trim(); tab = 'All'; drawBest(); $('#best').scrollIntoView({ behavior: 'smooth' }); }
  $('#qb').onclick = search;
  $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') search(); });

  /* ---------- verified shops ---------- */
  var SHOPS = [
    ['Nakshi House', '#b4234b', 'Handloom sarees · Tangail', 4.9, '48.2k', ['p1', 'p13', 'p18']],
    ['Glow Theory', '#e2922a', 'Skincare · Dhaka', 4.8, '31.5k', ['p10', 'p12', 'p11']],
    ['Tusk & Co', '#7a4322', 'Leather goods · Chattogram', 4.9, '22.9k', ['p5', 'p17', 'p6']],
    ['Urban Loom', '#222b38', 'Menswear · Dhaka', 4.7, '39.1k', ['p3', 'p4', 'p13']],
  ];
  $('#shopGrid').innerHTML = SHOPS.map(function (s, i) {
    return '<div class="shopc"><div class="cover">' + s[5].map(function (id) { var p = byId(id); return Q1.draw(p.art, Object.assign({ deco: false }, p.look)); }).join('') + '</div><div class="info"><span class="lg" style="background:' + s[1] + '">' + s[0][0] + '</span><h4>' + s[0] + TICK + '</h4><div class="meta">' + s[2] + '</div><div class="meta">★ ' + s[3] + ' rating · ' + s[4] + ' followers</div><div class="row"><button class="f" data-follow="' + i + '">Follow</button><button data-shop="' + s[0] + '">Visit shop</button></div></div></div>';
  }).join('');

  /* ---------- app promo phone + QR ---------- */
  $('#phGrid').innerHTML = ['p2', 'p7', 'p9', 'p5'].map(function (id) { var p = byId(id); return '<span>' + Q1.draw(p.art, Object.assign({ deco: false }, p.look)) + '</span>'; }).join('');
  (function qr() {
    var seed = 7, r = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }, out = '';
    var finder = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#1b1b22"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#1b1b22"/>'; };
    for (var y = 0; y < 21; y++) for (var x = 0; x < 21; x++) {
      var inF = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!inF && r() > 0.52) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#1b1b22"/>';
    }
    $('#qr').innerHTML = out + finder(0, 0) + finder(14, 0) + finder(0, 14);
  })();

  /* ---------- just for you + load more ---------- */
  var jfyOrder = PRODUCTS.slice().sort(function (a, b) { return (a.id.length - b.id.length) || (b.price % 7) - (a.price % 7); });
  var shown = 10;
  function drawJfy() {
    $('#jfy').innerHTML = jfyOrder.slice(0, shown).map(function (p) { return card(p); }).join('');
    $('#loadMore').style.display = shown >= jfyOrder.length ? 'none' : '';
  }
  drawJfy();
  $('#loadMore').onclick = function () { shown += 5; drawJfy(); };

  /* ---------- FAQ ---------- */
  var FAQ = [
    ['How long does delivery take?', 'Inside Dhaka, 1–2 days. Outside Dhaka, 2–4 days. You get live tracking by SMS and in the app.'],
    ['Is cash on delivery available?', 'Yes, everywhere in Bangladesh. You can also pay with bKash, Nagad, Rocket or any card.'],
    ['How do returns work?', 'Request a return within 7 days from My orders. We pick it up from your door and refund within 3 working days.'],
    ['Are the products original?', 'Every shop is verified, and beauty products are checked for seals and batch codes before dispatch.'],
  ];
  $('#faq').innerHTML = FAQ.map(function (f, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>'; }).join('');

  /* ---------- interactions ---------- */
  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wish]');
    if (w) {
      e.preventDefault(); e.stopPropagation();
      var id = w.getAttribute('data-wish'); wish[id] = !wish[id];
      $$('[data-wish="' + id + '"]').forEach(function (b) { b.classList.toggle('on', wish[id]); });
      var n = Object.keys(wish).filter(function (k) { return wish[k]; }).length;
      $('#wishCount').textContent = n; $('#wishCount').style.visibility = n ? 'visible' : 'hidden';
      Q1.toast(wish[id] ? 'Saved to wishlist' : 'Removed from wishlist');
      return;
    }
    var f = e.target.closest('[data-follow]');
    if (f) { f.classList.toggle('on'); f.textContent = f.classList.contains('on') ? 'Following' : 'Follow'; return; }
    var sh = e.target.closest('[data-shop]');
    if (sh) { query = sh.getAttribute('data-shop'); $('#q').value = query; tab = 'All'; drawBest(); $('#best').scrollIntoView({ behavior: 'smooth' }); return; }
    var c = e.target.closest('[data-cat]');
    if (c) { var cat = c.getAttribute('data-cat'); tab = TABS.indexOf(cat) >= 0 ? cat : 'All'; query = ''; $('#q').value = ''; drawBest(); return; }
    var t = e.target.closest('[data-tab]');
    if (t) { tab = t.getAttribute('data-tab'); drawBest(); return; }
    var d = e.target.closest('[data-dot]');
    if (d) { go(+d.getAttribute('data-dot')); auto(); return; }
    var a = e.target.closest('[data-car]');
    if (a) { go(ci + +a.getAttribute('data-car')); auto(); }
  }, true);
  $('#allcats').onclick = function () { $('#circles').scrollIntoView({ behavior: 'smooth', block: 'center' }); };

  Q1.init({
    products: PRODUCTS, currency: '৳', locale: 'en-IN', cartLabel: 'Your bag', checkoutLabel: 'Checkout', addLabel: 'Add to bag', addedText: 'Added to bag',
    shippingNote: 'Free delivery over ৳1,500. Cash on delivery available.',
    demoText: 'Demo marketplace website built by Q1 Solution. Orders are not processed.',
  });
})();
