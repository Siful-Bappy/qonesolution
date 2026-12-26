var TEACHERS = { Maya: '#c97b5a', Arjun: '#5b6b4e', Lena: '#8b6fa8', Kadek: '#4f8a9b', Sofia: '#b8925a' };
var CLASSES = [
  ['06:30', 'Sunrise Vinyasa', 60, 'All levels', 'Maya'], ['08:00', 'Hatha Foundations', 75, 'Beginner', 'Kadek'], ['09:45', 'Power Flow', 60, 'Intermediate', 'Arjun'],
  ['12:15', 'Lunchtime Stretch', 45, 'All levels', 'Sofia'], ['17:30', 'Yin & Sound Bath', 75, 'All levels', 'Lena'], ['19:15', 'Breathwork & Meditation', 45, 'Beginner', 'Kadek'],
  ['07:00', 'Ashtanga Mysore', 90, 'Intermediate', 'Arjun'], ['10:00', 'Prenatal Yoga', 60, 'Beginner', 'Sofia'], ['18:00', 'Slow Flow', 60, 'All levels', 'Maya'], ['20:00', 'Yoga Nidra', 45, 'All levels', 'Lena'],
];
var CAP = 18;
function rnd(seed) { var x = Math.sin(seed) * 10000; return x - Math.floor(x); }
var today = new Date(), day = 0, level = '', booked = {};
var DAYS = []; for (var i = 0; i < 7; i++) { var d = new Date(today); d.setDate(today.getDate() + i); DAYS.push(d); }
var dn = function (d) { return d.toLocaleDateString('en-US', { weekday: 'short' }); };
function dayClasses(i) {
  return CLASSES.filter(function (c, k) { return rnd(k * 7 + i * 13) > 0.32; }).map(function (c, k) {
    var taken = Math.min(CAP, Math.floor(rnd(k * 3 + i * 5 + 1) * (CAP + 1.5)));
    return { id: i + '-' + c[0], time: c[0], name: c[1], mins: c[2], level: c[3], teacher: c[4], left: CAP - taken };
  }).sort(function (a, b) { return a.time < b.time ? -1 : 1; });
}
function renderDays() {
  document.getElementById('days').innerHTML = DAYS.map(function (d, i) { return '<button class="' + (i === day ? 'on' : '') + '" data-day="' + i + '"><span>' + (i === 0 ? 'Today' : dn(d)) + '</span><b>' + d.getDate() + '</b></button>'; }).join('');
}
function renderSlots() {
  var list = dayClasses(day).filter(function (c) { return !level || c.level === level; });
  document.getElementById('slots').innerHTML = list.length ? list.map(function (c) {
    var left = c.left - (booked[c.id] ? 1 : 0), pct = Math.round((CAP - left) / CAP * 100);
    var btn = booked[c.id] ? '<button class="done" data-cancel="' + c.id + '">✓ Booked</button>' : left <= 0 ? '<button class="full" data-wait="' + c.name + '">Join waitlist</button>' : '<button data-slot="' + c.id + '">Book</button>';
    return '<div class="slot"><div class="t">' + c.time + '<small>' + c.mins + ' min</small></div><div><h3>' + c.name + '</h3><div class="lv">' + c.level + ' · Studio ' + (c.mins > 60 ? 'Lotus' : 'Banyan') + '</div></div>' +
      '<div class="who"><i style="background:' + TEACHERS[c.teacher] + '">' + c.teacher[0] + '</i>' + c.teacher + '</div>' +
      '<div class="cap' + (left <= 4 ? ' low' : '') + '">' + (left <= 0 ? 'Class full' : left + ' of ' + CAP + ' spots left') + '<div class="bar"><span style="width:' + pct + '%"></span></div></div>' + btn + '</div>';
  }).join('') : '<div class="empty">No ' + level.toLowerCase() + ' classes on this day. Try another day.</div>';
}
var STYLES = [
  ['Vinyasa Flow', 'Breath-led movement that builds heat, strength and focus.', ['60 min', 'Dynamic'], '#e59c6b', '#f2c48d'],
  ['Hatha', 'Slower, held postures. The perfect place to start.', ['75 min', 'Beginner'], '#7d8b69', '#cfd9c4'],
  ['Yin & Sound', 'Long, passive holds with singing bowls to fully unwind.', ['75 min', 'Restorative'], '#8b6fa8', '#ddd0ea'],
  ['Breathwork', 'Pranayama and guided meditation for a calmer mind.', ['45 min', 'All levels'], '#4f8a9b', '#cfe4ea'],
];
function styleArt(c1, c2, k) {
  var shapes = ['<circle cx="200" cy="80" r="46" fill="' + c1 + '"/>', '<path d="M60 150q70-80 140-40t140-10" stroke="' + c1 + '" stroke-width="16" fill="none" stroke-linecap="round"/>', '<circle cx="200" cy="85" r="30" fill="none" stroke="' + c1 + '" stroke-width="8"/><circle cx="200" cy="85" r="58" fill="none" stroke="' + c1 + '" stroke-width="4" opacity=".5"/>', '<path d="M200 40c20 26 20 52 0 78-20-26-20-52 0-78z" fill="' + c1 + '"/><path d="M140 90c26 0 46 14 60 34-26 6-48 0-60-34zm120 0c-26 0-46 14-60 34 26 6 48 0 60-34z" fill="' + c1 + '" opacity=".7"/>'];
  return '<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="' + c2 + '"/>' + shapes[k] + '</svg>';
}
document.getElementById('sgrid').innerHTML = STYLES.map(function (s, k) { return '<article class="st" data-reveal>' + styleArt(s[3], s[4], k) + '<div><h3>' + s[0] + '</h3><p>' + s[1] + '</p><div class="tags">' + s[2].map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div></div></article>'; }).join('');
var PLANS = [['Drop-in', 22, 22, 'Perfect for travellers', ['1 studio class', 'Mat & towel included', 'Valid 30 days']], ['Unlimited', 129, 99, 'Most loved by our community', ['Unlimited studio classes', 'Full online library', '2 guest passes / month', '10% off retreats'], 1], ['10-class pack', 180, 180, 'Flexible, no commitment', ['10 studio classes', 'Share with a friend', 'Valid 4 months']]];
var bill = 'm';
function renderPlans() {
  document.getElementById('plans').innerHTML = PLANS.map(function (p) {
    var pop = p[5] === 1;
    var price = bill === 'y' && p[0] === 'Unlimited' ? p[2] : p[1];
    var per = p[0] === 'Unlimited' ? '/ month' + (bill === 'y' ? ', billed yearly' : '') : p[0] === 'Drop-in' ? '/ class' : '/ pack';
    return '<div class="plan' + (pop ? ' pop' : '') + '">' + (pop ? '<span class="tag">Most popular</span>' : '') + '<h3>' + p[0] + '</h3><p class="muted">' + p[3] + '</p><div class="p">$' + price + ' <small>' + per + '</small></div><ul>' + p[4].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><button class="btn" data-book="' + p[0] + ' membership">' + (p[0] === 'Unlimited' ? 'Start free week' : 'Buy ' + p[0].toLowerCase()) + '</button></div>';
  }).join('');
}
var VIDS = [['Morning Flow for Energy', '20 min · Maya', '#f2c48d', '#e59c6b'], ['Desk Release: Neck & Shoulders', '12 min · Sofia', '#cfd9c4', '#7d8b69'], ['Deep Sleep Yoga Nidra', '30 min · Lena', '#ddd0ea', '#8b6fa8'], ['Box Breathing for Stress', '8 min · Kadek', '#cfe4ea', '#4f8a9b']];
document.getElementById('vids').innerHTML = VIDS.map(function (v, k) {
  return '<div class="vid" data-video="' + v[0] + '"><div class="th"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="' + v[2] + '"/><circle cx="' + (120 + k * 50) + '" cy="110" r="70" fill="' + v[3] + '" opacity=".55"/><path d="M0 220q100-40 200 0t200-10v90H0z" fill="' + v[3] + '"/></svg><div class="play"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M6 4l10 6-10 6z" fill="#2f2c26"/></svg></div><span class="dur">' + v[1].split(' · ')[0] + '</span></div><h3>' + v[0] + '</h3><span>' + v[1] + '</span></div>';
}).join('');
var BIOS = [['Maya', 'Founder · Vinyasa', '500h RYT, 12 years teaching'], ['Arjun', 'Ashtanga & Power', 'Trained in Mysore, India'], ['Lena', 'Yin & Sound healing', 'Certified sound therapist'], ['Kadek', 'Hatha & Breathwork', 'Born and raised in Bali']];
document.getElementById('tgrid').innerHTML = BIOS.map(function (b) { return '<div class="tc" data-reveal><div class="ph" style="background:' + TEACHERS[b[0]] + '">' + b[0][0] + '</div><h3>' + b[0] + '</h3><p><b style="color:var(--ink)">' + b[1] + '</b><br>' + b[2] + '</p></div>'; }).join('');

function bookForm(what) {
  Q1.modal('<form class="bk" data-demo-form="form"><span class="eyebrow">Book</span><h3>' + what + '</h3><p>Enter your details and we’ll save your spot. First-timers: arrive 10 minutes early, mats are provided.</p><input required placeholder="Full name"><input required type="email" placeholder="Email"><button class="btn">Confirm booking</button></form>');
}
document.addEventListener('click', function (e) {
  var t;
  if ((t = e.target.closest('[data-day]'))) { day = +t.getAttribute('data-day'); renderDays(); renderSlots(); }
  else if ((t = e.target.closest('[data-lv]'))) { level = t.getAttribute('data-lv'); document.querySelectorAll('[data-lv]').forEach(function (b) { b.classList.toggle('on', b === t); }); renderSlots(); }
  else if ((t = e.target.closest('[data-slot]'))) { booked[t.getAttribute('data-slot')] = 1; renderSlots(); Q1.toast('Spot saved (demo). See you on the mat!'); }
  else if ((t = e.target.closest('[data-cancel]'))) { delete booked[t.getAttribute('data-cancel')]; renderSlots(); Q1.toast('Booking cancelled'); }
  else if ((t = e.target.closest('[data-wait]'))) { Q1.toast('Added to the waitlist for ' + t.getAttribute('data-wait')); }
  else if ((t = e.target.closest('[data-bill]'))) { bill = t.getAttribute('data-bill'); document.querySelectorAll('[data-bill]').forEach(function (b) { b.classList.toggle('on', b === t); }); renderPlans(); }
  else if ((t = e.target.closest('[data-book]'))) { bookForm(t.getAttribute('data-book')); }
  else if ((t = e.target.closest('[data-video]'))) { Q1.modal('<div class="bk"><span class="eyebrow">Sattva Online</span><h3>' + t.getAttribute('data-video') + '</h3><p>The full online library (120+ classes) is included with the Unlimited membership. In this demo, videos are not streamed.</p><a class="btn" href="#pricing" onclick="document.querySelector(\'.q1-modal\').classList.remove(\'on\')">See memberships</a></div>'); }
});
Q1.init({ products: [] });
renderDays(); renderSlots(); renderPlans();
