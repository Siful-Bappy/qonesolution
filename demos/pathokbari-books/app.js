/* Pathokbari demo: drawn book covers, rows, hero slider, bestsellers, book detail with preview, cart. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var BN = '০১২৩৪৫৬৭৮৯';
  var bn = function (v) { return String(v).replace(/\d/g, function (d) { return BN[d]; }); };
  var tk = function (n) { return '৳' + bn(Number(n).toLocaleString('en-IN')); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- covers (SVG, 200×300) ---------- */
  var SERIF = "'Noto Serif Bengali',serif";
  function lines(t, x, y, size, fill, anchor, lh) {
    return t.split('|').map(function (l, i) { return '<text x="' + x + '" y="' + (y + i * size * (lh || 1.3)) + '" text-anchor="' + (anchor || 'middle') + '" font-family="' + SERIF + '" font-weight="700" font-size="' + size + '" fill="' + fill + '">' + esc(l) + '</text>'; }).join('');
  }
  function cover(b) {
    var c = b.c, st = b.style, id = 'c' + Math.random().toString(36).slice(2, 7);
    var au = '<text x="100" y="276" text-anchor="middle" font-family="Hind Siliguri,sans-serif" font-weight="600" font-size="11.5" fill="' + (c[2] || '#fff') + '" opacity=".9">' + esc(b.au) + '</text>';
    var body = '';
    if (st === 'classic') body = '<rect width="200" height="300" fill="' + c[0] + '"/><rect x="12" y="12" width="176" height="276" fill="none" stroke="' + c[1] + '" stroke-width="1.2"/><rect x="16" y="16" width="168" height="268" fill="none" stroke="' + c[1] + '" stroke-width=".6" opacity=".7"/><path d="M70 92h60" stroke="' + c[1] + '" stroke-width="1.2"/><circle cx="100" cy="92" r="3" fill="' + c[1] + '"/>' + lines(b.t, 100, 140, 22, c[2] || '#fff') + '<path d="M70 236h60" stroke="' + c[1] + '" stroke-width="1.2"/>' + au;
    else if (st === 'arc') body = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[3] + '"/></linearGradient></defs><rect width="200" height="300" fill="url(#' + id + ')"/><circle cx="100" cy="190" r="56" fill="' + c[1] + '"/><path d="M0 206h200v94H0z" fill="' + c[3] + '"/><path d="M0 214q25-6 50 0t50 0 50 0 50 0M0 226q25-6 50 0t50 0 50 0 50 0" fill="none" stroke="' + c[1] + '" stroke-opacity=".5" stroke-width="1.4"/>' + lines(b.t, 100, 60, 21, c[2] || '#fff') + au;
    else if (st === 'block') body = '<rect width="200" height="300" fill="' + c[1] + '"/><rect width="200" height="196" fill="' + c[0] + '"/><circle cx="160" cy="196" r="28" fill="' + c[3] + '"/>' + lines(b.t, 18, 70, 23, c[2] || '#fff', 'start', 1.25) + '<text x="18" y="244" font-family="Hind Siliguri" font-weight="600" font-size="12" fill="' + c[0] + '">' + esc(b.au) + '</text>';
    else if (st === 'stripe') { var s = ''; for (var i = -300; i < 300; i += 14) s += '<path d="M' + i + ' 300 L' + (i + 300) + ' 0" stroke="' + c[1] + '" stroke-width="5"/>'; body = '<rect width="200" height="300" fill="' + c[0] + '"/><g opacity=".35">' + s + '</g><rect x="18" y="78" width="164" height="128" rx="6" fill="#fff"/>' + lines(b.t, 100, 122, 20, c[0]) + '<rect x="18" y="38" width="64" height="22" rx="4" fill="' + c[3] + '"/><text x="50" y="54" text-anchor="middle" font-family="Hind Siliguri" font-weight="700" font-size="12" fill="#fff">' + esc(b.badge || '২০২৬') + '</text>' + au; }
    else if (st === 'night') body = '<defs><radialGradient id="' + id + '" cx=".7" cy=".25" r=".9"><stop offset="0" stop-color="' + c[3] + '"/><stop offset="1" stop-color="' + c[0] + '"/></radialGradient></defs><rect width="200" height="300" fill="url(#' + id + ')"/><circle cx="146" cy="74" r="20" fill="' + c[1] + '"/><circle cx="154" cy="68" r="18" fill="' + c[3] + '" opacity=".0"/><g fill="#fff" opacity=".6"><circle cx="40" cy="40" r="1"/><circle cx="80" cy="66" r="1.2"/><circle cx="170" cy="130" r="1"/><circle cx="24" cy="110" r="1"/></g><path d="M0 230 C40 214 70 226 100 218 S160 206 200 222 V300 H0Z" fill="#000" opacity=".35"/><path d="M0 248 C50 236 90 252 130 242 S180 236 200 242 V300 H0Z" fill="#000" opacity=".45"/>' + lines(b.t, 100, 150, 23, c[2] || '#fff') + au;
    else if (st === 'type') body = '<rect width="200" height="300" fill="' + c[0] + '"/><text x="100" y="196" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="170" fill="' + c[1] + '">' + esc(b.big || '') + '</text>' + lines(b.t, 100, 236, 18, c[2] || '#fff') + '<text x="100" y="40" text-anchor="middle" font-family="Hind Siliguri" font-weight="600" font-size="11.5" fill="' + (c[2] || '#fff') + '" opacity=".85">' + esc(b.au) + '</text>';
    else if (st === 'en') body = '<rect width="200" height="300" fill="' + c[0] + '"/><path d="M0 170 L200 120 V300 H0Z" fill="' + c[1] + '"/><text x="18" y="70" font-family="Fraunces,serif" font-weight="700" font-size="27" fill="' + c[2] + '">' + esc(b.t.split('|')[0]) + '</text><text x="18" y="102" font-family="Fraunces,serif" font-weight="700" font-size="27" fill="' + c[2] + '">' + esc(b.t.split('|')[1] || '') + '</text><text x="18" y="270" font-family="Fraunces,serif" font-size="13" fill="' + c[0] + '" letter-spacing="2">' + esc(b.au.toUpperCase()) + '</text>';
    return '<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(b.t.replace(/\|/g, ' ')) + '">' + body + '</svg>';
  }

  /* ---------- catalogue (all invented) ---------- */
  var B = [
    { id: 'b1', t: 'নদীর নাম|মধুমতী', au: 'আনিসুর রহমান খান', pub: 'নবধারা', cat: 'উপন্যাস', price: 360, was: 480, style: 'arc', c: ['#1f3b57', '#f2b45a', '#fff', '#0d2236'], pages: 248, rows: ['featured', 'novel', 'reviewed'], stock: 14, rank: 1 },
    { id: 'b2', t: 'শেষ বিকেলের|চিঠি', au: 'তাহমিনা নূর', pub: 'কথামালা', cat: 'উপন্যাস', price: 300, was: 400, style: 'classic', c: ['#7a1f2b', '#e9c46a', '#fbf3e4'], pages: 196, rows: ['featured', 'novel'], stock: 22, rank: 3 },
    { id: 'b3', t: 'অচেনা শহরে|একা', au: 'রুদ্র মাহমুদ', pub: 'অক্ষর প্রকাশন', cat: 'থ্রিলার', price: 340, was: 450, style: 'night', c: ['#0b1220', '#f5e6c4', '#fff', '#2b3b63'], pages: 232, rows: ['featured', 'novel', 'reviewed'], stock: 6, rank: 2 },
    { id: 'b4', t: 'মেঘের ওপারে|বাড়ি', au: 'নীলিমা সরকার', pub: 'পাতাবাহার', cat: 'উপন্যাস', price: 280, was: 350, style: 'arc', c: ['#6d8fa8', '#fbe3c0', '#fff', '#2f4a5c'], pages: 176, rows: ['novel'], stock: 30, rank: 7 },
    { id: 'b5', t: 'সময়ের|হিসাব', au: 'ড. কামরুল ইসলাম', pub: 'আলোকবর্তিকা', cat: 'আত্মউন্নয়ন', price: 250, was: 500, style: 'type', big: '২৪', c: ['#f4efe6', '#e3d5bd', '#1d1a17'], pages: 164, rows: ['featured', 'reviewed'], stock: 41, rank: 4 },
    { id: 'b6', t: 'টাকার মনস্তত্ত্ব|সহজ পাঠ', au: 'মাহফুজ আলম', pub: 'সূচিপত্র', cat: 'অর্থনীতি', price: 420, was: 560, style: 'block', c: ['#0f3d2e', '#efe6d2', '#fff', '#d4a24c'], pages: 288, rows: ['featured', 'reviewed'], stock: 18, rank: 5 },
    { id: 'b7', t: 'বিসিএস প্রিলি|সম্পূর্ণ গাইড', au: 'প্রস্তুতি সম্পাদনা পরিষদ', pub: 'সূচিপত্র', cat: 'চাকরির প্রস্তুতি', price: 650, was: 850, style: 'stripe', badge: '৪৯তম', c: ['#1e3a8a', '#ffffff', '#fff', '#dc2626'], pages: 912, rows: ['exam'], stock: 55, rank: 6 },
    { id: 'b8', t: 'ব্যাংক জব|প্রস্তুতি', au: 'প্রস্তুতি সম্পাদনা পরিষদ', pub: 'সূচিপত্র', cat: 'চাকরির প্রস্তুতি', price: 480, was: 600, style: 'stripe', badge: 'নতুন', c: ['#065f46', '#ffffff', '#fff', '#f59e0b'], pages: 640, rows: ['exam'], stock: 27 },
    { id: 'b9', t: 'HSC|প্রশ্নব্যাংক', au: 'একাডেমিক সম্পাদনা পরিষদ', pub: 'নবধারা', cat: 'একাডেমিক', price: 380, was: 450, style: 'stripe', badge: '২০২৬', c: ['#7c2d12', '#ffffff', '#fff', '#1d4ed8'], pages: 520, rows: ['exam'], stock: 63 },
    { id: 'b10', t: 'IELTS|রিডিং সহজে', au: 'ফারহানা ইসলাম', pub: 'অক্ষর প্রকাশন', cat: 'ভাষা শিক্ষা', price: 420, was: 520, style: 'block', c: ['#1e293b', '#f1f5f9', '#fff', '#f97316'], pages: 300, rows: ['exam'], stock: 12 },
    { id: 'b11', t: 'হৃদয়ের|প্রশান্তি', au: 'আবদুল্লাহ ফারুক', pub: 'আলোকবর্তিকা', cat: 'ধর্মীয়', price: 220, was: 440, style: 'classic', c: ['#134e4a', '#d6b56b', '#fbf3e4'], pages: 184, rows: ['featured', 'reviewed'], stock: 8, rank: 8 },
    { id: 'b12', t: 'সীমান্তের|গল্প', au: 'হাসান মোরশেদ', pub: 'কথামালা', cat: 'ইতিহাস', price: 390, was: 520, style: 'classic', c: ['#3f3a33', '#c9a36a', '#f4ecdf'], pages: 272, rows: ['novel', 'reviewed'], stock: 19, rank: 9 },
    { id: 'b13', t: 'The Quiet|Harbour', au: 'Elena Marsh', pub: 'Imported', cat: 'ইংরেজি বই', price: 890, was: 1100, style: 'en', c: ['#e8eef2', '#27455c', '#27455c'], pages: 320, rows: ['featured'], stock: 4 },
    { id: 'b14', t: 'প্রোগ্রামিং-এর|হাতেখড়ি', au: 'তানভীর হাসান', pub: 'অক্ষর প্রকাশন', cat: 'বিজ্ঞান ও প্রযুক্তি', price: 320, was: 400, style: 'block', c: ['#312e81', '#eef2ff', '#fff', '#22d3ee'], pages: 220, rows: ['reviewed'], stock: 25, rank: 10 },
    { id: 'b15', t: 'পদ্মার|পাড়ে', au: 'আনিসুর রহমান খান', pub: 'নবধারা', cat: 'উপন্যাস', price: 375, was: 500, style: 'arc', c: ['#9a3412', '#fde68a', '#fff', '#431407'], pages: 304, rows: ['pre'], pre: 'ফেব্রুয়ারি ২০২৬' },
    { id: 'b16', t: 'ডিটেকটিভ রায়|ও লাল খাম', au: 'রুদ্র মাহমুদ', pub: 'অক্ষর প্রকাশন', cat: 'থ্রিলার', price: 300, was: 400, style: 'night', c: ['#1a0b0b', '#ef4444', '#fff', '#4c1d1d'], pages: 210, rows: ['pre'], pre: 'মার্চ ২০২৬' },
    { id: 'b17', t: 'জলের দাগ', au: 'শাহেদ আনোয়ার', pub: 'পাতাবাহার', cat: 'কবিতা', price: 200, was: 250, style: 'classic', c: ['#0c4a6e', '#bae6fd', '#f0f9ff'], pages: 112, rows: ['pre'], pre: 'বইমেলা ২০২৬' },
    { id: 'b18', t: 'রান্নাঘরের|গল্প', au: 'সাবরিনা হক', pub: 'কথামালা', cat: 'রান্না', price: 550, was: 700, style: 'block', c: ['#9f1239', '#fff1f2', '#fff', '#fbbf24'], pages: 196, rows: ['pre'], pre: 'জানুয়ারি ২০২৬' },
    { id: 'b19', t: 'ছোটদের|বিজ্ঞান ভাণ্ডার', au: 'ড. মেহনাজ পারভীন', pub: 'পাতাবাহার', cat: 'শিশু-কিশোর', price: 450, was: 600, style: 'type', big: '?', c: ['#fde047', '#facc15', '#1d1a17'], pages: 144, rows: ['pre'], pre: 'জানুয়ারি ২০২৬' },
    { id: 'b20', t: 'গ্রামের নাম|কাশবন', au: 'তাহমিনা নূর', pub: 'নবধারা', cat: 'উপন্যাস', price: 310, was: 380, style: 'arc', c: ['#4d7c0f', '#fef9c3', '#fff', '#1a2e05'], pages: 208, rows: ['novel'], stock: 16 },
    { id: 'b21', t: 'নিঃশব্দ|সাক্ষী', au: 'রুদ্র মাহমুদ', pub: 'অক্ষর প্রকাশন', cat: 'থ্রিলার', price: 330, was: 420, style: 'night', c: ['#111827', '#93c5fd', '#fff', '#1e3a5f'], pages: 240, rows: ['novel'], stock: 11 },
    { id: 'b22', t: 'সাধারণ জ্ঞান|ডাইজেস্ট', au: 'প্রস্তুতি সম্পাদনা পরিষদ', pub: 'সূচিপত্র', cat: 'চাকরির প্রস্তুতি', price: 280, was: 350, style: 'stripe', badge: 'আপডেট', c: ['#581c87', '#ffffff', '#fff', '#16a34a'], pages: 480, rows: ['exam'], stock: 70 },
  ];
  var byId = function (id) { return B.filter(function (b) { return b.id === id; })[0]; };
  var off = function (b) { return Math.round((1 - b.price / b.was) * 100); };

  function card(b) {
    return '<article class="book" data-book="' + b.id + '"><div class="cv">' + cover(b) + (b.was ? '<span class="off">-' + bn(off(b)) + '%</span>' : '') + (b.pre ? '<span class="pre">প্রি-অর্ডার</span>' : '') + '<button class="qa" data-add="' + b.id + '">' + (b.pre ? 'প্রি-অর্ডার করুন' : 'কার্টে যোগ করুন') + '</button></div><h4>' + esc(b.t.replace(/\|/g, ' ')) + '</h4><div class="au">' + esc(b.au) + '</div><div class="pr">' + tk(b.price) + (b.was ? '<s>' + tk(b.was) + '</s>' : '') + '</div></article>';
  }
  var q = '';
  function fill(id, key) {
    var list = B.filter(function (b) { return b.rows.indexOf(key) >= 0 && (!q || (b.t + b.au + b.pub + b.cat).indexOf(q) >= 0); });
    $(id).innerHTML = list.length ? list.map(card).join('') : '<p style="color:#6b645c">কিছু পাওয়া যায়নি।</p>';
  }
  function rows() { fill('#rowFeatured', 'featured'); fill('#rowPre', 'pre'); fill('#rowNovel', 'novel'); fill('#rowExam', 'exam'); fill('#rowReviewed', 'reviewed'); }
  function doSearch() {
    q = $('#q').value.trim();
    rows();
    if (q) $('#featured').scrollIntoView({ behavior: 'smooth' });
  }
  $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });
  $('#q').addEventListener('input', function () { if (!$('#q').value) doSearch(); });
  $('#qb').onclick = doSearch;

  /* ---------- hero slider ---------- */
  var SL = [
    { bg: '#f3e4cf', fg: '#3b2412', dot: '#a3262f', small: 'বছরশেষের বই উৎসব', h: 'পছন্দের উপন্যাসে|৪০% পর্যন্ত ছাড়', p: 'দেশি-বিদেশি ৫,০০০+ উপন্যাস। ৳৯৯৯-এর বেশি অর্ডারে ফ্রি ডেলিভারি।', books: ['b1', 'b3', 'b2'] },
    { bg: '#16302c', fg: '#f3ecdf', dot: '#e7c98c', small: 'আত্মউন্নয়ন ও অর্থনীতি', h: 'নতুন বছরে|নতুন অভ্যাস', p: 'সময়, টাকা আর মনোযোগ নিয়ে সবচেয়ে বেশি পড়া বইগুলো এক জায়গায়।', books: ['b6', 'b5', 'b11'] },
    { bg: '#1e2a4a', fg: '#eef2ff', dot: '#fbbf24', small: 'চাকরির প্রস্তুতি', h: 'বিসিএস, ব্যাংক ও|সরকারি চাকরির বই', p: 'সর্বশেষ সিলেবাস অনুযায়ী আপডেটেড গাইড, প্রশ্নব্যাংক আর ডাইজেস্ট।', books: ['b8', 'b7', 'b22'] },
  ];
  var si = 0;
  $('#slides').innerHTML = SL.map(function (s) {
    return '<div class="slide" style="background:' + s.bg + ';color:' + s.fg + '"><div><small>' + s.small + '</small><h3>' + s.h.replace('|', '<br>') + '</h3><p>' + s.p + '</p><a class="btn" href="#featured" style="background:' + s.dot + ';color:' + (s.bg === '#f3e4cf' ? '#fff' : '#1d1a17') + '">এখনই কিনুন</a></div><div class="covers">' + s.books.map(function (id, i) { return '<i style="--rot:' + [-6, 0, 6][i] + 'deg;--ty:' + [14, 0, 18][i] + 'px">' + cover(byId(id)) + '</i>'; }).join('') + '</div></div>';
  }).join('');
  $('#sdots').innerHTML = SL.map(function (_, i) { return '<button aria-label="Slide ' + (i + 1) + '" data-s="' + i + '"></button>'; }).join('');
  function go(i) { si = (i + SL.length) % SL.length; $('#slides').style.transform = 'translateX(' + (-si * 100) + '%)'; $('#sdots').style.color = SL[si].dot; $$('#sdots button').forEach(function (b, j) { b.classList.toggle('on', j === si); }); }
  $('#sdots').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) { go(+b.getAttribute('data-s')); clearInterval(st); } });
  var st = setInterval(function () { go(si + 1); }, 5500);
  go(0);
  $('#sideCover').innerHTML = cover(byId('b15'));

  /* ---------- categories, authors, publishers, bestsellers ---------- */
  var CAT = [['উপন্যাস', '#a3262f', '৪,২১০'], ['থ্রিলার', '#1f2937', '১,১৮০'], ['আত্মউন্নয়ন', '#b45309', '৯৪০'], ['ধর্মীয়', '#0f766e', '২,৬৫০'], ['চাকরির প্রস্তুতি', '#1d4ed8', '১,৮২০'], ['শিশু-কিশোর', '#ca8a04', '১,৩৪০'], ['ইতিহাস', '#57534e', '৮৭০'], ['ইংরেজি বই', '#27455c', '৬,৫০০']];
  $('#catgrid').innerHTML = CAT.map(function (c) { return '<a class="cat" href="#featured"><i style="background:' + c[1] + '">' + c[0][0] + '</i><b>' + c[0] + '</b><small>' + c[2] + ' টি বই</small></a>'; }).join('');
  var AU = [['আনিসুর রহমান খান', '#1f3b57', 42], ['তাহমিনা নূর', '#7a1f2b', 18], ['রুদ্র মাহমুদ', '#111827', 27], ['নীলিমা সরকার', '#6d8fa8', 11], ['ড. কামরুল ইসলাম', '#b45309', 9], ['মাহফুজ আলম', '#0f3d2e', 7], ['শাহেদ আনোয়ার', '#0c4a6e', 15], ['সাবরিনা হক', '#9f1239', 6]];
  $('#authorsRow').innerHTML = AU.map(function (a) { var ini = a[0].replace('ড. ', '').split(' ').map(function (w) { return w[0]; }).slice(0, 2).join(''); return '<a class="author" href="#"><i style="background:linear-gradient(135deg,' + a[1] + ',#0006)">' + ini + '</i><b>' + a[0] + '</b><small>' + bn(a[2]) + 'টি বই</small></a>'; }).join('');
  var PUB = [['নবধারা', 'প্রকাশন'], ['কথামালা', 'প্রকাশনী'], ['অক্ষর', 'প্রকাশন'], ['আলোকবর্তিকা', 'প্রকাশনী'], ['পাতাবাহার', 'শিশুসাহিত্য'], ['সূচিপত্র', 'একাডেমিক']];
  $('#pubs').innerHTML = PUB.map(function (p) { return '<a class="pub" href="#"><span>' + p[0] + '<small>' + p[1] + '</small></span></a>'; }).join('');
  var ranked = B.filter(function (b) { return b.rank; }).sort(function (a, b) { return a.rank - b.rank; });
  $('#bestList').innerHTML = ranked.map(function (b) { return '<li data-book="' + b.id + '"><span class="n">' + b.rank + '</span><span class="mini">' + cover(b) + '</span><span><b>' + esc(b.t.replace(/\|/g, ' ')) + '</b><small>' + esc(b.au) + ' · ' + tk(b.price) + '</small></span></li>'; }).join('');
  var top = ranked[0];
  $('#bestFeature').innerHTML = '<div class="cv">' + cover(top) + '</div><div><small>#১ বেস্টসেলার</small><h3>' + esc(top.t.replace(/\|/g, ' ')) + '</h3><div>' + esc(top.au) + '</div><p>মধুমতী নদীর পাড়ের এক পরিবারের তিন প্রজন্মের গল্প। ভালোবাসা, ভাঙন আর ফিরে আসার উপন্যাস।</p><div class="pr">' + tk(top.price) + '<s>' + tk(top.was) + '</s></div><button class="btn" data-book="' + top.id + '">বিস্তারিত দেখুন</button></div>';

  /* ---------- book detail ---------- */
  function detail(b) {
    var save = b.was - b.price;
    Q1.modal('<div class="bm"><div><div class="cv">' + cover(b) + '</div><button class="peek" data-peek="' + b.id + '">📖 একটু পড়ে দেখুন</button></div><div><h3>' + esc(b.t.replace(/\|/g, ' ')) + '</h3><div class="au">লেখক: <b>' + esc(b.au) + '</b></div>' + (b.rank ? '<span class="bs">#' + bn(b.rank) + ' বেস্টসেলার · ' + esc(b.cat) + '</span>' : '<span class="bs">' + esc(b.cat) + '</span>') +
      '<div class="pr">' + tk(b.price) + '<s>' + tk(b.was) + '</s></div><div class="save">আপনি বাঁচাচ্ছেন ' + tk(save) + ' (' + bn(off(b)) + '%)</div>' +
      (b.pre ? '<div class="stock" style="color:#183a35">প্রকাশ: ' + b.pre + '</div>' : '<div class="stock">স্টকে আছে' + (b.stock < 10 ? ' (মাত্র ' + bn(b.stock) + ' কপি বাকি)' : '') + '</div>') +
      '<div class="row"><button class="btn" data-add="' + b.id + '">' + (b.pre ? 'প্রি-অর্ডার করুন' : 'কার্টে যোগ করুন') + '</button><button class="btn o" data-q1-checkout>এখনই কিনুন</button></div>' +
      '<div class="chips"><span>🎓 শিক্ষার্থী ছাড় ৫%</span><span>🚚 দ্রুত ডেলিভারি</span><span>💬 WhatsApp হেল্পলাইন</span></div>' +
      '<p class="desc">' + esc(b.desc || ('“' + b.t.replace(/\|/g, ' ') + '” ' + b.au + '-এর লেখা ' + b.cat + ' ঘরানার বই। ঝরঝরে ভাষা, যত্নের সম্পাদনা আর মানসম্মত ছাপা। (ডেমো বই: শুধুমাত্র প্রদর্শনের জন্য)')) + '</p>' +
      '<table><tr><td>প্রকাশনী</td><td>' + esc(b.pub) + '</td></tr><tr><td>পৃষ্ঠা</td><td>' + bn(b.pages) + '</td></tr><tr><td>কভার</td><td>হার্ডকভার</td></tr><tr><td>ভাষা</td><td>' + (b.style === 'en' ? 'ইংরেজি' : 'বাংলা') + '</td></tr><tr><td>সংস্করণ</td><td>১ম প্রকাশ, ২০২৫</td></tr></table></div></div>');
  }
  var PEEK = 'ভোরের আলো তখনো ঠিকমতো ফোটেনি। নদীর ওপর পাতলা কুয়াশা, যেন কেউ সাদা চাদর বিছিয়ে রেখেছে। ঘাটের সিঁড়িতে বসে রহিম চাচা হুকোয় শেষ টান দিলেন, তারপর চোখ সরু করে তাকালেন ওপারের দিকে।\n\n“এবার বর্ষায় পানি অনেক উঠবে,” তিনি বললেন, কাউকে উদ্দেশ্য না করেই। পাশে বসা ছোট্ট নূপুর কিছু বুঝল না, শুধু দেখল চাচার কপালের ভাঁজগুলো আরও গভীর হয়ে গেছে।';
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-add],[data-q1-checkout]')) return;
    var p = e.target.closest('[data-peek]');
    if (p) { var b = byId(p.getAttribute('data-peek')); Q1.modal('<div class="peekbox"><h4>প্রথম অধ্যায় থেকে · ' + esc(b.t.replace(/\|/g, ' ')) + '</h4>' + PEEK.split('\n\n').map(function (x) { return '<p>' + x + '</p>'; }).join('') + '<button class="q1-btn" data-book="' + b.id + '">ফিরে যান</button></div>'); return; }
    var c = e.target.closest('[data-book]');
    if (c) detail(byId(c.getAttribute('data-book')));
  });

  rows();
  Q1.init({
    products: B.map(function (b) { return { id: b.id, name: b.t.replace(/\|/g, ' '), category: b.au, price: b.price, was: b.was, art: 'book', look: { c1: b.c[0], c2: b.c[0], bg1: '#f6f0e6', bg2: '#ece2d2', label: b.style === 'en' ? b.t.split('|')[0] : '', sub: '', deco: false } }; }),
    currency: '৳', locale: 'en-IN', cartLabel: 'আপনার কার্ট', checkoutLabel: 'অর্ডার করুন', addLabel: 'কার্টে যোগ করুন', shippingNote: '৳৯৯৯-এর বেশি অর্ডারে ডেলিভারি ফ্রি। ক্যাশ অন ডেলিভারি আছে।',
    demoText: 'Demo website for an online bookstore, built by Q1 Solution. Orders are not processed.',
  });
})();
