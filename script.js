/* THREAD & FORM: small progressive enhancements.
   Every page still reads fine as plain HTML without this file. The bag is a demo stored in this browser only. */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  function store(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      if (value === null) return window.localStorage.removeItem(key);
      window.localStorage.setItem(key, value);
    } catch (e) { return null; }
  }
  function peso(n) { return '\u20B1' + Number(n).toLocaleString('en-PH'); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  var FREE_SHIPPING = 2500, FLAT_SHIPPING = 150, MAX_QTY = 10;

  /* ---------- bag data ---------- */
  function getCart() {
    try { var c = JSON.parse(store('tf-cart') || '[]'); return Array.isArray(c) ? c : []; }
    catch (e) { return []; }
  }
  function countItems(c) { return c.reduce(function (n, i) { return n + i.qty; }, 0); }
  function totals(c) {
    var sub = c.reduce(function (n, i) { return n + i.qty * i.price; }, 0);
    var ship = sub === 0 ? 0 : (sub >= FREE_SHIPPING ? 0 : FLAT_SHIPPING);
    return { sub: sub, ship: ship, total: sub + ship };
  }
  function showBag(pulse) {
    var n = countItems(getCart());
    document.querySelectorAll('[data-bag-count]').forEach(function (e) { e.textContent = n; });
    var pill = document.querySelector('.bag');
    if (pill) {
      pill.setAttribute('aria-label', 'Bag, ' + n + (n === 1 ? ' item' : ' items'));
      if (pulse) { pill.classList.remove('pulse'); void pill.offsetWidth; pill.classList.add('pulse'); }
    }
  }
  function saveCart(c, pulse) { store('tf-cart', JSON.stringify(c)); showBag(pulse); }
  showBag(false);

  /* ---------- menu toggle ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'CLOSE' : 'MENU';
    });
  }

  /* ---------- product page: colour-aware gallery, size + colour, add to bag ---------- */
  var info = document.querySelector('[data-product]');
  if (info) {
    var slug = info.dataset.slug, pname = info.dataset.name;
    var mainImg = document.getElementById('main-photo');
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('.thumb'));
    var note = document.querySelector('.notice');
    var color = '';
    var activeView = function () {
      var a = thumbs.filter(function (t) { return t.getAttribute('aria-pressed') === 'true'; })[0];
      return a ? a.dataset.view : 'front';
    };
    var setNote = function (text, cls) { note.className = 'notice' + (cls ? ' ' + cls : ''); note.textContent = text; };
    var paint = function () {
      thumbs.forEach(function (t) {
        var v = t.dataset.view;
        var src = color ? 'images/' + slug + '-' + color + '-' + v + '.svg' : 'images/' + slug + '-' + v + '.svg';
        t.dataset.full = src; t.dataset.alt = pname + ', ' + t.dataset.label + (color ? ' in ' + color : '');
        t.querySelector('img').src = src;
      });
      var cur = thumbs.filter(function (t) { return t.dataset.view === activeView(); })[0];
      mainImg.src = cur.dataset.full; mainImg.alt = cur.dataset.alt;
    };
    thumbs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        thumbs.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');
        mainImg.src = btn.dataset.full; mainImg.alt = btn.dataset.alt;
      });
    });
    document.querySelectorAll('.choices').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var btn = e.target.closest('.choice');
        if (!btn) return;
        group.querySelectorAll('.choice').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');
        if (group.dataset.group === 'color') { color = btn.dataset.key; paint(); document.getElementById('chosen-color').textContent = btn.dataset.value; }
        if (group.dataset.group === 'size') { document.getElementById('chosen-size').textContent = btn.dataset.value; }
        setNote('');
      });
    });
    var addBtn = document.querySelector('[data-add-bag]');
    addBtn.addEventListener('click', function () {
      var size = document.querySelector('[data-group="size"] [aria-pressed="true"]');
      var col = document.querySelector('[data-group="color"] [aria-pressed="true"]');
      if (!size || !col) {
        setNote('Please choose a ' + (!col && !size ? 'colour and a size' : (!col ? 'colour' : 'size')) + ' first.', 'error');
        (!col ? document.querySelector('[data-group="color"] .choice') : document.querySelector('[data-group="size"] .choice')).focus();
        return;
      }
      var cart = getCart();
      var found = cart.filter(function (i) { return i.slug === slug && i.size === size.dataset.value && i.color === col.dataset.key; })[0];
      if (found) { found.qty = Math.min(MAX_QTY, found.qty + 1); }
      else { cart.push({ slug: slug, name: pname, price: Number(addBtn.dataset.price), size: size.dataset.value, color: col.dataset.key, colorName: col.dataset.value, qty: 1 }); }
      saveCart(cart, true);
      note.className = 'notice ok'; note.textContent = '';
      note.appendChild(document.createTextNode('Added: ' + pname + ', ' + col.dataset.value + ', size ' + size.dataset.value + '. '));
      var a = el('a', '', 'View your bag'); a.href = 'bag.html'; note.appendChild(a);
    });
  }

  /* ---------- shop page: search, filter, sort ---------- */
  var list = document.getElementById('product-list');
  if (list) {
    var fCat = document.getElementById('filter-cat'), fGen = document.getElementById('filter-gender'),
        fSort = document.getElementById('sort'), fSearch = document.getElementById('search'),
        count = document.getElementById('result-count'), empty = document.getElementById('empty-msg'),
        reset = document.getElementById('reset-filters');
    var fBox = document.getElementById('filters');
    if (fBox && window.matchMedia('(max-width: 900px)').matches) fBox.open = false;
    var cards = Array.prototype.slice.call(list.children);
    var params = new URLSearchParams(window.location.search);
    if (params.get('cat')) fCat.value = params.get('cat');
    if (params.get('gender')) fGen.value = params.get('gender');
    var apply = function () {
      var shown = 0, q = fSearch.value.trim().toLowerCase();
      cards.forEach(function (c) {
        var okCat = fCat.value === 'all' || c.dataset.category === fCat.value;
        var g = fGen.value;
        var okGen = g === 'all' || c.dataset.gender === g || (c.dataset.gender === 'unisex' && g !== 'unisex');
        var okQ = !q || c.dataset.name.indexOf(q) !== -1;
        c.hidden = !(okCat && okGen && okQ);
        if (!c.hidden) shown++;
      });
      var sorted = cards.slice();
      if (fSort.value === 'low') sorted.sort(function (a, b) { return a.dataset.price - b.dataset.price; });
      if (fSort.value === 'high') sorted.sort(function (a, b) { return b.dataset.price - a.dataset.price; });
      sorted.forEach(function (c) { list.appendChild(c); });
      count.textContent = shown + (shown === 1 ? ' product' : ' products');
      empty.hidden = shown !== 0;
    };
    [fCat, fGen, fSort].forEach(function (e) { e.addEventListener('change', apply); });
    fSearch.addEventListener('input', apply);
    reset.addEventListener('click', function () { fCat.value = 'all'; fGen.value = 'all'; fSort.value = 'featured'; fSearch.value = ''; apply(); });
    apply();
  }

  /* ---------- journal: 4-step checklist with saved progress ---------- */
  var steps = document.querySelectorAll('[data-step]');
  if (steps.length) {
    var bar = document.getElementById('check-progress'), label = document.getElementById('check-label'), status = document.getElementById('check-status');
    var saved = {};
    try { saved = JSON.parse(store('tf-steps') || '{}'); } catch (e) { saved = {}; }
    var update = function () {
      var done = 0;
      steps.forEach(function (s) { if (s.checked) done++; s.closest('li').classList.toggle('done', s.checked); });
      bar.value = done;
      label.textContent = done + ' of ' + steps.length + ' steps done';
      status.textContent = done === steps.length ? 'Nice work: your starter wardrobe plan is complete. Browse the Men or Women pages to find pieces that fit it.' : '';
    };
    steps.forEach(function (s) {
      s.checked = !!saved[s.id];
      s.addEventListener('change', function () { saved[s.id] = s.checked; store('tf-steps', JSON.stringify(saved)); update(); });
    });
    update();
  }

  /* ---------- bag + checkout summaries ---------- */
  function summaryInto(container, cart) {
    var t = totals(cart);
    container.textContent = '';
    [['Subtotal', peso(t.sub)], ['Shipping', t.ship === 0 ? (t.sub === 0 ? '\u2014' : 'Free') : peso(t.ship)], ['Total', peso(t.total)]].forEach(function (r, i) {
      var row = el('div', 'sum-row' + (i === 2 ? ' sum-total' : ''));
      row.appendChild(el('dt', '', r[0])); row.appendChild(el('dd', '', r[1])); container.appendChild(row);
    });
  }

  var bagList = document.getElementById('bag-items');
  if (bagList) {
    var bagEmpty = document.getElementById('bag-empty'), bagFull = document.getElementById('bag-full'),
        sumList = document.getElementById('bag-summary'), ship = document.getElementById('ship-progress'),
        shipMsg = document.getElementById('ship-msg'), live = document.getElementById('bag-live');
    var renderBag = function (message) {
      var cart = getCart();
      bagEmpty.hidden = cart.length > 0; bagFull.hidden = cart.length === 0;
      bagList.textContent = '';
      cart.forEach(function (it, idx) {
        var li = el('li', 'bag-item');
        var a = el('a', 'bag-thumb'); a.href = 'product-' + it.slug + '.html';
        var im = el('img'); im.src = 'images/' + it.slug + '-' + it.color + '-front.svg'; im.alt = it.name + ' in ' + it.colorName; im.width = 800; im.height = 900;
        var ph = el('div', 'photo'); ph.appendChild(im); a.appendChild(ph); li.appendChild(a);
        var body = el('div', 'bag-info');
        var h = el('h3'); var ha = el('a', '', it.name); ha.href = a.href; h.appendChild(ha); body.appendChild(h);
        body.appendChild(el('p', 'muted', it.colorName + ' \u00B7 Size ' + it.size + ' \u00B7 ' + peso(it.price) + ' each'));
        var rm = el('button', 'link-btn', 'Remove'); rm.type = 'button'; rm.setAttribute('aria-label', 'Remove ' + it.name + ', ' + it.colorName + ', size ' + it.size);
        rm.addEventListener('click', function () { var c = getCart(); c.splice(idx, 1); saveCart(c); renderBag(it.name + ' removed from your bag.'); });
        body.appendChild(rm); li.appendChild(body);
        var q = el('div', 'qty'); q.setAttribute('role', 'group'); q.setAttribute('aria-label', 'Quantity for ' + it.name + ', ' + it.colorName + ', size ' + it.size);
        var minus = el('button', '', '\u2212'); minus.type = 'button'; minus.setAttribute('aria-label', 'Decrease quantity');
        var plus = el('button', '', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'Increase quantity');
        var num = el('span', 'qty-num', String(it.qty));
        minus.disabled = it.qty <= 1; plus.disabled = it.qty >= MAX_QTY;
        minus.addEventListener('click', function () { var c = getCart(); c[idx].qty = Math.max(1, c[idx].qty - 1); saveCart(c); renderBag('Quantity of ' + it.name + ' is now ' + c[idx].qty + '.'); });
        plus.addEventListener('click', function () { var c = getCart(); c[idx].qty = Math.min(MAX_QTY, c[idx].qty + 1); saveCart(c); renderBag('Quantity of ' + it.name + ' is now ' + c[idx].qty + '.'); });
        q.appendChild(minus); q.appendChild(num); q.appendChild(plus); li.appendChild(q);
        li.appendChild(el('p', 'line-total', peso(it.qty * it.price)));
        bagList.appendChild(li);
      });
      summaryInto(sumList, cart);
      var t = totals(cart);
      ship.value = Math.min(t.sub, FREE_SHIPPING);
      shipMsg.textContent = t.sub >= FREE_SHIPPING ? 'You have free shipping.' : 'Add ' + peso(FREE_SHIPPING - t.sub) + ' more for free shipping.';
      live.textContent = message || '';
    };
    document.getElementById('clear-bag').addEventListener('click', function () { saveCart([]); renderBag('Your bag is now empty.'); });
    renderBag('');
  }

  /* ---------- shared form validation (help + checkout) ---------- */
  function initForm(form, onValid) {
    var errorBox = function (e) { return document.getElementById((e.type === 'radio' ? e.name : e.id) + '-error'); };
    var message = function (e) {
      var v = e.validity;
      var src = e.type === 'radio' ? (form.querySelector('input[name="' + e.name + '"][data-msg-required]') || e) : e;
      var d = src.dataset;
      if (v.valueMissing) return d.msgRequired || 'This field is required.';
      if (v.typeMismatch) return d.msgType || 'Please enter a valid value.';
      if (v.tooShort) return 'Please write at least ' + e.minLength + ' characters (you have ' + e.value.length + ').';
      if (v.patternMismatch) return d.msgPattern || 'Please match the format shown below the field.';
      return e.validationMessage;
    };
    var show = function (e) {
      var box = errorBox(e); if (!box) return;
      var bad = !e.validity.valid;
      box.textContent = bad ? message(e) : '';
      if (e.type !== 'radio') e.setAttribute('aria-invalid', String(bad));
    };
    var focused = false;
    form.addEventListener('invalid', function (e) {
      e.preventDefault(); show(e.target);
      if (!focused) { focused = true; e.target.focus(); setTimeout(function () { focused = false; }, 0); }
    }, true);
    form.addEventListener('input', function (e) { if (e.target.type !== 'radio' && e.target.type !== 'checkbox') show(e.target); });
    form.addEventListener('change', function (e) { show(e.target); });
    form.addEventListener('submit', function (e) { e.preventDefault(); onValid(); });
  }

  var help = document.getElementById('contact-form');
  if (help) {
    initForm(help, function () {
      var status = document.getElementById('form-status');
      status.hidden = false;
      status.textContent = 'Thank you, ' + help.elements.fullname.value.trim() + '. This is a demo form, so nothing was sent. To reach us now, email hello@threadandform.example.';
      help.reset();
      help.querySelectorAll('.error').forEach(function (b) { b.textContent = ''; });
    });
  }

  /* ---------- checkout page (demo: nothing is sent or charged) ---------- */
  var co = document.getElementById('checkout-form');
  if (co) {
    var coEmpty = document.getElementById('checkout-empty'), coMain = document.getElementById('checkout-main'),
        coDone = document.getElementById('order-done'), coItems = document.getElementById('co-items'), coSum = document.getElementById('co-summary');
    var cartNow = getCart();
    coEmpty.hidden = cartNow.length > 0; coMain.hidden = cartNow.length === 0;
    cartNow.forEach(function (it) {
      var li = el('li', '', it.qty + ' \u00D7 ' + it.name + ' (' + it.colorName + ', ' + it.size + ')');
      li.appendChild(el('span', '', peso(it.qty * it.price))); coItems.appendChild(li);
    });
    summaryInto(coSum, cartNow);
    initForm(co, function () {
      var t = totals(getCart());
      document.getElementById('order-number').textContent = 'TF-' + String(Math.floor(100000 + Math.random() * 900000));
      document.getElementById('order-name').textContent = co.elements.fullname.value.trim();
      document.getElementById('order-total').textContent = peso(t.total);
      document.getElementById('order-pay').textContent = co.elements.payment.value === 'cod' ? 'Cash on delivery' : 'Bank transfer';
      saveCart([]);
      coMain.hidden = true; coEmpty.hidden = true; coDone.hidden = false;
      coDone.focus(); window.scrollTo(0, 0);
    });
  }
})();
