/* Ember & Oak demo: menu tabs, table booking with time slots, private dining enquiry. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var MENU = {
    'Small plates': [
      ['m7', 'Charred hispi cabbage roll', 'Smoked butter, crispy shallots, chive oil', 9, 'V'],
      ['m5', 'Beetroot, goat’s curd & walnut', 'Ember-roasted beets, pickled walnut, honey', 11, 'V GF'],
      ['m6', 'Kale & anchovy Caesar', 'Parmesan, sourdough croutons, soft egg', 10, ''],
      ['m8', 'Sharing board for two', 'Calamari, grilled chicken, padrón peppers, salads', 26, ''],
    ],
    'From the fire': [
      ['m1', '45-day dry-aged ribeye, 300 g', 'Bone marrow butter, watercress, beef-fat chips', 38, 'GF'],
      ['m2', 'T-bone to share, 900 g', 'For two. Peppercorn sauce, grilled hispi, chips', 89, 'GF'],
      ['m3', 'Rigatoni, slow-cooked ox cheek', 'San Marzano tomato, Parmesan, basil', 21, ''],
      ['m4', 'Day-boat seafood linguine', 'Mussels, prawns, squid, chilli, lemon', 27, ''],
    ],
    Desserts: [
      ['d1', 'Baked vanilla cheesecake', 'Cherry compote, shortbread crumb', 9, 'V'],
      ['d2', 'Dark chocolate brownie', 'Sea salt, smoked cream', 8, 'V'],
      ['d3', 'Crêpe, roasted fruit', 'Strawberries, blueberries, maple butter', 9, 'V'],
    ],
    'Drinks': [
      ['c1', 'Smoked oak old fashioned', 'Bourbon, oak smoke, orange', 13, ''],
      ['c2', 'Garden gimlet', 'Gin, lime, cucumber, basil', 12, 'VG'],
      ['c3', 'Blood orange spritz', 'Aperitivo, prosecco, soda', 11, 'VG'],
      ['c4', 'Natural wine flight', 'Three 75 ml pours chosen by our sommelier', 18, 'VG'],
    ],
  };
  var tab = 'From the fire';
  function renderTabs() { $('#tabs').innerHTML = Object.keys(MENU).map(function (t) { return '<button data-tab="' + t + '"' + (t === tab ? ' class="on"' : '') + '>' + t + '</button>'; }).join(''); }
  function renderMenu() {
    $('#menuList').innerHTML = MENU[tab].map(function (m) {
      return '<article class="dish" data-reveal><img loading="lazy" src="img/' + m[0] + '.jpg" alt="' + m[1] + '"><div><div class="t"><h3>' + m[1] + '</h3><span class="dots"></span><b>£' + m[3] + '</b></div><p>' + m[2] + '</p>' + (m[4] ? '<span class="diet">' + m[4] + '</span>' : '') + '</div></article>';
    }).join('');
  }
  // booking
  $('#guests').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<option' + (n === 2 ? ' selected' : '') + '>' + n + (n === 1 ? ' guest' : ' guests') + '</option>'; }).join('');
  var d = new Date(); d.setDate(d.getDate() + 1); $('#date').value = d.toISOString().slice(0, 10); $('#date').min = new Date().toISOString().slice(0, 10);
  var TIMES = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];
  var pick = '';
  function renderSlots() {
    var v = $('#date').value, g = parseInt($('#guests').value, 10), seed = 0;
    for (var i = 0; i < v.length; i++) seed += v.charCodeAt(i) * (i + 1);
    var day = new Date(v).getDay();
    if (day === 1) { $('#slots').innerHTML = '<div class="closed">We are closed on Mondays. Please pick another day.</div>'; return; }
    $('#slots').innerHTML = TIMES.map(function (t, k) {
      var full = ((seed + k * 7 + g * 3) % 5 === 0) || (g > 5 && k % 2);
      return '<button type="button" data-time="' + t + '"' + (full ? ' disabled' : '') + (t === pick ? ' class="on"' : '') + '>' + t + (full ? '<small>full</small>' : '') + '</button>';
    }).join('');
  }
  $('#bk').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!pick) { Q1.toast('Please choose a time'); return; }
    Q1.modal('<div class="q1-notice" style="margin:auto"><span class="q1-badge">✓</span><h3>Table held (demo)</h3><p>' + $('#guests').value + ' on ' + new Date($('#date').value).toDateString() + ' at ' + pick + ', ' + $('#seat').value.toLowerCase() + '. In a real site you would now get a confirmation email and SMS. Nothing was sent.</p><a class="q1-btn" href="https://qonesolution.com/contact" target="_blank" rel="noopener">Get a booking site like this</a></div>');
  });
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-tab]'))) { tab = t.getAttribute('data-tab'); renderTabs(); renderMenu(); }
    else if ((t = e.target.closest('[data-time]'))) { pick = t.getAttribute('data-time'); renderSlots(); }
    else if (e.target.closest('[data-enquire]')) { Q1.modal('<form class="enq" data-demo-form="form"><span class="eyebrow">The Cellar Room</span><h3>Private dining enquiry</h3><input required placeholder="Your name"><input required type="email" placeholder="Email"><div class="f2"><input type="date" required><select><option>10–14 guests</option><option>15–18 guests</option><option>19–22 guests</option></select></div><textarea rows="3" placeholder="Tell us about the event"></textarea><button class="btn">Send enquiry</button></form>'); }
    else if (e.target.closest('[data-gift]')) { e.preventDefault(); Q1.modal('<form class="enq" data-demo-form="form"><span class="eyebrow">Gift card</span><h3>Give dinner by the fire</h3><div class="amts"><button type="button">£50</button><button type="button">£100</button><button type="button">£150</button></div><input required placeholder="Recipient’s name"><input required type="email" placeholder="Send to (email)"><button class="btn">Buy gift card</button></form>'); }
  });
  $('#date').addEventListener('change', function () { pick = ''; renderSlots(); });
  $('#guests').addEventListener('change', function () { pick = ''; renderSlots(); });
  Q1.init({ products: [] });
  renderTabs(); renderMenu(); renderSlots();
})();
