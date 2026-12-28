/* Medhabi demo: language switch, program features, courses, free lessons, success stories, press. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var BN = '০১২৩৪৫৬৭৮৯';
  var lang = localStorage.getItem('medhabi-lang') || 'bn';
  var num = function (v) { return lang === 'bn' ? String(v).replace(/\d/g, function (d) { return BN[d]; }) : String(v); };
  var t = function (bn, en) { return lang === 'bn' ? bn : en; };

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    document.body.classList.toggle('en', lang === 'en');
    $$('[data-en]').forEach(function (el) {
      if (!el.hasAttribute('data-bn')) el.setAttribute('data-bn', el.textContent);
      el.textContent = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-bn');
    });
    renderAll();
  }
  $('#lang').onclick = function () { lang = lang === 'bn' ? 'en' : 'bn'; localStorage.setItem('medhabi-lang', lang); applyLang(); };

  /* ---------- icons ---------- */
  var I = {
    live: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/><circle cx="12" cy="11" r="2.5" fill="currentColor"/></svg>',
    anim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 18c3-8 6-8 8-4s5 4 8-4"/><circle cx="12" cy="14" r="1.5" fill="currentColor"/></svg>',
    mcq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7M8 14h8M8 17h5"/></svg>',
    exam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>',
    smart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z"/></svg>',
    report: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  };

  /* ---------- program features ---------- */
  var FEATS = [
    { ic: 'live', bn: ['লাইভ ও রেকর্ডেড ক্লাস', 'মিস হলে পরে রেকর্ডিং দেখুন'], en: ['Live & recorded classes', 'Missed one? Watch the recording'], view: 'live' },
    { ic: 'anim', bn: ['অ্যানিমেটেড ভিডিও', 'কঠিন টপিক চোখে দেখে বুঝুন'], en: ['Animated lessons', 'See hard topics, not just read them'], view: 'anim' },
    { ic: 'mcq', bn: ['প্র্যাকটিস MCQ', 'প্রতি অধ্যায়ে ৫০০+ প্রশ্ন'], en: ['Practice MCQ', '500+ questions per chapter'], view: 'mcq' },
    { ic: 'exam', bn: ['লাইভ MCQ পরীক্ষা', 'সারাদেশের সাথে মেরিট লিস্ট'], en: ['Live MCQ exams', 'Merit list with the whole country'], view: 'exam' },
    { ic: 'note', bn: ['ক্লাস নোট', 'প্রতিটি ক্লাসের PDF নোট'], en: ['Class notes', 'A PDF note for every class'], view: 'note' },
    { ic: 'smart', bn: ['স্মার্ট নোট', 'পরীক্ষার আগের রাতের রিভিশন'], en: ['Smart notes', 'Night-before-exam revision'], view: 'note' },
    { ic: 'report', bn: ['রিপোর্ট কার্ড', 'কোথায় দুর্বল, এক নজরে'], en: ['Report card', 'See weak chapters at a glance'], view: 'report' },
  ];
  var feat = 0;
  function view(kind, f) {
    var title = f[lang][0];
    var desc = {
      live: t('সপ্তাহে ৫ দিন লাইভ ক্লাস। ক্লাসে প্রশ্ন করুন, পোলে উত্তর দিন, শেষে রেকর্ডিং আর নোট পান।', 'Live classes five days a week. Ask questions, answer polls, and get the recording and notes after class.'),
      anim: t('প্রতিটি কঠিন টপিকের জন্য ৩–৮ মিনিটের অ্যানিমেশন, বোর্ড বইয়ের ছবি আর উদাহরণ মিলিয়ে।', 'A 3–8 minute animation for every hard topic, matched to the board book.'),
      mcq: t('ভুল করলে সাথে সাথে ব্যাখ্যা। যত প্র্যাকটিস, তত শক্ত প্রশ্ন।', 'Instant explanation when you get one wrong. The more you practise, the harder it gets.'),
      exam: t('প্রতি শুক্রবার লাইভ পরীক্ষা, সাথে সাথে রেজাল্ট আর সারাদেশে আপনার অবস্থান।', 'A live exam every Friday with instant results and your national rank.'),
      note: t('ক্লাসের পর গুছানো নোট, গুরুত্বপূর্ণ অংশ হাইলাইট করা।', 'Clean notes after each class, with the important parts highlighted.'),
      report: t('প্রতি সপ্তাহে কোন অধ্যায়ে কত পেলেন, আর পরের সপ্তাহে কী পড়বেন।', 'Each week: your score by chapter and what to study next.'),
    }[kind];
    var body = {
      live: '<div class="vid">' + board('wave') + '</div>',
      anim: '<div class="vid">' + board('cell') + '</div>',
      mcq: '<div class="mcq-q">' + t('কোনটি স্কেলার রাশি?', 'Which one is a scalar quantity?') + '</div><div class="mcq-o"><span>' + t('বল', 'Force') + '</span><span class="r">' + t('তাপমাত্রা ✓', 'Temperature ✓') + '</span><span>' + t('ত্বরণ', 'Acceleration') + '</span><span>' + t('সরণ', 'Displacement') + '</span></div>',
      exam: '<div class="timer"><span>' + t('সাপ্তাহিক পরীক্ষা · পদার্থবিজ্ঞান', 'Weekly exam · Physics') + '</span><b>⏱ 18:42</b></div><div class="rc-row"><span>' + t('আপনার স্কোর', 'Your score') + '</span><div class="b"><i style="width:84%"></i></div><b>' + num(42) + '/' + num(50) + '</b></div><div class="rc-row"><span>' + t('গড় স্কোর', 'Average') + '</span><div class="b"><i class="w" style="width:61%"></i></div><b>' + num(31) + '</b></div><div class="timer" style="margin:12px 0 0"><span>' + t('সারাদেশে অবস্থান', 'National rank') + '</span><b style="color:#fde68a">#' + num('1,204') + ' / ' + num('86,310') + '</b></div>',
      note: '<div class="note-l" style="width:70%;height:14px;background:#ffffff33"></div><div class="note-l"></div><div class="note-l h"></div><div class="note-l" style="width:85%"></div><div class="note-l"></div><div class="note-l h" style="width:45%"></div><div class="note-l" style="width:75%"></div>',
      report: [[t('গণিত', 'Math'), 88], [t('পদার্থ', 'Physics'), 74], [t('রসায়ন', 'Chemistry'), 52, 1], [t('জীববিজ্ঞান', 'Biology'), 81], [t('ইংরেজি', 'English'), 67]].map(function (r) { return '<div class="rc-row"><span>' + r[0] + '</span><div class="b"><i class="' + (r[2] ? 'w' : '') + '" style="width:' + r[1] + '%"></i></div><b>' + num(r[1]) + '%</b></div>'; }).join('') + '<div class="timer" style="margin:12px 0 0"><span>' + t('এই সপ্তাহে বেশি পড়ুন', 'Focus this week') + '</span><b style="color:#fde68a">' + t('রসায়ন: জারণ-বিজারণ', 'Chemistry: redox') + '</b></div>',
    }[kind];
    return '<div class="fv"><h3>' + title + '</h3><p>' + desc + '</p><div class="fv-card">' + body + '</div></div>';
  }
  function renderFeat() {
    $('#featList').innerHTML = FEATS.map(function (f, i) {
      return '<button class="feat-item' + (i === feat ? ' on' : '') + '" data-f="' + i + '"><span class="ic">' + I[f.ic] + '</span><span><b>' + f[lang][0] + '</b><small>' + f[lang][1] + '</small></span></button>';
    }).join('');
    $('#featView').innerHTML = view(FEATS[feat].view, FEATS[feat]);
  }
  $('#featList').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; feat = +b.getAttribute('data-f'); renderFeat(); clearInterval(featTimer); });
  var featTimer = setInterval(function () { feat = (feat + 1) % FEATS.length; renderFeat(); }, 5000);

  /* ---------- lesson thumbnails (line drawings per subject) ---------- */
  function board(kind, c1, c2) {
    c1 = c1 || '#0d3b34'; c2 = c2 || '#132a4a';
    var id = 'g' + Math.random().toString(36).slice(2, 7);
    var art = {
      tri: '<path d="M70 150 L210 150 L210 50 Z" fill="none" stroke="#7ee0c6" stroke-width="3"/><path d="M190 150v-20h20" fill="none" stroke="#fff8" stroke-width="2"/><path d="M98 150 A28 28 0 0 0 95 137" fill="none" stroke="#fde68a" stroke-width="2.5"/><text x="102" y="142" fill="#fde68a" font-size="13" font-family="Plus Jakarta Sans">θ</text><text x="132" y="170" fill="#fff9" font-size="12" font-family="Plus Jakarta Sans">a</text><text x="218" y="104" fill="#fff9" font-size="12" font-family="Plus Jakarta Sans">b</text><text x="122" y="92" fill="#fff9" font-size="12" font-family="Plus Jakarta Sans">c</text><text x="200" y="40" fill="#fff" font-size="14" font-weight="700" font-family="Plus Jakarta Sans">a² + b² = c²</text>',
      wave: '<path d="M20 100 Q 55 30 90 100 T 160 100 T 230 100 T 300 100" fill="none" stroke="#7ee0c6" stroke-width="3"/><path d="M20 100H300" stroke="#fff4" stroke-dasharray="4 5"/><circle cx="90" cy="100" r="4" fill="#fde68a"/><text x="196" y="44" fill="#fff" font-size="14" font-weight="700" font-family="Plus Jakarta Sans">v = fλ</text>',
      hex: '<g transform="translate(150 98)" fill="none" stroke="#7ee0c6" stroke-width="3"><path d="M0-50 43-25 43 25 0 50-43 25-43-25Z"/><circle r="27" stroke="#fde68a" stroke-width="2.5"/></g><text x="214" y="168" fill="#fff9" font-size="12" font-family="Plus Jakarta Sans">C₆H₆</text>',
      cell: '<ellipse cx="150" cy="100" rx="96" ry="62" fill="none" stroke="#7ee0c6" stroke-width="3"/><circle cx="160" cy="96" r="22" fill="#fde68a33" stroke="#fde68a" stroke-width="2.5"/><circle cx="160" cy="96" r="7" fill="#fde68a"/><ellipse cx="98" cy="118" rx="16" ry="7" fill="none" stroke="#fff8" stroke-width="2"/><ellipse cx="208" cy="128" rx="12" ry="6" fill="none" stroke="#fff8" stroke-width="2"/><path d="M90 76q10-8 20 0t20 0" fill="none" stroke="#fff6" stroke-width="2"/>',
      bin: '<g font-family="ui-monospace,monospace" font-size="15" fill="#7ee0c6"><text x="40" y="70">1 0 1 1</text><text x="40" y="96" fill="#fff8">0 1 1 0</text><text x="40" y="122">1 1 0 1</text></g><path d="M170 60h50v30h40M170 120h30v-30" fill="none" stroke="#fde68a" stroke-width="2.5"/><circle cx="260" cy="90" r="6" fill="#fde68a"/><rect x="200" y="78" width="26" height="24" rx="4" fill="none" stroke="#7ee0c6" stroke-width="2.5"/>',
      para: '<path d="M40 160H270M150 30V170" stroke="#fff5" stroke-width="1.5"/><path d="M60 40 Q 150 250 240 40" fill="none" stroke="#7ee0c6" stroke-width="3"/><circle cx="150" cy="145" r="4" fill="#fde68a"/><text x="190" y="140" fill="#fff" font-size="13" font-weight="700" font-family="Plus Jakarta Sans">y = x² − 4x</text>',
      eng: '<text x="70" y="128" fill="#7ee0c6" font-family="Georgia,serif" font-size="64" font-weight="700">Aa</text><path d="M180 72h80M180 96h64M180 120h74" stroke="#fff6" stroke-width="5" stroke-linecap="round"/>',
      bng: '<text x="72" y="132" fill="#7ee0c6" font-family="Hind Siliguri" font-size="72" font-weight="700">অ</text><path d="M180 72h80M180 96h64M180 120h74" stroke="#fff6" stroke-width="5" stroke-linecap="round"/>',
    }[kind] || '';
    return '<svg viewBox="0 0 300 188" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="300" height="188" fill="url(#' + id + ')"/><g opacity=".08" stroke="#fff"><path d="M0 47H300M0 94H300M0 141H300M75 0V188M150 0V188M225 0V188"/></g>' + art + '</svg>';
  }

  /* ---------- courses ---------- */
  var COURSES = [
    { bn: 'SSC ২০২৭ পূর্ণ প্রস্তুতি', en: 'SSC 2027 full preparation', tag: ['বিজ্ঞান · মানবিক · ব্যবসা', 'Science · Arts · Commerce'], pts: [['সব বিষয়ের লাইভ ক্লাস', 'Live classes, all subjects'], ['সাপ্তাহিক পরীক্ষা', 'Weekly exams'], ['মডেল টেস্ট ২০টি', '20 model tests']], price: 4500, was: 6000, per: ['/ বছর', '/ year'] },
    { bn: 'HSC ২০২৬ ক্র্যাশ কোর্স', en: 'HSC 2026 crash course', hot: 1, tag: ['জনপ্রিয়', 'Most popular'], pts: [['৯০ দিনে পুরো সিলেবাস', 'Full syllabus in 90 days'], ['প্রশ্নব্যাংক সমাধান', 'Question bank solved'], ['রাতের রিভিশন ক্লাস', 'Night revision classes']], price: 3200, was: 4500, per: ['/ কোর্স', '/ course'] },
    { bn: 'বিশ্ববিদ্যালয় ভর্তি (ক ইউনিট)', en: 'University admission (Science)', tag: ['ভর্তি', 'Admission'], pts: [['প্রশ্নব্যাংক ১৫ বছরের', '15 years of past papers'], ['লাইভ মেধা যাচাই', 'Live merit tests'], ['ভর্তি গাইডলাইন সেশন', 'Admission guidance sessions']], price: 6500, was: 8000, per: ['/ কোর্স', '/ course'] },
    { bn: 'মেডিকেল ভর্তি প্রস্তুতি', en: 'Medical admission prep', tag: ['মেডিকেল', 'Medical'], pts: [['জীববিজ্ঞানে বিশেষ জোর', 'Extra focus on biology'], ['১০০টি মক টেস্ট', '100 mock tests'], ['মেন্টর সাপোর্ট', 'Mentor support']], price: 7500, was: 9500, per: ['/ কোর্স', '/ course'] },
  ];
  function money(n) { return '৳' + num(Number(n).toLocaleString('en-IN')); }
  function renderCourses() {
    $('#courseGrid').innerHTML = COURSES.map(function (c) {
      return '<div class="course' + (c.hot ? ' hot' : '') + '" data-reveal><span class="tag">' + c.tag[lang === 'bn' ? 0 : 1] + '</span><h3>' + c[lang] + '</h3><ul>' + c.pts.map(function (p) { return '<li>' + p[lang === 'bn' ? 0 : 1] + '</li>'; }).join('') + '</ul>' +
        '<div class="price"><b>' + money(c.price) + '</b><s>' + money(c.was) + '</s><small>' + c.per[lang === 'bn' ? 0 : 1] + '</small></div><button class="btn" data-demo-form>' + t('ভর্তি হন', 'Enrol now') + '</button></div>';
    }).join('');
  }

  /* ---------- free lessons ---------- */
  var LESSONS = [
    { lv: 'SSC', sub: ['গণিত', 'Math'], n: '16.1', tt: ['পিথাগোরাসের উপপাদ্য, সহজ প্রমাণ', 'Pythagoras theorem, an easy proof'], art: 'tri', d: '12:40', c: ['#0d3b34', '#0f2f52'] },
    { lv: 'HSC', sub: ['পদার্থবিজ্ঞান ২য় পত্র', 'Physics 2nd paper'], n: '4.3', tt: ['তরঙ্গের বেগ, কম্পাঙ্ক আর তরঙ্গদৈর্ঘ্য', 'Wave speed, frequency and wavelength'], art: 'wave', d: '9:12', c: ['#1d2b5a', '#0d3b34'] },
    { lv: 'HSC', sub: ['রসায়ন ২য় পত্র', 'Chemistry 2nd paper'], n: '2.5', tt: ['বেনজিনের গঠন ও অ্যারোমেটিসিটি', 'Structure of benzene and aromaticity'], art: 'hex', d: '14:05', c: ['#3b1d4a', '#1d2b5a'] },
    { lv: 'SSC', sub: ['জীববিজ্ঞান', 'Biology'], n: '2.1', tt: ['কোষ ও তার গঠন, এক ছবিতে', 'The cell and its parts, in one picture'], art: 'cell', d: '8:30', c: ['#0d4030', '#13394a'] },
    { lv: 'HSC', sub: ['ICT', 'ICT'], n: '3.2', tt: ['সংখ্যা পদ্ধতি ও লজিক গেট', 'Number systems and logic gates'], art: 'bin', d: '11:18', c: ['#0f2f52', '#1a1f3b'] },
    { lv: 'HSC', sub: ['উচ্চতর গণিত', 'Higher math'], n: '9.4', tt: ['দ্বিঘাত ফাংশনের লেখচিত্র', 'Graphing quadratic functions'], art: 'para', d: '13:22', c: ['#3f2a12', '#1a2f3f'] },
    { lv: 'SSC', sub: ['ইংরেজি ২য় পত্র', 'English 2nd paper'], n: '1.7', tt: ['Right form of verbs, ১০টি নিয়মে', 'Right form of verbs in 10 rules'], art: 'eng', d: '10:04', c: ['#142a4a', '#2a1a3f'] },
    { lv: 'SSC', sub: ['বাংলা ২য় পত্র', 'Bangla 2nd paper'], n: '5.2', tt: ['সমাস চেনার সহজ কৌশল', 'Easy tricks for identifying compounds'], art: 'bng', d: '7:48', c: ['#3a1730', '#14304a'] },
  ];
  var lvl = 'all';
  function renderLessons() {
    $('#lessonGrid').innerHTML = LESSONS.filter(function (l) { return lvl === 'all' || l.lv === lvl; }).map(function (l) {
      return '<button class="lesson" data-play><div class="th">' + board(l.art, l.c[0], l.c[1]) + '<span class="lv">' + l.lv + '</span><span class="dur">' + l.d + '</span><span class="pl"><i><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></i></span></div><div class="tx"><span class="sub">' + l.lv + ' ' + l.sub[lang === 'bn' ? 0 : 1] + '</span><span class="tt">' + num(l.n) + ' · ' + l.tt[lang === 'bn' ? 0 : 1] + '</span></div></button>';
    }).join('');
  }
  $('#lessonTabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-l]'); if (!b) return;
    lvl = b.getAttribute('data-l');
    $$('#lessonTabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    renderLessons();
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-play]')) return;
    Q1.modal('<div class="q1-notice" style="margin:auto"><span class="q1-badge">▶</span><h3>' + t('ভিডিও প্লেয়ার (ডেমো)', 'Video player (demo)') + '</h3><p>' + t('আসল ওয়েবসাইটে এখানে ক্লাসটি চলবে, সাথে নোট আর প্র্যাকটিস প্রশ্ন।', 'On a real website the lesson plays here, with notes and practice questions.') + '</p><a class="q1-btn" href="https://qonesolution.com/contact" target="_blank" rel="noopener">Talk to Q1 Solution</a></div>');
  });

  /* ---------- success stories ---------- */
  var STORIES = [
    { res: ['SSC ২০২৫ · GPA ৫', 'SSC 2025 · GPA 5'], q: ['গ্রামে ভালো কোচিং ছিল না। রাতে ডাউনলোড করা ক্লাস দেখতাম, সকালে MCQ দিতাম। রিপোর্ট কার্ড দেখে বুঝতাম কোথায় দুর্বল।', 'There was no good coaching in my village. I watched downloaded classes at night and did MCQs in the morning. The report card showed me where I was weak.'], n: ['সুমাইয়া আক্তার', 'Sumaiya Akter'], from: ['কয়রা, খুলনা', 'Koyra, Khulna'], c: '#0b6e5b' },
    { res: ['ঢাবি ক ইউনিট · মেধাক্রম ৩১২', 'DU Science unit · Rank 312'], q: ['শুক্রবারের লাইভ পরীক্ষাগুলো আসল ভর্তি পরীক্ষার মতো লাগত। সময় ধরে উত্তর করার অভ্যাসটা ওখানেই হয়েছে।', 'The Friday live exams felt like the real admission test. That is where I learned to answer against the clock.'], n: ['আরিফুল ইসলাম', 'Ariful Islam'], from: ['রংপুর', 'Rangpur'], c: '#b45309' },
    { res: ['HSC ২০২৫ · GPA ৫', 'HSC 2025 · GPA 5'], q: ['রসায়ন আমার সবচেয়ে ভয়ের বিষয় ছিল। অ্যানিমেশনে বেনজিন আর বিক্রিয়াগুলো দেখে প্রথমবার মনে হলো আমি বুঝি।', 'Chemistry scared me most. Seeing benzene and the reactions animated was the first time I felt I understood.'], n: ['তাসনিম রহমান', 'Tasnim Rahman'], from: ['চট্টগ্রাম', 'Chattogram'], c: '#1d4ed8' },
    { res: ['মেডিকেল ভর্তি · মেধাক্রম ৮৭৪', 'Medical admission · Rank 874'], q: ['১০০টা মক টেস্ট দিয়েছি। মেন্টর প্রতি সপ্তাহে ফোন করে বলতেন কোন অধ্যায় আবার পড়তে হবে।', 'I took 100 mock tests. My mentor called every week to tell me which chapters to revise.'], n: ['নাফিস ইকবাল', 'Nafis Iqbal'], from: ['সিলেট', 'Sylhet'], c: '#7c3aed' },
    { res: ['SSC ২০২৫ · GPA ৫', 'SSC 2025 · GPA 5'], q: ['মা অফিস থেকে অ্যাপেই আমার রিপোর্ট দেখতেন। পরীক্ষার আগে আর আলাদা টিউটর লাগেনি।', 'My mother checked my report in the app from work. I did not need a separate tutor before the exam.'], n: ['রাইসা চৌধুরী', 'Raisa Chowdhury'], from: ['নারায়ণগঞ্জ', 'Narayanganj'], c: '#be185d' },
  ];
  var ti = 0;
  function perView() { return innerWidth < 640 ? 1 : innerWidth < 1020 ? 2 : 3; }
  function renderStories() {
    $('#tTrack').innerHTML = STORIES.map(function (s) {
      var name = s.n[lang === 'bn' ? 0 : 1];
      return '<article class="tcard"><span class="res">🎓 ' + s.res[lang === 'bn' ? 0 : 1] + '</span><q>' + s.q[lang === 'bn' ? 0 : 1] + '</q><div class="who"><span class="av" style="background:' + s.c + '">' + name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2) + '</span><div><b>' + name + '</b><small>' + s.from[lang === 'bn' ? 0 : 1] + '</small></div></div></article>';
    }).join('');
    var pages = STORIES.length - perView() + 1;
    $('#tDots').innerHTML = Array.apply(null, Array(pages)).map(function (_, i) { return '<button aria-label="' + (i + 1) + '" data-t="' + i + '"></button>'; }).join('');
    moveT(Math.min(ti, pages - 1));
  }
  function moveT(i) {
    var pages = STORIES.length - perView() + 1;
    ti = (i + pages) % pages;
    var card = $('.tcard');
    if (card) $('#tTrack').style.transform = 'translateX(' + (-ti * (card.offsetWidth + 20)) + 'px)';
    $$('#tDots button').forEach(function (b, j) { b.classList.toggle('on', j === ti); });
  }
  $('#tPrev').onclick = function () { moveT(ti - 1); };
  $('#tNext').onclick = function () { moveT(ti + 1); };
  $('#tDots').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) moveT(+b.getAttribute('data-t')); });
  addEventListener('resize', function () { moveT(ti); });

  /* ---------- press ---------- */
  var PRESS = [
    { out: 'The Daily Ledger', q: ['বাংলাদেশের শিক্ষার্থীরা কীভাবে মোবাইলে পড়াশোনা বদলে দিচ্ছে', 'How Bangladeshi students are changing learning on their phones'], d: ['১২ মার্চ ২০২৬', '12 March 2026'] },
    { out: 'TechAsia Weekly', q: ['ঢাকার এডটেক স্টার্টআপ নতুন বিনিয়োগ পেল', 'Dhaka edtech start-up raises a new round'], d: ['৪ জানুয়ারি ২০২৬', '4 January 2026'] },
    { out: 'Prothom Barta', q: ['অনলাইন ক্লাসে গ্রামের শিক্ষার্থীদের রেজাল্ট বাড়ছে', 'Rural students’ results rise with online classes'], d: ['২৮ আগস্ট ২০২৫', '28 August 2025'] },
  ];
  function renderPress() {
    $('#press').innerHTML = PRESS.map(function (p) { return '<a class="pcard" href="#"><span class="out">' + p.out + '</span><p>' + p.q[lang === 'bn' ? 0 : 1] + '</p><small>' + p.d[lang === 'bn' ? 0 : 1] + '</small></a>'; }).join('');
  }

  /* ---------- counters ---------- */
  var counted = false;
  function counters() {
    $$('[data-count]').forEach(function (el) {
      var end = parseFloat(el.getAttribute('data-count')), dec = +el.getAttribute('data-dec') || 0;
      if (!counted) {
        var t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / 1400), v = end * (1 - Math.pow(1 - k, 3));
          el.textContent = num(v.toFixed(dec));
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      } else el.textContent = num(end.toFixed(dec));
    });
    counted = true;
  }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { counters(); io.disconnect(); } });
  io.observe($('.stats'));

  function renderAll() { renderFeat(); renderCourses(); renderLessons(); renderStories(); renderPress(); if (counted) counters(); }

  Q1.init({ products: [], currency: '৳', demoText: 'Demo website for an online learning platform, built by Q1 Solution. Payments and sign-up are not live.' });
  applyLang();
})();
