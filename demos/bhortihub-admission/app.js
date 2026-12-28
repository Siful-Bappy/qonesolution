/* BhortiHub demo: admission portal with search, stream explorer, university compare, test status table and a working mock quiz.
   Every university, test, date and number here is fictional. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ic = function (d) { return '<svg viewBox="0 0 24 24"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };

  /* ---------- streams ---------- */
  var STREAMS = [
    { id: 'eng', n: 'Engineering', e: '⚙️', blurb: 'CSE, EEE, Civil, Mechanical and more. Admission through the engineering cluster test or each university’s own test.', seats: '9,800', unis: 34, gpa: 'GPA 5.00 in Physics, Chemistry, Math (usual)', fee: '৳15k–৳8L', top: ['Nilgiri University of Technology', 'Karnaphuli Engineering University', 'Surma Institute of Science & Technology', 'Meghdut University (private)'], careers: ['Software engineer', 'Power & telecom', 'Construction & design', 'Research & higher study'] },
    { id: 'med', n: 'Medical', e: '🩺', blurb: 'MBBS and BDS through one national medical admission test. Private medical colleges use the same merit list.', seats: '11,200', unis: 28, gpa: 'Combined SSC + HSC GPA 9.00+ (usual)', fee: '৳20k–৳25L', top: ['Shapla Medical College', 'Bhairab Medical College', 'Rupsha Dental College', 'Gomti Medical College (private)'], careers: ['Doctor (MBBS)', 'Dental surgeon', 'Public health', 'Medical research'] },
    { id: 'bus', n: 'Business', e: '📊', blurb: 'BBA, accounting, finance and marketing. Strong private options and the business cluster test.', seats: '14,500', unis: 62, gpa: 'Any group, GPA 3.50+ (varies)', fee: '৳12k–৳9L', top: ['Bhairab Business School', 'Kirtonkhola University', 'Meghdut University (private)', 'Dhanshiri University (private)'], careers: ['Banking & finance', 'Marketing & brand', 'Entrepreneurship', 'Supply chain'] },
    { id: 'sci', n: 'Science', e: '🔬', blurb: 'Physics, Math, Chemistry, Pharmacy, Microbiology. Mostly through the general & science cluster test.', seats: '18,000', unis: 41, gpa: 'Science group, GPA 4.00+ (varies)', fee: '৳10k–৳6L', top: ['Kirtonkhola University', 'Chitra Science & Technology University', 'Nilgiri University of Technology', 'Teestapar University'], careers: ['Pharma industry', 'Data & analytics', 'Teaching & research', 'Labs & quality control'] },
    { id: 'arts', n: 'Arts & Humanities', e: '📚', blurb: 'English, Economics, Journalism, IR, Bangla and more. Many seats, many routes.', seats: '22,000', unis: 58, gpa: 'Any group, GPA 3.50+ (varies)', fee: '৳8k–৳6L', top: ['Kirtonkhola University', 'Teestapar University', 'Dhanshiri University (private)', 'Ichamati University'], careers: ['Civil service', 'Media & journalism', 'Development sector', 'Teaching'] },
    { id: 'law', n: 'Law', e: '⚖️', blurb: 'LLB (Hons) at public and private universities. Bar council enrolment after graduation.', seats: '3,600', unis: 30, gpa: 'Any group, GPA 4.00+ (varies)', fee: '৳10k–৳7L', top: ['Kirtonkhola University', 'Meghdut University (private)', 'Ichamati University', 'Dhanshiri University (private)'], careers: ['Advocate', 'Judicial service', 'Corporate legal', 'Human rights'] },
    { id: 'agri', n: 'Agriculture', e: '🌾', blurb: 'Agriculture, Fisheries, Vet science. One combined agriculture cluster test.', seats: '4,200', unis: 9, gpa: 'Science group, GPA 4.00+', fee: '৳10k–৳1L', top: ['Chitra Agricultural University', 'Halda Veterinary University', 'Teestapar University', 'Bhola Fisheries Institute'], careers: ['Agri research', 'Agri business', 'Veterinary', 'Food safety'] },
  ];
  $('#streamChips').innerHTML = STREAMS.map(function (s) { return '<button data-stream="' + s.id + '"><i>' + s.e + '</i>' + s.n + '</button>'; }).join('') + '<button data-uf-jump="Private"><i>🏛️</i>Private universities</button>';
  $('#gStream').innerHTML = STREAMS.map(function (s) { return '<option>' + s.n + '</option>'; }).join('');
  var cur = 'eng';
  function drawStream() {
    var s = STREAMS.filter(function (x) { return x.id === cur; })[0];
    $('#stabs').innerHTML = STREAMS.map(function (x) { return '<button class="' + (x.id === cur ? 'on' : '') + '" data-stab="' + x.id + '">' + x.e + ' ' + x.n + '</button>'; }).join('');
    $('#spanel').innerHTML = '<div><h3>' + s.n + '</h3><p>' + s.blurb + '</p><div class="kv"><div><b>' + s.seats + '</b><span>seats (approx.)</span></div><div><b>' + s.unis + '</b><span>universities</span></div><div><b>' + s.fee + '</b><span>total tuition range</span></div><div><b style="font-size:13.5px">' + s.gpa + '</b><span>minimum to apply</span></div></div></div>' +
      '<div><h4>Top choices</h4><ol>' + s.top.map(function (t, i) { return '<li>' + (i + 1) + '. ' + t + '<small>' + ['Merit 1–900', 'Merit 900–2k', 'Merit 2k–4k', 'GPA based'][i] + '</small></li>'; }).join('') + '</ol></div>' +
      '<div><h4>Where it leads</h4><ul>' + s.careers.map(function (c, i) { return '<li>' + c + '<small>' + ['High demand', 'Growing', 'Stable', 'Long term'][i] + '</small></li>'; }).join('') + '</ul></div>';
  }
  drawStream();

  /* ---------- tiles ---------- */
  var TILES = [
    ['Universities', '180+ public & private', '#283cd1', 'M3 10l9-5 9 5-9 5zM7 12.5V17c3 2 7 2 10 0v-4.5', '#unis'],
    ['Admission tests', 'Dates, seats, syllabus', '#ff7a2f', 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4', '#exams'],
    ['Programs', '1,200+ to choose from', '#16a34a', 'M4 5h7v14H4zM13 5h7v14h-7z', '#programs'],
    ['Mock tests', 'Timed, with negative marks', '#7c3aed', 'M9 4h6v3H9zM6 6h12v15H6zM9 13l2 2 4-4', '#mock'],
    ['Scholarships', 'Waivers up to 100%', '#db2777', 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z', '#guide'],
    ['Compare', 'Fees, seats, ranking', '#0891b2', 'M7 4v16M17 4v16M3 8h8M13 16h8', '#unis'],
  ];
  $('#tiles').innerHTML = TILES.map(function (t) { return '<a class="tile" href="' + t[4] + '" style="--tc:' + t[2] + '"><i>' + ic(t[3]) + '</i><b>' + t[0] + '</b><span>' + t[1] + '</span></a>'; }).join('');

  /* ---------- universities ---------- */
  var UNIS = [
    { id: 'u1', n: 'Nilgiri University of Technology', ab: 'NU', c: '#283cd1', city: 'Dhaka', type: 'Public', rank: 1, est: 1968, rating: 4.7, fee: '৳18k', seats: '1,240', test: 'Engineering cluster', progs: ['CSE', 'EEE', 'Civil', 'Architecture'], hall: 'Yes' },
    { id: 'u2', n: 'Kirtonkhola University', ab: 'KU', c: '#0f766e', city: 'Barishal', type: 'Public', rank: 4, est: 1962, rating: 4.5, fee: '৳14k', seats: '4,800', test: 'General & science cluster', progs: ['Economics', 'English', 'Law', 'Physics'], hall: 'Yes' },
    { id: 'u3', n: 'Shapla Medical College', ab: 'SM', c: '#be123c', city: 'Rajshahi', type: 'Medical', rank: 2, est: 1958, rating: 4.8, fee: '৳22k', seats: '230', test: 'National medical admission', progs: ['MBBS', 'BDS'], hall: 'Yes' },
    { id: 'u4', n: 'Karnaphuli Engineering University', ab: 'KE', c: '#b45309', city: 'Chattogram', type: 'Public', rank: 3, est: 1972, rating: 4.6, fee: '৳16k', seats: '1,060', test: 'Engineering cluster', progs: ['CSE', 'ME', 'Naval Arch.', 'EEE'], hall: 'Yes' },
    { id: 'u5', n: 'Meghdut University', ab: 'MD', c: '#7c3aed', city: 'Dhaka', type: 'Private', rank: 6, est: 1996, rating: 4.4, fee: '৳7.6L', seats: '2,400', test: 'Own test + interview', progs: ['CSE', 'BBA', 'Law', 'EEE'], hall: 'No' },
    { id: 'u6', n: 'Dhanshiri University', ab: 'DU', c: '#0891b2', city: 'Sylhet', type: 'Private', rank: 9, est: 2003, rating: 4.3, fee: '৳5.2L', seats: '1,800', test: 'GPA + own test', progs: ['BBA', 'English', 'CSE', 'Pharmacy'], hall: 'Partial' },
    { id: 'u7', n: 'Chitra Science & Technology University', ab: 'CS', c: '#16a34a', city: 'Khulna', type: 'Public', rank: 7, est: 1991, rating: 4.4, fee: '৳12k', seats: '1,500', test: 'General & science cluster', progs: ['Pharmacy', 'Math', 'Microbiology', 'CSE'], hall: 'Yes' },
    { id: 'u8', n: 'Gomti Medical College', ab: 'GM', c: '#9d174d', city: 'Cumilla', type: 'Medical', rank: 11, est: 2008, rating: 4.2, fee: '৳21L', seats: '120', test: 'National medical admission', progs: ['MBBS'], hall: 'Yes' },
    { id: 'u9', n: 'Bhairab Business School', ab: 'BB', c: '#1e293b', city: 'Dhaka', type: 'Private', rank: 8, est: 2001, rating: 4.5, fee: '৳8.4L', seats: '900', test: 'Own test + viva', progs: ['BBA', 'Finance', 'Marketing', 'Accounting'], hall: 'No' },
  ];
  var uf = 'all', uq = '', picked = [];
  function crest(u, size) { return '<span class="crest" style="--c:' + u.c + (size ? ';width:' + size + 'px;height:' + Math.round(size * 1.12) + 'px' : '') + '">' + u.ab + '</span>'; }
  function drawUnis() {
    $$('#ufilter button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-uf') === uf); });
    var words = uq.toLowerCase().split(/\s+/).filter(function (w) { return w && ['in', 'at', 'the', 'admission', 'university', 'universities'].indexOf(w) < 0; });
    var list = UNIS.filter(function (u) { var hay = (u.n + ' ' + u.city + ' ' + u.type + ' ' + u.progs.join(' ') + ' ' + u.test).toLowerCase(); return (uf === 'all' || u.type === uf) && words.every(function (w) { return hay.indexOf(w) >= 0; }); });
    $('#uniGrid').innerHTML = list.length ? list.map(function (u) {
      var on = picked.indexOf(u.id) >= 0;
      return '<article class="uni' + (on ? ' sel' : '') + '"><span class="rank">#' + u.rank + ' ' + (u.type === 'Private' ? 'private' : u.type === 'Medical' ? 'medical' : 'public') + '</span><div class="hd">' + crest(u) + '<div><h3>' + u.n + '</h3><div class="loc">' + u.city + ' · ' + u.type + ' · Est. ' + u.est + '</div></div></div>' +
        '<div class="meta"><div><b>★ ' + u.rating + '</b><span>student rating</span></div><div><b>' + u.fee + '</b><span>' + (u.type === 'Private' || u.fee.indexOf('L') > 0 ? 'total tuition' : 'yearly fees') + '</span></div><div><b>' + u.seats + '</b><span>seats</span></div></div>' +
        '<div class="tags">' + u.progs.map(function (p) { return '<i>' + p + '</i>'; }).join('') + '</div>' +
        '<div class="ft"><label class="cmp"><input type="checkbox" data-pick="' + u.id + '"' + (on ? ' checked' : '') + '> Compare</label><button class="btn" data-demo-form>Apply guide</button></div></article>';
    }).join('') : '<p style="grid-column:1/-1;color:var(--muted)">No universities match “' + esc(uq) + '”. <a href="#" data-uclear style="color:var(--b);font-weight:700">Show all</a></p>';
  }
  drawUnis();
  function drawTray() {
    $('#ctray').classList.toggle('on', picked.length > 0);
    $('#ctItems').innerHTML = picked.map(function (id) { return '<span>' + UNIS.filter(function (u) { return u.id === id; })[0].n + '</span>'; }).join('') + (picked.length < 3 ? '<em>Add ' + (3 - picked.length) + ' more (optional)</em>' : '');
    $('#ctGo').disabled = picked.length < 2; $('#ctGo').style.opacity = picked.length < 2 ? .5 : 1;
  }
  $('#ctClear').onclick = function () { picked = []; drawUnis(); drawTray(); };
  $('#ctGo').onclick = function () {
    var us = picked.map(function (id) { return UNIS.filter(function (u) { return u.id === id; })[0]; });
    var row = function (label, f) { return '<tr><td>' + label + '</td>' + us.map(function (u) { return '<td>' + f(u) + '</td>'; }).join('') + '</tr>'; };
    Q1.modal('<div class="cmpt"><h3>Compare universities</h3><table><tr><td></td>' + us.map(function (u) { return '<th>' + crest(u, 34) + '<div style="margin-top:8px">' + u.n + '</div></th>'; }).join('') + '</tr>' +
      row('City', function (u) { return u.city; }) + row('Type', function (u) { return u.type; }) + row('Rank (demo)', function (u) { return '#' + u.rank; }) + row('Rating', function (u) { return '★ ' + u.rating; }) + row('Tuition', function (u) { return u.fee; }) + row('Seats', function (u) { return u.seats; }) + row('Admission', function (u) { return u.test; }) + row('Residential hall', function (u) { return u.hall; }) + row('Popular programs', function (u) { return u.progs.join(', '); }) + '</table></div>');
  };

  /* ---------- cities ---------- */
  var CITIES = [['Dhaka', 64, '#283cd1', '#7c8cff'], ['Chattogram', 23, '#0f766e', '#5eead4'], ['Rajshahi', 14, '#b45309', '#fdba74'], ['Khulna', 12, '#16a34a', '#86efac'], ['Sylhet', 11, '#7c3aed', '#c4b5fd'], ['Barishal', 7, '#0891b2', '#67e8f9'], ['Rangpur', 8, '#be123c', '#fda4af'], ['Mymensingh', 9, '#1e293b', '#94a3b8']];
  function skyline(a, b, seed) {
    var s = seed, r = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }, bars = '', x = 0;
    while (x < 400) { var w = 18 + r() * 34, h = 30 + r() * 70; bars += '<rect x="' + x + '" y="' + (150 - h) + '" width="' + (w - 3) + '" height="' + h + '" fill="#000" opacity="' + (0.12 + r() * 0.14).toFixed(2) + '"/>'; x += w; }
    return '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g' + seed + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient><linearGradient id="f' + seed + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs><rect width="400" height="150" fill="url(#g' + seed + ')"/><circle cx="320" cy="40" r="22" fill="#fff" opacity=".25"/>' + bars + '<rect width="400" height="150" fill="url(#f' + seed + ')"/></svg>';
  }
  $('#cities').innerHTML = CITIES.map(function (c, i) { return '<a class="city" href="#unis" data-city="' + c[0] + '">' + skyline(c[2], c[3], i + 3) + '<b>' + c[0] + '</b><span>' + c[1] + ' universities</span></a>'; }).join('');

  /* ---------- programs ---------- */
  var PROGS = [
    ['Computer Science & Engineering', 'CSE', '#283cd1', 'Software, AI, networks and data.', '4 years', '৳15k–৳9L'],
    ['Electrical & Electronic Eng.', 'EEE', '#b45309', 'Power, electronics and telecom.', '4 years', '৳15k–৳8L'],
    ['Bachelor of Medicine (MBBS)', 'MBBS', '#be123c', 'Five years plus one-year internship.', '5 + 1 years', '৳20k–৳25L'],
    ['Business Administration', 'BBA', '#1e293b', 'Finance, marketing, HR, operations.', '4 years', '৳12k–৳9L'],
    ['Pharmacy', 'B.Pharm', '#16a34a', 'Drug science, industry and hospital pharmacy.', '4 years', '৳12k–৳7L'],
    ['Architecture', 'B.Arch', '#7c3aed', 'Design studios, buildings and cities.', '5 years', '৳18k–৳10L'],
    ['Law', 'LLB', '#0f766e', 'Legal systems, practice and advocacy.', '4 years', '৳10k–৳7L'],
    ['English Language & Literature', 'ENG', '#db2777', 'Literature, linguistics and writing.', '4 years', '৳8k–৳5L'],
  ];
  function drawProgs(q) {
    q = (q || '').toLowerCase();
    var list = PROGS.filter(function (p) { return !q || (p[0] + ' ' + p[1]).toLowerCase().indexOf(q) >= 0; });
    $('#progs').innerHTML = (list.length ? list : PROGS).map(function (p) { return '<div class="prog" style="--pc:' + p[2] + '"><div class="pt"><b>' + p[0] + '</b><span class="ab">' + p[1] + '</span></div><p>' + p[3] + '</p><div class="row"><span>Duration</span><b>' + p[4] + '</b></div><div class="row" style="border:0;padding-top:4px"><span>Tuition</span><b>' + p[5] + '</b></div></div>'; }).join('');
  }
  drawProgs();

  /* ---------- admission tests ---------- */
  var EXAMS = [
    ['Engineering cluster admission test', '34 universities · 9,800 seats', '20 Dec – 15 Jan', '22 Feb 2027', 'open', 'Applications open'],
    ['National medical admission (MBBS/BDS)', '28 colleges · 11,200 seats', '5 Jan – 25 Jan', '14 Feb 2027', 'open', 'Applications open'],
    ['General & science cluster (A unit)', '24 universities · 18,000 seats', '1 Feb – 20 Feb', '15 Mar 2027', 'soon', 'Upcoming'],
    ['Business cluster (C unit)', '24 universities · 8,400 seats', '1 Feb – 20 Feb', '22 Mar 2027', 'soon', 'Upcoming'],
    ['Agriculture cluster test', '9 universities · 4,200 seats', '10 Dec – 30 Dec', '24 Jan 2027', 'admit', 'Admit card out'],
    ['Nilgiri University of Technology (own)', '1,240 seats', '1 Nov – 25 Nov', '20 Dec 2026', 'result', 'Result published'],
    ['Private universities · spring intake', '60+ universities', 'Rolling', 'Jan – Feb 2027', 'open', 'Applications open'],
  ];
  var ef = 'all', eq = '';
  function drawExams() {
    $$('#efilter button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ef') === ef); });
    var q = eq.toLowerCase();
    var list = EXAMS.filter(function (e) { return (ef === 'all' || e[4] === ef || (ef === 'soon' && e[4] === 'admit')) && (!q || (e[0] + ' ' + e[1]).toLowerCase().indexOf(q) >= 0); });
    $('#ebody').innerHTML = (list.length ? list : EXAMS).map(function (e) {
      var act = e[4] === 'open' ? '<button class="btn" data-demo-form>Apply guide</button>' : e[4] === 'result' ? '<button class="btn ghost" data-demo-form>See result</button>' : e[4] === 'admit' ? '<button class="btn ghost" data-demo-form>Admit card</button>' : '<button class="btn ghost" data-remind>Remind me</button>';
      return '<tr><td><b>' + e[0] + '</b><small>' + e[1] + '</small></td><td>' + e[2] + '</td><td><b>' + e[3] + '</b></td><td><span class="pill ' + e[4] + '">' + e[5] + '</span></td><td style="text-align:right">' + act + '</td></tr>';
    }).join('');
  }
  drawExams();
  var test = new Date(2027, 1, 22), days = Math.max(0, Math.ceil((test - new Date()) / 864e5));
  $('#heroCd').textContent = days + ' days';

  /* ---------- mock quiz ---------- */
  var QS = [
    { s: 'Physics', q: 'A body is thrown straight up at 20 m/s. Taking g = 10 m/s², how high does it rise?', o: ['10 m', '20 m', '40 m', '200 m'], a: 1, x: 'h = v² / 2g = 400 / 20 = 20 m.' },
    { s: 'Chemistry', q: 'Which of these is a noble gas?', o: ['Nitrogen', 'Chlorine', 'Argon', 'Hydrogen'], a: 2, x: 'Argon (Ar) is in group 18, the noble gases.' },
    { s: 'Math', q: 'If log₂ x = 5, what is x?', o: ['10', '25', '32', '64'], a: 2, x: '2⁵ = 32.' },
    { s: 'Biology', q: 'Which organelle is called the powerhouse of the cell?', o: ['Ribosome', 'Mitochondria', 'Golgi body', 'Nucleus'], a: 1, x: 'Mitochondria make most of the cell’s ATP.' },
    { s: 'English', q: 'Choose the correct sentence.', o: ['He don’t like tea.', 'He doesn’t likes tea.', 'He doesn’t like tea.', 'He not like tea.'], a: 2, x: '“Does not” is followed by the base form “like”.' },
  ];
  var qi = 0, score = 0, answered = false, left = 300, qt;
  function drawQuiz() {
    if (qi >= QS.length) {
      clearInterval(qt);
      var pct = Math.round(Math.max(0, score) / QS.length * 100);
      $('#quiz').innerHTML = '<div class="qdone"><small style="font-weight:700;color:var(--muted)">Your score</small><b>' + score.toFixed(2).replace(/\.00$/, '') + ' / ' + QS.length + '</b><p>' + (pct >= 80 ? 'Excellent! You are ahead of most students this week.' : pct >= 50 ? 'Good start. Review the explanations and try a full mock.' : 'Keep practising: a full mock test will show where to focus.') + '<br><small>Negative marking: −0.25 for each wrong answer.</small></p><button class="btn" id="qAgain">Try again</button> <button class="btn ghost" data-demo-form>Full mock test</button></div>';
      $('#qAgain').onclick = function () { qi = 0; score = 0; left = 300; startTimer(); drawQuiz(); };
      return;
    }
    var q = QS[qi]; answered = false;
    $('#quiz').innerHTML = '<div class="qh"><span>Quick mock · Question ' + (qi + 1) + ' of ' + QS.length + '</span><span class="tm" id="qtm">' + fmt(left) + '</span></div><div class="qprog">' + QS.map(function (_, j) { return '<i class="' + (j < qi ? 'done' : j === qi ? 'cur' : '') + '"></i>'; }).join('') + '</div><h4>' + q.s + '</h4><p class="q">' + q.q + '</p><div class="opts">' +
      q.o.map(function (o, j) { return '<button class="opt" data-opt="' + j + '"><i>' + 'ABCD'[j] + '</i>' + o + '</button>'; }).join('') + '</div><div class="explain" id="qx"></div><div class="qf"><span>Score: ' + score.toFixed(2).replace(/\.00$/, '') + '</span><button class="btn" id="qNext" style="visibility:hidden">' + (qi === QS.length - 1 ? 'See result' : 'Next question') + ' →</button></div>';
  }
  function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function startTimer() { clearInterval(qt); qt = setInterval(function () { left = Math.max(0, left - 1); var t = $('#qtm'); if (t) t.textContent = fmt(left); if (!left) { qi = QS.length; drawQuiz(); } }, 1000); }
  $('#quiz').addEventListener('click', function (e) {
    var o = e.target.closest('[data-opt]');
    if (o && !answered) {
      answered = true; var j = +o.getAttribute('data-opt'), q = QS[qi];
      $$('#quiz .opt').forEach(function (b, k) { if (k === q.a) b.classList.add('right'); });
      if (j === q.a) score += 1; else { o.classList.add('wrong'); score -= 0.25; }
      $('#qx').innerHTML = (j === q.a ? '<b style="color:#15803d">Correct.</b> ' : '<b style="color:#dc2626">Not quite.</b> ') + q.x; $('#qx').classList.add('on');
      $('#qNext').style.visibility = 'visible';
      $('.qf span').textContent = 'Score: ' + score.toFixed(2).replace(/\.00$/, '');
      return;
    }
    if (e.target.closest('#qNext')) { qi++; drawQuiz(); }
  });
  var qStarted = false;
  drawQuiz();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es, io) { if (es[0].isIntersecting && !qStarted) { qStarted = true; startTimer(); io.disconnect(); } }).observe($('#quiz'));

  /* ---------- insights ---------- */
  var POSTS = [
    ['Guide', 'How the cluster admission system works, in 5 minutes', 'One test, many universities. Here is how merit lists, choices and migration work.', 'FR', '#ff7a2f', 'Farzana R. · 6 min read', ['#283cd1', '#7c8cff']],
    ['Strategy', 'A 90-day plan for the engineering admission test', 'Week by week: what to study, how many mocks, and when to revise.', 'TA', '#16a34a', 'Tanvir A. · 9 min read', ['#0f766e', '#5eead4']],
    ['Money', 'Private university fees: what you really pay', 'Tuition, credit fees, waivers and hidden costs, compared across 20 universities.', 'MH', '#7c3aed', 'Mahi H. · 7 min read', ['#b45309', '#fdba74']],
  ];
  $('#posts').innerHTML = POSTS.map(function (p, i) {
    var cv = '<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pg' + i + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p[6][0] + '"/><stop offset="1" stop-color="' + p[6][1] + '"/></linearGradient></defs><rect width="400" height="170" fill="url(#pg' + i + ')"/>' +
      [0, 1, 2].map(function (k) { return '<rect x="' + (40 + k * 70) + '" y="' + (40 + k * 10) + '" width="160" height="110" rx="12" fill="#fff" opacity="' + (0.16 + k * 0.1) + '" transform="rotate(' + (-8 + k * 6) + ' 200 100)"/>'; }).join('') +
      '<text x="30" y="150" font-family="Plus Jakarta Sans" font-weight="800" font-size="44" fill="#fff" opacity=".9">' + ['01', '90', '৳'][i] + '</text></svg>';
    return '<a class="post" href="#"><div class="cv">' + cv + '</div><div class="bd"><small>' + p[0] + '</small><h3>' + p[1] + '</h3><p>' + p[2] + '</p><div class="by"><i style="--c:' + p[4] + '">' + p[3] + '</i>' + p[5] + '</div></div></a>';
  }).join('');

  /* ---------- search ---------- */
  var seg = 'unis';
  $('#seg').addEventListener('click', function (e) { var b = e.target.closest('[data-seg]'); if (!b) return; seg = b.getAttribute('data-seg'); $$('#seg button').forEach(function (x) { x.classList.toggle('on', x === b); }); });
  $('#hsearch').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = $('#hq').value.trim();
    if (seg === 'unis') {
      uq = q; uf = 'all'; drawUnis();
      $('#unis').scrollIntoView({ behavior: 'smooth' });
    } else if (seg === 'programs') { drawProgs(q); $('#programs').scrollIntoView({ behavior: 'smooth' }); }
    else { eq = q.replace(/admission|test/ig, '').trim(); ef = 'all'; drawExams(); $('#exams').scrollIntoView({ behavior: 'smooth' }); }
  });
  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-stream]'))) { cur = t.getAttribute('data-stream'); drawStream(); $('#streams').scrollIntoView({ behavior: 'smooth' }); return; }
    if ((t = e.target.closest('[data-stab]'))) { cur = t.getAttribute('data-stab'); drawStream(); return; }
    if ((t = e.target.closest('[data-uf]'))) { uf = t.getAttribute('data-uf'); uq = ''; drawUnis(); return; }
    if ((t = e.target.closest('[data-uf-jump]'))) { uf = t.getAttribute('data-uf-jump'); uq = ''; drawUnis(); $('#unis').scrollIntoView({ behavior: 'smooth' }); return; }
    if ((t = e.target.closest('[data-uclear]'))) { e.preventDefault(); uq = ''; uf = 'all'; drawUnis(); return; }
    if ((t = e.target.closest('[data-city]'))) { uq = t.getAttribute('data-city'); uf = 'all'; drawUnis(); return; }
    if ((t = e.target.closest('[data-ef]'))) { ef = t.getAttribute('data-ef'); eq = ''; drawExams(); return; }
    if ((t = e.target.closest('[data-remind]'))) { t.textContent = '✓ Reminder set'; t.disabled = true; Q1.toast('We will send an SMS when applications open (demo)'); return; }
  });
  document.addEventListener('change', function (e) {
    var p = e.target.closest('[data-pick]'); if (!p) return;
    var id = p.getAttribute('data-pick');
    if (p.checked) { if (picked.length >= 3) { p.checked = false; Q1.toast('You can compare up to 3 universities'); return; } picked.push(id); }
    else picked = picked.filter(function (x) { return x !== id; });
    drawUnis(); drawTray();
  });
  $$('.tabbar a').forEach(function (a) { a.addEventListener('click', function () { $$('.tabbar a').forEach(function (x) { x.classList.toggle('on', x === a); }); }); });

  Q1.init({ products: [], demoText: 'Demo website for a university admission portal, built by Q1 Solution. Forms are not sent.' });
})();
