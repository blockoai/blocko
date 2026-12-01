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
    var cols = root.dataset.collectionIds || '';
    var key = url + '|' + pid + '|' + handle + '|' + cols;
    if (!cache[key]) {
      cache[key] = fetch(url + '?product_id=' + encodeURIComponent(pid) + (handle ? '&handle=' + encodeURIComponent(handle) : '') + (cols ? '&collection_ids=' + encodeURIComponent(cols) : ''), { headers: { Accept: 'application/json' } })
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
  /* Add through the theme cart element; on failure the button shows the error for a moment, then repaint() restores the live label. */
  var addToCart = function (items, code, btn, repaint) {
    var cart = document.querySelector('blko-soda-cart');
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    var p;
    try { p = cart && cart.add ? cart.add(items, code) : Promise.reject(new Error('Cart is not ready')); }
    catch (e) { p = Promise.reject(e); }
    var restore = function () { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } };
    return p.then(function () { restore(); if (repaint) repaint(); return true; }, function (err) {
      restore();
      if (!btn) return false;
      btn.textContent = (err && err.message) || 'Could not add to cart';
      setTimeout(function () { if (repaint) repaint(); }, 3500);
      return false;
    });
  };
  /* First offer passing test(offer), looking through the given products [{id, handle}] in order (the proxy filters offers per product).
     any is true when the proxy returned at least one offer for any of them. */
  var findOffer = function (root, refs, test) {
    var any = false;
    var go = function (i) {
      if (i >= refs.length) return Promise.resolve({ offer: null, any: any });
      var probe = { dataset: { endpoint: root.dataset.endpoint, productId: refs[i].id || '', productHandle: refs[i].handle || '' } };
      return loadOffers(probe).then(function (offers) {
        if (offers.length) any = true;
        var hit = offers.filter(test)[0];
        return hit ? { offer: hit, any: true } : go(i + 1);
      });
    };
    return go(0);
  };
  var pageRef = function (root) { return { id: root.dataset.productId, handle: root.dataset.productHandle }; };
  var itemRef = function (li) { return { id: li.dataset.productId, handle: li.dataset.handle }; };
  var asList = function (nodes) { return Array.prototype.slice.call(nodes); };

  /* AOV.ai offer types v3 (fbt, upsell, bundle-builder, product-fixed-bundle). Offered products may miss title/price/image: filled from /products/<handle>.js. */
  var tail = function (v) { return String(v == null ? '' : v).split('/').pop(); };
  var prodCache = {};
  var getProd = function (handle) {
    if (!handle) return Promise.resolve(null);
    if (!prodCache[handle]) {
      prodCache[handle] = fetch('/products/' + encodeURIComponent(handle) + '.js', { headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return prodCache[handle];
  };
  /* Offer products -> [{id (variant), handle, title, price (cents), image, quantity}] */
  var fillProducts = function (list) {
    return Promise.all((list || []).map(function (p) {
      return getProd(p.handle).then(function (d) {
        var vid = tail(p.variantId);
        var v = d && (d.variants || []).filter(function (x) { return String(x.id) === vid; })[0];
        if (d && !v) v = (d.variants || []).filter(function (x) { return x.available; })[0] || (d.variants || [])[0];
        var price = v ? num(v.price) : Math.round(num(p.price) * 100);
        var img = (v && v.featured_image && v.featured_image.src) || (d && d.featured_image) || p.image || '';
        return { id: v ? num(v.id) : num(vid), handle: p.handle, title: (d && d.title) || p.title || p.handle, price: price, image: img, quantity: num(p.quantity) || 1 };
      });
    })).then(function (rows) { return rows.filter(function (r) { return r.id; }); });
  };
  var amountOff = function (row, cents) {
    var t = tierOff(row);
    /* Shopify discount functions round the percentage amount down (3599 x 20% = 719.8 -> 719), so the shown price matches the cart */
    return Math.max(0, Math.min(cents, t.pct ? Math.floor(cents * t.pct / 100) : t.fixed));
  };
  var offLabel = function (row, cur) {
    var t = tierOff(row);
    return t.pct ? t.pct + '%' : money(t.fixed, cur);
  };
  var nonce = function () {
    var z = Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase();
    while (z.length < 3) z += 'X';
    return z;
  };
  /* The cart.js is the source of truth for applied codes (the update response can say applicable:false while the discount is applied). Resolves true when the code had to be added. */
  var confirmCode = function (code) {
    if (!code) return Promise.resolve(false);
    return fetch('/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
      var codes = (c.discount_codes || []).map(function (x) { return x.code; });
      if (codes.indexOf(code) >= 0) return false;
      codes.push(code);
      return fetch('/cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ discount: codes.join(',') }) }).then(function () { return true; });
    }).catch(function () { return false; });
  };
  var reopenCart = function () {
    var o = document.querySelector('[data-cart-open]');
    if (o) o.click();
  };
  var thumb = function (src, cls, parent) {
    var wrap = el('span', cls, null, parent);
    if (src) { var i = el('img', null, null, wrap); i.src = src; i.alt = ''; i.loading = 'lazy'; }
    return wrap;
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
        var t = total(c);
        var was = unit * q;
        sum.textContent = q + ' × ' + money(Math.round(t / q), cur) + ' = ' + money(t, cur) + (was > t ? ' (' + money(was - t, cur) + ' off)' : '');
        btn.textContent = addWord + ' · ' + money(t, cur);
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
          el('span', 'blko-fb-qb__save', off.pct > 0 ? saveWord + ' ' + off.pct + '%' : off.fixed > 0 ? saveWord + ' ' + money(off.fixed, cur) : ' ', card);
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
        addToCart([item], code, btn, paint);
      });
    }
  });

  /* 2. Frequently bought together. On an AOV bundle parent product the block renders without the current item (data-parent). */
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
      var fbt = null; /* AOV.ai fbt offer whose trigger is this product */
      var btn = root.querySelector('[data-add]');
      var was = root.querySelector('[data-was]');
      var tot = root.querySelector('[data-total]');
      var save = root.querySelector('[data-save]');
      var items = asList(root.querySelectorAll('[data-item]'));
      if (root.hasAttribute('data-parent') && items.length < 2) {
        var sec = root.closest('section') || root;
        sec.hidden = true; sec.style.display = 'none';
        return;
      }
      var selected = function () {
        return items.filter(function (li) {
          var c = li.querySelector('[data-check]');
          return c && c.checked;
        });
      };
      var lineList = function (list) {
        return list.map(function (li) { return { id: num(li.dataset.variant), quantity: num(li.dataset.qty) || 1, handle: li.dataset.handle }; });
      };
      /* a connected offer only backs the saving when the ticked products map onto its options */
      var backed = function (list) { return !offer || !!mixAssign(offer, lineList(list)); };
      var saving = function (list, subtotal) {
        if (fbt) return list.length === items.length ? amountOff(fbt, subtotal) : 0; /* the AOV discount needs the trigger and every offered product */
        if (list.length < 2 || !backed(list)) return 0;
        return Math.min(subtotal, Math.floor(subtotal * pct / 100) + fixed);
      };
      var paint = function () {
        var list = selected();
        var subtotal = list.reduce(function (s, li) { return s + num(li.dataset.price); }, 0);
        var off = saving(list, subtotal);
        tot.textContent = money(subtotal - off, cur);
        was.hidden = save.hidden = off <= 0;
        was.textContent = off > 0 ? money(subtotal, cur) : '';
        save.textContent = off > 0 ? saveWord + ' ' + money(off, cur) : '';
        btn.textContent = addWord.replace('{n}', String(list.length));
        btn.disabled = list.length === 0;
      };
      root.addEventListener('change', paint);
      paint();

      /* A mix & match offer whose options map 1:1 onto the displayed products. It is usually attached to the page product (the bundle parent), so try that first. */
      var startMix = function () {
      var refs = [pageRef(root)].concat(items.map(itemRef));
      findOffer(root, refs, function (o) { return /mix/i.test(o.type || '') && mixAssign(o, lineList(items)); }).then(function (found) {
        offer = found.offer;
        if (offer) {
          showNote(root, true);
          var best = offerOff(offer);
          pct = best.pct; fixed = best.fixed;
        } else {
          showNote(root, false);
          /* offers exist but none fits these products: do not promise a saving */
          if (found.any) { pct = 0; fixed = 0; }
        }
        paint();
      });
      };

      /* An AOV fbt offer triggered by this product replaces the child items with the offer's products. */
      if (!root.hasAttribute('data-parent')) {
        loadOffers(root).then(function (offers) {
          var pid = String(root.dataset.productId || '');
          var hit = offers.filter(function (o) {
            return o.type === 'fbt' && (o.products || []).length && (!(o.triggerProductIds || []).length || o.triggerProductIds.map(tail).indexOf(pid) >= 0);
          })[0];
          if (!hit) return null;
          return fillProducts(hit.products).then(function (rows) {
            if (!rows.length) return null;
            var ul = root.querySelector('.blko-fb-fbt__list');
            items.forEach(function (li) { if (!li.hasAttribute('data-main') && li.parentNode) li.parentNode.removeChild(li); });
            rows.forEach(function (r) {
              var li = el('li', 'blko-fb-fbt__item', null, ul);
              li.setAttribute('data-item', '');
              li.dataset.variant = r.id; li.dataset.handle = r.handle; li.dataset.price = r.price;
              var lab = el('label', 'blko-fb-fbt__card', null, li);
              var c = el('input', null, null, lab);
              c.type = 'checkbox'; c.checked = true; c.setAttribute('data-check', ''); c.setAttribute('aria-label', r.title);
              thumb(r.image, 'blko-fb-fbt__img', lab);
              el('span', 'blko-fb-fbt__name', r.title, lab);
              el('span', 'blko-fb-fbt__price', money(r.price, cur), lab);
            });
            items = asList(root.querySelectorAll('[data-item]'));
            fbt = hit;
            showNote(root, true);
            paint();
            return hit;
          });
        }).then(function (done) {
          if (!done) startMix();
        });
      } else { startMix(); }

      btn.addEventListener('click', function () {
        var list = selected();
        if (!list.length) return;
        var lines = lineList(list);
        if (fbt && list.length === items.length) {
          var gk = nonce() + Date.now().toString(36);
          lines.forEach(function (l) {
            var meta = { offerId: fbt.id, groupKey: gk, minQty: items.length };
            if (l.handle === root.dataset.productHandle) meta.isTrigger = true;
            delete l.handle;
            l.properties = { _aov_bundles: JSON.stringify(meta) };
          });
          addToCart(lines, fbt.code || null, btn, paint).then(function (ok) { if (ok) confirmCode(fbt.code).then(function (u) { if (u) reopenCart(); }); });
          return;
        }
        var code = list.length >= 2 ? decorate(offer, lines, 'bundle-deal') : decorate(null, lines, 'bundle-deal');
        addToCart(lines, code, btn, paint);
      });
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });

  /* 3. Build a box: +/- per product, goals from the AOV.ai mix & match offer (one pick per option), plain prices otherwise. */
  define('blko-fizz-build-box', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var cur = root.dataset.currency;
      var unitWord = root.dataset.unit || 'cans';
      var MAX = 48;
      var items = asList(root.querySelectorAll('[data-item]'));
      var goalsBox = root.querySelector('[data-goals]');
      var msg = root.querySelector('[data-msg]');
      var track = root.querySelector('[role=progressbar]');
      var fill = root.querySelector('[data-fill]');
      var nEl = root.querySelector('[data-n]');
      var was = root.querySelector('[data-was]');
      var totEl = root.querySelector('[data-total]');
      var btn = root.querySelector('[data-add]');
      var offer = null;
      var goal = null; /* { qty, pct, fixed } only when an AOV offer backs it */
      var counts = items.map(function () { return 0; });
      var fmt = function (tpl, vals) {
        return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return vals[k] != null ? vals[k] : m; });
      };
      var offText = function () { return goal.pct > 0 ? goal.pct + '%' : money(goal.fixed, cur); };
      var units = function () {
        var out = [];
        items.forEach(function (li, i) { for (var k = 0; k < counts[i]; k++) out.push({ id: num(li.dataset.variant), quantity: 1, handle: li.dataset.handle }); });
        return out;
      };
      var count = function () { return counts.reduce(function (s, c) { return s + c; }, 0); };
      var isBacked = function (n) { return !!(goal && offer && n === goal.qty && mixAssign(offer, units())); };
      var paint = function () {
        var n = count();
        var subtotal = items.reduce(function (s, li, i) { return s + num(li.dataset.price) * counts[i]; }, 0);
        var backed = isBacked(n);
        var off = backed ? Math.min(subtotal, Math.floor(subtotal * goal.pct / 100) + goal.fixed) : 0;
        items.forEach(function (li, i) {
          var out = li.querySelector('[data-count]');
          if (out) out.textContent = String(counts[i]);
          var minus = li.querySelector('[data-minus]');
          var plus = li.querySelector('[data-plus]');
          if (minus) minus.disabled = counts[i] <= 0;
          if (plus) plus.disabled = n >= MAX;
          li.classList.toggle('is-picked', counts[i] > 0);
        });
        if (goalsBox) goalsBox.querySelectorAll('[data-goal]').forEach(function (g) { g.classList.toggle('is-reached', n === num(g.dataset.qty)); });
        if (nEl) nEl.textContent = String(n);
        totEl.textContent = money(subtotal - off, cur);
        was.hidden = off <= 0;
        was.textContent = off > 0 ? money(subtotal, cur) : '';
        btn.disabled = n === 0;
        btn.textContent = root.dataset.addLabel || 'Add box to cart';
        if (!goal) {
          msg.textContent = fmt(root.dataset.plainText || 'Pick your {unit}', { unit: unitWord, n: n });
          track.hidden = true;
          return;
        }
        track.hidden = false;
        var tpl;
        if (n === 0) tpl = root.dataset.startText;
        else if (n < goal.qty) tpl = root.dataset.progressText;
        else if (n === goal.qty) tpl = root.dataset.unlockedText;
        else tpl = root.dataset.exactText || 'Pick exactly {n} {unit} to save {off}';
        msg.textContent = fmt(tpl, { n: n < goal.qty ? goal.qty - n : goal.qty, unit: unitWord, off: offText() });
        var w = Math.min(100, Math.round(n * 100 / goal.qty));
        fill.style.width = w + '%';
        track.setAttribute('aria-valuenow', String(w));
      };

      items.forEach(function (li, i) {
        var minus = li.querySelector('[data-minus]');
        var plus = li.querySelector('[data-plus]');
        if (plus) plus.addEventListener('click', function () { if (count() < MAX) { counts[i]++; paint(); } });
        if (minus) minus.addEventListener('click', function () { if (counts[i] > 0) { counts[i]--; paint(); } });
      });

      btn.addEventListener('click', function () {
        var n = count();
        if (!n) return;
        var lines;
        var code = null;
        if (isBacked(n)) {
          lines = units();
          code = decorate(offer, lines, 'build-box');
        } else {
          lines = [];
          items.forEach(function (li, i) { if (counts[i] > 0) lines.push({ id: num(li.dataset.variant), quantity: counts[i], properties: { _bundle: 'build-box' } }); });
        }
        addToCart(lines, code, btn, paint).then(function (ok) {
          if (ok) { counts = counts.map(function () { return 0; }); paint(); }
        });
      });

      /* The static goal blocks are display only: drop them until an AOV.ai mix & match offer backs a goal. */
      if (goalsBox) goalsBox.hidden = true;
      paint();
      findOffer(root, [pageRef(root)], function (o) { return /mix/i.test(o.type || '') && (o.options || []).length; }).then(function (found) {
        offer = found.offer;
        if (!offer) { showNote(root, false); return; }
        showNote(root, true);
        var best = offerOff(offer);
        if (best.pct > 0 || best.fixed > 0) {
          goal = { qty: offer.options.length, pct: best.pct, fixed: best.fixed };
          if (goalsBox) {
            goalsBox.textContent = '';
            var g = el('li', 'blko-fb-bb__goal', null, goalsBox);
            g.dataset.goal = ''; g.dataset.qty = String(goal.qty);
            el('b', null, String(goal.qty), g);
            el('span', null, ' ' + (root.dataset.saveLabel || 'Save') + ' ' + offText(), g);
            goalsBox.hidden = false;
          }
        }
        paint();
      });
    }
  });

  /* 4. Limited time bundle deal: the displayed products, one price, one Add bundle. */
  define('blko-fizz-bundle-deal', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var cur = root.dataset.currency;
      var pct = num(root.dataset.discount);
      var fixed = 0;
      var saveWord = root.dataset.saveLabel || 'Save';
      var addWord = root.dataset.addLabel || 'Add bundle';
      var items = asList(root.querySelectorAll('[data-item]'));
      var btn = root.querySelector('[data-add]');
      var was = root.querySelector('[data-was]');
      var tot = root.querySelector('[data-total]');
      var save = root.querySelector('[data-save]');
      var offer = null;

      /* countdown: only while the end date is set and still ahead */
      var timer = root.querySelector('[data-timer]');
      var badge = root.querySelector('.blko-fb-deal__badge');
      var end = Date.parse(root.dataset.end || '');
      var two = function (n) { return (n < 10 ? '0' : '') + n; };
      var hideTimer = function () { if (timer) timer.hidden = true; if (badge) badge.hidden = true; };
      if (timer) {
        var tick = function () {
          var left = Math.floor((end - Date.now()) / 1000);
          if (!end || left <= 0) { hideTimer(); return false; }
          timer.querySelector('[data-d]').textContent = two(Math.floor(left / 86400));
          timer.querySelector('[data-h]').textContent = two(Math.floor(left % 86400 / 3600));
          timer.querySelector('[data-m]').textContent = two(Math.floor(left % 3600 / 60));
          timer.querySelector('[data-s]').textContent = two(left % 60);
          return true;
        };
        timer.hidden = true;
        if (end && end > Date.now()) {
          tick();
          timer.hidden = false;
          var iv = setInterval(function () { if (!tick()) clearInterval(iv); }, 1000);
        } else hideTimer();
      }

      var lineList = function () {
        return items.map(function (li) { return { id: num(li.dataset.variant), quantity: num(li.dataset.qty) || 1, handle: li.dataset.handle }; });
      };
      var paint = function () {
        var subtotal = items.reduce(function (s, li) { return s + num(li.dataset.price) * (num(li.dataset.qty) || 1); }, 0);
        var off = Math.min(subtotal, Math.floor(subtotal * pct / 100) + fixed);
        tot.textContent = money(subtotal - off, cur);
        was.hidden = save.hidden = off <= 0;
        was.textContent = off > 0 ? money(subtotal, cur) : '';
        save.textContent = off > 0 ? saveWord + ' ' + (pct > 0 ? pct + '%' : money(fixed, cur)) : '';
        btn.textContent = addWord;
        btn.disabled = !items.length || items.some(function (li) { return li.dataset.available === 'false'; });
      };
      paint();

      /* The AOV.ai mix & match offer is attached to the page product (bundle parent) or to one of the displayed products. */
      var refs = [pageRef(root)].concat(items.map(itemRef));
      findOffer(root, refs, function (o) { return /mix/i.test(o.type || '') && mixAssign(o, lineList()); }).then(function (found) {
        offer = found.offer;
        if (offer) {
          showNote(root, true);
          var best = offerOff(offer);
          pct = best.pct; fixed = best.fixed;
        } else {
          showNote(root, false);
          if (found.any) { pct = 0; fixed = 0; }
        }
        paint();
      });

      btn.addEventListener('click', function () {
        if (!items.length) return;
        var lines = lineList();
        var code = decorate(offer, lines, 'bundle-deal');
        addToCart(lines, code, btn, paint);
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
        var applied = false;
        b.disabled = true;
        b.setAttribute('aria-busy', 'true');
        fetch(root0 + 'cart.js', { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (c) {
            var codes = (c.discount_codes || []).map(function (x) { return x.code; });
            if (codes.indexOf(code) < 0) codes.push(code);
            return fetch(root0 + 'cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ discount: codes.join(',') }) });
          })
          .then(function (r) { if (!r.ok) throw new Error('cart'); return r.json(); })
          .then(function (c) {
            /* Shopify keeps a code it cannot use (e.g. it does not combine with another discount) but marks it not applicable */
            applied = (c.discount_codes || []).some(function (x) { return x.code === code && x.applicable !== false; });
            return fetch(root0 + 'cart?view=drawer', { headers: { Accept: 'text/html' } });
          })
          .then(function (r) { return r.text(); })
          .then(function (html) {
            /* same drawer refresh as blko-soda-cart */
            var next = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-drawer-content]');
            var cur = document.querySelector('[data-cart-drawer] [data-drawer-content]');
            if (next && cur) cur.replaceWith(next);
            var n = next ? Number(next.dataset.count) || 0 : 0;
            document.querySelectorAll('[data-cart-count]').forEach(function (c) { c.textContent = n; c.hidden = n === 0; });
            b.removeAttribute('aria-busy');
            if (applied) {
              b.textContent = d0.appliedLabel || 'Applied to cart';
            } else {
              b.disabled = false;
              b.textContent = d0.notApplicableLabel || "Can't be used with your current cart";
            }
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
              setPoints(left);
              /* the redeem list re-renders on the new balance; show the new code where Joy does, under My coupons */
              setTab('rewards', true);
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
      /* a link ending in #rewards opens the panel (used by docs and emails) */
      if (location.hash === '#rewards') setTimeout(function () { if (!isOpen()) btn.click(); }, 300);
      if (signedIn) {
        var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1500); };
        idle(function () { load(); });
      }
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });

  /* AOV.ai Free Gift & BXGY, cart drawer. <blko-soda-gift> sits inside [data-drawer-content], so it reconnects after every drawer refresh.
     On connect it reads /cart.js, works out which campaign gifts the cart has earned, and fixes the cart when it differs:
     add/remove the gift line (property _aovCampId) and merge/drop the campaign code in the cart discount codes.
     AOV's discount Function does not enforce the threshold, so this block does. Only state changes cause writes; a shared flag prevents overlap
     and a failed attempt is not repeated for the same state. Types: gift-with-cart-value (~tca), milestone-reward (~tmr) and buy-x-get-y (~txy).
     buy-x-get-y (BXGY): buy triggerQuantity units of triggerProducts, get floor(units / triggerQuantity) gifts (max maximumGifts, default 1). AOV's Function does not enforce the trigger, so this does. */
  var giftBusy = false;
  var giftFailed = {};
  var giftParse = function (node) {
    if (!node) return null;
    try {
      var v = JSON.parse(node.textContent);
      if (typeof v === 'string') v = JSON.parse(v);
      return v;
    } catch (e) { return null; }
  };
  var giftCodes = { 'gift-with-cart-value': 'ca', 'milestone-reward': 'mr', 'buy-x-get-y': 'xy' };
  var giftTail = function (v) { return String(v == null ? '' : v).split('/').pop(); };
  /* Active campaigns as { id, code, type, discountId, tiers: [{ threshold (cents), gifts: [{ handle, qty }] }] }. */
  var giftCampaigns = function (list) {
    var now = Date.now();
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (c) {
      if (!c || c.status !== 'active' || !giftCodes[c.type] || !c.id) return;
      if (c.startDate && new Date(c.startDate).getTime() > now) return;
      if (c.endDate && new Date(c.endDate).getTime() < now) return;
      var did = String(c.discountCodeAppId || '').split('/').pop();
      var gifts = function (src) {
        return (src || []).map(function (g) { return { handle: g.handle, qty: num(g.quantity) || 1, variants: g.variants || [] }; }).filter(function (g) { return g.handle; });
      };
      var tiers = [];
      var bx = null;
      if (c.type === 'buy-x-get-y') {
        /* buy-x-get-y: only product triggers are matched (collection triggers need data the cart lines do not carry) */
        var ids = (c.triggerProducts || []).map(function (t) { return giftTail(t && t.id); }).filter(Boolean);
        var tq = Math.floor(num(c.triggerQuantity));
        if (!ids.length || tq < 1) return;
        bx = { ids: ids, qty: tq, max: Math.max(1, Math.floor(num(c.maximumGifts)) || 1) };
        tiers.push({ threshold: 1, gifts: gifts(c.giftProducts) });
      } else if (c.type === 'gift-with-cart-value') {
        tiers.push({ threshold: Math.round(num(c.minimumTriggerValue) * 100), gifts: gifts(c.giftProducts) });
      } else {
        (c.discountInformation || []).forEach(function (t) {
          var g = gifts(t.giftProducts && t.giftProducts.length ? t.giftProducts : c.giftProducts);
          if (g.length && num(t.triggerValue) > 0) tiers.push({ threshold: Math.round(num(t.triggerValue) * 100), gifts: g });
        });
        tiers.sort(function (a, b) { return a.threshold - b.threshold; });
      }
      tiers = tiers.filter(function (t) { return t.gifts.length && t.threshold > 0; });
      if (tiers.length && did) out.push({ id: c.id, code: c.code, type: c.type, discountId: did, tiers: tiers, bx: bx });
    });
    return out;
  };
  define('blko-soda-gift', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var base = (root.dataset.root || '/').replace(/\/$/, '');
      var campaigns = giftCampaigns(giftParse(root.querySelector('[data-gift-campaigns]')));
      var known = giftParse(root.querySelector('[data-gift-products]')) || {};
      var ui = root.querySelector('[data-gift-ui]');
      if (!campaigns.length || !ui) return;
      var post = function (url, body) {
        return fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
          .then(function (r) { return r.json(); });
      };
      /* gift product data: Liquid map first, then /products/<handle>.js */
      var product = function (handle) {
        if (known[handle]) return Promise.resolve(known[handle]);
        return fetch(base + '/products/' + encodeURIComponent(handle) + '.js', { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (p) {
            if (!p) return null;
            var v = (p.variants || []).filter(function (x) { return x.available; })[0] || (p.variants || [])[0];
            known[handle] = { title: p.title, image: p.featured_image || '', variant: v ? v.id : 0, available: !!(v && v.available) };
            return known[handle];
          }).catch(function () { return null; });
      };
      /* same as blko-soda-cart refresh(): swap the re-rendered drawer content */
      var repaint = function () {
        return fetch(base + '/cart?view=drawer', { headers: { Accept: 'text/html' } })
          .then(function (r) { return r.text(); }).then(function (html) {
            var next = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-drawer-content]');
            var cur = document.querySelector('[data-cart-drawer] [data-drawer-content]');
            if (!next || !cur) return;
            cur.replaceWith(next);
            document.querySelectorAll('[data-cart-count]').forEach(function (c) { var n = Number(next.dataset.count) || 0; c.textContent = n; c.hidden = n === 0; });
          });
      };
      var campId = function (line) { return String((line.properties && line.properties._aovCampId) || ''); };
      var tries = 0;
      var run = function () {
        /* the drawer repaint reconnects this element while the previous pass is still finishing: wait, then paint */
        if (giftBusy) { if (tries++ < 25) setTimeout(run, 80); return; }
        giftBusy = true;
        var cart;
        fetch(base + '/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
          cart = c;
          var wanted = [];
          campaigns.forEach(function (camp) { camp.tiers.forEach(function (t) { t.gifts.forEach(function (g) { if (!known[g.handle]) wanted.push(g.handle); }); }); });
          return Promise.all(wanted.map(product));
        }).then(function () {
          var lines = cart.items || [];
          var isGift = function (l) { return campId(l).indexOf('~') > 0; };
          var subtotal = lines.reduce(function (s, l) { return isGift(l) ? s : s + num(l.original_line_price); }, 0);
          /* what the cart has earned, per campaign: highest reached tier, first gift of it */
          var want = [];
          var next = null;
          var bxRows = [];
          campaigns.forEach(function (camp) {
            if (camp.bx) {
              /* buy-x-get-y: qualifying units = trigger product lines (gift lines excluded) */
              var q = 0;
              var tname = '';
              lines.forEach(function (l) {
                if (isGift(l) || camp.bx.ids.indexOf(String(l.product_id)) < 0) return;
                q += l.quantity;
                if (!tname) tname = l.product_title;
              });
              var gx = camp.tiers[0].gifts[0];
              var px = known[gx.handle];
              var n = Math.min(Math.floor(q / camp.bx.qty), camp.bx.max);
              if (n > 0 && px && px.variant && px.available) {
                want.push({ camp: camp, key: camp.id + '~t' + giftCodes[camp.type] + '~d' + camp.discountId, variant: Number(px.variant), qty: n * gx.qty, handle: gx.handle });
                bxRows.push({ done: true, handle: gx.handle });
              } else if (q > 0 && px) {
                bxRows.push({ done: false, handle: gx.handle, left: camp.bx.qty - q, trigger: tname, pct: Math.round(q * 100 / camp.bx.qty) });
              }
              return;
            }
            var reached = null;
            camp.tiers.forEach(function (t) { if (subtotal >= t.threshold) reached = t; else if (!next || t.threshold - subtotal < next.left) next = { left: t.threshold - subtotal, camp: camp, tier: t }; });
            if (!reached) return;
            var g = reached.gifts[0];
            var p = known[g.handle];
            if (!p || !p.variant || !p.available) return;
            var key = camp.id + '~t' + giftCodes[camp.type] + '~d' + camp.discountId;
            want.push({ camp: camp, key: key, variant: Number(p.variant), qty: g.qty, handle: g.handle });
          });
          var known_ids = campaigns.map(function (c) { return c.id; });
          var ops = [];
          var have = {};
          lines.forEach(function (l) {
            var cid = campId(l).split('~')[0];
            if (known_ids.indexOf(cid) < 0) return;
            var w = want.filter(function (x) { return x.key === campId(l) && x.variant === l.variant_id; })[0];
            if (!w) { ops.push({ id: l.key, quantity: 0 }); return; }
            if (have[w.key]) { ops.push({ id: l.key, quantity: 0 }); return; }
            have[w.key] = true;
            if (l.quantity !== w.qty) ops.push({ id: l.key, quantity: w.qty });
          });
          var adds = want.filter(function (w) { return !have[w.key]; });
          var allCodes = campaigns.map(function (c) { return c.code; }).filter(Boolean);
          var codes = (cart.discount_codes || []).map(function (d) { return d.code; });
          var target = codes.filter(function (c) { return allCodes.indexOf(c) < 0; });
          want.forEach(function (w) { if (w.camp.code && target.indexOf(w.camp.code) < 0) target.push(w.camp.code); });
          var codesChanged = target.slice().sort().join(',') !== codes.slice().sort().join(',');
          var sig = [ops.map(function (o) { return o.id + ':' + o.quantity; }).join('|'), adds.map(function (a) { return a.key + a.variant; }).join('|'), codesChanged ? target.join(',') : ''].join('#');
          paint(subtotal, next, want.filter(function (w) { return !w.camp.bx; }), bxRows);
          if (sig === '##' || giftFailed[sig]) return null;
          var chain = Promise.resolve();
          ops.forEach(function (o) { chain = chain.then(function () { return post('/cart/change.js', o); }); });
          if (adds.length) {
            chain = chain.then(function () {
              return post('/cart/add.js', { items: adds.map(function (a) { return { id: a.variant, quantity: a.qty, properties: { _aovCampId: a.key } }; }) })
                .then(function (res) { if (res && res.status && res.status >= 400) throw new Error(res.description || res.message || 'gift'); });
            });
          }
          if (codesChanged || adds.length) {
            chain = chain.then(function () {
              /* merge into the codes the cart holds now: the add above may have changed them */
              return fetch(base + '/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c2) {
                var cur = (c2.discount_codes || []).map(function (d) { return d.code; }).filter(function (c) { return allCodes.indexOf(c) < 0; });
                want.forEach(function (w) { if (w.camp.code && cur.indexOf(w.camp.code) < 0) cur.push(w.camp.code); });
                return post('/cart/update.js', { discount: cur.join(',') });
              });
            });
          }
          return chain.then(repaint).catch(function () { giftFailed[sig] = true; });
        }).then(function () { giftBusy = false; }, function () { giftBusy = false; });
      };
      var fmt = function (cents) { return money(cents, root.dataset.currency); };
      var paint = function (subtotal, next, want, bxRows) {
        var title = function (handle) { return known[handle] ? known[handle].title : ''; };
        var row = function (handle, text, pct) {
          var r = el('div', 'blko-soda-gift__row', null, ui);
          if (known[handle] && known[handle].image) {
            var img = el('img', 'blko-soda-gift__img', null, r);
            img.src = known[handle].image; img.alt = ''; img.width = 40; img.height = 40;
          }
          var body = el('div', 'blko-soda-gift__body', null, r);
          el('p', 'blko-soda-gift__text', text, body);
          var track = el('div', 'blko-soda-gift__track', null, body);
          var bar = el('span', null, null, track);
          bar.style.width = pct + '%';
        };
        ui.textContent = '';
        var shown = next ? { left: next.left, g: next.tier.gifts[0], pct: Math.min(100, Math.round(subtotal * 100 / next.tier.threshold)) } : null;
        if (shown || want.length) {
          var handle = shown ? shown.g.handle : want[want.length - 1].handle;
          var text = shown ? root.dataset.away.replace('[amount]', fmt(shown.left)) : root.dataset.done;
          row(handle, text.replace('[gift]', title(handle) || 'gift'), shown ? shown.pct : 100);
        }
        /* buy-x-get-y: one compact bar, the campaign closest to done wins */
        var open = bxRows.filter(function (b) { return !b.done; }).sort(function (a, b) { return a.left - b.left; })[0];
        var bx = open || bxRows[0];
        if (bx) {
          var tpl = (bx.done ? root.dataset.bxgyDone : root.dataset.bxgyAway) || '';
          row(bx.handle, tpl.replace('[count]', bx.left).replace('[trigger]', bx.trigger || '').replace('[gift]', title(bx.handle) || 'gift'), bx.done ? 100 : bx.pct);
        }
        root.hidden = !ui.firstChild;
      };
      run();
    }
  });

  /* AOV.ai Pre-Order, product page. <blko-soda-preorder> sits inside the product form (next to the buy button). When the selected variant is a
     pre-order (variant has the pre-order selling plan and, in "out_of_stock" mode, is out of stock but still sellable), it renames the add button,
     shows the badge and delivery message and enables a hidden selling_plan input. The subscription plan input wins when it is on (one line = one plan). */
  define('blko-soda-preorder', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var form = root.closest('form');
      if (!form) return;
      var data = [];
      try { data = JSON.parse(form.querySelector('[data-variants]').textContent); } catch (e) { return; }
      var btn = form.querySelector('[data-submit]');
      var host = root.closest('blko-soda-product') || document;
      var sticky = host.querySelector('[data-sticky-add]');
      var input = root.querySelector('[data-preorder-plan]');
      var badge = root.querySelector('[data-po-badge]');
      var msg = root.querySelector('[data-po-msg]');
      var always = root.dataset.mode === 'always';
      var set = function (node, text) { if (node && node.textContent !== text) node.textContent = text; };
      var apply = function () {
        var idf = form.querySelector('[name=id]');
        var id = idf ? Number(idf.value) : 0;
        var v = data.filter(function (x) { return x.id === id; })[0];
        var on = !!(v && v.po && v.available && (always || v.oos));
        var sub = form.querySelector('[data-selling-plan]');
        var subOn = !!(sub && !sub.disabled && sub.value);
        var active = on && !subOn;
        if (input) input.disabled = !active;
        root.hidden = !on;
        if (badge) { set(badge, root.dataset.badge); badge.hidden = !(on && root.dataset.badgeOn !== 'false' && root.dataset.badge); }
        if (msg) {
          var d = (root.dataset.delivery || '').replace(/\{\{\s*delivery_date\s*\}\}/g, '').trim();
          set(msg, d);
          msg.hidden = !(on && d);
        }
        if (active && root.dataset.button) {
          if (btn) set(btn, root.dataset.button);
          if (sticky) set(sticky, root.dataset.button);
        }
        if (!active && root.dataset.wasActive === 'true') {
          if (btn && btn.dataset.add && v && v.available) set(btn, btn.dataset.add);
          if (sticky && btn) set(sticky, btn.textContent);
        }
        root.dataset.wasActive = active ? 'true' : 'false';
      };
      form.addEventListener('change', function () { setTimeout(apply, 0); });
      /* the product script rewrites the button text on its own sync; re-assert ours afterwards */
      if (btn && window.MutationObserver) new MutationObserver(function () { apply(); }).observe(btn, { childList: true, characterData: true, subtree: true });
      setTimeout(apply, 0);
      apply();
    }
  });

  /* AOV.ai Product Options, product page. <blko-soda-options> sits inside the product form. It builds the fields from the option set config
     (text, textarea, checkbox, radio, select) and writes form inputs named properties[<option name>] so the add flow sends them with the main line.
     Priced values (addOn > 0) are also listed in hidden _po_sel ("name|label" lines): that property is what makes AOV's cart transform charge the add-on.
     _po_set carries the set id. Required options use native validation, which runs before the form submit handler. */
  define('blko-soda-options', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var form = root.closest('form');
      var ui = root.querySelector('[data-options-ui]');
      var sets = [];
      try {
        sets = JSON.parse(root.querySelector('[data-options-config]').textContent);
        sets = sets.map(function (c) { return typeof c === 'string' ? JSON.parse(c) : c; });
      } catch (e) { return; }
      var set = sets.filter(function (c) { return c && c.options && c.options.length; })[0];
      if (!form || !ui || !set) return;
      var cur = root.dataset.currency;
      var supported = { text: 1, textarea: 1, checkbox: 1, radio: 1, select: 1, dropdown: 1 };
      var opts = set.options.filter(function (o) { return supported[o.type] && (o.name || o.label); });
      if (!opts.length) return;
      /* a value linked to a product variant is charged as its own cart line (works on selling-plan lines too); others via _po_sel */
      var linkedId = function (v) { return v && v.variant && v.variant.id ? Number(String(v.variant.id).split('/').pop()) || 0 : 0; };
      var addOn = function (v) { return linkedId(v) ? num(v.variant.price) : num(v.addOn); };
      var price = function (v) { return addOn(v) > 0 ? ' (+' + money(Math.round(addOn(v) * 100), cur) + ')' : ''; };
      var holders = [];
      if (root.dataset.heading) el('p', 'blko-soda-options__heading', root.dataset.heading, ui);
      var hidden = function (name) {
        var h = document.createElement('input');
        h.type = 'hidden'; h.name = 'properties[' + name + ']'; h.disabled = true;
        ui.appendChild(h);
        return h;
      };
      opts.forEach(function (o, i) {
        var name = o.name || o.label;
        var field = el('div', 'blko-soda-options__field', null, ui);
        var lab = el('label', 'blko-soda-options__label', (o.label || name) + (o.required ? ' *' : ''), field);
        var id = 'blko-po-' + i;
        if (o.type === 'text' || o.type === 'textarea') {
          var t = document.createElement(o.type === 'text' ? 'input' : 'textarea');
          if (o.type === 'text') t.type = 'text';
          t.id = id; t.name = 'properties[' + name + ']'; t.required = !!o.required;
          lab.htmlFor = id;
          field.appendChild(t);
        } else if (o.type === 'select' || o.type === 'dropdown') {
          var sel = el('select', null, null, field);
          sel.id = id; sel.required = !!o.required; lab.htmlFor = id;
          el('option', null, o.required ? '' : '-', sel).value = '';
          (o.values || []).forEach(function (v) { var op = el('option', null, v.label + price(v), sel); op.value = v.label; op.dataset.add = num(v.addOn) > 0 ? '1' : ''; op.dataset.link = linkedId(v) || ''; });
          holders.push({ opt: o, name: name, h: hidden(name), nodes: [sel], single: true });
        } else {
          var group = el('div', 'blko-soda-options__choices', null, field);
          var nodes = [];
          (o.values || []).forEach(function (v, j) {
            var row = el('label', 'blko-soda-options__choice', null, group);
            var inp = document.createElement('input');
            inp.type = o.type; inp.value = v.label; inp.dataset.add = num(v.addOn) > 0 ? '1' : ''; inp.dataset.link = linkedId(v) || '';
            if (o.type === 'radio') { inp.name = 'po_radio_' + i; inp.required = !!o.required; }
            row.appendChild(inp);
            el('span', null, v.label + price(v), row);
            nodes.push(inp);
          });
          holders.push({ opt: o, name: name, h: hidden(name), nodes: nodes, single: o.type === 'radio', group: o.type === 'checkbox' });
        }
        if (o.helpText) el('small', 'blko-soda-options__help', o.helpText, field);
      });
      var sel = hidden('_po_sel');
      var setId = hidden('_po_set');
      setId.value = set.id || ''; setId.disabled = !set.id;
      var sync = function () {
        var pairs = [];
        var linked = [];
        var pick = function (name, value, node) {
          if (node.dataset.link) { var pr = {}; pr[name] = value; pr._po_linked = '1'; linked.push({ id: Number(node.dataset.link), properties: pr }); }
          else if (node.dataset.add) pairs.push(name + '|' + value);
        };
        holders.forEach(function (x) {
          var picked = [];
          x.nodes.forEach(function (n) {
            if (n.tagName === 'SELECT') { if (n.value) { picked.push(n.value); pick(x.name, n.value, n.options[n.selectedIndex]); } }
            else if (n.checked) { picked.push(n.value); pick(x.name, n.value, n); }
          });
          x.h.value = picked.join(', ');
          x.h.disabled = !picked.length;
          /* required checkbox group: native validation needs one control to flag */
          if (x.group && x.opt.required && x.nodes[0]) x.nodes[0].setCustomValidity(picked.length ? '' : 'Choose at least one');
        });
        sel.value = pairs.join('\n');
        sel.disabled = !pairs.length;
        /* read by the product form submit (blko-soda.js): extra add-on lines */
        form.dataset.poLinked = linked.length ? JSON.stringify(linked) : '';
      };
      ui.addEventListener('change', sync);
      sync();
    }
  });

  /* 9. Upsell: "Exclusive upgrade for you". Shows the AOV.ai upsell offer's recommended products with the discounted price. */
  define('blko-fizz-upsell', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var sec = root.closest('section') || root;
      var cur = root.dataset.currency;
      var pid = String(root.dataset.productId || '');
      var addWord = root.dataset.addLabel || '+ Add';
      var savePrefix = root.dataset.saveLabel || 'Save';
      var list = root.querySelector('[data-list]');
      var pill = root.querySelector('[data-pill]');
      var hide = function () { if (!root.hasAttribute('data-design')) sec.hidden = true; };
      if (!pid) { hide(); return; }
      loadOffers(root).then(function (offers) {
        var offer = offers.filter(function (o) {
          return o.type === 'upsell' && (o.products || []).length && (!(o.triggerProductIds || []).length || o.triggerProductIds.map(tail).indexOf(pid) >= 0 || (o.triggerCollectionIds || []).length);
        })[0];
        if (!offer) { hide(); return null; }
        return fillProducts(offer.products).then(function (rows) {
          if (!rows.length) { hide(); return; }
          sec.hidden = false;
          pill.textContent = savePrefix + ' ' + offLabel(offer, cur);
          pill.hidden = false;
          rows.forEach(function (r, i) {
            var off = amountOff(offer, r.price);
            var card = el('li', 'blko-fb-up__card' + (i === 0 ? ' is-first' : ''), null, list);
            thumb(r.image, 'blko-fb-up__img', card);
            var body = el('div', 'blko-fb-up__body', null, card);
            el('p', 'blko-fb-up__name', r.title, body);
            var pr = el('p', 'blko-fb-up__price', null, body);
            el('strong', null, money(r.price - off, cur), pr);
            if (off > 0) el('s', null, money(r.price, cur), pr);
            var btn = el('button', 'blko-fb-btn' + (i === 0 ? '' : ' blko-fb-btn--lime'), addWord, card);
            btn.type = 'button';
            var repaint = function () { btn.textContent = addWord; };
            btn.addEventListener('click', function () {
              addToCart([{ id: r.id, quantity: 1, properties: { _aov_bundles: JSON.stringify({ offerId: offer.id, isUpsell: true }) } }], offer.code || null, btn, repaint)
                .then(function (ok) { if (ok) confirmCode(offer.code).then(function (u) { if (u) reopenCart(); }); });
            });
          });
        });
      });
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });

  /* 10. Bundle builder: pick products with +/-, tiers by total item count, summary panel, add every pick with the AOV.ai bundle-builder properties. */
  define('blko-fizz-bundle-builder', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var sec = root.closest('section') || root;
      var cur = root.dataset.currency;
      var pid = String(root.dataset.productId || '');
      var wantId = root.dataset.offerId || '';
      var maxPer = num(root.dataset.maxPer) || 10;
      var fmt = function (tpl, vals) { return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return vals[k] != null ? vals[k] : m; }); };
      var q = function (s) { return root.querySelector(s); };
      var stepsBox = q('[data-steps]'), msg = q('[data-msg]'), grid = q('[data-grid]'), picksBox = q('[data-picks]'), empty = q('[data-empty]');
      var subEl = q('[data-sub]'), offEl = q('[data-off]'), offRow = q('[data-off-row]'), totEl = q('[data-total]'), btn = q('[data-add]');
      var hide = function () { if (!root.hasAttribute('data-design')) sec.hidden = true; };
      loadOffers(root).then(function (offers) {
        var bbs = offers.filter(function (o) { return o.type === 'bundle-builder' && (o.products || []).length; });
        var offer = wantId ? bbs.filter(function (o) { return String(o.id) === wantId; })[0] :
          (pid && bbs.filter(function (o) { return tail(o.parentProductId) === pid; })[0]) || bbs[0];
        if (!offer) { hide(); return null; }
        return fillProducts(offer.products).then(function (rows) {
          if (!rows.length) { hide(); return; }
          sec.hidden = false;
          var tiers = (offer.tiers && offer.tiers.length ? offer.tiers.slice() : [{ quantity: 2, discountType: offer.discountType, discountValue: offer.discountValue }])
            .sort(function (a, b) { return num(a.quantity) - num(b.quantity); });
          var minQty = num(tiers[0].quantity) || 1;
          var counts = rows.map(function () { return 0; });
          var total = function () { return counts.reduce(function (s, c) { return s + c; }, 0); };
          var tierFor = function (n) { var t = null; tiers.forEach(function (x) { if (n >= num(x.quantity)) t = x; }); return t; };
          var steps = tiers.map(function (t) {
            var li = el('li', 'blko-fb-bbd__step', null, stepsBox);
            el('span', 'blko-fb-bbd__dot', String(num(t.quantity)), li);
            el('b', null, fmt(root.dataset.stepItems, { n: num(t.quantity) }), li);
            el('em', null, fmt(root.dataset.stepOff, { off: offLabel(t, cur) }), li);
            return li;
          });
          var cards = rows.map(function (r, i) {
            var li = el('li', 'blko-fb-bbd__item', null, grid);
            thumb(r.image, 'blko-fb-bbd__img', li);
            el('p', 'blko-fb-bbd__name', r.title, li);
            el('p', 'blko-fb-bbd__price', money(r.price, cur), li);
            var st = el('div', 'blko-fb-bb__step', null, li);
            var minus = el('button', null, '−', st); minus.type = 'button'; minus.setAttribute('aria-label', 'Remove one ' + r.title);
            var out = el('output', null, '0', st);
            var plus = el('button', null, '+', st); plus.type = 'button'; plus.setAttribute('aria-label', 'Add one ' + r.title);
            var set = function (n) { counts[i] = Math.max(0, Math.min(maxPer, n)); paint(); };
            minus.addEventListener('click', function () { set(counts[i] - 1); });
            plus.addEventListener('click', function () { set(counts[i] + 1); });
            return { li: li, out: out, minus: minus, plus: plus };
          });
          var paint = function () {
            var n = total();
            var t = tierFor(n);
            var sub = 0;
            picksBox.textContent = '';
            rows.forEach(function (r, i) {
              cards[i].out.textContent = String(counts[i]);
              cards[i].minus.disabled = counts[i] === 0;
              cards[i].plus.disabled = counts[i] >= maxPer;
              cards[i].li.classList.toggle('is-picked', counts[i] > 0);
              if (counts[i] > 0) {
                sub += r.price * counts[i];
                var pl = el('li', null, null, picksBox);
                el('span', null, counts[i] + ' x ' + r.title, pl);
                el('b', null, money(r.price * counts[i], cur), pl);
              }
            });
            var off = t ? amountOff(t, sub) : 0;
            empty.hidden = n > 0;
            subEl.textContent = money(sub, cur);
            offRow.hidden = off <= 0;
            offEl.textContent = '-' + money(off, cur);
            totEl.textContent = money(sub - off, cur);
            steps.forEach(function (li, k) { li.classList.toggle('is-done', n >= num(tiers[k].quantity)); });
            var next = null;
            tiers.forEach(function (x) { if (!next && num(x.quantity) > n) next = x; });
            msg.textContent = next ? fmt(root.dataset.msgMore, { n: num(next.quantity) - n, off: offLabel(next, cur) }) : fmt(root.dataset.msgDone, { off: t ? offLabel(t, cur) : '' });
            btn.textContent = n >= minQty ? root.dataset.addLabel : fmt(root.dataset.minLabel, { n: minQty });
            btn.disabled = n < minQty;
          };
          paint();
          btn.addEventListener('click', function () {
            if (total() < minQty) return;
            var group = offer.id + '|' + nonce() + '|';
            var lines = [];
            rows.forEach(function (r, i) {
              if (counts[i] > 0) lines.push({ id: r.id, quantity: counts[i], properties: { _aov_offerId: offer.id, _aov_offerType: 'bundle-builder', _aov_bundleGroup: group } });
            });
            addToCart(lines, offer.code || null, btn, paint).then(function (ok) {
              if (!ok) return;
              counts = counts.map(function () { return 0; });
              confirmCode(offer.code).then(function (u) { if (u) reopenCart(); });
            });
          });
        });
      });
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });

  /* 11. Fixed bundle: child product list on the bundle's parent product page. */
  define('blko-fizz-fixed-bundle', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var sec = root.closest('section') || root;
      var cur = root.dataset.currency;
      var pid = String(root.dataset.productId || '');
      var handle = root.dataset.productHandle || '';
      var list = root.querySelector('[data-list]');
      var priceBox = root.querySelector('[data-price-box]');
      var btn = root.querySelector('[data-add]');
      var hide = function () { if (!root.hasAttribute('data-design')) sec.hidden = true; };
      if (!pid) { hide(); return; }
      loadOffers(root).then(function (offers) {
        var offer = offers.filter(function (o) {
          return o.type === 'product-fixed-bundle' && (o.products || []).length && ((o.parentProductId && tail(o.parentProductId) === pid) || (o.parentHandle && o.parentHandle === handle));
        })[0];
        if (!offer) { hide(); return null; }
        return Promise.all([fillProducts(offer.products), getProd(offer.parentHandle || handle)]).then(function (res) {
          var rows = res[0], parent = res[1];
          if (!rows.length) { hide(); return; }
          var pv = parent && ((parent.variants || []).filter(function (x) { return x.available; })[0] || (parent.variants || [])[0]);
          var bundlePrice = pv ? num(pv.price) : num(root.dataset.price);
          var variantId = pv ? num(pv.id) : num(root.dataset.variantId);
          sec.hidden = false;
          var sum = 0;
          rows.forEach(function (r) {
            sum += r.price * r.quantity;
            var li = el('li', 'blko-fb-fx__row', null, list);
            thumb(r.image, 'blko-fb-fx__img', li);
            el('span', 'blko-fb-fx__name', r.title, li);
            el('b', 'blko-fb-fx__qty', 'x' + r.quantity, li);
          });
          el('strong', null, money(bundlePrice, cur), priceBox);
          if (sum > bundlePrice) {
            el('s', null, money(sum, cur), priceBox);
            el('span', 'blko-fb-fbt__save', (root.dataset.saveLabel || 'You save') + ' ' + money(sum - bundlePrice, cur), priceBox);
          }
          var label = btn.textContent;
          var repaint = function () { btn.textContent = label; };
          btn.addEventListener('click', function () { addToCart([{ id: variantId, quantity: 1 }], null, btn, repaint); });
        });
      });
    }
    disconnectedCallback() { this.dataset.bound = ''; }
  });
})();
