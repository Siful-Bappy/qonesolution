/* Dokkho demo: categories filter course rows, scroll rows, booking form, stories, partner marquee. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var BN = '০১২৩৪৫৬৭৮৯';
  var bn = function (v) { return String(v).replace(/\d/g, function (d) { return BN[d]; }); };
  var tk = function (n) { return '৳' + bn(Number(n).toLocaleString('en-IN')); };

  var ICON = {
    career: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
    free: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>',
    product: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    web: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    cs: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/>',
    mkt: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 8a5 5 0 0 1 0 8"/>',
    data: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    study: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
    tools: '<path d="M14 7a4 4 0 0 0 5 5l-7 7a2.8 2.8 0 0 1-4-4l7-7a4 4 0 0 0-1-1z"/>',
  };
  var svgI = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>'; };
  var CATS = [
    ['all', 'সব কোর্স', 'career'], ['career', 'ক্যারিয়ার স্কিল', 'career'], ['web', 'ওয়েব ও অ্যাপ ডেভেলপমেন্ট', 'web'], ['data', 'ডেটা সায়েন্স ও অ্যানালাইসিস', 'data'], ['mkt', 'ডিজিটাল মার্কেটিং', 'mkt'],
    ['product', 'প্রোডাক্ট ও ডিজাইন', 'product'], ['cs', 'প্রোগ্রামিং ও কম্পিউটার সায়েন্স', 'cs'], ['study', 'উচ্চশিক্ষা ও পরীক্ষা প্রস্তুতি', 'study'], ['tools', 'সফটওয়্যার ও টুলস', 'tools'], ['free', 'ফ্রি কোর্স', 'free'],
  ];

  /* course thumbnails: clean gradient + one geometric motif */
  var PAL = { web: ['#2b1f7a', '#5b3df5'], data: ['#06343b', '#0ea5a4'], mkt: ['#5a1d0c', '#ff7a45'], product: ['#3a0f4f', '#a855f7'], cs: ['#0b1530', '#2563eb'], study: ['#3b2a05', '#d99a17'], tools: ['#17311d', '#22a55a'], career: ['#1f2937', '#64748b'] };
  function thumb(c, big) {
    var p = PAL[c.cat] || PAL.career, id = 't' + Math.random().toString(36).slice(2, 7);
    var m = {
      web: '<g font-family="ui-monospace,monospace" font-size="13" fill="#fff"><text x="34" y="66" opacity=".55">&lt;section&gt;</text><text x="52" y="88">const app = () =&gt; {</text><text x="70" y="110" opacity=".75">return &lt;Shop /&gt;</text><text x="52" y="132">}</text></g><rect x="214" y="44" width="70" height="96" rx="10" fill="#fff" opacity=".14"/><rect x="224" y="56" width="50" height="8" rx="4" fill="#fff" opacity=".5"/><rect x="224" y="72" width="34" height="6" rx="3" fill="#fff" opacity=".3"/><rect x="224" y="112" width="50" height="18" rx="6" fill="#fff" opacity=".8"/>',
      data: '<g fill="#fff"><rect x="44" y="110" width="22" height="34" rx="4" opacity=".5"/><rect x="76" y="86" width="22" height="58" rx="4" opacity=".65"/><rect x="108" y="64" width="22" height="80" rx="4" opacity=".8"/><rect x="140" y="44" width="22" height="100" rx="4"/></g><path d="M190 120 L215 96 L240 106 L272 56" fill="none" stroke="#fff" stroke-width="3"/><circle cx="272" cy="56" r="5" fill="#fff"/>',
      mkt: '<circle cx="110" cy="96" r="48" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="10"/><path d="M110 48 A48 48 0 0 1 156 108" fill="none" stroke="#fff" stroke-width="10"/><text x="110" y="104" text-anchor="middle" fill="#fff" font-family="Manrope" font-weight="800" font-size="22">3.4×</text><path d="M196 132l26-26 18 14 38-48" fill="none" stroke="#fff" stroke-width="3"/><path d="M262 72h16v16" fill="none" stroke="#fff" stroke-width="3"/>',
      product: '<rect x="40" y="40" width="110" height="110" rx="14" fill="#fff" opacity=".12"/><rect x="52" y="54" width="86" height="10" rx="5" fill="#fff" opacity=".7"/><rect x="52" y="74" width="60" height="8" rx="4" fill="#fff" opacity=".35"/><rect x="52" y="116" width="40" height="20" rx="7" fill="#fff"/><circle cx="214" cy="80" r="30" fill="none" stroke="#fff" stroke-width="3"/><rect x="196" y="122" width="74" height="26" rx="8" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>',
      cs: '<g fill="none" stroke="#fff" stroke-width="2.6"><circle cx="90" cy="60" r="14"/><circle cx="58" cy="122" r="14"/><circle cx="122" cy="122" r="14"/><path d="M82 72l-16 38M98 72l16 38"/><circle cx="210" cy="96" r="38" stroke-opacity=".4"/><path d="M210 58v76M172 96h76" stroke-opacity=".4"/></g><text x="210" y="102" text-anchor="middle" fill="#fff" font-family="ui-monospace" font-size="16" font-weight="700">O(n)</text>',
      study: '<text x="44" y="112" fill="#fff" font-family="Georgia,serif" font-size="50" font-weight="700">8.0</text><text x="46" y="138" fill="#fff" opacity=".7" font-family="Manrope" font-weight="700" font-size="12" letter-spacing="3">BAND SCORE</text><path d="M196 76l50-24 50 24-50 24z" fill="#fff" opacity=".85"/><path d="M216 88v22c18 12 42 12 60 0V88" fill="none" stroke="#fff" stroke-width="3"/>',
      tools: '<rect x="44" y="48" width="130" height="96" rx="10" fill="#fff" opacity=".14"/><g fill="#fff"><rect x="56" y="62" width="30" height="8" rx="2"/><rect x="92" y="62" width="30" height="8" rx="2" opacity=".5"/><rect x="128" y="62" width="30" height="8" rx="2" opacity=".5"/></g><g stroke="#fff" stroke-opacity=".35"><path d="M56 84h102M56 100h102M56 116h102M56 132h102M90 76v60M124 76v60"/></g><text x="230" y="112" text-anchor="middle" fill="#fff" font-family="Manrope" font-weight="800" font-size="30">fx</text>',
      career: '<rect x="54" y="46" width="94" height="104" rx="10" fill="#fff" opacity=".9"/><circle cx="101" cy="78" r="14" fill="' + p[1] + '"/><rect x="72" y="102" width="58" height="7" rx="3" fill="' + p[0] + '" opacity=".6"/><rect x="72" y="116" width="44" height="6" rx="3" fill="' + p[0] + '" opacity=".35"/><rect x="72" y="128" width="52" height="6" rx="3" fill="' + p[0] + '" opacity=".35"/><path d="M196 120l18 18 44-52" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    }[c.cat] || '';
    return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient></defs><rect width="320" height="180" fill="url(#' + id + ')"/><circle cx="300" cy="10" r="90" fill="#fff" opacity=".06"/><circle cx="20" cy="190" r="70" fill="#000" opacity=".12"/>' + m + '</svg>';
  }

  var C = [
    { id: 'tr-fullstack', type: 'track', cat: 'web', name: 'ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট (MERN)', mo: 6, proj: 8, price: 18500, was: 25000, pts: ['React, Node.js, MongoDB', 'লাইভ মেন্টর সেশন সপ্তাহে ২ দিন', 'চাকরির প্রস্তুতি ও ইন্টারভিউ'] },
    { id: 'tr-data', type: 'track', cat: 'data', name: 'ডেটা অ্যানালিস্ট ক্যারিয়ার ট্র্যাক', mo: 5, proj: 6, price: 16000, was: 22000, pts: ['Excel, SQL, Python, Power BI', 'বাংলাদেশি কোম্পানির রিয়েল ডেটা', 'পোর্টফোলিও রিভিউ'] },
    { id: 'tr-mkt', type: 'track', cat: 'mkt', name: 'ডিজিটাল মার্কেটিং প্রফেশনাল', mo: 4, proj: 5, price: 12500, was: 17000, pts: ['Facebook ও Google Ads', 'SEO, কনটেন্ট, অ্যানালিটিক্স', 'ক্লায়েন্ট পাওয়ার কৌশল'] },
    { id: 'tr-uiux', type: 'track', cat: 'product', name: 'UI/UX ডিজাইন ক্যারিয়ার ট্র্যাক', mo: 5, proj: 7, price: 15000, was: 20000, pts: ['Figma, ইউজার রিসার্চ, প্রোটোটাইপ', 'কেস স্টাডি লেখা', 'ডিজাইন সিস্টেম'] },
    { id: 'f-react', type: 'found', cat: 'web', name: 'React দিয়ে আধুনিক ওয়েব অ্যাপ', by: 'সাকিব হাসান', les: 64, stu: 12480, price: 2900, was: 4500 },
    { id: 'f-python', type: 'found', cat: 'cs', name: 'Python প্রোগ্রামিং: শূন্য থেকে', by: 'নুসরাত জাহান', les: 72, stu: 30215, price: 1900, was: 3000 },
    { id: 'f-excel', type: 'found', cat: 'tools', name: 'অফিসের জন্য Excel মাস্টারক্লাস', by: 'তানভীর আহমেদ', les: 48, stu: 41870, price: 1200, was: 2000 },
    { id: 'f-fbads', type: 'found', cat: 'mkt', name: 'Facebook Ads দিয়ে বিক্রি বাড়ানো', by: 'ইশরাত রহমান', les: 36, stu: 18904, price: 1500, was: 2500 },
    { id: 'f-sql', type: 'found', cat: 'data', name: 'SQL ফর ডেটা অ্যানালাইসিস', by: 'মাহমুদুল হক', les: 40, stu: 9632, price: 1800, was: 2800 },
    { id: 'f-figma', type: 'found', cat: 'product', name: 'Figma: ডিজাইন থেকে প্রোটোটাইপ', by: 'রাইসা কবির', les: 44, stu: 11205, price: 2200, was: 3500 },
    { id: 'f-ielts', type: 'found', cat: 'study', name: 'IELTS ৭+ প্রস্তুতি', by: 'ফারহানা ইসলাম', les: 58, stu: 22740, price: 2500, was: 4000 },
    { id: 'f-flutter', type: 'found', cat: 'web', name: 'Flutter দিয়ে মোবাইল অ্যাপ', by: 'রিফাত হোসেন', les: 60, stu: 7814, price: 2900, was: 4500 },
    { id: 'f-dsa', type: 'found', cat: 'cs', name: 'ডেটা স্ট্রাকচার ও অ্যালগরিদম', by: 'আরিফ চৌধুরী', les: 80, stu: 14309, price: 2400, was: 3800 },
    { id: 'f-cv', type: 'found', cat: 'career', name: 'সিভি, LinkedIn আর ইন্টারভিউ', by: 'সাদিয়া আফরিন', les: 22, stu: 26511, price: 900, was: 1500 },
    { id: 'x-git', type: 'free', cat: 'tools', name: 'Git ও GitHub বেসিক', by: 'সাকিব হাসান', les: 12, stu: 38420, price: 0 },
    { id: 'x-speak', type: 'free', cat: 'career', name: 'পাবলিক স্পিকিং-এর প্রথম ধাপ', by: 'সাদিয়া আফরিন', les: 10, stu: 25107, price: 0 },
    { id: 'x-html', type: 'free', cat: 'web', name: 'HTML ও CSS: প্রথম ওয়েবসাইট', by: 'রিফাত হোসেন', les: 18, stu: 52390, price: 0 },
    { id: 'x-gre', type: 'free', cat: 'study', name: 'GRE ভোকাবুলারি স্টার্টার', by: 'ফারহানা ইসলাম', les: 14, stu: 8730, price: 0 },
  ];
  var ic = { les: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>', stu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4a3.5 3.5 0 0 1 0 7M22 20c0-3-1.5-5-4-5.7"/></svg>', cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>', proj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h7l2 2h9v10H3z"/></svg>' };

  var cat = 'all', q = '';
  function match(c) {
    var okCat = cat === 'all' || c.cat === cat || (cat === 'free' && c.type === 'free');
    return okCat && (!q || c.name.toLowerCase().indexOf(q) >= 0 || (c.by || '').indexOf(q) >= 0);
  }
  function card(c) {
    var price = c.price ? '<span class="price"><b>' + tk(c.price) + '</b>' + (c.was ? '<s>' + tk(c.was) + '</s>' : '') + '</span>' : '<span class="price"><b style="color:#16a34a">ফ্রি</b></span>';
    var btn = c.price ? '<button class="add" data-add="' + c.id + '">এনরোল</button>' : '<button class="add" data-demo-form>শুরু করুন</button>';
    if (c.type === 'track') {
      return '<article class="card track"><div class="th">' + thumb(c, 1) + '<span class="badge">CAREER TRACK</span></div><div class="body"><h3>' + c.name + '</h3><div class="meta"><span>' + ic.cal + bn(c.mo) + ' মাস</span><span>' + ic.proj + bn(c.proj) + 'টি প্রজেক্ট</span></div><ul class="points">' + c.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul><div class="foot2">' + price + btn + '</div></div></article>';
    }
    return '<article class="card"><div class="th">' + thumb(c) + (c.type === 'free' ? '<span class="badge free">FREE</span>' : '') + '</div><div class="body"><h3>' + c.name + '</h3><div class="by">' + c.by + '</div><div class="meta"><span>' + ic.les + bn(c.les) + ' লেসন</span><span>' + ic.stu + bn(c.stu.toLocaleString('en-IN')) + ' জন</span></div><div class="foot2">' + price + btn + '</div></div></article>';
  }
  function render() {
    var any = 0;
    [['track', '#trackRow'], ['found', '#foundRow'], ['free', '#freeRow']].forEach(function (r) {
      var list = C.filter(function (c) { return c.type === r[0] && match(c); });
      any += list.length;
      $(r[1]).innerHTML = list.map(card).join('');
      $(r[1]).closest('.rowsec').style.display = list.length ? '' : 'none';
    });
    $('#empty').hidden = any > 0;
    if (!any) $('#freeRow').closest('.rowsec').style.display = '';
  }
  function renderCats() {
    $('#cats').innerHTML = CATS.map(function (c) {
      var n = C.filter(function (x) { return c[0] === 'all' || x.cat === c[0] || (c[0] === 'free' && x.type === 'free'); }).length;
      return '<button class="cat' + (c[0] === cat ? ' on' : '') + '" data-cat="' + c[0] + '"><span class="ci">' + svgI(c[2]) + '</span><span><b>' + c[1] + '</b><small>' + bn(n) + 'টি কোর্স</small></span></button>';
    }).join('');
  }
  $('#cats').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    cat = b.getAttribute('data-cat'); renderCats(); render();
    $('#tracks').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('#q').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); render(); });
  $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#tracks').scrollIntoView({ behavior: 'smooth' }); });
  $$('.arrows[data-row]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dir]'); if (!b) return;
      var row = $('#' + a.getAttribute('data-row'));
      row.scrollBy({ left: +b.getAttribute('data-dir') * row.clientWidth * 0.8, behavior: 'smooth' });
    });
  });

  /* hero thumbnail */
  $('#heroThumb').innerHTML = thumb({ cat: 'web' });

  /* stories */
  var S = [
    { n: 'রাকিব হাসান', r: 'Junior Frontend Developer, ঢাকা', c: '#5b3df5', cat: 'web', t: 'ব্যাংকে চাকরি করতাম। রাতে ফুল-স্ট্যাক ট্র্যাক করেছি, ৮টা প্রজেক্ট পোর্টফোলিওতে দিয়ে ৭ মাসে প্রথম ডেভেলপার চাকরি পেয়েছি।' },
    { n: 'সুমাইয়া তাসনিম', r: 'ফ্রিল্যান্স ডিজিটাল মার্কেটার', c: '#ff7a45', cat: 'mkt', t: 'কোর্সের শেষ মডিউলে ক্লায়েন্ট খোঁজার যে পদ্ধতি শিখিয়েছে, ওটা দিয়েই প্রথম তিন মাসে চারজন বিদেশি ক্লায়েন্ট পেয়েছি।' },
    { n: 'তানজিম আহমেদ', r: 'Data Analyst, চট্টগ্রাম', c: '#0ea5a4', cat: 'data', t: 'SQL আর Power BI-এর প্রজেক্টগুলো ইন্টারভিউতে দেখিয়েছি। মেন্টর আমার সিভি তিনবার রিভিউ করে দিয়েছেন।' },
  ];
  $('#stories').innerHTML = S.map(function (s) {
    return '<article class="story"><div class="vid" data-video>' + thumb({ cat: s.cat }) + '<span class="pb"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></div><div class="sb"><p>“' + s.t + '”</p><div class="who"><i style="background:' + s.c + '">' + s.n[0] + '</i><div><b>' + s.n + '</b><small>' + s.r + '</small></div></div></div></article>';
  }).join('');
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-video]')) return;
    Q1.modal('<div class="q1-notice" style="margin:auto"><span class="q1-badge">▶</span><h3>ভিডিও টেস্টিমোনিয়াল (ডেমো)</h3><p>আসল সাইটে এখানে শিক্ষার্থীর ভিডিও চলবে।</p><a class="q1-btn" href="https://qonesolution.com/contact" target="_blank" rel="noopener">Talk to Q1 Solution</a></div>');
  });

  /* booking */
  $('#bookCourse').innerHTML = CATS.slice(1, 9).map(function (c) { return '<option>' + c[1] + '</option>'; }).join('');
  var days = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
  var now = new Date();
  $('#days').innerHTML = [1, 2, 3, 4, 5].map(function (i) { var d = new Date(now.getTime() + i * 864e5); return '<button type="button" class="' + (i === 1 ? 'on' : '') + '">' + days[d.getDay()] + '<small>' + bn(d.getDate()) + '</small></button>'; }).join('');
  $('#slots').innerHTML = ['সকাল ১০টা', 'দুপুর ১২টা', 'বিকাল ৩টা', 'সন্ধ্যা ৬টা', 'রাত ৮টা'].map(function (s, i) { return '<button type="button" class="' + (i === 2 ? 'on' : '') + '">' + s + '</button>'; }).join('');
  ['#days', '#slots'].forEach(function (id) {
    $(id).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$(id + ' button').forEach(function (x) { x.classList.toggle('on', x === b); }); });
  });

  /* partners (invented company names) */
  var L = [['Northwind Labs', 'Georgia,serif', 700], ['PIXELBRIDGE', 'Manrope', 800], ['Kolpo Tech', 'Manrope', 600], ['meghna.io', 'ui-monospace,monospace', 700], ['Sonali Logistics', 'Georgia,serif', 400], ['BRIGHTCART', 'Manrope', 800], ['Dhanshiri Foods', 'Georgia,serif', 700], ['cloudnest', 'Manrope', 700], ['Padma Digital', 'Manrope', 500], ['Orbit Finance', 'Georgia,serif', 600]];
  var logos = L.map(function (l) { return '<span style="font-family:' + l[1] + ';font-weight:' + l[2] + '">' + l[0] + '</span>'; }).join('');
  $('#logos').innerHTML = logos + logos;

  /* benefits */
  var B = [
    ['web', 'এক্সপার্টদের বানানো কনটেন্ট', 'যারা ইন্ডাস্ট্রিতে কাজ করেন, তারাই পড়ান।'], ['career', 'মেন্টর সাপোর্ট', 'প্রতিদিন নির্দিষ্ট সময়ে প্রশ্নের উত্তর।'], ['product', 'রিয়েল-লাইফ প্রজেক্ট', 'প্রতিটি মডিউলে হাতে-কলমে কাজ।'], ['mkt', 'ফ্রিল্যান্সিং গাইডলাইন', 'প্রোফাইল, প্রপোজাল আর প্রাইসিং।'],
    ['data', 'চাকরির সুযোগ', 'পার্টনার কোম্পানির চাকরি আর ইন্টার্নশিপ।'], ['study', 'ইন্টারভিউ প্রস্তুতি', 'সিভি, LinkedIn, GitHub আর মক ইন্টারভিউ।'], ['free', 'ভেরিফায়েড সার্টিফিকেট', 'গ্রেডসহ সার্টিফিকেট, লিংকে যাচাইযোগ্য।'], ['tools', 'নিজের গতিতে শেখা', 'লাইফটাইম অ্যাক্সেস, যেকোনো ডিভাইসে।'],
  ];
  $('#benefits').innerHTML = B.map(function (b) { return '<div class="ben"><span class="bi">' + svgI(b[0]) + '</span><b>' + b[1] + '</b><p>' + b[2] + '</p></div>'; }).join('');

  renderCats(); render();
  Q1.init({
    products: C.filter(function (c) { return c.price; }).map(function (c) { return { id: c.id, name: c.name, price: c.price, art: 'box', look: { c1: (PAL[c.cat] || PAL.career)[1], bg1: '#f1edff', bg2: '#e4ddff', deco: false } }; }),
    currency: '৳', locale: 'en-IN', cartLabel: 'আপনার কোর্স', checkoutLabel: 'পেমেন্ট করুন (bKash / কার্ড)', shippingNote: 'bKash, Nagad, কার্ড বা EMI-তে পেমেন্ট।',
    demoText: 'Demo website for an online skills platform, built by Q1 Solution. Payments are not live.',
  });
})();
