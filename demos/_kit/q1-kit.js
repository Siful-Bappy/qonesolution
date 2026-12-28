/* Shared script for Q1 Solution demo sites.
   Demo bar, "Developed by Q1 Solution" credit, cart drawer, quick view, toast and product drawings.
   Each site calls Q1.init({ products, currency, ... }) after this file loads. */
(function () {
  // Change this one line if the agency website moves to a different address.
  var AGENCY_URL = 'https://qonesolution.com';
  var AGENCY_NAME = 'Q1 Solution';
  var LOGO = 'kit/q1-logo.svg';

  var cfg = { products: [], currency: '$', locale: 'en-US', cartLabel: 'Your cart', checkoutLabel: 'Checkout', demoText: 'This is a demo website built by Q1 Solution. Orders and forms are not processed.' };
  var cart = [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function money(n) {
    var v = Number(n).toLocaleString(cfg.locale, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return cfg.currencyAfter ? v + ' ' + cfg.currency : cfg.currency + v;
  }
  function find(id) { return cfg.products.filter(function (p) { return p.id === id; })[0]; }

  /* ---------------- product drawings (SVG strings) ---------------- */
  var uid = 0;
  function frame(inner, o) {
    var id = 'q1g' + (++uid);
    var bg1 = o.bg1 || '#f6efe9', bg2 = o.bg2 || '#efe2d6';
    return '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(o.alt || '') + '"><defs>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + bg1 + '"/><stop offset="1" stop-color="' + bg2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + (o.c1 || '#d9a38a') + '"/><stop offset=".55" stop-color="' + (o.c2 || o.c1 || '#c07c62') + '"/><stop offset="1" stop-color="' + shade(o.c2 || o.c1 || '#c07c62', -22) + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".3" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '</defs><rect width="400" height="400" fill="url(#' + id + 'b)"/>' +
      (o.deco !== false ? '<circle cx="320" cy="80" r="70" fill="#fff" opacity=".35"/><circle cx="70" cy="340" r="45" fill="#fff" opacity=".25"/>' : '') +
      '<ellipse cx="200" cy="352" rx="118" ry="14" fill="#000" opacity=".10"/>' +
      inner.replace(/P#/g, 'url(#' + id + 'p)').replace(/G#/g, 'url(#' + id + 'g)') + '</svg>';
  }
  function shade(hex, pct) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var f = function (c) { return Math.max(0, Math.min(255, Math.round(c + (pct / 100) * (pct < 0 ? c : 255 - c)))); };
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function label(o, x, y, w) {
    if (!o.label) return '';
    return '<rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="46" rx="6" fill="#fff" opacity=".9"/>' +
      '<text x="' + x + '" y="' + (y + 20) + '" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#2a2420" letter-spacing="2">' + esc(o.label) + '</text>' +
      '<text x="' + x + '" y="' + (y + 36) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9" fill="#2a2420" opacity=".6" letter-spacing="1.5">' + esc(o.sub || '') + '</text>';
  }
  var ART = {
    serum: function (o) { return frame('<rect x="186" y="70" width="28" height="40" rx="6" fill="#2b2b2b"/><rect x="176" y="104" width="48" height="26" rx="5" fill="' + (o.cap || '#c9a46a') + '"/><rect x="150" y="128" width="100" height="220" rx="22" fill="P#"/><rect x="160" y="140" width="22" height="190" rx="11" fill="G#"/>' + label(o, 200, 210, 84), o); },
    jar: function (o) { return frame('<rect x="110" y="150" width="180" height="46" rx="12" fill="' + (o.cap || '#e9ddd0') + '"/><rect x="104" y="190" width="192" height="158" rx="30" fill="P#"/><rect x="120" y="205" width="30" height="125" rx="15" fill="G#"/>' + label(o, 200, 246, 120), o); },
    tube: function (o) { return frame('<path d="M150 82h100l-8 212h-84z" fill="P#"/><rect x="146" y="72" width="108" height="16" rx="4" fill="' + shade(o.c1 || '#ccc', -15) + '"/><rect x="166" y="292" width="68" height="58" rx="10" fill="' + (o.cap || '#2b2b2b') + '"/><path d="M162 96h18l-6 186h-10z" fill="G#"/>' + (o.label ? '<text x="200" y="190" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-weight="700" fill="#fff" letter-spacing="2" transform="rotate(-90 200 190)">' + esc(o.label) + '</text>' : ''), o); },
    lipstick: function (o) { return frame('<path d="M174 92q26-30 52 0v86h-52z" fill="' + (o.c1 || '#b3263e') + '"/><path d="M180 100q8-10 14-6v80h-14z" fill="#fff" opacity=".35"/><rect x="164" y="172" width="72" height="44" rx="6" fill="' + (o.cap || '#d4af6a') + '"/><rect x="156" y="212" width="88" height="136" rx="10" fill="#1d1d1f"/><rect x="166" y="222" width="14" height="116" rx="7" fill="#fff" opacity=".12"/>', o); },
    palette: function (o) { var cs = o.shades || ['#e8b4a0', '#c98b72', '#a65f4a', '#7a4433', '#f0cdb8', '#d79c82']; var cells = ''; for (var i = 0; i < 6; i++) cells += '<circle cx="' + (140 + (i % 3) * 60) + '" cy="' + (200 + Math.floor(i / 3) * 62) + '" r="24" fill="' + cs[i] + '"/>'; return frame('<rect x="90" y="150" width="220" height="170" rx="22" fill="#1d1d1f"/><rect x="98" y="158" width="204" height="154" rx="16" fill="#2a2a2c"/>' + cells, o); },
    perfume: function (o) { return frame('<rect x="180" y="96" width="40" height="40" rx="6" fill="' + (o.cap || '#c9a46a') + '"/><rect x="190" y="130" width="20" height="22" fill="#d9d9d9"/><rect x="128" y="150" width="144" height="198" rx="26" fill="P#" opacity=".92"/><rect x="140" y="162" width="26" height="170" rx="13" fill="G#"/>' + label(o, 200, 228, 96), o); },
    dress: function (o) { return frame('<path d="M170 80h60l-6 58 56 210H120l56-210z" fill="P#"/><path d="M176 80q24 26 48 0" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="4"/><path d="M182 140l-40 200h24l30-196z" fill="#fff" opacity=".18"/>', o); },
    coat: function (o) { return frame('<path d="M170 78L130 96Q112 104 108 130L96 300L134 306L150 170L148 352H252L250 170L266 306L304 300L292 130Q288 104 270 96L230 78L200 120Z" fill="P#"/><path d="M170 78L200 120V232L156 150Z" fill="#000" opacity=".16"/><path d="M230 78L200 120V232L244 150Z" fill="#000" opacity=".22"/><path d="M200 232V352" stroke="#000" stroke-opacity=".2" stroke-width="2"/><circle cx="212" cy="262" r="5" fill="#000" opacity=".35"/><circle cx="212" cy="302" r="5" fill="#000" opacity=".35"/><path d="M118 140L108 290" stroke="#fff" stroke-opacity=".18" stroke-width="8" stroke-linecap="round"/>', o); },
    shirt: function (o) { return frame('<path d="M160 80l-80 46 28 56 32-14v180h120V168l32 14 28-56-80-46q-20 26-40 26t-40-26z" fill="P#"/><path d="M110 150l20 30" stroke="#fff" stroke-opacity=".3" stroke-width="6"/>', o); },
    bag: function (o) { return frame('<path d="M150 150v-24a50 50 0 0 1 100 0v24" fill="none" stroke="' + shade(o.c1 || '#8b5e3c', -25) + '" stroke-width="12"/><path d="M104 150h192l-14 198H118z" fill="P#"/><rect x="180" y="200" width="40" height="22" rx="4" fill="' + (o.cap || '#d4af6a') + '"/>', o); },
    heel: function (o) { return frame('<path d="M96 300q10-90 70-120l90 70q40 30 60 50v26H250l-40-40-80 14z" fill="P#"/><path d="M300 300l8 56h-14l-14-56z" fill="' + shade(o.c1 || '#222', -30) + '"/>', o); },
    phone: function (o) { return frame('<rect x="140" y="56" width="120" height="296" rx="26" fill="#1c1c1e"/><rect x="148" y="64" width="104" height="280" rx="20" fill="P#"/><rect x="182" y="72" width="36" height="10" rx="5" fill="#1c1c1e"/><path d="M148 230q52-60 104-20v114a20 20 0 0 1-20 20h-64a20 20 0 0 1-20-20z" fill="#fff" opacity=".18"/>', o); },
    laptop: function (o) { return frame('<rect x="92" y="110" width="216" height="146" rx="10" fill="#1c1c1e"/><rect x="100" y="118" width="200" height="130" rx="4" fill="P#"/><path d="M70 262h260l-14 22H84z" fill="#c9ccd3"/><rect x="176" y="262" width="48" height="6" rx="3" fill="#9aa0aa"/>', o); },
    headphones: function (o) { return frame('<path d="M118 230v-40a82 82 0 0 1 164 0v40" fill="none" stroke="' + shade(o.c1 || '#333', -20) + '" stroke-width="16" stroke-linecap="round"/><rect x="96" y="214" width="56" height="96" rx="24" fill="P#"/><rect x="248" y="214" width="56" height="96" rx="24" fill="P#"/>', o); },
    watch: function (o) { return frame('<rect x="168" y="70" width="64" height="260" rx="20" fill="' + shade(o.c1 || '#555', -10) + '"/><rect x="136" y="132" width="128" height="136" rx="36" fill="#1c1c1e"/><rect x="146" y="142" width="108" height="116" rx="28" fill="P#"/><text x="200" y="210" text-anchor="middle" font-family="system-ui" font-size="26" font-weight="700" fill="#fff">10:09</text>', o); },
    speaker: function (o) { return frame('<rect x="140" y="90" width="120" height="250" rx="60" fill="P#"/><circle cx="200" cy="180" r="34" fill="#000" opacity=".25"/><circle cx="200" cy="270" r="22" fill="#000" opacity=".2"/>', o); },
    camera: function (o) { return frame('<rect x="90" y="150" width="220" height="150" rx="22" fill="#1c1c1e"/><rect x="120" y="128" width="70" height="30" rx="8" fill="#1c1c1e"/><circle cx="200" cy="226" r="58" fill="P#"/><circle cx="200" cy="226" r="34" fill="#0b0b0c"/><circle cx="186" cy="212" r="10" fill="#fff" opacity=".4"/>', o); },
    pills: function (o) { return frame('<rect x="150" y="96" width="100" height="36" rx="8" fill="' + (o.cap || '#ffffff') + '"/><rect x="138" y="128" width="124" height="220" rx="20" fill="P#"/><rect x="150" y="190" width="100" height="80" rx="6" fill="#fff" opacity=".92"/><text x="200" y="226" text-anchor="middle" font-family="system-ui" font-size="14" font-weight="800" fill="#1f2937"' + ((o.label || '').length > 9 ? ' textLength="90" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(o.label || '') + '</text><text x="200" y="246" text-anchor="middle" font-family="system-ui" font-size="10" fill="#6b7280">' + esc(o.sub || '') + '</text>', o); },
    capsule: function (o) { return frame('<g transform="rotate(-35 200 210)"><rect x="110" y="170" width="180" height="80" rx="40" fill="' + (o.c1 || '#ef4444') + '"/><rect x="200" y="170" width="90" height="80" rx="0" fill="#fff"/><rect x="200" y="170" width="90" height="80" rx="40" fill="#fff"/><rect x="200" y="170" width="40" height="80" fill="#fff"/><rect x="126" y="184" width="60" height="14" rx="7" fill="#fff" opacity=".4"/></g>', o); },
    box: function (o) { return frame('<path d="M110 150l90-40 90 40v150l-90 40-90-40z" fill="P#"/><path d="M110 150l90 40 90-40M200 190v150" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>' + (o.label ? '<text x="155" y="260" text-anchor="middle" font-family="system-ui" font-size="15" font-weight="800" fill="#fff" transform="skewY(24) translate(0,-70)">' + esc(o.label) + '</text>' : ''), o); },
    sneaker: function (o) { return frame('<path d="M70 290q0-70 40-90l46 30 60-14 40 40 70 16q24 6 24 30v20H70z" fill="P#"/><path d="M70 300h280v20H70z" fill="#fff"/><path d="M160 240l20 26M190 232l18 26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>', o); },
    solar: function (o) { var cells = ''; for (var r = 0; r < 6; r++) for (var c = 0; c < 4; c++) cells += '<rect x="' + (112 + c * 45) + '" y="' + (92 + r * 34) + '" width="41" height="30" rx="2" fill="P#"/>'; return frame('<g transform="translate(200 200) rotate(-8) translate(-200 -200)"><rect x="104" y="84" width="192" height="222" rx="6" fill="#cfd5de"/>' + cells + '<path d="M118 96h60l-30 200h-40z" fill="#fff" opacity=".10"/></g><path d="M196 300v48M170 348h60" stroke="#8b95a5" stroke-width="8" stroke-linecap="round"/>', o); },
    inverter: function (o) { return frame('<rect x="122" y="80" width="156" height="250" rx="16" fill="P#"/><rect x="138" y="100" width="124" height="70" rx="8" fill="#0b1220"/><text x="200" y="135" text-anchor="middle" font-family="ui-monospace,monospace" font-size="22" font-weight="700" fill="#5eead4">' + esc(o.label || '5.2kW') + '</text><text x="200" y="156" text-anchor="middle" font-family="system-ui" font-size="10" fill="#94a3b8">' + esc(o.sub || 'PV · BAT · GRID') + '</text><circle cx="160" cy="200" r="7" fill="#22c55e"/><circle cx="185" cy="200" r="7" fill="#f59e0b"/><circle cx="210" cy="200" r="7" fill="#ffffff" opacity=".5"/><path d="M140 250h120M140 268h120M140 286h120" stroke="#000" stroke-opacity=".18" stroke-width="6" stroke-linecap="round"/><rect x="132" y="88" width="16" height="230" rx="8" fill="G#"/>', o); },
    battery: function (o) { return frame('<rect x="112" y="118" width="176" height="226" rx="18" fill="P#"/><rect x="140" y="98" width="34" height="24" rx="4" fill="#475569"/><rect x="226" y="98" width="34" height="24" rx="4" fill="#475569"/><rect x="134" y="160" width="132" height="60" rx="8" fill="#fff" opacity=".92"/><text x="200" y="188" text-anchor="middle" font-family="system-ui" font-size="17" font-weight="800" fill="#0f172a">' + esc(o.label || 'LiFePO4') + '</text><text x="200" y="207" text-anchor="middle" font-family="system-ui" font-size="10" fill="#475569">' + esc(o.sub || '') + '</text><rect x="134" y="246" width="132" height="12" rx="6" fill="#000" opacity=".18"/><rect x="134" y="246" width="96" height="12" rx="6" fill="#22c55e"/><rect x="122" y="128" width="18" height="206" rx="9" fill="G#"/>', o); },
    bulb: function (o) { return frame('<circle cx="200" cy="170" r="78" fill="P#"/><rect x="170" y="238" width="60" height="56" rx="8" fill="#cbd5e1"/><path d="M170 256h60M170 274h60" stroke="#94a3b8" stroke-width="5"/><rect x="182" y="294" width="36" height="20" rx="6" fill="#64748b"/><circle cx="176" cy="146" r="22" fill="#fff" opacity=".45"/>', o); },
    book: function (o) { return frame('<rect x="128" y="62" width="150" height="232" rx="4" fill="#000" opacity=".16" transform="translate(10 8)"/><rect x="128" y="62" width="150" height="232" rx="4" fill="P#"/><rect x="128" y="62" width="12" height="232" fill="#000" opacity=".18"/><rect x="152" y="96" width="104" height="2" fill="#fff" opacity=".55"/><text x="204" y="150" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#fff"' + ((o.label || '').length > 12 ? ' textLength="112" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(o.label || '') + '</text><text x="204" y="262" text-anchor="middle" font-family="system-ui" font-size="10" fill="#fff" opacity=".75">' + esc(o.sub || '') + '</text><rect x="152" y="240" width="104" height="1.5" fill="#fff" opacity=".4"/>', o); },
    leaf: function (o) { return frame('<path d="M110 320c0-130 80-210 190-210 0 130-70 210-190 210z" fill="P#"/><path d="M110 320L250 170" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>', o); },
  };

  /* ---------------- cart ---------------- */
  function load() { try { cart = JSON.parse(localStorage.getItem(key()) || '[]'); } catch (e) { cart = []; } }
  function save() { try { localStorage.setItem(key(), JSON.stringify(cart)); } catch (e) {} }
  function key() { return 'q1demo-cart-' + location.pathname; }
  function count() { return cart.reduce(function (n, x) { return n + x.q; }, 0); }
  function sum() { return cart.reduce(function (n, x) { var p = find(x.id); return n + (p ? p.price * x.q : 0); }, 0); }

  function add(id, q) {
    var p = find(id); if (!p) return;
    var line = cart.filter(function (x) { return x.id === id; })[0];
    if (line) line.q += q || 1; else cart.push({ id: id, q: q || 1 });
    save(); render(); toast((cfg.addedText || 'Added to cart') + ' · ' + p.name);
    $$('[data-cart-count]').forEach(function (el) { el.classList.remove('q1-bump'); void el.offsetWidth; el.classList.add('q1-bump'); });
  }
  function setQty(id, q) {
    cart = cart.map(function (x) { return x.id === id ? { id: id, q: q } : x; }).filter(function (x) { return x.q > 0; });
    save(); render();
  }
  function render() {
    $$('[data-cart-count]').forEach(function (el) { el.textContent = count(); el.style.visibility = count() ? 'visible' : 'hidden'; });
    var list = $('.q1-items'); if (!list) return;
    if (!cart.length) list.innerHTML = '<div class="q1-empty">' + (cfg.emptyText || 'Your cart is empty.') + '</div>';
    else list.innerHTML = cart.map(function (x) {
      var p = find(x.id); if (!p) return '';
      return '<div class="q1-item"><div class="art">' + art(p) + '</div><div><b>' + esc(p.name) + '</b><small>' + esc(p.variant || p.category || '') + '</small>' +
        '<span class="q1-qty"><button data-q1-dec="' + p.id + '" aria-label="Less">−</button>' + x.q + '<button data-q1-inc="' + p.id + '" aria-label="More">+</button></span></div><b>' + money(p.price * x.q) + '</b></div>';
    }).join('');
    $('.q1-total').textContent = money(sum());
  }
  // A real product photo when the product has one (p.photo or look.photo), otherwise the drawing.
  function photo(o) { return '<img class="q1-ph" loading="lazy" decoding="async" src="' + esc(o.photo) + '" alt="' + esc(o.alt || '') + '"' + (o.pos ? ' style="object-position:' + esc(o.pos) + '"' : '') + '>'; }
  function drawAny(kind, o) { return o.photo ? photo(o) : (ART[kind] || ART.box)(o); }
  function art(p) { return drawAny(p.art, Object.assign({ alt: p.name, photo: p.photo, pos: p.pos }, p.look || {})); }

  /* ---------------- UI pieces ---------------- */
  function build() {
    var bar = document.createElement('div');
    bar.className = 'q1-demobar';
    bar.innerHTML = '<span>' + esc(cfg.demoText) + '</span> <a href="' + AGENCY_URL + '" target="_blank" rel="noopener">Build yours with ' + AGENCY_NAME + ' →</a><button aria-label="Close">×</button>';
    if (sessionStorage.getItem('q1-demobar') !== 'off') document.body.prepend(bar);
    bar.querySelector('button').onclick = function () { bar.remove(); sessionStorage.setItem('q1-demobar', 'off'); };

    var credit = $('[data-q1-credit]');
    var html = '<span class="q1-credit-label">Developed by</span><a href="' + AGENCY_URL + '" target="_blank" rel="noopener" title="Websites, apps and AI by ' + AGENCY_NAME + '"><img src="' + LOGO + '" alt=""><span><b>Q1</b> Solution</span></a>';
    if (credit) { credit.classList.add('q1-credit'); credit.innerHTML = html; }
    try { fetch('credits.html', { cache: 'no-store' }).then(function (r) { if (!r.ok) return; var a = document.createElement('a'); a.href = 'credits.html'; a.className = 'q1-photocredit'; a.textContent = 'Photo credits'; (credit || document.body).appendChild(a); }).catch(function () {}); } catch (e) {}

    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="q1-overlay"></div>' +
      '<aside class="q1-drawer" aria-label="Cart"><header>' + esc(cfg.cartLabel) + '<button class="q1-x" data-q1-close aria-label="Close">×</button></header><div class="q1-items"></div>' +
      '<footer><div class="q1-row"><span>Subtotal</span><b class="q1-total"></b></div><p style="opacity:.6;font-size:13px;margin:.2rem 0 .9rem">' + esc(cfg.shippingNote || 'Shipping calculated at checkout.') + '</p><button class="q1-btn" data-q1-checkout>' + esc(cfg.checkoutLabel) + '</button></footer></aside>' +
      '<div class="q1-modal" role="dialog" aria-modal="true"><div class="q1-card"><button class="q1-x" data-q1-close aria-label="Close">×</button><div class="q1-modal-body"></div></div></div>' +
      '<div class="q1-toast"></div>';
    document.body.appendChild(wrap);

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-add],[data-open-cart],[data-q1-close],[data-q1-inc],[data-q1-dec],[data-q1-checkout],[data-quick],[data-demo-form]');
      if (!t) { if (e.target.classList.contains('q1-overlay') || e.target.classList.contains('q1-modal')) close(); return; }
      if (t.hasAttribute('data-add')) { e.preventDefault(); add(t.getAttribute('data-add')); if (cfg.openOnAdd !== false) openCart(); }
      else if (t.hasAttribute('data-open-cart')) { e.preventDefault(); openCart(); }
      else if (t.hasAttribute('data-q1-close')) close();
      else if (t.hasAttribute('data-q1-inc')) { var a = cart.filter(function (x) { return x.id === t.getAttribute('data-q1-inc'); })[0]; setQty(a.id, a.q + 1); }
      else if (t.hasAttribute('data-q1-dec')) { var b = cart.filter(function (x) { return x.id === t.getAttribute('data-q1-dec'); })[0]; setQty(b.id, b.q - 1); }
      else if (t.hasAttribute('data-q1-checkout')) { close(); notice(); }
      else if (t.hasAttribute('data-quick')) { e.preventDefault(); quick(t.getAttribute('data-quick')); }
      else if (t.hasAttribute('data-demo-form') && t.tagName !== 'FORM') { e.preventDefault(); notice(t.getAttribute('data-demo-form') || 'form'); }
    });
    document.addEventListener('submit', function (e) {
      if (!e.target.hasAttribute('data-demo-form')) return;
      e.preventDefault(); notice(e.target.getAttribute('data-demo-form'));
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  function openCart() { $('.q1-overlay').classList.add('on'); $('.q1-drawer').classList.add('on'); }
  function close() { $('.q1-overlay').classList.remove('on'); $('.q1-drawer').classList.remove('on'); $('.q1-modal').classList.remove('on'); }
  function modal(html) { $('.q1-modal-body').innerHTML = html; $('.q1-modal').classList.add('on'); }
  function quick(id) {
    var p = find(id); if (!p) return;
    modal('<div class="q1-quick"><div class="art">' + art(p) + '</div><div class="info"><small style="opacity:.6;text-transform:uppercase;letter-spacing:.12em">' + esc(p.category || '') + '</small><h3>' + esc(p.name) + '</h3>' +
      (p.rating ? '<div style="color:#f5a524">★★★★★ <span style="color:inherit;opacity:.6">' + p.rating + ' (' + (p.reviews || 120) + ' reviews)</span></div>' : '') +
      '<div class="price">' + money(p.price) + (p.was ? ' <s style="opacity:.45;font-weight:400;font-size:1rem">' + money(p.was) + '</s>' : '') + '</div><p style="opacity:.75;line-height:1.65;margin:0">' + esc(p.desc || '') + '</p>' +
      (p.points ? '<ul>' + p.points.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<button class="q1-btn" data-add="' + p.id + '" style="margin-top:auto">' + esc(cfg.addLabel || 'Add to cart') + ' · ' + money(p.price) + '</button></div></div>');
  }
  function notice(kind) {
    var title = kind === 'form' ? 'Thanks! (demo)' : 'This is a demo store';
    var text = kind === 'form' ? 'This form is part of a demo website, so nothing was sent. Want a website like this for your business?' : 'Checkout, payments and delivery are fully supported in real projects. This demo does not take orders. Want a store like this for your brand?';
    modal('<div class="q1-notice" style="margin:auto"><span class="q1-badge">✓</span><h3>' + title + '</h3><p>' + text + '</p><a class="q1-btn" href="' + AGENCY_URL + '/contact" target="_blank" rel="noopener">Talk to ' + AGENCY_NAME + '</a></div>');
  }
  var tt;
  function toast(msg) { var t = $('.q1-toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 1900); }

  function reveal() {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) return els.forEach(function (el) { el.classList.add('in'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    els.forEach(function (el) { el.classList.add('q1-reveal'); io.observe(el); });
  }

  window.Q1 = {
    init: function (o) {
      Object.assign(cfg, o || {});
      $$('[data-art]').forEach(function (el) { var p = find(el.getAttribute('data-art')); if (p) el.innerHTML = art(p); });
      build(); load(); render(); reveal();
    },
    // Update settings after init (e.g. currency, live prices) and redraw the cart.
    set: function (o) { Object.assign(cfg, o || {}); render(); },
    cart: function () { return cart.slice(); },
    art: art, draw: function (kind, look) { return drawAny(kind, look || {}); }, money: money, add: add, toast: toast, modal: modal, notice: notice, esc: esc, products: function () { return cfg.products; },
  };
})();
