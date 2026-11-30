/* Fizz special bundle sections: quantity breaks, frequently bought together, build a box, bundle deal.
   Offers come from the Blocko proxy (/apps/blocko/bundles). When it fails or reports connected:false, the block's own settings are used (display-only prices).
   Items are added through <blko-soda-cart>.add(items, code) with the AOV.ai line properties so the discount function applies. */
(function () {
  var define = function (name, ctor) { if (!customElements.get(name)) customElements.define(name, ctor); };
  var cache = {};

  var money = function (cents, cur) {
    try { return new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: cur || 'USD' }).format(cents / 100); }
    catch (e) { return (cents / 100).toFixed(2); }
  };
  var el = function (tag, cls, text, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };
  var num = function (v) { return Number(v) || 0; };
  /* Loyalty data from the proxy, shared by the loyalty block and the launcher; resolves null when not connected or on any failure. Fetched once per URL. */
  var loyaltyCache = {};
  var loadLoyalty = function (url) {
    if (!url) return Promise.resolve(null);
    if (!loyaltyCache[url]) {
      loyaltyCache[url] = fetch(url, { headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { return d && d.connected && d.program ? d : null; })
        .catch(function () { return null; });
    }
    return loyaltyCache[url];
  };
  /* Offers from the proxy; any failure means "not connected" and an empty list. */
  var loadOffers = function (root) {
    var url = root.dataset.endpoint;
    var pid = root.dataset.productId || '';
    if (!url) return Promise.resolve([]);
    var handle = root.dataset.productHandle || '';
    var key = url + '|' + pid + '|' + handle;
    if (!cache[key]) {
      cache[key] = fetch(url + '?product_id=' + encodeURIComponent(pid) + (handle ? '&handle=' + encodeURIComponent(handle) : ''), { headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (d) { return d && d.connected && Array.isArray(d.offers) ? d.offers : []; })
        .catch(function () { return []; });
    }
    return cache[key];
  };
  var ofType = function (offers, re) { return offers.filter(function (o) { return re.test(o.type || ''); })[0] || null; };
  var notVolume = function (offers) { return ofType(offers, /mix/i) || offers.filter(function (o) { return !/volume/i.test(o.type || ''); })[0] || null; };
  /* A tier as { pct, fixed (cents) } */
  var tierOff = function (t) {
    var v = num(t.discountValue);
    return t.discountType === 'fixed' ? { pct: 0, fixed: Math.round(v * 100) } : { pct: v, fixed: 0 };
  };
  /* Best discount of an offer: its tiers, or the offer's own discountType/discountValue. */
  var offerOff = function (offer) {
    var rows = offer.tiers && offer.tiers.length ? offer.tiers : [offer];
    return rows.map(tierOff).reduce(function (b, t) { return t.pct > b.pct || (!b.pct && t.fixed > b.fixed) ? t : b; }, { pct: 0, fixed: 0 });
  };
  var showNote = function (root, aov) {
    var n = root.querySelector('[data-note]');
    if (!n) return;
    if (aov && n.dataset.textAov) n.textContent = n.dataset.textAov;
    n.hidden = false;
  };
  /* Mix & match: every line is one option of the offer (exactly one product per option, same quantity).
     Returns option index per line, or null when the lines do not map 1:1 onto the options. */
  var mixAssign = function (offer, lines) {
    var opts = offer && /mix/i.test(offer.type || '') ? offer.options || [] : [];
    if (!opts.length || opts.length !== lines.length) return null;
    var used = [], res = [];
    var go = function (i) {
      if (i === opts.length) return true;
      for (var k = 0; k < lines.length; k++) {
        if (used[k]) continue;
        var ok = (opts[i].products || []).some(function (p) { return p.handle === lines[k].handle && (num(p.quantity) || 1) === lines[k].quantity; });
        if (!ok) continue;
        used[k] = true; res[i] = k;
        if (go(i + 1)) return true;
        used[k] = false;
      }
      return false;
    };
    return go(0) ? res : null;
  };
  /* Sets the AOV.ai line properties on lines [{id, quantity, handle}] and returns the discount code to apply (or null).
     Without a usable offer the lines get a plain _bundle property and no code (display-only prices). */
  var decorate = function (offer, lines, fallback) {
    var props = function (l, p) { delete l.handle; l.properties = p; };
    var done = function (p) { lines.forEach(function (l) { props(l, Object.assign({}, p)); }); };
    if (offer && /mix/i.test(offer.type || '')) {
      var map = mixAssign(offer, lines);
      if (!map) { done({ _bundle: fallback }); return null; }
      var z = Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase();
      while (z.length < 3) z += 'X';
      map.forEach(function (k, i) {
        props(lines[k], { _aov_offerId: offer.id, _aov_offerType: 'mix-match-bundle', _aov_bundleGroup: offer.id + '|' + z + '|' + i });
      });
      return offer.code || null;
    }
    if (offer) { done({ _aov_bundles: JSON.stringify({ offerId: offer.id }) }); return offer.code || null; }
    done({ _bundle: fallback });
    return null;
  };
  var variantFromPage = function (fallback) {
    var i = document.querySelector('form[action*="/cart/add"] [name="id"]');
    return Number(i && i.value) || Number(fallback);
  };
  /* Add through the theme cart element; the button shows the error for a moment on failure. */
  var addToCart = function (items, code, btn) {
    var cart = document.querySelector('blko-soda-cart');
    var label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    var p = cart && cart.add ? cart.add(items, code) : Promise.reject(new Error('Cart is not ready'));
    var restore = function () { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } };
    return p.then(restore, function (err) {
      restore();
      if (!btn) return;
      btn.textContent = (err && err.message) || label;
      setTimeout(function () { btn.textContent = label; }, 2500);
    });
  };

  /* 1. Quantity breaks */
  define('blko-fizz-quantity-breaks', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var cur = root.dataset.currency;
      var unit = num(root.dataset.price);
      var cans = num(root.dataset.cans) || 1;
      var canWord = root.dataset.canLabel || 'can';
      var addWord = root.dataset.addLabel || 'Add to cart';
      var box = root.querySelector('[data-tiers]');
      var btn = root.querySelector('[data-add]');
      var sum = root.querySelector('[data-summary]');
      var offer = null;
      var group = 'fb-tier-' + Math.random().toString(36).slice(2, 7);

      var total = function (r) {
        var q = num(r.value) || 1;
        return Math.max(0, Math.round(unit * q * (100 - num(r.dataset.off)) / 100) - num(r.dataset.fixed));
      };
      var chosen = function () { return box.querySelector('input:checked'); };
      var paint = function () {
        box.querySelectorAll('input').forEach(function (r) {
          var q = num(r.value) || 1;
          var card = r.closest('label');
          var per = card.querySelector('[data-per]');
          var tot = card.querySelector('[data-total]');
          if (per) per.textContent = money(Math.round(total(r) / q / cans), cur) + '/' + canWord;
          if (tot) tot.textContent = money(total(r), cur);
        });
        var c = chosen();
        if (!c) { btn.disabled = true; return; }
        btn.disabled = false;
        var q = num(c.value) || 1;
        var was = unit * q;
        sum.textContent = q + ' × ' + money(total(c), cur) + (was > total(c) ? ' (' + money(was - total(c), cur) + ' off)' : '');
        btn.textContent = addWord + ' · ' + money(total(c), cur);
      };
      var wire = function () {
        var inputs = box.querySelectorAll('input');
        inputs.forEach(function (r) { r.name = group; });
        if (!chosen() && inputs.length) (box.querySelector('input[data-default]') || inputs[0]).checked = true;
        paint();
      };
      box.addEventListener('change', paint);
      wire();

      /* Swap the fallback tiers for the AOV.ai volume offer tiers. */
      loadOffers(root).then(function (offers) {
        offer = ofType(offers, /volume/i);
        if (!offer || !offer.tiers || !offer.tiers.length) { showNote(root, false); return; }
        showNote(root, true);
        var keep = box.querySelector('input');
        var nameWord = keep ? (keep.closest('label').querySelector('.blko-fb-qb__name').textContent || '').replace(/\s*\d+\s*$/, '') || 'Buy' : 'Buy';
        var saveWord = 'Save';
        box.textContent = '';
        offer.tiers.slice().sort(function (a, b) { return num(a.quantity) - num(b.quantity); }).forEach(function (t) {
          var off = tierOff(t);
          var card = el('label', 'blko-fb-qb__tier');
          var input = el('input', '', null, card);
          input.type = 'radio';
          input.value = String(num(t.quantity) || 1);
          input.dataset.off = String(off.pct);
          input.dataset.fixed = String(off.fixed);
          if (t.isDefault) input.dataset.default = '';
          var badge = el('span', 'blko-fb-qb__badge', t.badge || '', card);
          badge.hidden = !t.badge;
          el('span', 'blko-fb-qb__name', t.label || nameWord + ' ' + input.value, card);
          el('span', 'blko-fb-qb__save', off.pct > 0 ? saveWord + ' ' + off.pct + '%' : off.fixed > 0 ? saveWord + ' ' + money(off.fixed, cur) : ' ', card);
          var per = el('span', 'blko-fb-qb__per', '', card); per.dataset.per = '';
          var tot = el('span', 'blko-fb-qb__total', '', card); tot.dataset.total = '';
          box.appendChild(card);
        });
        wire();
      });

      btn.addEventListener('click', function () {
        var c = chosen();
        if (!c) return;
        var item = { id: variantFromPage(root.dataset.variantId), quantity: num(c.value) || 1 };
        var code = null;
        if (offer) {
          item.properties = { _aov_bundles: JSON.stringify({ offerId: offer.id }) };
          if (num(c.dataset.off) > 0 || num(c.dataset.fixed) > 0) code = offer.code || null;
        }
        addToCart([item], code, btn).then(paint);
      });
    }
  });

  /* 2. Frequently bought together */
  define('blko-fizz-fbt', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var cur = root.dataset.currency;
      var pct = num(root.dataset.discount);
      var fixed = 0;
      var addWord = root.dataset.addLabel || 'Add all {n} to cart';
      var saveWord = root.dataset.saveLabel || 'You save';
      var offer = null;
      var btn = root.querySelector('[data-add]');
      var was = root.querySelector('[data-was]');
      var tot = root.querySelector('[data-total]');
      var save = root.querySelector('[data-save]');
      var selected = function () {
        return Array.prototype.filter.call(root.querySelectorAll('[data-item]'), function (li) {
          var c = li.querySelector('[data-check]');
          return c && c.checked;
        });
      };
      var saving = function (n, subtotal) {
        if (n < 2) return 0;
        return Math.min(subtotal, Math.floor(subtotal * pct / 100) + fixed);
      };
      var paint = function () {
        var list = selected();
        var subtotal = list.reduce(function (s, li) { return s + num(li.dataset.price); }, 0);
        var off = saving(list.length, subtotal);
        tot.textContent = money(subtotal - off, cur);
        was.hidden = save.hidden = off <= 0;
        was.textContent = off > 0 ? money(subtotal, cur) : '';
        save.textContent = off > 0 ? saveWord + ' ' + money(off, cur) : '';
        btn.textContent = addWord.replace('{n}', String(list.length));
        btn.disabled = list.length === 0;
      };
      root.addEventListener('change', paint);
      paint();

      loadOffers(root).then(function (offers) {
        offer = notVolume(offers);
        if (!offer) { showNote(root, false); return; }
        showNote(root, true);
        var best = offerOff(offer);
        if (best.pct || best.fixed) { pct = best.pct; fixed = best.fixed; }
        paint();
      });

      btn.addEventListener('click', function () {
        var list = selected();
        if (!list.length) return;
        var items = list.map(function (li) {
          var id = li.hasAttribute('data-main') ? variantFromPage(li.dataset.variant) : num(li.dataset.variant);
          return { id: id, quantity: 1, handle: li.dataset.handle };
        });
        var code = null;
        if (items.length > 1) code = decorate(offer, items, 'fbt');
        else delete items[0].handle;
        addToCart(items, code, btn).then(paint);
      });
    }
  });

  /* 3. Build a box */
  define('blko-fizz-build-box', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var cur = root.dataset.currency;
      var unitWord = root.dataset.unit || 'items';
      var offer = null;
      var goalsBox = root.querySelector('[data-goals]');
      var msg = root.querySelector('[data-msg]');
      var fill = root.querySelector('[data-fill]');
      var track = root.querySelector('[role=progressbar]');
      var nEl = root.querySelector('[data-n]');
      var totEl = root.querySelector('[data-total]');
      var wasEl = root.querySelector('[data-was]');
      var btn = root.querySelector('[data-add]');
      var items = root.querySelectorAll('[data-item]');
      var counts = new Map();
      var goals = function () {
        return Array.prototype.map.call(goalsBox.querySelectorAll('[data-goal]'), function (g) {
          return { el: g, qty: num(g.dataset.qty), pct: num(g.dataset.off), fixed: num(g.dataset.fixed) };
        }).sort(function (a, b) { return a.qty - b.qty; });
      };
      var offText = function (g) { return g.pct > 0 ? g.pct + '%' : money(g.fixed, cur); };
      var fmt = function (s, vars) { return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); };
      var paint = function () {
        var n = 0, subtotal = 0;
        items.forEach(function (li) {
          var c = counts.get(li) || 0;
          n += c;
          subtotal += c * num(li.dataset.price);
          var out = li.querySelector('[data-count]');
          if (out) out.textContent = String(c);
          var minus = li.querySelector('[data-minus]');
          if (minus) minus.disabled = c === 0;
          li.classList.toggle('is-picked', c > 0);
        });
        var gs = goals();
        var reached = null, next = null;
        gs.forEach(function (g) {
          var hit = n >= g.qty;
          g.el.classList.toggle('is-reached', hit);
          if (hit) reached = g; else if (!next) next = g;
        });
        var off = reached ? Math.min(subtotal, Math.floor(subtotal * reached.pct / 100) + reached.fixed) : 0;
        var top = gs.length ? gs[gs.length - 1].qty : 0;
        var pctDone = top ? Math.min(100, Math.round(n * 100 / top)) : 0;
        fill.style.width = pctDone + '%';
        track.setAttribute('aria-valuenow', String(pctDone));
        if (next) msg.textContent = n === 0 && !reached ? fmt(root.dataset.startText, { unit: unitWord }) : fmt(root.dataset.progressText, { n: next.qty - n, unit: unitWord, off: offText(next) });
        else if (reached) msg.textContent = fmt(root.dataset.unlockedText, { off: offText(reached) });
        else msg.textContent = fmt(root.dataset.startText, { unit: unitWord });
        nEl.textContent = String(n);
        totEl.textContent = money(subtotal - off, cur);
        wasEl.hidden = off <= 0;
        wasEl.textContent = off > 0 ? money(subtotal, cur) : '';
        btn.disabled = n === 0;
      };
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-plus],[data-minus]');
        if (!b) return;
        var li = b.closest('[data-item]');
        var c = counts.get(li) || 0;
        counts.set(li, Math.max(0, Math.min(99, c + (b.hasAttribute('data-plus') ? 1 : -1))));
        paint();
      });
      paint();

      /* AOV.ai mix & match: one goal (all options picked) with the offer's discount replaces the goal blocks. */
      loadOffers(root).then(function (offers) {
        offer = ofType(offers, /mix/i);
        if (!offer || !(offer.options || []).length) { offer = null; showNote(root, false); return; }
        showNote(root, true);
        var off = offerOff(offer);
        var qty = offer.options.reduce(function (s2, o) { return s2 + num(((o.products || [])[0] || {}).quantity || 1); }, 0);
        goalsBox.textContent = '';
        var li = el('li', 'blko-fb-bb__goal', '', goalsBox);
        li.dataset.goal = '';
        li.dataset.qty = String(qty);
        li.dataset.off = String(off.pct);
        li.dataset.fixed = String(off.fixed);
        el('b', '', String(qty), li);
        li.appendChild(document.createTextNode(' '));
        el('span', '', offText({ pct: off.pct, fixed: off.fixed }), li);
        paint();
      });

      btn.addEventListener('click', function () {
        var lines = [];
        items.forEach(function (li) {
          var c = counts.get(li) || 0;
          if (c > 0) lines.push({ id: num(li.dataset.variant), quantity: c, handle: li.dataset.handle });
        });
        if (!lines.length) return;
        var code = decorate(offer, lines, 'build-a-box');
        addToCart(lines, code, btn).then(function () {
          counts.clear();
          paint();
        });
      });
    }
  });

  /* 4. Bundle deal */
  define('blko-fizz-bundle-deal', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var cur = root.dataset.currency;
      var pct = num(root.dataset.discount);
      var fixed = 0;
      var offer = null;
      var expired = false;
      var saveWord = root.dataset.saveLabel || 'Save';
      var items = Array.prototype.slice.call(root.querySelectorAll('[data-item][data-variant]'));
      var btn = root.querySelector('[data-add]');
      var wasEl = root.querySelector('[data-was]');
      var totEl = root.querySelector('[data-total]');
      var saveEl = root.querySelector('[data-save]');
      var timer = root.querySelector('[data-timer]');
      var end = root.dataset.end ? new Date(root.dataset.end).getTime() : NaN;
      var addWord = root.dataset.addLabel || 'Add bundle';
      var ticker = null;
      var unavailable = items.some(function (li) { return li.dataset.available === 'false'; });

      var paint = function () {
        var was = 0, base = 0;
        items.forEach(function (li) {
          var q = num(li.dataset.qty) || 1;
          base += num(li.dataset.price) * q;
          was += Math.max(num(li.dataset.compare), num(li.dataset.price)) * q;
        });
        var now = Math.max(0, Math.round(base * (100 - pct) / 100) - fixed);
        wasEl.textContent = money(was, cur);
        wasEl.hidden = was <= now;
        totEl.textContent = money(now, cur);
        var off = was - now;
        saveEl.textContent = off > 0 ? saveWord + ' ' + money(off, cur) : '';
        saveEl.hidden = off <= 0;
        btn.disabled = expired || unavailable || items.length === 0;
      };
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var tick = function () {
        var left = Math.max(0, end - Date.now());
        var s = Math.floor(left / 1000);
        var set = function (k, v) { var n = timer.querySelector('[data-' + k + ']'); if (n) n.textContent = pad(v); };
        set('d', Math.floor(s / 86400));
        set('h', Math.floor(s % 86400 / 3600));
        set('m', Math.floor(s % 3600 / 60));
        set('s', s % 60);
        if (left === 0 && !expired) {
          expired = true;
          clearInterval(ticker);
          btn.textContent = root.dataset.expiredText || 'This deal has ended';
          paint();
        }
      };
      paint();
      if (timer && !isNaN(end)) {
        tick();
        if (!expired) ticker = setInterval(tick, 1000);
      } else if (timer) {
        timer.hidden = true;
      }

      if (items[0]) { root.dataset.productId = items[0].dataset.productId; root.dataset.productHandle = items[0].dataset.handle; }
      loadOffers(root).then(function (offers) {
        offer = notVolume(offers);
        if (!offer) { showNote(root, false); return; }
        showNote(root, true);
        var best = offerOff(offer);
        if (best.pct || best.fixed) { pct = best.pct; fixed = best.fixed; }
        paint();
      });

      btn.addEventListener('click', function () {
        if (expired || !items.length) return;
        var lines = items.map(function (li) {
          return { id: num(li.dataset.variant), quantity: num(li.dataset.qty) || 1, handle: li.dataset.handle };
        });
        var code = decorate(offer, lines, 'bundle-deal');
        addToCart(lines, code, btn).then(paint);
      });
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });

  /* 5. Loyalty: points + tier for the signed-in shopper and the Joy program, from /apps/blocko/loyalty.
     The server-rendered fallback lists stay when it fails or reports connected:false. */
  define('blko-fizz-loyalty', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var pts = root.dataset.pointsLabel || 'points';
      var url = root.dataset.endpoint;
      var member = root.querySelector('[data-member]');
      var fill = function (sel, rows, label, value) {
        var ul = root.querySelector(sel);
        if (!ul || !rows || !rows.length) return;
        ul.textContent = '';
        rows.forEach(function (r) {
          var li = el('li', 'blko-fb-loy__row', null, ul);
          el('span', null, label(r), li);
          el('strong', null, value(r), li);
        });
      };
      var signIn = function () {
        member.textContent = '';
        el('p', 'blko-fb-loy__text', root.dataset.signinText, member);
        var a = el('a', 'blko-fb-btn blko-fb-btn--lime', root.dataset.signinLabel || 'Sign in', member);
        a.href = root.dataset.signinUrl || '#';
        member.hidden = false;
      };
      if (!url) return;
      loadLoyalty(url)
        .then(function (d) {
          if (!d) return;
          fill('[data-earn]', d.program.earn, function (r) { return r.title; }, function (r) { return r.label || '+' + num(r.points) + ' ' + pts; });
          fill('[data-redeem]', d.program.redeem, function (r) { return r.title; }, function (r) { return num(r.cost) + ' ' + pts; });
          fill('[data-tiers]', d.program.tiers, function (r) { return r.name; }, function (r) { return num(r.threshold) + ' ' + pts; });
          if (root.dataset.loggedIn !== 'true') return signIn();
          if (!d.customer) return;
          member.textContent = '';
          var bal = el('p', 'blko-fb-loy__balance', null, member);
          el('strong', null, String(num(d.customer.points)), bal);
          el('span', null, ' ' + pts, bal);
          if (d.customer.tier) el('p', 'blko-fb-loy__tier', (root.dataset.tierLabel || 'Your tier') + ': ' + d.customer.tier, member);
          member.hidden = false;
        })
        .catch(function () {});
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });

  /* 6. Loyalty launcher: floating pill + full-height side panel in the style of Joy's widget (header, sub-header, scrolling pages, bottom tab bar). Data loads on first open; once on idle for the badge when signed in. Orders come from Liquid (data-orders JSON), coupons from the proxy plus codes redeemed in this browser. */
  define('blko-fizz-loyalty-launcher', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var d0 = root.dataset;
      var pts = d0.pointsLabel || 'points';
      var btn = root.querySelector('.blko-fb-lau__btn');
      var panel = root.querySelector('.blko-fb-lau__panel');
      var badge = root.querySelector('[data-badge]');
      var account = root.querySelector('[data-account]');
      var lists = root.querySelector('[data-lists]');
      var subhead = root.querySelector('[data-subhead]');
      var subtitle = root.querySelector('[data-subtitle]');
      var backBtn = root.querySelector('[data-back]');
      var body = root.querySelector('[data-body]');
      var tabBtns = root.querySelectorAll('[data-tab]');
      var pages = {};
      Array.prototype.forEach.call(root.querySelectorAll('[data-page]'), function (p) { pages[p.getAttribute('data-page')] = p; });
      var signedIn = d0.loggedIn === 'true';
      var loaded = false;
      var data = null;
      var closeTimer = 0;
      var tab = 'home';
      var syncers = [];
      var seg = { home: 'earn', rewards: 'available', orders: 'all' };
      var ICON = {
        tag: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01',
        copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
        check: 'M5 12l5 5 9-10',
        chev: 'M9 6l6 6-6 6',
        phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z'
      };
      var svg = function (path, parent, size) {
        var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.setAttribute('width', String(size || 18));
        s.setAttribute('height', String(size || 18));
        s.setAttribute('fill', 'none');
        s.setAttribute('stroke', 'currentColor');
        s.setAttribute('stroke-width', '2');
        s.setAttribute('stroke-linecap', 'round');
        s.setAttribute('stroke-linejoin', 'round');
        s.setAttribute('aria-hidden', 'true');
        s.setAttribute('focusable', 'false');
        var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', path);
        s.appendChild(p);
        parent.appendChild(s);
        return s;
      };
      var tpl = function (s, n) { return String(s).replace('%n', String(n)); };
      var initials = function (name) {
        var w = String(name || '').replace(/@.*$/, '').split(/\s+/).filter(Boolean);
        if (!w.length) return '?';
        return (w[0].charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase();
      };
      var rewardsKey = 'blko-fizz-rewards';
      var readRewards = function () {
        try { var r = JSON.parse(localStorage.getItem(rewardsKey) || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; }
      };
      var saveReward = function (r) {
        try { var all = readRewards(); all.unshift(r); localStorage.setItem(rewardsKey, JSON.stringify(all.slice(0, 50))); } catch (e) {}
      };
      var readOrders = function () {
        try {
          var s = root.querySelector('[data-orders]');
          var o = s ? JSON.parse(s.textContent || '[]') : [];
          return Array.isArray(o) ? o : [];
        } catch (e) { return []; }
      };
      /* customer.coupons (proxy v2, may be missing) + codes redeemed here; de-duplicated by code, proxy entry wins */
      var allCoupons = function () {
        var list = [];
        var seen = {};
        var add = function (c) {
          var key = String((c && c.code) || '').toUpperCase();
          if (!key || seen[key]) return;
          seen[key] = 1;
          list.push({ code: String(c.code), title: c.title || '', description: c.description || '', status: c.status || 'available' });
        };
        if (data && data.customer && Array.isArray(data.customer.coupons)) data.customer.coupons.forEach(add);
        readRewards().forEach(add);
        return list;
      };
      var customerPoints = function () { return data && data.customer ? num(data.customer.points) : 0; };
      var canRedeem = function () { return signedIn && !!(data && data.customer); };
      var tabs = function (parent, items, key, onPick) {
        var wrap = el('div', 'blko-fb-lau__tabs', null, parent);
        items.forEach(function (it) {
          var b = el('button', 'blko-fb-lau__tabbtn', it[1], wrap);
          b.type = 'button';
          b.setAttribute('aria-pressed', seg[key] === it[0] ? 'true' : 'false');
          b.addEventListener('click', function () {
            seg[key] = it[0];
            Array.prototype.forEach.call(wrap.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
            onPick();
          });
        });
        return wrap;
      };
      var prompt = function (parent, text) {
        var box = el('div', 'blko-fb-lau__prompt', null, parent);
        el('p', 'blko-fb-lau__text', text, box);
        var cta = el('div', 'blko-fb-lau__cta', null, box);
        var a = el('a', 'blko-fb-lau__pill', d0.signinLabel || 'Sign in', cta);
        a.href = d0.loginUrl || '/account/login';
        var j = el('a', 'blko-fb-lau__pill blko-fb-lau__pill--ghost', d0.joinLabel || 'Join now', cta);
        j.href = d0.registerUrl || '/account/register';
      };
      var avatar = function (parent, big) {
        return el('span', 'blko-fb-lau__avatar' + (big ? ' blko-fb-lau__avatar--big' : ''), initials(d0.customerName), parent);
      };
      var setPoints = function (n) {
        data.customer.points = n;
        badge.textContent = String(n);
        badge.hidden = false;
        paintAccount();
        syncers.forEach(function (f) { f(); });
        if (tab === 'profile') render('profile');
      };
      /* Home, signed in: welcome, points card, coupons row */
      var paintAccount = function () {
        if (!account || !signedIn) return;
        account.textContent = '';
        var who = el('div', 'blko-fb-lau__who', null, account);
        avatar(who);
        var wt = el('div', 'blko-fb-lau__whotext', null, who);
        el('h3', 'blko-fb-lau__welcome', (d0.welcomeLabel || 'Welcome back,') + ' ' + (d0.customerFirst || d0.customerName || ''), wt);
        var vp = el('button', 'blko-fb-lau__link', d0.viewProfileLabel || 'View profile', wt);
        vp.type = 'button';
        vp.addEventListener('click', function () { setTab('profile', true); });
        if (!data || !data.customer) return;
        var pc = el('div', 'blko-fb-lau__card blko-fb-lau__points', null, account);
        el('span', null, d0.pointsHeading || 'Points', pc);
        el('strong', null, String(customerPoints()), pc);
        var n = allCoupons().filter(function (c) { return c.status === 'available'; }).length;
        if (n > 0) {
          var cr = el('button', 'blko-fb-lau__card blko-fb-lau__navrow', null, account);
          cr.type = 'button';
          var ct = el('span', 'blko-fb-lau__ctext', null, cr);
          el('strong', null, tpl(d0.couponsAvailableLabel || '%n coupons available', n), ct);
          el('small', null, d0.couponsSubLabel || 'Start saving on your next purchase', ct);
          svg(ICON.chev, cr);
          cr.addEventListener('click', function () { setTab('rewards', true); });
        }
      };
      var card = function (parent, title, sub) {
        var li = el('li', 'blko-fb-lau__card blko-fb-lau__item', null, parent);
        var tx = el('span', 'blko-fb-lau__ctext', null, li);
        el('strong', null, title, tx);
        if (sub) el('small', null, sub, tx);
        return li;
      };
      var applyCode = function (code, b) {
        var root0 = d0.root || '/';
        b.disabled = true;
        b.setAttribute('aria-busy', 'true');
        fetch(root0 + 'cart.js', { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (c) {
            var codes = (c.discount_codes || []).map(function (x) { return x.code; });
            if (codes.indexOf(code) < 0) codes.push(code);
            return fetch(root0 + 'cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ discount: codes.join(',') }) });
          })
          .then(function (r) { if (!r.ok) throw new Error('cart'); return fetch(root0 + 'cart?view=drawer', { headers: { Accept: 'text/html' } }); })
          .then(function (r) { return r.text(); })
          .then(function (html) {
            /* same drawer refresh as blko-soda-cart */
            var next = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-drawer-content]');
            var cur = document.querySelector('[data-cart-drawer] [data-drawer-content]');
            if (next && cur) cur.replaceWith(next);
            var n = next ? Number(next.dataset.count) || 0 : 0;
            document.querySelectorAll('[data-cart-count]').forEach(function (c) { c.textContent = n; c.hidden = n === 0; });
            b.textContent = d0.appliedLabel || 'Applied to cart';
            b.removeAttribute('aria-busy');
          })
          .catch(function () {
            b.disabled = false;
            b.removeAttribute('aria-busy');
            b.textContent = d0.errorLabel || 'Something went wrong. Try again.';
          });
      };
      var copyText = function (code, done) {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, function () {});
        else done();
      };
      var showResult = function (after, res) {
        var li = el('li', 'blko-fb-lau__result', null, null);
        el('small', null, d0.codeLabel || 'Your code', li);
        el('strong', 'blko-fb-lau__code', res.code, li);
        var acts = el('div', 'blko-fb-lau__acts', null, li);
        var cp = el('button', 'blko-fb-lau__sbtn', d0.copyLabel || 'Copy', acts);
        cp.type = 'button';
        cp.addEventListener('click', function () { copyText(res.code, function () { cp.textContent = d0.copiedLabel || 'Copied'; }); });
        var ap = el('button', 'blko-fb-lau__sbtn blko-fb-lau__sbtn--main', d0.applyLabel || 'Apply to cart', acts);
        ap.type = 'button';
        ap.addEventListener('click', function () { applyCode(res.code, ap); });
        after.parentNode.insertBefore(li, after.nextSibling);
      };
      var redeem = function (item, li, b, note) {
        b.disabled = true;
        b.classList.add('is-loading');
        b.setAttribute('aria-busy', 'true');
        b.textContent = d0.redeemingLabel || 'Redeeming...';
        var fin = function () { b.classList.remove('is-loading'); b.removeAttribute('aria-busy'); b.textContent = d0.redeemLabel || 'Redeem'; };
        fetch(d0.endpoint + '/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ programId: item.id }) })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            fin();
            if (res && res.ok) {
              note.textContent = '';
              note.dataset.sys = '';
              var left = res.points != null ? num(res.points) : Math.max(0, customerPoints() - num(res.pointsSpent != null ? res.pointsSpent : item.cost));
              saveReward({ code: res.code, title: res.title || item.title, date: new Date().toISOString() });
              showResult(li, res);
              setPoints(left);
            } else {
              note.textContent = (res && res.message) || d0.errorLabel || 'Something went wrong. Try again.';
              note.dataset.sys = '';
              syncers.forEach(function (f) { f(); });
            }
          })
          .catch(function () {
            fin();
            note.textContent = d0.errorLabel || 'Something went wrong. Try again.';
            note.dataset.sys = '';
            syncers.forEach(function (f) { f(); });
          });
      };
      var fillEarn = function (ul) {
        (data.program.earn || []).forEach(function (r) {
          var label = String(r.label || '');
          var m = label.match(/^\s*([\d.,]+)\s*(?:pts?|points?)\s*(?:per|\/)\s*(\S+)/i);
          var value = m ? (d0.perSpendLabel || '%c = %n %u').replace('%c', m[2]).replace('%n', m[1]).replace('%u', m[1] === '1' ? 'point' : 'points') : (num(r.points) > 0 ? '+' + num(r.points) + ' ' + pts : label);
          var sub = m ? label : (num(r.points) > 0 ? tpl(d0.earnSubLabel || 'Earn %n points', num(r.points)) : '');
          var li = card(ul, r.title, sub);
          el('strong', 'blko-fb-lau__value', value, li);
        });
      };
      var fillRedeem = function (ul) {
        (data.program.redeem || []).forEach(function (r) {
          var li = card(ul, r.title, num(r.cost) + ' ' + pts);
          var note = el('small', 'blko-fb-lau__note', null, li.querySelector('.blko-fb-lau__ctext'));
          note.setAttribute('role', 'status');
          var b = el('button', 'blko-fb-lau__sbtn blko-fb-lau__sbtn--main', d0.redeemLabel || 'Redeem', li);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (!signedIn) { location.href = d0.loginUrl || '/account/login'; return; }
            redeem(r, li, b, note);
          });
          var sync = function () {
            if (b.getAttribute('aria-busy')) return;
            var sys = function (t) { note.textContent = t; note.dataset.sys = '1'; };
            if (!signedIn) { b.disabled = false; b.textContent = d0.signinRedeemLabel || 'Sign in to redeem'; return; }
            if (!canRedeem()) { b.disabled = true; return; }
            var short = num(r.cost) - customerPoints();
            b.disabled = short > 0 || !r.id;
            if (short > 0) sys(tpl(d0.needLabel || 'Need %n more points', short));
            else if (note.dataset.sys === '1') { note.textContent = ''; note.dataset.sys = ''; }
          };
          syncers.push(sync);
          sync();
        });
      };
      var renderLists = function () {
        if (!lists || !data) return;
        lists.textContent = '';
        var ul = el('ul', 'blko-fb-lau__list', null, null);
        var fill = function () {
          ul.textContent = '';
          syncers = [];
          if (seg.home === 'earn') fillEarn(ul); else fillRedeem(ul);
        };
        tabs(lists, [['earn', d0.earnHeading || 'Earn'], ['redeem', d0.redeemHeading || 'Redeem']], 'home', fill);
        lists.appendChild(ul);
        fill();
      };
      var renderRewards = function (page) {
        var all = allCoupons();
        var ul = el('ul', 'blko-fb-lau__list', null, null);
        var fill = function () {
          ul.textContent = '';
          var want = seg.rewards === 'available';
          var shown = all.filter(function (c) { return (c.status === 'available') === want; });
          if (!shown.length) { el('li', 'blko-fb-lau__empty', d0.noRewardsLabel || 'No coupons here yet.', ul); return; }
          shown.forEach(function (c) {
            var li = el('li', 'blko-fb-lau__card blko-fb-lau__coupon', null, ul);
            var ic = el('span', 'blko-fb-lau__cicon', null, li);
            svg(ICON.tag, ic, 22);
            var bd = el('div', 'blko-fb-lau__cbody', null, li);
            var top = el('div', 'blko-fb-lau__ctop', null, bd);
            el('span', 'blko-fb-lau__ccode', c.code.toUpperCase(), top);
            var cp = el('button', 'blko-fb-lau__iconbtn', null, top);
            cp.type = 'button';
            cp.setAttribute('aria-label', d0.copyLabel || 'Copy');
            svg(ICON.copy, cp, 16);
            cp.addEventListener('click', function () {
              copyText(c.code, function () {
                cp.textContent = '';
                svg(ICON.check, cp, 16);
                cp.setAttribute('aria-label', d0.copiedLabel || 'Copied');
              });
            });
            if (c.title) el('strong', 'blko-fb-lau__ctitle', c.title, bd);
            if (c.description) el('small', 'blko-fb-lau__cdesc', c.description, bd);
            if (c.status === 'available') {
              var ap = el('button', 'blko-fb-lau__sbtn blko-fb-lau__sbtn--main', d0.applyCouponLabel || 'Apply coupon now', bd);
              ap.type = 'button';
              ap.addEventListener('click', function () { applyCode(c.code, ap); });
            } else {
              el('small', 'blko-fb-lau__status', c.status === 'expired' ? (d0.expiredLabel || 'Expired') : (d0.usedLabel || 'Used'), bd);
            }
          });
        };
        tabs(page, [['available', d0.availableLabel || 'Available'], ['unavailable', d0.unavailableLabel || 'Unavailable']], 'rewards', fill);
        page.appendChild(ul);
        fill();
      };
      var orderState = function (o) {
        if (o.cancelled) return 'cancelled';
        if (o.fulfillment_status === 'fulfilled') return 'delivered';
        if (o.fulfillment_status === 'partial') return 'partial';
        return 'processing';
      };
      var renderOrders = function (page) {
        if (!signedIn) { prompt(page, d0.ordersSigninText || 'Sign in to see your orders.'); return; }
        var all = readOrders();
        var ul = el('ul', 'blko-fb-lau__list', null, null);
        var names = { delivered: d0.deliveredLabel || 'Delivered', partial: d0.partialLabel || 'Partial', cancelled: d0.cancelledLabel || 'Cancelled', processing: d0.processingLabel || 'Processing' };
        var fill = function () {
          ul.textContent = '';
          var shown = all.filter(function (o) { return seg.orders === 'all' || orderState(o) === seg.orders; });
          if (!shown.length) { el('li', 'blko-fb-lau__empty', d0.noOrdersLabel || 'No orders yet.', ul); return; }
          shown.forEach(function (o) {
            var st = orderState(o);
            var li = el('li', null, null, ul);
            var a = el('a', 'blko-fb-lau__card blko-fb-lau__order', null, li);
            if (o.order_status_url) a.href = o.order_status_url;
            var top = el('div', 'blko-fb-lau__otop', null, a);
            el('strong', null, (d0.orderPrefix || 'Order') + ' ' + (o.name || ''), top);
            el('span', 'blko-fb-lau__badge2 blko-fb-lau__badge2--' + st, names[st], top);
            el('small', null, o.created_at || '', a);
            el('small', null, tpl(d0.itemsLabel || '%n items', num(o.item_count)), a);
            el('strong', 'blko-fb-lau__total', o.total_price || '', a);
          });
        };
        tabs(page, [['all', d0.allLabel || 'All'], ['delivered', names.delivered], ['partial', names.partial], ['cancelled', names.cancelled]], 'orders', fill);
        page.appendChild(ul);
        fill();
      };
      var renderProfile = function (page) {
        if (!signedIn) { prompt(page, d0.profileSigninText || 'Sign in to see your profile.'); return; }
        var top = el('div', 'blko-fb-lau__ptop', null, page);
        avatar(top, true);
        el('h3', 'blko-fb-lau__pname', d0.customerName || '', top);
        if (d0.customerEmail) el('p', 'blko-fb-lau__pmail', d0.customerEmail, top);
        var va = el('a', 'blko-fb-lau__pill blko-fb-lau__pill--ghost', d0.viewAccountLabel || 'View account', top);
        va.href = d0.accountUrl || '/account';
        var st = el('div', 'blko-fb-lau__stats', null, page);
        var cell = function (v, l) {
          var c = el('div', null, null, st);
          el('strong', null, v, c);
          el('small', null, l, c);
        };
        var c = data && data.customer;
        cell(c ? String(num(c.points)) : '-', pts);
        cell((c && c.tier) || d0.memberLabel || 'Member', d0.tierLabel || 'Tier');
        cell(String(num(d0.ordersCount)), d0.ordersStatLabel || 'Orders');
        if (d0.customerPhone) {
          el('h4', 'blko-fb-lau__sh', d0.accountInfoLabel || 'Account info', page);
          var ul = el('ul', 'blko-fb-lau__card blko-fb-lau__info', null, page);
          var li = el('li', null, null, ul);
          svg(ICON.phone, li, 20);
          var tx = el('span', 'blko-fb-lau__ctext', null, li);
          el('small', null, d0.phoneLabel || 'Phone', tx);
          el('strong', null, d0.customerPhone, tx);
        }
      };
      var render = function (key) {
        var page = pages[key];
        if (!page || key === 'home') return;
        page.textContent = '';
        if (key === 'rewards') {
          if (!signedIn) prompt(page, d0.rewardsSigninText || 'Sign in to see your coupons.');
          else renderRewards(page);
        } else if (key === 'orders') renderOrders(page);
        else renderProfile(page);
      };
      var headings = function (key) {
        if (key === 'rewards') return d0.rewardsHeading || 'My coupons';
        if (key === 'orders') return d0.ordersHeading || 'Orders';
        return d0.profileHeading || 'Profile';
      };
      var setTab = function (key, focusBack) {
        tab = key;
        Array.prototype.forEach.call(tabBtns, function (b) {
          if (b.getAttribute('data-tab') === key) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
        });
        Object.keys(pages).forEach(function (k) { pages[k].hidden = k !== key; });
        subhead.hidden = key === 'home';
        if (key !== 'home') { subtitle.textContent = headings(key); render(key); }
        body.scrollTop = 0;
        if (key !== 'home' && focusBack) backBtn.focus();
      };
      var paint = function (d) {
        if (!d) return;
        if (signedIn && d.customer) {
          badge.textContent = String(num(d.customer.points));
          badge.hidden = false;
        }
        paintAccount();
        renderLists();
        if (tab !== 'home') render(tab);
      };
      var load = function () {
        if (loaded) return;
        loaded = true;
        loadLoyalty(d0.endpoint).then(function (d) { data = d; paint(d); });
      };
      /* keep clear of the cookie banner (fixed, bottom-left, full width) */
      var cookie = document.querySelector('blko-soda-cookie');
      var lift = function () {
        var h = cookie && !cookie.hidden && cookie.offsetHeight ? cookie.offsetHeight + 16 : 0;
        root.style.setProperty('--lau-lift', h + 'px');
      };
      if (cookie) {
        lift();
        if (window.ResizeObserver) new ResizeObserver(lift).observe(cookie);
        new MutationObserver(lift).observe(cookie, { attributes: true, attributeFilter: ['hidden'] });
      }
      var isOpen = function () { return btn.getAttribute('aria-expanded') === 'true'; };
      var open = function () {
        clearTimeout(closeTimer);
        panel.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(function () { root.classList.add('is-open'); });
        load();
        panel.focus();
      };
      var close = function (restore) {
        btn.setAttribute('aria-expanded', 'false');
        root.classList.remove('is-open');
        closeTimer = setTimeout(function () { panel.hidden = true; if (tab !== 'home') setTab('home'); }, 260);
        if (restore) btn.focus();
      };
      Array.prototype.forEach.call(tabBtns, function (b) {
        b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
      });
      btn.addEventListener('click', function () { if (isOpen()) close(true); else open(); });
      root.querySelector('[data-close]').addEventListener('click', function () { close(true); });
      backBtn.addEventListener('click', function () { setTab('home'); panel.focus(); });
      root.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close(true); }
      });
      document.addEventListener('click', function (e) {
        if (isOpen() && !root.contains(e.target)) close(false);
      });
      paintAccount();
      setTab('home');
      if (signedIn) {
        var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1500); };
        idle(function () { load(); });
      }
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });
})();
