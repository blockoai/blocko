/* Fizz soda storefront behavior. Custom elements are registered idempotently. No libraries. */
(function () {
  var define = function (name, ctor) { if (!customElements.get(name)) customElements.define(name, ctor); };

  /* Rotating slides (announcement bar, press quotes). Slides: [data-slide], dots: [data-dot], arrows: [data-dir] */
  define('blko-soda-rotator', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var slides = this.querySelectorAll('[data-slide]');
      var dots = this.querySelectorAll('[data-dot]');
      if (slides.length < 2) return;
      var i = 0, timer = null, ms = Number(this.dataset.interval) || 5000;
      var show = function (n) {
        i = (n + slides.length) % slides.length;
        slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
        dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
      };
      var start = function () { stop(); timer = setInterval(function () { show(i + 1); }, ms); };
      var stop = function () { if (timer) clearInterval(timer); timer = null; };
      this.querySelectorAll('[data-dir]').forEach(function (b) {
        b.addEventListener('click', function () { show(i + Number(b.dataset.dir)); start(); });
      });
      dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); start(); }); });
      this.addEventListener('mouseenter', stop);
      this.addEventListener('mouseleave', start);
      this._stop = stop;
      start();
    }
    disconnectedCallback() { if (this._stop) this._stop(); }
  });

  /* Tabs: [data-tab] buttons toggle [data-panel] panels by matching value */
  define('blko-soda-tabs', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var tabs = this.querySelectorAll('[data-tab]');
      var panels = this.querySelectorAll('[data-panel]');
      tabs.forEach(function (t) {
        t.addEventListener('click', function () {
          tabs.forEach(function (x) {
            x.classList.toggle('is-active', x === t);
            x.setAttribute('aria-selected', x === t ? 'true' : 'false');
          });
          panels.forEach(function (p) { p.classList.toggle('is-active', p.dataset.panel === t.dataset.tab); });
        });
      });
    }
  });

  /* Collection jump pills: highlight the group in view */
  define('blko-soda-jump', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var links = Array.prototype.slice.call(this.querySelectorAll('a[href^="#"]'));
      if (!links.length || !('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      links.forEach(function (a) { var g = document.getElementById(a.getAttribute('href').slice(1)); if (g) io.observe(g); });
    }
  });

  /* Header: mobile menu toggle */
  define('blko-soda-nav', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var toggle = this.querySelector('[data-toggle]');
      var menu = this.querySelector('[data-menu]');
      if (!toggle || !menu) return;
      toggle.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  });

  /* Product form: gallery thumbs, variants, one-time vs Subscribe & Save, selling_plan from product.selling_plan_groups */
  define('blko-soda-product', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var main = root.querySelector('[data-main-image]');
      /* Demo flavor switcher: ?flavor=<handle> re-skins the page from the [data-flavors] catalog JSON */
      var fl = root.querySelector('[data-flavors]');
      if (fl) {
        try {
          var handle = new URLSearchParams(location.search).get('flavor');
          var f = JSON.parse(fl.textContent).filter(function (x) { return x.handle === handle; })[0];
          if (f) {
            var scope = root.closest('[data-flavor-scope]') || root;
            scope.style.setProperty('--tile-bg', f.tint);
            scope.style.setProperty('--flv', f.color);
            scope.style.setProperty('--flv-accent', f.accent);
            root.querySelectorAll('[data-flavor-can]').forEach(function (i) { i.src = f.can; });
            root.querySelectorAll('[data-flavor-name]').forEach(function (i) { i.textContent = f.name; });
            root.querySelectorAll('.blko-soda-tile,.blko-soda-sticky__thumb,.blko-soda-flavor summary .blko-soda-flavor__dot').forEach(function (i) { i.style.setProperty('--tile-bg', f.tint); });
            var set = function (sel, fn) { var n = root.querySelector(sel); if (n) fn(n); };
            set('[data-flavor-title]', function (n) { n.textContent = f.name; });
            set('[data-flavor-line]', function (n) { n.textContent = f.line; });
            set('[data-flavor-desc]', function (n) { n.textContent = f.desc; });
            set('[data-thumb-can]', function (n) { n.src = f.can; n.closest('[data-thumb]').dataset.thumb = f.can; });
            set('[data-thumb-spot]', function (n) { n.src = f.spot; n.closest('[data-thumb]').dataset.thumb = f.spot; });
            set('[data-thumb-pack]', function (n) { n.src = f.pack; n.closest('[data-thumb]').dataset.thumb = f.pack; });
            set('[data-variants]', function (n) { n.textContent = f.variants; var v = JSON.parse(f.variants)[0]; var idf = root.querySelector('[name=id]'); if (idf) idf.value = v.id; });
            root.querySelectorAll('[data-flavor-link]').forEach(function (a) { if (a.dataset.flavorLink === handle) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
            document.title = f.name + ' · Fizz';
          }
        } catch (e) { /* demo only */ }
      }
      root.querySelectorAll('[data-thumb]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (main) {
            main.src = b.dataset.thumb;
            var tl = main.closest('.blko-soda-tile');
            if (tl) tl.classList.toggle('is-full', b.hasAttribute('data-full'));
          }
          root.querySelectorAll('[data-thumb]').forEach(function (x) { x.classList.toggle('is-active', x === b); });
        });
      });
      var form = root.querySelector('[data-product-form]');
      var json = root.querySelector('[data-variants]');
      if (!form || !json) return;
      var data = [];
      try { data = JSON.parse(json.textContent); } catch (e) { return; }
      var box = form.querySelector('[data-purchase]');
      var planInput = form.querySelector('[data-selling-plan]');
      var select = form.querySelector('[data-plan-select]');
      var freq = form.querySelector('[data-freq]');
      var save = form.querySelector('[data-save]');
      var btn = form.querySelector('[data-submit]');
      var price = root.querySelector('[data-price]');
      var cmp = root.querySelector('[data-compare]');
      var saveWord = box ? box.dataset.saveLabel || 'Save' : 'Save';
      var sync = function () {
        var chosen = Array.prototype.map.call(form.querySelectorAll('[data-option]:checked'), function (i) { return i.value; });
        var v = chosen.length ? data.filter(function (x) { return x.options.join('|') === chosen.join('|'); })[0] : data[0];
        if (!v) { if (btn) btn.disabled = true; return; }
        var idField = form.querySelector('[name=id]');
        if (idField) idField.value = v.id;
        if (btn) { btn.disabled = !v.available; btn.textContent = v.available ? btn.dataset.add : btn.dataset.sold; }
        var plans = v.plans || {};
        var hasPlans = !!(planInput && Object.keys(plans).length);
        if (box) box.hidden = !hasPlans;
        if (select) {
          Array.prototype.forEach.call(select.options, function (o) {
            var p = plans[o.value];
            o.hidden = !p;
            o.disabled = !p;
            if (p) o.textContent = o.dataset.name + (p.pct > 0 ? ' (' + saveWord + ' ' + p.pct + '%)' : '') + ' · ' + p.price;
          });
          if (!plans[select.value]) {
            var first = Array.prototype.filter.call(select.options, function (o) { return !o.disabled; })[0];
            if (first) select.value = first.value;
          }
        }
        var type = form.querySelector('[data-purchase-type]:checked');
        var forced = !!(box && box.dataset.required === 'true');
        var sub = hasPlans && (forced || !!(type && type.value === 'sub'));
        var plan = select && hasPlans ? plans[select.value] : null;
        if (planInput) {
          planInput.disabled = !sub;
          planInput.value = sub && select ? select.value : '';
          if (freq) freq.hidden = !sub;
          var o = form.querySelector('[data-once-price]');
          var s = form.querySelector('[data-sub-price]');
          if (o) o.textContent = v.price;
          if (s && plan) s.textContent = plan.price;
          if (save && plan) { save.textContent = saveWord + ' ' + plan.pct + '%'; save.hidden = !(plan.pct > 0); }
        }
        var shown = sub && plan ? plan.price : v.price;
        if (price) price.textContent = shown;
        if (cmp) {
          var c = sub && plan && plan.pct > 0 ? v.price : v.compare;
          cmp.hidden = !c;
          cmp.textContent = c || '';
        }
      };
      form.addEventListener('change', sync);
      sync();

      /* Sticky add-to-cart bar: slides in once the main buy button has scrolled out above the viewport */
      var bar = root.querySelector('[data-sticky]');
      if (bar && btn) {
        var sOpt = bar.querySelector('[data-sticky-opt]');
        var sPrice = bar.querySelector('[data-sticky-price]');
        var sCmp = bar.querySelector('[data-sticky-compare]');
        var sBtn = bar.querySelector('[data-sticky-add]');
        var paint = function () {
          var chosen = Array.prototype.map.call(form.querySelectorAll('[data-option]:checked'), function (i) { return i.value; });
          var type = form.querySelector('[data-purchase-type]:checked');
          var plan = select && type && type.value === 'sub' && !(box && box.hidden) ? select.options[select.selectedIndex] : null;
          if (sOpt) sOpt.textContent = chosen.concat(plan ? [plan.dataset.name] : []).join(' · ');
          if (sPrice && price) sPrice.textContent = price.textContent;
          if (sCmp && cmp) { sCmp.textContent = cmp.textContent; sCmp.hidden = cmp.hidden || !cmp.textContent.trim(); }
          if (sBtn) { sBtn.disabled = btn.disabled; sBtn.textContent = btn.textContent; }
        };
        form.addEventListener('change', paint);
        paint();
        var show = function (on) {
          bar.classList.toggle('is-visible', on);
          bar.setAttribute('aria-hidden', on ? 'false' : 'true');
          if (sBtn) sBtn.tabIndex = on ? 0 : -1;
        };
        if (sBtn) sBtn.addEventListener('click', function () { if (form.requestSubmit) form.requestSubmit(); else btn.click(); });
        if ('IntersectionObserver' in window) {
          var gone = false, atFooter = false;
          new IntersectionObserver(function (entries) {
            var e = entries[entries.length - 1];
            paint();
            gone = !e.isIntersecting && e.boundingClientRect.top < 0;
            show(gone && !atFooter);
          }).observe(btn);
          /* Hide the bar while the footer is on screen so it never covers it */
          var foot = document.querySelector('footer');
          if (foot) {
            new IntersectionObserver(function (entries) {
              atFooter = entries[entries.length - 1].isIntersecting;
              show(gone && !atFooter);
            }).observe(foot);
          }
        }
      }
    }
  });

  /* AOV.ai offers: read the shop metafield avada_bundle.offer (JSON array, sometimes a JSON string). */
  var aovOffers = function (scope) {
    var el = scope.querySelector('[data-aov-offers]');
    var list = [];
    try { list = JSON.parse(el.textContent); if (typeof list === 'string') list = JSON.parse(list); } catch (e) { list = []; }
    if (list && !Array.isArray(list)) list = list.id ? [list] : Object.keys(list).map(function (k) { return list[k]; });
    return (list || []).filter(function (o) { return o && o.status === 'active'; });
  };
  /* AOV.ai mix & match offers live in shop metafield avada_bundle.mixMatchOffers (array, map or JSON string; items may be wrapped in {setting}). */
  var aovMix = function (scope) {
    var el = scope.querySelector('[data-aov-mix]');
    var list = [];
    try { list = JSON.parse(el.textContent); if (typeof list === 'string') list = JSON.parse(list); } catch (e) { list = []; }
    if (list && !Array.isArray(list)) list = list.id || list.setting ? [list] : Object.keys(list).map(function (k) { return list[k]; });
    return (list || []).map(function (o) { return o && (o.setting || o); }).filter(function (o) { return o && o.status === 'active' && (o.bundleOptions || []).length; });
  };
  var gidOf = function (id) { return String(id == null ? '' : id).split('/').pop(); };
  /* an AOV offer triggers on the product itself or on one of its collections (cols: comma list from data-collection-ids) */
  var triggers = function (o, pid, cols) {
    var c = ',' + (cols || '') + ',';
    return (o.triggerProducts || []).some(function (p) { return gidOf(p.id) === pid; }) ||
      (o.triggerCollections || []).some(function (x) { return c.indexOf(',' + gidOf(x && x.id != null ? x.id : x) + ',') >= 0; });
  };
  /* Best discount of an offer as { pct, fixed } where fixed is in cents. */
  var offerDiscount = function (o) {
    var rows = (o.discountInformation && o.discountInformation.length) ? o.discountInformation : [o];
    var best = { pct: 0, fixed: 0 };
    rows.forEach(function (r) {
      var v = Number(r.discountValue) || 0;
      if (r.discountType === 'percentage' && v > best.pct) best = { pct: v, fixed: 0 };
      else if (r.discountType !== 'percentage' && !best.pct && v * 100 > best.fixed) best = { pct: 0, fixed: Math.round(v * 100) };
    });
    return best;
  };

  /* Bundles: volume tiers (AOV.ai offer or section tiers) and a build-your-own variety pack. */
  define('blko-soda-bundle', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var pid = gidOf(root.dataset.productId);
      var unit = Number(root.dataset.price) || 0;
      var cans = Number(root.dataset.cans) || 1;
      var size = Number(root.dataset.pack) || 3;
      var packOff = Number(root.dataset.discount) || 0;
      var subPct = Number(root.dataset.subPct) || 0;
      var packFixed = 0;
      var saveWord = root.dataset.saveLabel || 'Save';
      var buyWord = root.dataset.buyLabel || 'Buy';
      var money = function (c) {
        try { return new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: root.dataset.currency || 'USD' }).format(c / 100); }
        catch (e) { return (c / 100).toFixed(2); }
      };
      var el = function (tag, cls, text, parent) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        if (parent) parent.appendChild(n);
        return n;
      };
      var offers = aovOffers(root);
      var volume = offers.filter(function (o) { return /volume/i.test(o.type || '') && triggers(o, pid, root.dataset.collectionIds); })[0] || null;
      var mix = offers.filter(function (o) { return /mix/i.test(o.type || '') && triggers(o, pid, root.dataset.collectionIds); })[0] ||
        offers.filter(function (o) { return /mix/i.test(o.type || '') && !(o.triggerProducts || []).length; })[0] || null;
      /* AOV mix & match: the offer for this bundle product, or one whose options can hold the picks. Needs one pick per option. */
      var mixAov = aovMix(root).filter(function (o) { return o.mixMatchProductHandle === root.dataset.handle; })[0] || aovMix(root)[0] || null;
      if (mixAov) {
        size = mixAov.bundleOptions.length;
        /* headings follow the offer: each pick is one product of cansUnit cans, times its option quantity */
        var cansUnit = Number(root.dataset.cansUnit) || 12;
        var units = mixAov.bundleOptions.reduce(function (t, op) { var p = (op.products || [])[0]; return t + ((p && Number(p.quantity)) || 1); }, 0);
        var own = root.hasAttribute('data-builder') && mixAov.mixMatchProductHandle === root.dataset.handle;
        var setText = function (sel, text) { var h = own && root.querySelector(sel); if (h && text) h.textContent = text; };
        setText('.blko-soda-pdp__meta', size + ' ' + (root.dataset.flavorsLabel || 'flavors') + ' · ' + units * cansUnit + ' ' + (root.dataset.cansLabel || 'cans'));
        setText('[data-step2-h]', (root.dataset.step2Aov || '').replace('{size}', size));
        setText('[data-step1-h]', (root.dataset.step1 || '').replace('{size}', size).replace('{cans}', cansUnit));
      }
      var note = function (name, aovText) {
        var n = root.querySelector('[data-note="' + name + '"]');
        if (!n) return;
        if (aovText) n.textContent = aovText; else n.hidden = false;
      };
      var add = function (items, code, btn) {
        var cart = root.closest('blko-soda-cart');
        var label = btn ? btn.textContent : '';
        if (btn) btn.disabled = true;
        var p = cart && cart.add ? cart.add(items, code) : fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: items }) }).then(function () { location.href = '/cart'; });
        return p.then(function () { if (btn) btn.disabled = false; }, function (err) {
          if (!btn) return;
          btn.textContent = (err && err.message) || label;
          setTimeout(function () { btn.textContent = label; btn.disabled = false; }, 2500);
        });
      };

      /* Volume tiers */
      var tierBlock = root.querySelector('[data-tier-block]');
      var tf = root.querySelector('[data-tier-form]');
      var tierBox = root.querySelector('[data-tiers]');
      var tierQty = root.querySelector('[data-tier-qty]');
      var tierAdd = root.querySelector('[data-tier-add]');
      if (volume && tierBox && volume.discountInformation && volume.discountInformation.length) {
        tierBox.textContent = '';
        var def = 0;
        volume.discountInformation.forEach(function (t, i) {
          var pct = t.discountType === 'percentage' ? Number(t.discountValue) || 0 : 0;
          var fixed = t.discountType === 'percentage' ? 0 : Math.round((Number(t.discountValue) || 0) * 100);
          if (t.isDefault) def = i;
          var lab = el('label', 'blko-soda-tier', '', tierBox);
          var inp = el('input', '', '', lab);
          inp.type = 'radio'; inp.name = 'tier'; inp.value = t.quantity; inp.setAttribute('data-tier', '');
          inp.dataset.off = pct; inp.dataset.fixed = fixed;
          inp.checked = i === def;
          var badge = el('span', 'blko-soda-tier__badge', t.isDefault && t.badgeText ? t.badgeText : '', lab);
          badge.hidden = !(t.isDefault && t.badgeText);
          el('span', 'blko-soda-tier__name', buyWord + ' ' + t.quantity, lab);
          el('span', 'blko-soda-tier__save', pct > 0 ? saveWord + ' ' + pct + '%' : (fixed > 0 ? saveWord + ' ' + money(fixed) : ' '), lab);
          var per = el('span', 'blko-soda-tier__per', '', lab);
          per.setAttribute('data-tier-per', '');
        });
        if (tierBlock) tierBlock.hidden = false;
        note('tiers', root.dataset.noteAov);
      } else if (tierBlock && !tierBox.children.length) {
        tierBlock.hidden = true;
        volume = null;
      } else {
        volume = null;
        note('tiers');
      }
      /* Subscribe & Save on the bundle: the selling plan discount replaces the tier discount when it is larger. */
      var subPlan = root.querySelector('[data-sub-plan]');
      var subFreq = root.querySelector('[data-sub-freq]');
      var isSub = function () {
        var c = root.querySelector('[data-sub-type]:checked');
        return !!(c && c.value === 'sub' && subPlan);
      };
      var tierTotal = function (r) {
        var q = Number(r.value) || 1;
        if (isSub()) return Math.round(unit * q * (100 - Math.max(Number(r.dataset.off) || 0, subPct)) / 100);
        return Math.max(0, Math.round(unit * q * (100 - (Number(r.dataset.off) || 0)) / 100) - (Number(r.dataset.fixed) || 0));
      };
      var syncTiers = function () {
        var chosen = null;
        root.querySelectorAll('[data-tier]').forEach(function (r) {
          var q = Number(r.value) || 1;
          var label = r.closest('label').querySelector('[data-tier-per]');
          if (label) label.textContent = money(Math.round(tierTotal(r) / q / cans)) + '/' + (root.dataset.canLabel || 'can');
          if (r.checked) chosen = r;
        });
        if (!chosen) return;
        if (subFreq) subFreq.hidden = !isSub();
        if (tierQty) tierQty.value = Number(chosen.value) || 1;
        if (tierAdd) tierAdd.textContent = tierAdd.dataset.label + ' · ' + money(tierTotal(chosen));
      };
      if (tf) {
        tf.addEventListener('change', syncTiers);
        syncTiers();
        tf.addEventListener('submit', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var chosen = tf.querySelector('[data-tier]:checked');
          var item = { id: Number(tf.querySelector('[name=id]').value), quantity: chosen ? Number(chosen.value) || 1 : 1 };
          var code = null;
          Array.prototype.forEach.call(tf.querySelectorAll('[name^="properties["]'), function (i) {
            if (i.value) { item.properties = item.properties || {}; item.properties[i.name.slice(11, -1)] = i.value; }
          });
          if (isSub()) item.selling_plan = Number(subPlan.value);
          else if (volume) {
            item.properties = item.properties || {};
            item.properties._aov_bundles = JSON.stringify({ offerId: volume.id });
            if (chosen && (Number(chosen.dataset.off) > 0 || Number(chosen.dataset.fixed) > 0)) code = volume.code || null;
          }
          add([item], code, tierAdd);
        });
      }

      /* Variety pack */
      if (mixAov) {
        packOff = mixAov.discountType === 'percentage' ? Number(mixAov.discountValue) || 0 : 0;
        packFixed = mixAov.discountType === 'percentage' ? 0 : Math.round((Number(mixAov.discountValue) || 0) * 100);
        note('pack', root.dataset.noteAov);
      } else if (mix) {
        var d = offerDiscount(mix);
        packOff = d.pct;
        packFixed = d.fixed;
        note('pack', root.dataset.noteAov);
      } else {
        note('pack');
      }
      var picks = root.querySelectorAll('[data-pick]');
      var bar = root.querySelector('[data-bar]');
      var progress = root.querySelector('[data-progress]');
      var hint = root.querySelector('[data-hint]');
      var was = root.querySelector('[data-was]');
      var total = root.querySelector('[data-total]');
      var badgeEl = root.querySelector('[data-off]');
      var addPack = root.querySelector('[data-pack-add]');
      var items = root.querySelector('[data-bundle-items]');
      var pf = root.querySelector('[data-pack-form]');
      var counts = new Map();
      var slots = root.querySelectorAll('[data-slot]');
      /* the AOV offer sets the pack size; hide the template's extra empty slots */
      if (mixAov) slots.forEach(function (s, i) { if (i >= size && s.parentNode) s.parentNode.hidden = true; });
      var picked = function () {
        var list = [];
        picks.forEach(function (p) { var c = counts.get(p) || 0; if (c) list.push({ id: Number(p.dataset.id), quantity: c }); });
        return list;
      };
      var sync = function () {
        var n = 0, sum = 0;
        /* With an AOV mix & match offer the cart charges each flavor's real variant price, so show that. */
        picks.forEach(function (p) { var c = counts.get(p) || 0; n += c; sum += c * Number(mixAov && p.dataset.vprice ? p.dataset.vprice : p.dataset.price); });
        var full = n === size;
        picks.forEach(function (p) {
          var c = counts.get(p) || 0;
          p.querySelector('[data-count]').textContent = c;
          p.classList.toggle('is-picked', c > 0);
          p.querySelector('[data-minus]').disabled = c === 0;
          if (!p.hasAttribute('data-soldout')) p.querySelector('[data-plus]').disabled = n >= size;
        });
        var saves = packOff > 0 || packFixed > 0;
        var after = Math.max(0, Math.round(sum * (100 - packOff) / 100) - packFixed);
        if (bar) bar.style.width = Math.min(100, n / size * 100) + '%';
        if (progress) progress.textContent = (progress.dataset.template || '{picked} of {total} picked').replace('{picked}', n).replace('{total}', size);
        if (was) { was.textContent = full && saves ? money(sum) : ''; was.hidden = !(full && saves); }
        if (total) total.textContent = money(full && saves ? after : sum);
        var offText = packOff > 0 ? packOff + '%' : money(packFixed);
        if (badgeEl) { badgeEl.textContent = saveWord + ' ' + offText; badgeEl.hidden = !(full && saves); }
        if (hint) {
          hint.hidden = full || !saves;
          hint.textContent = (hint.dataset.template || 'Pick {left} more to save {discount}').replace('{left}', size - n).replace('{discount}', offText);
        }
        var list = picked();
        if (items) items.value = JSON.stringify(list);
        if (addPack) addPack.disabled = !full;
        /* Only bundle mode: fill the pack slots in pick order; a filled slot removes its pick when clicked. */
        var flat = [];
        picks.forEach(function (p) { for (var k = 0; k < (counts.get(p) || 0); k++) flat.push(p); });
        slots.forEach(function (sl, i) {
          var p = flat[i];
          sl.textContent = '';
          sl.classList.toggle('is-filled', !!p);
          sl.disabled = !p;
          sl._pick = p || null;
          if (!p) { sl.style.removeProperty('--tile-bg'); sl.removeAttribute('title'); return; }
          var src = p.querySelector('img'), tile = p.querySelector('.blko-soda-tile'), nm = p.querySelector('b');
          var img = document.createElement('img');
          img.src = src ? src.src : '';
          img.alt = nm ? nm.textContent : '';
          sl.appendChild(img);
          sl.style.setProperty('--tile-bg', tile ? tile.style.getPropertyValue('--tile-bg') : '');
          sl.title = nm ? nm.textContent : '';
        });
      };
      picks.forEach(function (p) {
        p.querySelector('[data-plus]').addEventListener('click', function () { counts.set(p, (counts.get(p) || 0) + 1); sync(); });
        p.querySelector('[data-minus]').addEventListener('click', function () { counts.set(p, Math.max(0, (counts.get(p) || 0) - 1)); sync(); });
      });
      slots.forEach(function (sl) {
        sl.addEventListener('click', function () { if (sl._pick) { counts.set(sl._pick, Math.max(0, (counts.get(sl._pick) || 0) - 1)); sync(); } });
      });
      var surprise = root.querySelector('[data-surprise]');
      if (surprise) {
        surprise.addEventListener('click', function () {
          var pool = Array.prototype.filter.call(picks, function (p) { return !p.hasAttribute('data-soldout'); });
          if (!pool.length) return;
          counts.clear();
          for (var k = 0; k < size; k++) { var p = pool[Math.floor(Math.random() * pool.length)]; counts.set(p, (counts.get(p) || 0) + 1); }
          sync();
        });
      }
      if (picks.length) sync();
      if (pf) {
        pf.addEventListener('submit', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var list = picked();
          var n = list.reduce(function (s, i) { return s + i.quantity; }, 0);
          if (n !== size) return;
          var group = Math.random().toString(36).slice(2, 5).toUpperCase();
          /* AOV mix & match: one line per option, pick i fills option i (AOV validates the composition). */
          if (mixAov) {
            var flat = [];
            picks.forEach(function (p) { for (var k = 0; k < (counts.get(p) || 0); k++) flat.push(p); });
            var opts = mixAov.bundleOptions;
            var used = [];
            var lines = [];
            var zz = Array.from({ length: 3 }, function () { return String.fromCharCode(65 + Math.floor(Math.random() * 26)); }).join('');
            var fits = flat.length === opts.length && opts.every(function (o, i) {
              var j = flat.findIndex(function (p, x) {
                return used.indexOf(x) < 0 && (o.products || []).some(function (op) { return op.handle === p.dataset.handle; });
              });
              if (j < 0) return false;
              used.push(j);
              var op = (o.products || []).filter(function (q) { return q.handle === flat[j].dataset.handle; })[0];
              lines.push({ id: Number(flat[j].dataset.id), quantity: (op && op.quantity) || 1, properties: { _aov_offerId: mixAov.id, _aov_offerType: 'mix-match-bundle', _aov_bundleGroup: mixAov.id + '|' + zz + '|' + i } });
              return true;
            });
            if (fits) { add(lines, mixAov.code || null, addPack); return; }
          }
          if (root.hasAttribute('data-builder')) {
            /* One bundle line; every pick becomes a line property (Flavor 1, Flavor 2, ...). */
            var props = mix
              ? { _aov_offerId: mix.id, _aov_offerType: 'mix-match-bundle', _aov_bundleGroup: mix.id + '|' + group + '|0' }
              : { _bundle: 'build-your-own' };
            var at = 0;
            picks.forEach(function (p) {
              var nm = p.querySelector('b');
              for (var k = 0; k < (counts.get(p) || 0); k++) props[(root.dataset.flavorLabel || 'Flavor') + ' ' + (++at)] = nm ? nm.textContent : p.dataset.id;
            });
            add([{ id: Number(pf.querySelector('[name=id]').value), quantity: 1, properties: props }], mix && (packOff > 0 || packFixed > 0) ? mix.code || null : null, addPack);
            return;
          }
          list.forEach(function (i) {
            i.properties = mix
              ? { _aov_offerId: mix.id, _aov_offerType: 'mix-match-bundle', _aov_bundleGroup: mix.id + '|' + group + '|0' }
              : { _bundle: 'variety-pack' };
          });
          add(list, mix && (packOff > 0 || packFixed > 0) ? mix.code || null : null, addPack);
        });
      }
    }
  });

  /* Reviews: filter chips, rating bars, photo toggle, flavor, search and sort over the review cards this section renders ([data-review]).
     Cards carry data-rating, data-flavor, data-photo ("1"), data-date (YYYY-MM-DD) and data-helpful. "Load more" reveals the next batch. */
  define('blko-soda-reviews', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      /* "Write a review" opens our dialog (blko-soda-review-form.js, loaded on demand) in every mode. */
      root.addEventListener('click', function (e) {
        var w = e.target.closest('.blko-soda-reviews__write');
        if (!w || !root.contains(w)) return;
        e.preventDefault();
        import('./blko-soda-review-form.js').then(function (m) { m.default(root, w); }, function () { window.location.hash = 'pdp-reviews'; });
      });
      var grid = root.querySelector('[data-grid]');
      if (!grid) return;
      var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-review]'));
      var more = root.querySelector('[data-more]');
      var count = root.querySelector('[data-count]');
      var empty = root.querySelector('[data-empty]');
      var q = root.querySelector('[data-q]');
      var flavor = root.querySelector('[data-flavor]');
      var sort = root.querySelector('[data-sort]');
      var step = Number(root.dataset.step) || 6;
      var all = Number(root.dataset.total) || 0;
      var tpl = root.dataset.countText || 'Showing {shown} of {total}';
      var st = { star: 0, photo: false, flavor: '', q: '', sort: 'recent', shown: step };
      var num = function (c, k) { return Number(c.dataset[k]) || 0; };
      var order = {
        recent: function (a, b) { return b.dataset.date.localeCompare(a.dataset.date); },
        highest: function (a, b) { return num(b, 'rating') - num(a, 'rating') || b.dataset.date.localeCompare(a.dataset.date); },
        lowest: function (a, b) { return num(a, 'rating') - num(b, 'rating') || b.dataset.date.localeCompare(a.dataset.date); },
        helpful: function (a, b) { return num(b, 'helpful') - num(a, 'helpful') || b.dataset.date.localeCompare(a.dataset.date); }
      };
      var hasMore = false, lastHits = 0;
      var active = function () { return !!(st.star || st.photo || st.flavor || st.q.trim()); };
      var apply = function () {
        var term = st.q.trim().toLowerCase();
        var hits = cards.filter(function (c) {
          if (st.star && num(c, 'rating') !== st.star) return false;
          if (st.photo && c.dataset.photo !== '1') return false;
          if (st.flavor && c.dataset.flavor !== st.flavor) return false;
          if (term) {
            var h = c.querySelector('h3'), p = c.querySelector('p');
            if (((h ? h.textContent : '') + ' ' + (p ? p.textContent : '')).toLowerCase().indexOf(term) < 0) return false;
          }
          return true;
        }).sort(order[st.sort] || order.recent);
        hits.concat(cards.filter(function (c) { return hits.indexOf(c) < 0; })).forEach(function (c) { grid.appendChild(c); });
        cards.forEach(function (c) { c.hidden = true; });
        hits.slice(0, st.shown).forEach(function (c) { c.hidden = false; });
        var shown = Math.min(st.shown, hits.length);
        if (count) count.textContent = tpl.replace('{shown}', shown).replace('{total}', active() ? hits.length : Math.max(all, hits.length));
        if (empty) empty.hidden = hits.length > 0;
        lastHits = hits.length;
        if (more) more.hidden = st.shown >= hits.length && !hasMore;
        root.querySelectorAll('[data-clear]').forEach(function (b) { if (!empty || !empty.contains(b)) b.hidden = !active(); });
        root.querySelectorAll('[data-star]').forEach(function (b) {
          var on = Number(b.dataset.star) === st.star;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var ph = root.querySelector('[data-photo-only]');
        if (ph) { ph.classList.toggle('is-active', st.photo); ph.setAttribute('aria-pressed', st.photo ? 'true' : 'false'); }
      };
      var change = function () { st.shown = step; apply(); };
      root.addEventListener('click', function (e) {
        var t = e.target;
        var s = t.closest('[data-star]');
        if (s) { var n = Number(s.dataset.star) || 0; st.star = n && n === st.star ? 0 : n; change(); return; }
        if (t.closest('[data-photo-only]')) { st.photo = !st.photo; change(); return; }
        if (t.closest('[data-clear]')) {
          st = { star: 0, photo: false, flavor: '', q: '', sort: st.sort, shown: step };
          if (q) q.value = '';
          if (flavor) flavor.value = '';
          apply();
          return;
        }
        if (more && t.closest('[data-more]')) {
          if (hasMore && st.shown >= lastHits && root.loadMore) root.loadMore();
          else { st.shown += step; apply(); }
        }
      });
      if (q) q.addEventListener('input', function () { st.q = q.value; change(); });
      if (flavor) flavor.addEventListener('change', function () { st.flavor = flavor.value; change(); });
      if (sort) sort.addEventListener('change', function () { st.sort = sort.value; change(); });

      var mk = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

      /* Demo mode (no data-mode): reviews are saved in localStorage "fizz-demo-reviews" per product handle and merged into the list. */
      if (!root.dataset.mode) {
        var KEY = 'fizz-demo-reviews';
        var handle = root.dataset.handle || (location.pathname.split('/').pop() || 'product').replace(/\.html?$/, '');
        var readAll = function () { try { var o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
        var base = {}, local = [];
        root.querySelectorAll('.blko-soda-reviews__bar').forEach(function (b) { base[b.dataset.star] = Number((b.querySelector('b') || {}).textContent) || 0; });
        var summary = function () {
          var n = {}, total = 0, sum = 0;
          for (var s = 1; s <= 5; s++) {
            n[s] = (base[s] || 0) + local.filter(function (r) { return r.rating === s; }).length;
            total += n[s]; sum += s * n[s];
          }
          if (!total) return;
          var avg = Math.round(sum / total * 10) / 10;
          var num = root.querySelector('.blko-soda-reviews__num'), rs = root.querySelector('.blko-soda-rstars--lg'), bs = root.querySelector('.blko-soda-reviews__based');
          if (num) num.textContent = avg.toFixed(1);
          if (rs) { rs.style.setProperty('--rating', avg); rs.setAttribute('aria-label', rs.getAttribute('aria-label').replace(/^[\d.]+/, avg.toFixed(1))); }
          if (bs) bs.textContent = bs.textContent.replace(/\d[\d,]*/, total);
          root.querySelectorAll('.blko-soda-reviews__bar').forEach(function (b) {
            var c = n[b.dataset.star] || 0;
            b.querySelector('i').style.setProperty('--pct', Math.round(c * 100 / total) + '%');
            b.querySelector('b').textContent = c;
          });
          all = total;
          root.dataset.total = total;
        };
        var chip = function (r) {
          if (!r.flavor) return null;
          var src = cards.filter(function (c) { return c.dataset.flavor === r.flavor; })[0];
          var tpl = src && src.querySelector('.blko-soda-review__flavor');
          if (tpl) return tpl.cloneNode(true);
          return mk('span', 'blko-soda-review__flavor', r.flavorName || r.flavor);
        };
        var card = function (r, fresh) {
          var c = mk('article', 'blko-soda-review');
          c.setAttribute('data-review', '');
          c.dataset.rating = r.rating; c.dataset.flavor = r.flavor || ''; c.dataset.photo = r.photo ? '1' : '0'; c.dataset.date = r.ts; c.dataset.helpful = 0;
          var rs = mk('span', 'blko-soda-rstars');
          rs.style.setProperty('--rating', r.rating); rs.setAttribute('role', 'img'); rs.setAttribute('aria-label', r.rating + ' out of 5 stars');
          c.appendChild(rs);
          c.appendChild(mk('h3', '', r.title));
          c.appendChild(mk('p', '', r.body));
          if (r.photo) { var im = mk('img', 'blko-soda-review__photo'); im.src = r.photo; im.alt = 'Customer photo'; c.appendChild(im); }
          var foot = mk('div', 'blko-soda-review__foot'), who = mk('span', 'blko-soda-review__who');
          who.appendChild(mk('b', '', r.name));
          if (fresh) who.appendChild(mk('span', 'blko-soda-review__new', 'New'));
          if (r.recommend != null) who.appendChild(mk('span', 'blko-soda-review__rec', r.recommend ? 'Recommends this' : 'Does not recommend'));
          var t = mk('time', '', fresh ? 'Just now' : new Date(r.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
          t.setAttribute('datetime', r.ts);
          foot.appendChild(who); foot.appendChild(t); c.appendChild(foot);
          var ch = chip(r); if (ch) c.appendChild(ch);
          if (r.flavor && flavor && !flavor.querySelector('option[value="' + r.flavor + '"]')) {
            var o = mk('option', '', r.flavorName || r.flavor); o.value = r.flavor; flavor.appendChild(o);
          }
          return c;
        };
        var add = function (r, fresh) { local.push(r); var c = card(r, fresh); cards.push(c); grid.appendChild(c); return c; };
        (readAll()[handle] || []).slice().reverse().forEach(function (r) { add(r, false); });
        root.addLocalReview = function (r) {
          var all2 = readAll();
          (all2[handle] = all2[handle] || []).unshift(r);
          localStorage.setItem(KEY, JSON.stringify(all2));
          var c = add(r, true);
          st = { star: 0, photo: false, flavor: '', q: '', sort: 'recent', shown: step };
          if (q) q.value = '';
          if (flavor) flavor.value = '';
          if (sort) sort.value = 'recent';
          summary();
          apply();
          return c;
        };
        summary();
      }
      /* Blocko proxy mode (data-mode="proxy"): GET {endpoint}?product_id&page&per_page&sort returns
         { summary: { average, count, histogram: {5:n,...} }, reviews: [{ id, rating, title, body, author, created_at, flavor, photo_url, verified, helpful }], has_more }.
         On any failure the server-rendered state (summary from metafields, or the empty state with the Write button) stays. */
      if (root.dataset.mode === 'proxy' && root.dataset.endpoint) {
        var list = root.querySelector('[data-list]'), sumEl = root.querySelector('[data-summary]'), firstEl = root.querySelector('[data-first]'), barsEl = root.querySelector('[data-bars]');
        var page = 0, gen = 0;
        var slugOf = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
        var reqUrl = function (p) {
          var u = root.dataset.endpoint;
          return u + (u.indexOf('?') < 0 ? '?' : '&') + 'product_id=' + encodeURIComponent(root.dataset.productId) + '&page=' + p + '&per_page=12&sort=' + encodeURIComponent(st.sort);
        };
        var showSummary = function (s) {
          var n = Number(s && s.count) || 0;
          if (!n) { if (!cards.length) { sumEl.hidden = true; firstEl.hidden = false; } return; }
          var avg = Math.round((Number(s.average) || 0) * 10) / 10;
          var num = root.querySelector('.blko-soda-reviews__num'), rs = root.querySelector('.blko-soda-rstars--lg'), bs = root.querySelector('.blko-soda-reviews__based');
          if (num) num.textContent = avg.toFixed(1);
          if (rs) { rs.style.setProperty('--rating', avg); rs.setAttribute('aria-label', avg.toFixed(1) + ' / 5'); }
          if (bs) bs.textContent = (root.dataset.basedOn || '{count}').replace('{count}', n);
          var h = s.histogram || {};
          root.querySelectorAll('.blko-soda-reviews__bar').forEach(function (b) {
            var c = Number(h[b.dataset.star]) || 0;
            b.querySelector('i').style.setProperty('--pct', Math.round(c * 100 / n) + '%');
            b.querySelector('b').textContent = c;
          });
          if (barsEl) barsEl.hidden = false;
          sumEl.hidden = false; firstEl.hidden = true;
          all = n; root.dataset.total = n;
        };
        var addCard = function (r) {
          var rating = Math.max(0, Math.min(5, Number(r.rating) || 0));
          var fl = String(r.flavor || '').trim(), fs = slugOf(fl);
          var c = mk('article', 'blko-soda-review');
          c.setAttribute('data-review', '');
          c.dataset.rating = Math.round(rating); c.dataset.flavor = fs; c.dataset.photo = r.photo_url ? '1' : '0';
          c.dataset.date = String(r.created_at || ''); c.dataset.helpful = Number(r.helpful) || 0;
          var rs = mk('span', 'blko-soda-rstars');
          rs.style.setProperty('--rating', rating); rs.setAttribute('role', 'img'); rs.setAttribute('aria-label', rating + ' / 5');
          c.appendChild(rs);
          c.appendChild(mk('h3', '', r.title || ''));
          c.appendChild(mk('p', '', r.body || ''));
          if (r.photo_url) { var im = mk('img', 'blko-soda-review__photo'); im.src = r.photo_url; im.alt = r.title || ''; im.loading = 'lazy'; c.appendChild(im); }
          var foot = mk('div', 'blko-soda-review__foot'), who = mk('span', 'blko-soda-review__who');
          who.appendChild(mk('b', '', r.author || ''));
          if (r.verified) who.appendChild(mk('span', 'blko-soda-review__badge', root.dataset.verifiedLabel || 'Verified buyer'));
          foot.appendChild(who);
          var d = r.created_at ? new Date(r.created_at) : null;
          if (d && !isNaN(d)) {
            var t = mk('time', '', d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
            t.setAttribute('datetime', d.toISOString().slice(0, 10));
            foot.appendChild(t);
          }
          c.appendChild(foot);
          if (fl) {
            c.appendChild(mk('span', 'blko-soda-review__flavor', fl));
            if (flavor && !flavor.querySelector('option[value="' + fs + '"]')) { var o = mk('option', '', fl); o.value = fs; flavor.appendChild(o); }
          }
          cards.push(c); grid.appendChild(c);
        };
        /* Loading state: skeleton cards before the first page, a dimmed grid when the sort changes, a busy "Load more" button. */
        var skel = null, moreLabel = more ? more.textContent : '';
        var busy = function (on, reset) {
          root.setAttribute('aria-busy', on ? 'true' : 'false');
          if (on && reset && !cards.length && !skel) {
            skel = mk('div', 'blko-soda-reviews__skel');
            skel.setAttribute('aria-hidden', 'true');
            for (var k = 0; k < 3; k++) {
              var sc = mk('div', 'blko-soda-reviews__skel-card');
              ['s', 'l', 'l', 'm'].forEach(function (w) { sc.appendChild(mk('i', 'blko-soda-reviews__skel-line is-' + w)); });
              skel.appendChild(sc);
            }
            list.parentNode.insertBefore(skel, list);
          }
          if (!on && skel) { skel.remove(); skel = null; }
          grid.classList.toggle('is-loading', !!(on && reset && cards.length));
          if (more && !reset) { more.disabled = on; more.textContent = on ? (root.dataset.loadingLabel || 'Loading…') : moreLabel; }
        };
        var load = function (reset) {
          var mine = ++gen, p = reset ? 1 : page + 1;
          busy(true, reset);
          fetch(reqUrl(p), { headers: { Accept: 'application/json' } })
            .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
            .then(function (j) {
              if (mine !== gen) return;
              if (reset) { cards.forEach(function (c) { c.remove(); }); cards.length = 0; }
              else st.shown += step;
              page = p; hasMore = !!j.has_more;
              (j.reviews || []).forEach(addCard);
              showSummary(j.summary);
              list.hidden = !cards.length;
              apply();
              busy(false, reset);
            })
            .catch(function () { if (mine === gen) busy(false, reset); /* keep the server-rendered state; never show a broken section */ });
        };
        root.loadMore = function () { load(false); };
        if (sort) sort.addEventListener('change', function () { load(true); });
        load(true);
      }
      apply();
    }
  });

  /* Cart: drawer open/close, ajax add to cart (any form or [data-add-to-cart] button), quantity changes. Wrap the page in <blko-soda-cart>. */
  define('blko-soda-cart', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var demo = root.hasAttribute('data-demo');
      var base = (root.dataset.root || '/').replace(/\/$/, '');
      var drawer = function () { return root.querySelector('[data-cart-drawer]'); };
      var open = function () { var d = drawer(); if (d) { d.classList.add('is-open'); document.documentElement.style.overflow = 'hidden'; } };
      var close = function () { var d = drawer(); if (d) d.classList.remove('is-open'); document.documentElement.style.overflow = ''; };
      var bump = function (n) {
        root.querySelectorAll('[data-cart-count]').forEach(function (c) { c.textContent = n; c.hidden = n === 0; });
      };
      var paint = function (sections) {
        var html = sections && sections['cart-drawer'];
        var d = drawer();
        if (!html || !d) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var next = doc.querySelector('[data-drawer-content]');
        var cur = d.querySelector('[data-drawer-content]');
        if (next && cur) cur.replaceWith(next);
        bump(next ? Number(next.dataset.count) : 0);
      };
      var paintDrawer = function () {
        /* Canvas themes have no Section Rendering API: templates/cart.drawer.liquid renders just the drawer block. */
        return fetch(base + '/cart?view=drawer', { headers: { Accept: 'text/html' } })
          .then(function (r) { return r.text(); }).then(function (html) { paint({ 'cart-drawer': html }); });
      };
      /* Product Options add-on lines (_po_linked) go when their parent variant has left the cart. */
      var dropOrphans = function () {
        return fetch(base + '/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
          var ids = {};
          (c.items || []).forEach(function (l) { if (!(l.properties && l.properties._po_linked)) ids[String(l.variant_id)] = 1; });
          var gone = (c.items || []).filter(function (l) { return l.properties && l.properties._po_linked && l.properties._po_parent && !ids[l.properties._po_parent]; });
          if (!gone.length) return false;
          var updates = {};
          gone.forEach(function (l) { updates[l.key] = 0; });
          return fetch(base + '/cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ updates: updates }) }).then(function () { return true; });
        });
      };
      var refresh = function () {
        return dropOrphans().then(function () { return paintDrawer(); }, function () { return paintDrawer(); });
      };
      var post = function (url, body) {
        return fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
          .then(function (r) { return r.json(); });
      };
      /* Public: add line items, optionally apply a discount code, then show the drawer. Used by the bundle section. */
      this.add = function (items, code) {
        if (demo) {
          var added = items.reduce(function (s, i) { return s + (i.quantity || 1); }, 0);
          var cur = 0;
          root.querySelectorAll('[data-cart-count]').forEach(function (c) { cur = Math.max(cur, Number(c.textContent) || 0); });
          bump(cur + added);
          open();
          return Promise.resolve();
        }
        return post('/cart/add.js', { items: items }).then(function (res) {
          if (res.status && res.status >= 400) throw new Error(res.description || res.message);
          if (!code) return null;
          return fetch(base + '/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
            var codes = (c.discount_codes || []).map(function (x) { return x.code; });
            if (codes.indexOf(code) < 0) codes.push(code);
            return post('/cart/update.js', { discount: codes.join(',') });
          });
        }).then(refresh).then(open);
      };
      /* Loading state on the clicked control: spinner via .is-loading, blocks double clicks. */
      var busy = function (el, on) {
        if (!el) return;
        el.disabled = on;
        el.classList.toggle('is-loading', on);
        if (on) el.setAttribute('aria-busy', 'true'); else el.removeAttribute('aria-busy');
      };
      var fail = function (btn) {
        return function (err) {
          if (btn) { btn.disabled = false; }
          window.alert((err && err.message) || 'Could not add to cart');
        };
      };
      root.addEventListener('click', function (e) {
        var t = e.target;
        if (t.closest('[data-cart-open]')) {
          e.preventDefault();
          if (demo) { open(); return; }
          refresh().then(open, open);
          return;
        }
        if (t.closest('[data-cart-close]')) { close(); return; }
        var q = t.closest('[data-qty]');
        if (q && !demo) {
          var d = drawer(); if (d) d.classList.add('is-loading');
          busy(q, true);
          var done = function () { busy(q, false); var d2 = drawer(); if (d2) d2.classList.remove('is-loading'); };
          post('/cart/change.js', { id: q.dataset.qty, quantity: Number(q.dataset.to) })
            .then(refresh)
            .then(done, done);
          return;
        }
        var b = t.closest('[data-add-to-cart]');
        if (b && !b.closest('form') && b.dataset.id) {
          e.preventDefault();
          var item = { id: Number(b.dataset.id), quantity: Number(b.dataset.quantity) || 1 };
          if (b.dataset.sellingPlan) item.selling_plan = Number(b.dataset.sellingPlan);
          busy(b, true);
          root.add([item]).then(function () { busy(b, false); }, function (err) { busy(b, false); fail(b)(err); });
        }
      });
      /* Cart drawer discounts: apply a code (checked for applicability) or remove one. */
      var getCart = function () { return fetch(base + '/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }); };
      var codesOf = function (c) { return (c.discount_codes || []).map(function (x) { return x.code; }); };
      var discErr = function (form, msg) {
        var p = form.parentNode.querySelector('[data-disc-err]');
        if (!p) return;
        p.textContent = msg || '';
        p.hidden = !msg;
      };
      root.addEventListener('submit', function (e) {
        var f = e.target;
        if (!f.matches || !f.matches('[data-disc-form]')) return;
        e.preventDefault();
        if (demo) return;
        var input = f.querySelector('input[name=code]');
        var code = (input.value || '').trim();
        var btn = f.querySelector('[data-disc-apply]');
        if (!code) return;
        discErr(f, '');
        busy(btn, true);
        var bad = function () { discErr(f, "This code can't be used with your cart"); };
        getCart().then(function (c) {
          var codes = codesOf(c);
          var had = codes.some(function (x) { return x.toLowerCase() === code.toLowerCase(); });
          if (!had) codes.push(code);
          return post('/cart/update.js', { discount: codes.join(',') }).then(getCart).then(function (c2) {
            var ok = (c2.discount_codes || []).some(function (x) { return x.code.toLowerCase() === code.toLowerCase() && x.applicable !== false; });
            if (ok) return refresh();
            if (had) { bad(); return null; }
            var rest = codesOf(c2).filter(function (x) { return x.toLowerCase() !== code.toLowerCase(); });
            return post('/cart/update.js', { discount: rest.join(',') }).then(bad);
          });
        }).then(function () { busy(btn, false); }, function () { busy(btn, false); bad(); });
      });
      root.addEventListener('click', function (e) {
        var x = e.target.closest ? e.target.closest('[data-disc-remove]') : null;
        if (!x || demo) return;
        var code = x.dataset.discRemove;
        x.disabled = true;
        getCart().then(function (c) {
          var rest = codesOf(c).filter(function (k) { return k.toLowerCase() !== code.toLowerCase(); });
          return post('/cart/update.js', { discount: rest.join(',') });
        }).then(refresh).then(null, function () { x.disabled = false; });
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      root.addEventListener('submit', function (e) {
        var f = e.target;
        if (!f.matches || !f.matches('form[action*="/cart/add"]')) return;
        e.preventDefault();
        var btn = f.querySelector('[type=submit]');
        busy(btn, true);
        var fd = new FormData(f);
        var item = { quantity: Number(fd.get('quantity')) || 1, id: Number(fd.get('id')) };
        if (fd.get('selling_plan')) item.selling_plan = Number(fd.get('selling_plan'));
        /* line item properties: inputs named properties[Name] (product options, gift message ...) */
        fd.forEach(function (v, k) {
          var m = /^properties\[(.+)\]$/.exec(k);
          if (m && typeof v === 'string' && v !== '') { item.properties = item.properties || {}; item.properties[m[1]] = v; }
        });
        var items = [item];
        /* AOV.ai Product Options values linked to a product variant: one extra line each, tied to the parent by _po_parent */
        try { JSON.parse(f.dataset.poLinked || '[]').forEach(function (l) { l.quantity = 1; l.properties._po_parent = String(item.id); items.push(l); }); } catch (err) {}
        root.add(items).then(function () { busy(btn, false); }, function (err) { busy(btn, false); fail(btn)(err); });
      });
    }
  });

  /* Recommendations ("You may also like"): the server renders the fallback cards. When data-url is set, swap in product
     recommendations for the first cart line via the JSON API (/recommendations/products.json). Cart changes re-render the drawer or cart page,
     which reconnects this element; results are cached per product id and the fetch is debounced. */
  var recsCache = {};
  var recsTimer = null;
  define('blko-soda-recs', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this;
      var url = root.dataset.url;
      var pid = root.dataset.productId;
      if (!url || !pid) return;
      var limit = Number(root.dataset.limit) || 4;
      var skip = (root.dataset.cartIds || '').split(',').filter(Boolean);
      var intent = root.dataset.intent === 'complementary' ? 'complementary' : 'related';
      var key = pid + '|' + intent + '|' + limit;
      var money = function (c) {
        try { return new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: root.dataset.currency || 'USD' }).format(c / 100); }
        catch (e) { return (c / 100).toFixed(2); }
      };
      var cents = function (v) { return typeof v === 'string' && v.indexOf('.') > -1 ? Math.round(parseFloat(v) * 100) : Number(v) || 0; };
      var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.5C5.5 16 3 12.6 3 9.2 3 6.6 5 4.8 7.3 4.8c1.8 0 3.5 1 4.7 2.9 1.2-1.9 2.9-2.9 4.7-2.9C19 4.8 21 6.6 21 9.2c0 3.4-2.5 6.8-9 11.3z"/></svg>';
      var esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
      var card = function (p, i) {
        var v = (p.variants || []).filter(function (x) { return x.available; })[0];
        if (!v) return null;
        var price = cents(v.price), was = cents(v.compare_at_price);
        var img = p.featured_image ? (p.featured_image.src || p.featured_image) : '';
        var tile = root.hasAttribute('data-tiles') ? ' style="--tile-bg:var(--color-pastel-' + (i % 5 + 1) + ', #ffc9d6)"' : '';
        var li = document.createElement('li');
        li.className = 'blko-soda-rec';
        li.setAttribute('data-rec-id', p.id);
        li.innerHTML = '<a class="blko-soda-rec__img" href="' + esc(p.url) + '"' + tile + '>' + (img ? '<img src="' + esc(img) + '" alt="' + esc(p.title) + '" width="100" height="100" loading="lazy">' : '') + '</a>' +
          '<button type="button" class="blko-soda-heart blko-soda-heart--sm" data-wishlist-toggle data-handle="' + esc(p.handle) + '" data-name="' + esc(p.title) + '" aria-pressed="false" aria-label="Save ' + esc(p.title) + ' to wishlist">' + HEART + '</button>' +
          '<a class="blko-soda-rec__name" href="' + esc(p.url) + '">' + esc(p.title) + '</a>' +
          '<p class="blko-soda-rec__price">' + (was > price ? '<s>' + money(was) + '</s>' : '') + '<span>' + money(price) + '</span></p>' +
          '<button type="button" class="blko-soda-rec__add" data-add-to-cart data-id="' + v.id + '">+ Add</button>';
        return li;
      };
      var apply = function (products) {
        if (!root.isConnected) return;
        var list = root.querySelector('[data-recs-list]');
        var cards = (products || []).filter(function (p) { return skip.indexOf(String(p.id)) < 0 && !p.requires_selling_plan; }).map(card).filter(Boolean).slice(0, limit);
        if (!cards.length || !list) return;
        list.textContent = '';
        cards.forEach(function (c) { list.appendChild(c); });
        root.hidden = false;
      };
      var load = function () {
        if (!recsCache[key]) {
          var q = '.json?product_id=' + encodeURIComponent(pid) + '&limit=' + Math.min(10, limit + skip.length) + '&intent=' + intent;
          recsCache[key] = fetch(url + q, { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return (j && j.products) || []; }).catch(function () { return []; });
          recsCache[key].then(function (h) { if (!h.length) delete recsCache[key]; });
        }
        /* Server-rendered fallback cards stay if the JSON call returns nothing. */
        recsCache[key].then(function (h) { if (h.length) apply(h); else root.hidden = false; });
      };
      if (recsCache[key]) { load(); return; }
      clearTimeout(recsTimer);
      recsTimer = setTimeout(load, 250);
    }
  });

  /* Store locator: filter [data-store] by flavor chips, text and zip prefix. */
  define('blko-soda-locator', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var root = this, stores = this.querySelectorAll('[data-store]');
      var q = this.querySelector('[data-q]'), zip = this.querySelector('[data-zip]');
      var count = this.querySelector('[data-count]'), empty = this.querySelector('[data-empty]');
      var chips = this.querySelectorAll('[data-flavor]');
      var apply = function () {
        var text = (q.value || '').trim().toLowerCase();
        var z = (zip.value || '').trim().slice(0, 3);
        var on = [].filter.call(chips, function (c) { return c.getAttribute('aria-pressed') === 'true'; }).map(function (c) { return c.dataset.flavor; });
        var n = 0;
        stores.forEach(function (s) {
          var fl = (s.dataset.flavors || '').split(',');
          var ok = (!text || (s.dataset.text || '').indexOf(text) > -1) &&
            (!z || (s.dataset.zip || '').indexOf(z) === 0) &&
            on.every(function (f) { return fl.indexOf(f) > -1; });
          s.hidden = !ok;
          if (ok) n++;
        });
        count.textContent = n;
        empty.hidden = n > 0;
      };
      chips.forEach(function (c) {
        c.addEventListener('click', function () { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); apply(); });
      });
      q.addEventListener('input', apply);
      zip.addEventListener('input', apply);
      this.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); apply(); });
      apply();
    }
  });

  /* FAQ category filter. */
  define('blko-soda-qa', class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound) return;
      this.dataset.bound = '';
      var items = this.querySelectorAll('[data-item]'), tabs = this.querySelectorAll('[data-cat]:not([data-item])');
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          tabs.forEach(function (o) { o.setAttribute('aria-pressed', o === tab ? 'true' : 'false'); });
          items.forEach(function (i) { i.hidden = !!tab.dataset.cat && i.dataset.cat !== tab.dataset.cat; });
        });
      });
    }
  });

  /* Arrow slider: <blko-soda-slider> holds [data-prev], [data-next], .blko-soda-slider__viewport (overflow hidden) and
     .blko-soda-slider__track (translateX). No native scrolling: arrows and touch swipes move one page of fully visible items.
     Optional attributes: loop (endless: the track is padded with clones on both sides and one step moves by a page of slides, the first
     and last slides wrap around) and edge-arrows (CSS only: arrows sit at the left and right edge of the row). In loop mode the first full slide
     starts after a lead so partial slides peek at both edges.
     Re-measures on resize, on content or [hidden] changes in the track, and when the element is re-inserted (cart drawer re-renders). */
  define('blko-soda-slider', class extends HTMLElement {
    connectedCallback() {
      var root = this;
      if (root._on) return;
      root._on = true;
      var pos = 0;
      var loop = root.hasAttribute('loop');
      var idx = 0, copies = 0, built = '', lead = 0, page = 1, count = 0;
      var view = function () { return root.querySelector('.blko-soda-slider__viewport'); };
      var track = function () { return root.querySelector('.blko-soda-slider__track'); };
      var items = function () {
        var t = track();
        return t ? Array.prototype.filter.call(t.children, function (c) { return !c.hidden && c.offsetWidth > 0; }) : [];
      };
      var left = function (el) { return el.offsetLeft; };
      var maxPos = function () { var v = view(), t = track(); return v && t ? Math.max(0, t.offsetWidth - v.clientWidth) : 0; };
      var snap = function (fn) {
        var t = track();
        t.style.transition = 'none';
        fn();
        void t.offsetWidth;
        t.style.transition = '';
      };
      var build = function () {
        var t = track(), v = view();
        if (!t || !v || !v.clientWidth) return false;
        var o = Array.prototype.filter.call(t.children, function (c) { return !c.hasAttribute('data-clone'); });
        if (o.length < 2 || !o[0].offsetWidth) return false;
        var step = o[0].offsetWidth, vw = v.clientWidth;
        var key = vw + '|' + o.length + '|' + step;
        if (key !== built) {
          Array.prototype.slice.call(t.querySelectorAll(':scope > [data-clone]')).forEach(function (c) { c.remove(); });
          copies = Math.ceil(vw * 1.5 / (o.length * step)) + 1;
          var before = document.createDocumentFragment(), after = document.createDocumentFragment();
          for (var c = 0; c < copies; c++) {
            o.forEach(function (el) {
              [before, after].forEach(function (frag) {
                var k = el.cloneNode(true);
                k.setAttribute('data-clone', '');
                k.setAttribute('aria-hidden', 'true');
                k.removeAttribute('id');
                Array.prototype.forEach.call(k.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
                Array.prototype.forEach.call(k.querySelectorAll('a,button,input,select,textarea'), function (n) { n.tabIndex = -1; });
                frag.appendChild(k);
              });
            });
          }
          t.insertBefore(before, o[0]);
          t.appendChild(after);
          built = key;
          if (root._mo) root._mo.takeRecords();
        }
        count = o.length;
        var n = Math.max(1, Math.floor(vw / step)), rest = vw - n * step;
        if (rest < step * 0.3 && n > 1) { n--; rest += step; }
        lead = rest / 2;
        page = Math.max(1, n - 1);
        return true;
      };
      var applyLoop = function () {
        var t = track(), v = view();
        if (!t || !v) return;
        var prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
        var was = built, ok = build();
        if (prev) { prev.hidden = !ok; prev.disabled = false; }
        if (next) { next.hidden = !ok; next.disabled = false; }
        root.classList.toggle('is-fit', !ok);
        if (!ok) { t.style.transform = ''; return; }
        var lim = copies * count - page - 1;
        idx = Math.max(-lim, Math.min(idx, count + lim));
        var el = t.children[copies * count + idx];
        if (el) {
          var set = function () { pos = el.offsetLeft - lead; t.style.transform = 'translateX(' + (-pos) + 'px)'; };
          if (was !== built) snap(set); else set();
        }
        if (v.scrollLeft) v.scrollLeft = 0;
      };
      var wrap = function () {
        if (!loop || !count || (idx >= 0 && idx < count)) return;
        snap(function () { idx = ((idx % count) + count) % count; applyLoop(); });
      };
      var apply = function () {
        if (loop) return applyLoop();
        var t = track(), v = view();
        if (!t || !v) return;
        var max = maxPos();
        pos = Math.max(0, Math.min(pos, max));
        t.style.transform = pos ? 'translateX(' + (-pos) + 'px)' : '';
        if (v.scrollLeft) v.scrollLeft = 0;
        var prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
        var fits = v.clientWidth > 0 && max <= 1;
        if (prev) { prev.hidden = fits; prev.disabled = pos <= 1; }
        if (next) { next.hidden = fits; next.disabled = pos >= max - 1; }
        root.classList.toggle('is-fit', fits);
      };
      var go = function (dir) {
        if (loop) { build(); idx += dir * page; applyLoop(); return; }
        var v = view(), list = items();
        if (!v || !list.length) return;
        var vw = v.clientWidth, max = maxPos(), target = pos, i;
        if (dir > 0) {
          for (i = 0; i < list.length; i++) { if (left(list[i]) + list[i].offsetWidth > pos + vw + 1) break; }
          target = i < list.length ? left(list[i]) : max;
        } else {
          for (i = list.length - 1; i >= 0; i--) { if (left(list[i]) < pos - 1) break; }
          if (i < 0) target = 0;
          else {
            var k = i;
            while (k > 0 && left(list[i]) + list[i].offsetWidth - left(list[k - 1]) <= vw + 1) k--;
            target = left(list[k]);
          }
        }
        pos = Math.max(0, Math.min(target, max));
        apply();
      };
      var reveal = function (el) {
        var v = view(), a = el, t = track();
        while (a && a.parentNode !== t) a = a.parentNode;
        if (!a) return;
        if (loop) {
          var at = a.offsetLeft - pos;
          if (count && (at < 0 || at + a.offsetWidth > v.clientWidth)) { idx = Array.prototype.indexOf.call(t.children, a) - copies * count; applyLoop(); }
          return;
        }
        var l = left(a), r = l + a.offsetWidth;
        if (l < pos) pos = l; else if (r > pos + v.clientWidth) pos = r - v.clientWidth;
        apply();
      };
      root.addEventListener('click', function (e) {
        if (root._swiped) { root._swiped = false; if (!e.target.closest('[data-prev],[data-next]')) { e.preventDefault(); e.stopPropagation(); return; } }
        var b = e.target.closest && e.target.closest('[data-prev],[data-next]');
        if (b && root.contains(b) && !b.disabled) go(b.hasAttribute('data-next') ? 1 : -1);
      }, true);
      root.addEventListener('focusin', function (e) { var t = track(); if (t && t.contains(e.target)) reveal(e.target); });
      root.addEventListener('scroll', function (e) { if (e.target && e.target.scrollLeft) e.target.scrollLeft = 0; }, true);
      var sx = 0, sy = 0, down = false;
      root.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' || !e.target.closest('.blko-soda-slider__viewport')) return;
        down = true; sx = e.clientX; sy = e.clientY; root._swiped = false;
      });
      root.addEventListener('pointerup', function (e) {
        if (!down) return;
        down = false;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) { root._swiped = true; go(dx < 0 ? 1 : -1); setTimeout(function () { root._swiped = false; }, 400); }
      });
      root.addEventListener('pointercancel', function () { down = false; });
      var again = function () { requestAnimationFrame(apply); };
      root.addEventListener('transitionend', function (e) { if (loop && e.target === track() && e.propertyName === 'transform') wrap(); });
      if (window.ResizeObserver) {
        root._ro = new ResizeObserver(again);
        root._ro.observe(root);
        var v0 = view(); if (v0) root._ro.observe(v0);
        var t0 = track(); if (t0) root._ro.observe(t0);
      }
      if (window.MutationObserver) {
        root._mo = new MutationObserver(again);
        root._mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
      }
      window.addEventListener('resize', again);
      root._off = function () { window.removeEventListener('resize', again); };
      apply();
    }
    disconnectedCallback() {
      if (this._ro) this._ro.disconnect();
      if (this._mo) this._mo.disconnect();
      if (this._off) this._off();
      this._on = false;
    }
  });
})();
