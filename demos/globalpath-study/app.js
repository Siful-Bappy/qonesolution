var FLAGS = {
  'United Kingdom': '<svg viewBox="0 0 60 30"><rect width="60" height="30" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" stroke-width="3"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>',
  Canada: '<svg viewBox="0 0 60 30"><rect width="60" height="30" fill="#fff"/><rect width="15" height="30" fill="#d52b1e"/><rect x="45" width="15" height="30" fill="#d52b1e"/><path d="M30 6l2 5 4-2-1 6 4 0-3 3 1 3h-5v4h-2v-4h-5l1-3-3-3 4 0-1-6 4 2z" fill="#d52b1e"/></svg>',
  Australia: '<svg viewBox="0 0 60 30"><rect width="60" height="30" fill="#00247d"/><path d="M0 0h30v15H0z" fill="#012169"/><path d="M15 0v15M0 7.5h30" stroke="#fff" stroke-width="5"/><path d="M15 0v15M0 7.5h30" stroke="#C8102E" stroke-width="3"/><circle cx="15" cy="23" r="3" fill="#fff"/><circle cx="45" cy="8" r="1.6" fill="#fff"/><circle cx="50" cy="15" r="1.6" fill="#fff"/><circle cx="42" cy="20" r="1.6" fill="#fff"/><circle cx="46" cy="25" r="1.6" fill="#fff"/></svg>',
  Germany: '<svg viewBox="0 0 60 30"><rect width="60" height="10" fill="#000"/><rect y="10" width="60" height="10" fill="#dd0000"/><rect y="20" width="60" height="10" fill="#ffce00"/></svg>',
  Malaysia: '<svg viewBox="0 0 60 30"><rect width="60" height="30" fill="#fff"/><g fill="#cc0001"><rect width="60" height="2.2"/><rect y="4.3" width="60" height="2.2"/><rect y="8.6" width="60" height="2.2"/><rect y="12.9" width="60" height="2.2"/><rect y="17.2" width="60" height="2.2"/><rect y="21.5" width="60" height="2.2"/><rect y="25.8" width="60" height="2.2"/></g><rect width="30" height="17" fill="#010066"/><circle cx="12" cy="8.5" r="5" fill="#fc0"/><circle cx="13.5" cy="8.5" r="4.2" fill="#010066"/></svg>',
};
var C = [
  ['MSc Data Science', 'University of Leeds', 'United Kingdom', 'Master', 'Computer Science', 24500, '1 year', 6.5, 'Up to 50% scholarship'],
  ['BSc Computer Science', 'Coventry University', 'United Kingdom', 'Bachelor', 'Computer Science', 18800, '3 years', 6.0, '£2,000 bursary'],
  ['MBA', 'Toronto Metropolitan University', 'Canada', 'Master', 'Business', 32000, '2 years', 6.5, 'Co-op included'],
  ['Bachelor of Nursing', 'Monash University', 'Australia', 'Bachelor', 'Health', 36000, '3 years', 7.0, '20% merit award'],
  ['MSc Mechanical Engineering', 'TU Munich', 'Germany', 'Master', 'Engineering', 3000, '2 years', 6.5, 'Tuition-free'],
  ['BA Graphic Design', 'Taylor’s University', 'Malaysia', 'Bachelor', 'Design', 9500, '3 years', 5.5, '30% early-bird'],
  ['MSc International Business', 'University of Leeds', 'United Kingdom', 'Master', 'Business', 26000, '1 year', 6.5, 'Up to 50% scholarship'],
  ['BEng Software Engineering', 'Monash University', 'Australia', 'Bachelor', 'Engineering', 39000, '4 years', 6.5, '15% merit award'],
  ['Diploma in Business Analytics', 'Seneca Polytechnic', 'Canada', 'Bachelor', 'Business', 17000, '2 years', 6.0, 'Work permit eligible'],
];
var DEST = [['United Kingdom', '#1e3a8a', '#3b82f6', '1-year master’s · 2-year work visa'], ['Canada', '#991b1b', '#ef4444', 'Co-op jobs · path to PR'], ['Australia', '#065f46', '#10b981', 'Top-ranked · work 48h/fortnight'], ['Germany', '#111827', '#f59e0b', 'Low or no tuition'], ['Malaysia', '#1e40af', '#facc15', 'Affordable · UK degrees locally']];
var fee = function (n) { return '$' + n.toLocaleString('en-US') + ' / year'; };
function course(c) {
  return '<article class="course"><div class="top"><div class="flag">' + FLAGS[c[2]] + '</div><span style="color:var(--muted);font-size:13px">' + c[3] + ' · ' + c[6] + '</span></div><h3>' + c[0] + '</h3><div class="uni">' + c[1] + ', ' + c[2] + '</div>' +
    '<div class="facts"><span>IELTS ' + c[7] + '+</span><span>' + c[4] + '</span><span>Intake: Sep & Jan</span></div><div class="foot2"><div><b>' + fee(c[5]) + '</b><div class="sch">★ ' + c[8] + '</div></div><button data-apply="' + c[0] + '">Apply</button></div></article>';
}
function search(sub, country, level, title) {
  var list = C.filter(function (c) { return (!sub || c[4] === sub) && (!country || c[2] === country) && (!level || c[3] === level); });
  document.getElementById('resTitle').textContent = title || (sub || country || level ? 'Courses for you' : 'Popular courses');
  document.getElementById('resCount').textContent = list.length + (list.length === 1 ? ' course' : ' courses');
  document.getElementById('courses').innerHTML = list.length ? list.map(course).join('') : '<p>No exact match yet. Book a free session and we’ll find options for you.</p>';
}
document.getElementById('finderForm').onsubmit = function (e) { e.preventDefault(); search(fSub.value, fCountry.value, fLevel.value); document.getElementById('find').scrollIntoView(); };
document.getElementById('dgrid').innerHTML = DEST.map(function (d) { return '<div class="d" data-dest="' + d[0] + '" style="--c1:' + d[1] + ';--c2:' + d[2] + '"><img loading="lazy" class="dimg" src="img/' + d[0].split(' ')[0].toLowerCase().replace('united','uk') + '.jpg" alt="' + d[0] + '"><div class="fl">' + FLAGS[d[0]] + '</div><b>' + d[0] + '</b><span>' + d[3] + '</span><span style="margin-top:.4rem;font-weight:700">' + (function (n) { return n + (n === 1 ? ' course' : ' courses'); })(C.filter(function (c) { return c[2] === d[0]; }).length) + ' →</span></div>'; }).join('');
document.addEventListener('click', function (e) {
  var d = e.target.closest('[data-dest]'); if (d) { search('', d.getAttribute('data-dest'), '', 'Courses in ' + d.getAttribute('data-dest')); document.getElementById('find').scrollIntoView(); }
  var a = e.target.closest('[data-apply]'); if (a) { Q1.modal('<form data-demo-form="form" style="padding:2rem;display:grid;gap:.7rem"><h3 style="margin:0;font-size:1.5rem">Apply: ' + a.getAttribute('data-apply') + '</h3><p style="margin:0;color:#5a6a85">A counsellor will check your documents and call you within 2 hours.</p><input required placeholder="Full name" style="padding:.8rem;border:1px solid #e3e9f4;border-radius:12px;font:inherit"><input required placeholder="Phone / WhatsApp" style="padding:.8rem;border:1px solid #e3e9f4;border-radius:12px;font:inherit"><button class="btn">Start my application</button></form>'); }
});
// Eligibility checker: simple rules per country (illustrative).
var RULES = { 'United Kingdom': [6.0, 2.8, 22000], Canada: [6.5, 3.0, 26000], Australia: [6.5, 3.0, 32000], Germany: [6.5, 3.2, 12000], Malaysia: [5.5, 2.5, 9000] };
function check() {
  var i = +ielts.value, g = +gpa.value, b = +bud.value;
  ieltsOut.textContent = i.toFixed(1); gpaOut.textContent = g.toFixed(1); budOut.textContent = '$' + b.toLocaleString('en-US');
  match.innerHTML = Object.keys(RULES).map(function (k) {
    var r = RULES[k], score = (i >= r[0]) + (g >= r[1]) + (b >= r[2]);
    var cls = score === 3 ? 'ok' : score === 2 ? 'maybe' : 'no', txt = score === 3 ? 'Strong match' : score === 2 ? 'Possible' : 'Not yet';
    return { k: k, s: score, h: '<div class="m"><div class="flag">' + FLAGS[k] + '</div><b>' + k + '</b><em class="' + cls + '">' + txt + '</em></div>' };
  }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.h; }).join('');
}
['ielts', 'gpa', 'bud'].forEach(function (id) { document.getElementById(id).oninput = check; });
Q1.init({ products: [] });
search(); check();
