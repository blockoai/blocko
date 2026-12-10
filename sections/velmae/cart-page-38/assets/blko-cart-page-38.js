/* Velmae base JS (vm-scope.py): runs once per page, whatever number of Velmae blocks load it. */
(() => {
if (window.blkoVmBase) return;
window.blkoVmBase = true;
// Cart state and header count follow cart-drawer-13 and header-19.
// Wishlist storage and events follow wishlist-heart-01.
const publish = (target, name, detail) =>
  target.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

function define(name, element) {
  if (!customElements.get(name)) customElements.define(name, element);
}

define('blko-vm-store', class extends HTMLElement {
  #listeners;
  #refresh;
  #queue = Promise.resolve();
  #reduced = matchMedia('(prefers-reduced-motion: reduce)');

  connectedCallback() {
    if (this.#listeners) return;
    this.#listeners = new AbortController();
    const options = { signal: this.#listeners.signal };
    const motion = () => {
      document.documentElement.dataset.blkoVmMotion = this.#reduced.matches ? 'reduced' : 'full';
    };
    motion();
    this.#reduced.addEventListener('change', motion, options);
    this.addEventListener('click', this.#click, options);
    this.addEventListener('submit', this.#submit, options);
    document.addEventListener('cart:refresh', this.#onRefresh, options);
    document.addEventListener('blko:cart:updated', this.#onUpdated, options);
    document.addEventListener('blko:cart:add', this.#onAdd, options);
    document.addEventListener('blko:cart:open', event => this.#open(event.detail?.trigger), options);
    document.addEventListener('shopify:section:load', () => this.refresh(), options);
    window.addEventListener('pageshow', event => {
      if (event.persisted) this.refresh();
    }, options);
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#listeners = undefined;
    this.#refresh?.abort();
  }

  get #root() {
    const root = window.Shopify?.routes?.root || this.dataset.root || '/';
    return root.endsWith('/') ? root : root + '/';
  }

  #count(count) {
    this.querySelectorAll('[data-cart-count]').forEach(node => {
      node.textContent = count;
      if (node.hasAttribute('data-hide-empty')) node.hidden = count === 0;
    });
    this.querySelectorAll('[data-cart-count-label]').forEach(node => {
      node.setAttribute('aria-label', node.dataset.cartCountLabel.replace('#', count));
    });
  }

  #open(trigger) {
    const wrapper = this.querySelector('[data-blko-vm-cart-drawer]');
    const dialog = wrapper instanceof HTMLDialogElement ? wrapper : wrapper?.querySelector('dialog');
    if (!dialog) return false;
    if (!dialog.open) {
      dialog.showModal();
      if (trigger instanceof HTMLElement) {
        dialog.addEventListener('close', () => {
          if (trigger.isConnected) trigger.focus();
        }, { once: true });
      }
    }
    return true;
  }

  #click = event => {
    const close = event.target.closest('[data-blko-vm-cart-close]');
    if (close) {
      close.closest('dialog')?.close();
      return;
    }
    const trigger = event.target.closest('[data-cart-open], [data-blko-cart-open]');
    if (!trigger || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (this.#open(trigger)) {
      event.preventDefault();
      this.refresh();
    }
  };

  #onRefresh = event => {
    this.refresh();
    if (event.detail?.open === true) this.#open(event.detail?.trigger);
  };

  #onUpdated = event => {
    const count = event.detail?.item_count;
    if (!Number.isInteger(count)) {
      this.refresh();
      return;
    }
    this.#refresh?.abort();
    this.#count(count);
  };

  #onAdd = event => {
    this.refresh();
    if (event.detail?.open !== false) this.#open(event.detail?.trigger);
  };

  async refresh() {
    this.#refresh?.abort();
    const controller = new AbortController();
    this.#refresh = controller;
    try {
      const response = await fetch(this.#root + 'cart.js', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok) return;
      const cart = await response.json();
      if (!controller.signal.aborted && Number.isInteger(cart.item_count)) {
        publish(document, 'blko:cart:updated', cart);
      }
    } catch {
      // The server-rendered count remains available when refresh fails.
    }
  }

  add(payload, { trigger, open = true } = {}) {
    const request = async () => {
      const isForm = payload instanceof FormData;
      const response = await fetch(this.#root + 'cart/add.js', {
        method: 'POST',
        headers: isForm ? { Accept: 'application/json' } : {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: isForm ? payload : JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) {
        const failure = new Error('Cart add failed');
        failure.customerMessage = typeof data.description === 'string' ? data.description : '';
        throw failure;
      }
      publish(document, 'blko:cart:add', { items: data.items ?? [data], response: data, trigger, open });
      return data;
    };
    const result = this.#queue.then(request);
    this.#queue = result.catch(() => {});
    return result;
  }

  #submit = async event => {
    const form = event.target;
    if (event.defaultPrevented || !form.matches('form[data-vm-cart-add]')) return;
    event.preventDefault();
    if (form.hasAttribute('aria-busy')) return;
    const button = event.submitter || form.querySelector('[type="submit"]');
    const status = form.querySelector('[data-cart-status]');
    const label = button?.textContent.trim();
    const controls = [...form.querySelectorAll('[data-shade]')].filter(control => !control.disabled);
    form.setAttribute('aria-busy', 'true');
    button?.setAttribute('aria-disabled', 'true');
    controls.forEach(control => { control.disabled = true; });
    if (status) {
      delete status.dataset.state;
      status.textContent = '';
    }
    try {
      await this.add(new FormData(form), { trigger: button, open: form.dataset.vmOpenDrawer !== 'false' });
      if (button?.dataset.added) {
        button.textContent = button.dataset.added;
        if (status) {
          status.dataset.state = 'success';
          status.textContent = button.dataset.added;
        }
        await new Promise(resolve => setTimeout(resolve, 1200));
        if (status) {
          delete status.dataset.state;
          status.textContent = '';
        }
      }
    } catch (error) {
      if (status) status.textContent = error.customerMessage || status.dataset.error;
    } finally {
      if (button?.dataset.added) button.textContent = label;
      form.removeAttribute('aria-busy');
      button?.removeAttribute('aria-disabled');
      controls.forEach(control => { control.disabled = false; });
    }
  };
});

define('blko-vm-shades', class extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', this.#click);
    this.addEventListener('keydown', this.#key);
    if (this.hasAttribute('data-card-shade-preview')) this.hidden = false;
    this.#updateTabStop();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#click);
    this.removeEventListener('keydown', this.#key);
  }

  #visibleChips() {
    return [...this.querySelectorAll('[data-shade]')].filter(chip => !chip.hidden && !chip.disabled);
  }

  #updateTabStop() {
    const visible = this.#visibleChips();
    const current = visible.find(chip => chip.getAttribute('aria-checked') === 'true') ?? visible[0];
    this.querySelectorAll('[data-shade]').forEach(chip => {
      chip.tabIndex = chip === current ? 0 : -1;
    });
  }

  #key = event => {
    const steps = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
    const step = steps[event.key];
    if (!step) return;
    const chips = this.#visibleChips();
    const index = chips.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const next = chips[(index + step + chips.length) % chips.length];
    this.#select(next);
    next.focus();
  };

  expand() {
    const more = this.querySelector('[data-more-shades]');
    const firstExtra = this.querySelector('[data-extra-shade][hidden]');
    this.querySelectorAll('[data-extra-shade]').forEach(chip => { chip.hidden = false; });
    if (more) {
      more.setAttribute('aria-expanded', 'true');
      more.hidden = true;
    }
    this.#updateTabStop();
    return firstExtra;
  }

  #click = event => {
    if (event.target.closest('[data-more-shades]')) {
      this.expand()?.focus();
      return;
    }
    const chip = event.target.closest('[data-shade]');
    if (chip && !chip.disabled) this.#select(chip);
  };

  #select(chip) {
    this.querySelectorAll('[data-shade]').forEach(node => {
      node.setAttribute('aria-checked', String(node === chip));
    });
    this.#updateTabStop();
    const { variant, name, depth, undertone, available, image, price, priceMarkup, addLabel } = chip.dataset;
    publish(this, 'blko:shade', {
      handle: this.dataset.product, variantId: variant, name, depth, undertone,
      available: available === 'true', image, price: Number(price),
      swatch: chip.firstElementChild.style.getPropertyValue('--blko-vm-swatch').trim(),
      priceMarkup, addLabel
    });
  }
});

define('blko-vm-product-card', class extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', this.#choose);
    this.addEventListener('blko:shade', this.#select);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#choose);
    this.removeEventListener('blko:shade', this.#select);
  }

  #choose = event => {
    const trigger = event.target.closest('[data-select-shade]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const picker = this.querySelector('blko-vm-shades');
    const first = picker?.querySelector('[data-shade]');
    if (!first) return;
    event.preventDefault();
    picker.expand();
    first.focus();
  };

  #select = event => {
    const { variantId, available, image, priceMarkup, addLabel } = event.detail;
    this.querySelector('input[name="id"]').value = variantId;
    const button = this.querySelector('[data-card-add]');
    button.textContent = addLabel;
    button.disabled = !available;
    button.hidden = false;
    this.querySelector('[data-select-shade]').hidden = true;
    // This HTML is escaped into a data attribute by the server-rendered price snippet.
    this.querySelector('[data-card-price]').innerHTML = priceMarkup;
    if (image) {
      const media = this.querySelector('[data-card-media]');
      let img = media.querySelector('[data-card-image]');
      if (!img) {
        img = document.createElement('img');
        img.className = 'blko-vm-card-image';
        img.alt = '';
        img.width = 720;
        img.height = 1080;
        img.dataset.cardImage = '';
        media.querySelector('.blko-vm-card-placeholder')?.remove();
        media.prepend(img);
      }
      img.src = image;
    }
    this.querySelector('blko-vm-wish-heart')?.setAttribute('data-variant', variantId);
  };
});

const listKey = 'blko-wishlist';
const variantKey = 'blko-wishlist-variants';
let memory;

function storage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeWishlist(list, variants) {
  memory = { list, variants };
  try {
    localStorage.setItem(listKey, JSON.stringify(list));
    localStorage.setItem(variantKey, JSON.stringify(variants));
    memory = undefined;
    return true;
  } catch {
    return false;
  }
}

function readWishlist() {
  if (memory) return memory;
  const stored = storage(listKey);
  const rawVariants = storage(variantKey);
  const variants = Object.assign(Object.create(null),
    rawVariants && typeof rawVariants === 'object' && !Array.isArray(rawVariants) ? rawVariants : {});
  const list = [];
  const add = (handle, id) => {
    if (typeof handle !== 'string' || !handle) return;
    if (!list.includes(handle)) list.push(handle);
    if (id) {
      const ids = Array.isArray(variants[handle]) ? variants[handle].map(String) : [];
      variants[handle] = [...new Set([...ids, id])];
    }
  };
  for (const entry of Array.isArray(stored) ? stored : []) {
    if (typeof entry === 'string') add(...entry.split(':', 2));
  }
  const legacy = storage('blko:wishlist:v1');
  if (Array.isArray(legacy)) {
    for (const entry of legacy) {
      add(entry?.handle || entry?.url?.match?.(/\/products\/([^/?#]+)/)?.[1], String(entry?.variantId || ''));
    }
  }
  if (Array.isArray(legacy) || (Array.isArray(stored) && stored.some(entry => typeof entry === 'string' && entry.includes(':')))) {
    if (writeWishlist(list, variants) && Array.isArray(legacy)) {
      try { localStorage.removeItem('blko:wishlist:v1'); } catch { /* Retry migration next visit. */ }
    }
  }
  return { list, variants };
}

function savedShade({ list, variants }, handle, variantId) {
  const ids = variants[handle];
  return list.includes(handle) && (!variantId || !Array.isArray(ids) || ids.length === 0 || ids.map(String).includes(variantId));
}

// Header heart count (WISH-BUG 07/12): one per card on the Saved shades page, i.e. each saved shade, or the product
// when no shade was saved. Follows saves here, in other tabs and the page's own clean-up of removed products.
function paintWishCount() {
  const { list, variants } = readWishlist();
  const count = list.reduce((sum, handle) => sum + Math.max(1, Array.isArray(variants[handle]) ? variants[handle].length : 0), 0);
  for (const badge of document.querySelectorAll('[data-wish-count]')) {
    badge.textContent = String(count);
    badge.hidden = count === 0;
    const link = badge.closest('a');
    const label = link?.dataset.wishCountLabel;
    if (label) link.setAttribute('aria-label', count ? label.replace('#', count) : label.replace(/,.*$/, ''));
  }
}
document.addEventListener('blko:wishlist', paintWishCount);
window.addEventListener('storage', paintWishCount);
document.addEventListener('shopify:section:load', paintWishCount);
paintWishCount();

define('blko-vm-wish-heart', class extends HTMLElement {
  static observedAttributes = ['data-variant'];
  #listeners;
  #busy = false;

  connectedCallback() {
    this.#listeners?.abort();
    this.#listeners = new AbortController();
    const options = { signal: this.#listeners.signal };
    const button = this.querySelector('button');
    button.addEventListener('click', this.#toggle, options);
    document.addEventListener('blko:wishlist', this.#paint, options);
    document.addEventListener('blko-ui:wishlist', this.#paint, options);
    window.addEventListener('storage', this.#paint, options);
    button.hidden = false;
    this.#paint();
  }

  disconnectedCallback() { this.#listeners?.abort(); }
  attributeChangedCallback() { if (this.#listeners) this.#paint(); }

  #paint = () => {
    const saved = savedShade(readWishlist(), this.dataset.handle, this.dataset.variant);
    const button = this.querySelector('button');
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', saved ? this.dataset.removeLabel : this.dataset.saveLabel);
  };

  #toggle = async () => {
    if (this.#busy) return;
    const { handle, variant: variantId = '', error } = this.dataset;
    const state = readWishlist();
    const saved = !savedShade(state, handle, variantId);
    const status = this.querySelector('[role="status"]');
    status.textContent = '';
    this.#busy = true;
    try {
      let response;
      const change = { productId: handle, handle, variantId, saved };
      const event = new CustomEvent('blko:wishlist-save', {
        bubbles: true,
        cancelable: true,
        detail: { ...change, respond: result => { response = result; } }
      });
      const useLocal = this.dispatchEvent(event);
      const message = await response;
      if (message) throw new Error(message === 'login' ? error : message);
      if (!useLocal && response === undefined) return;

      // Read again after the app response so unrelated saves are preserved.
      const { list, variants } = readWishlist();
      const ids = Array.isArray(variants[handle]) ? variants[handle].map(String) : [];
      if (saved) {
        if (!list.includes(handle)) list.push(handle);
        if (variantId) variants[handle] = [...new Set([...ids, variantId])];
      } else if (variantId && ids.some(id => id !== variantId)) {
        variants[handle] = ids.filter(id => id !== variantId);
      } else {
        list.splice(0, list.length, ...list.filter(item => item !== handle));
        delete variants[handle];
      }
      writeWishlist(list, variants);
      const detail = { ...change, list, source: 'wishlist-button' };
      const target = this.isConnected ? this : document;
      publish(target, 'blko-ui:wishlist', detail);
      publish(target, 'blko:wishlist', detail);
    } catch (failure) {
      status.textContent = failure.message || error;
    } finally {
      this.#busy = false;
      this.#paint();
    }
  };
});

// ===== Motion system (V3) =====
// One IntersectionObserver for reveals, one rAF loop for parallax, a small rail helper.
// Hidden states exist only after .vm-motion is on <html>; reduced motion or ?motion=off keeps everything static.
const vmMotion = (() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const off = () => reduced.matches || /[?&](motion=off|static)\b/.test(location.search) || navigator.webdriver || !('IntersectionObserver' in window);
  let io;
  // A jump (anchor link, End key, restored scroll) can carry an element past the viewport without it
  // ever intersecting. Anything still waiting above the fold is shown on the next scroll.
  const pending = new Set();
  function catchUp() {
    for (const el of pending) {
      if (el.getBoundingClientRect().bottom <= 0) { el.classList.add('vm-in'); io.unobserve(el); pending.delete(el); }
    }
  }
  const parallax = new Set();
  let ticking = false;

  function splitLines(el) {
    if (el.dataset.vmSplit) return;
    el.dataset.vmSplit = '1';
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) texts.push(walker.currentNode);
    const words = [];
    for (const text of texts) {
      const frag = document.createDocumentFragment();
      for (const part of text.nodeValue.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(part); continue; }
        const line = document.createElement('span');
        line.className = 'vm-line';
        const word = document.createElement('span');
        word.className = 'vm-word';
        word.textContent = part;
        line.append(word);
        frag.append(line);
        words.push(line);
      }
      text.replaceWith(frag);
    }
    let top = null;
    let index = -1;
    for (const line of words) {
      const y = Math.round(line.offsetTop);
      if (top === null || Math.abs(y - top) > 4) { top = y; index += 1; }
      line.firstChild.style.setProperty('--vm-i', Math.min(index, 6));
    }
  }

  function prepare(el) {
    const kind = el.dataset.vmReveal;
    if (kind === 'stagger') {
      [...el.children].forEach((child, i) => child.style.setProperty('--vm-i', Math.min(i, 12)));
    } else if (kind === 'lines') {
      splitLines(el);
    }
  }

  function reveal(entries) {
    let batch = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
      const el = entry.target;
      if (el.dataset.vmReveal === 'up' && !el.style.getPropertyValue('--vm-i')) el.style.setProperty('--vm-i', Math.min(batch++, 5));
      el.classList.add('vm-in');
      io.unobserve(el);
      pending.delete(el);
    }
  }

  function updateParallax() {
    ticking = false;
    const vh = innerHeight;
    for (const el of parallax) {
      const box = el.getBoundingClientRect();
      if (box.bottom < -100 || box.top > vh + 100) continue;
      const progress = (box.top + box.height / 2) / (vh + box.height) - 0.5;
      const amount = Math.max(-24, Math.min(24, -progress * 48 * (Number(el.dataset.vmParallax) || 1)));
      el.style.setProperty('--vm-py', amount.toFixed(1) + 'px');
    }
  }
  const onScroll = () => {
    if (!ticking && parallax.size) { ticking = true; requestAnimationFrame(updateParallax); }
  };

  function rail(rootEl) {
    if (rootEl.dataset.vmRailReady) return;
    const track = rootEl.querySelector('[data-vm-rail]');
    if (!track) return;
    rootEl.dataset.vmRailReady = '1';
    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      rootEl.toggleAttribute('data-at-start', track.scrollLeft <= 2);
      rootEl.toggleAttribute('data-at-end', track.scrollLeft >= max);
      rootEl.toggleAttribute('data-no-scroll', max <= 0);
    };
    const step = dir => {
      const card = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const unit = card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
      const per = Math.max(1, Math.floor((track.clientWidth + gap) / unit));
      track.scrollBy({ left: dir * unit * per, behavior: reduced.matches ? 'auto' : 'smooth' });
    };
    rootEl.querySelectorAll('[data-vm-rail-prev]').forEach(b => b.addEventListener('click', () => step(-1)));
    rootEl.querySelectorAll('[data-vm-rail-next]').forEach(b => b.addEventListener('click', () => step(1)));
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
    update();
  }

  // Marquee: slow base speed, page scroll adds a gentle push that eases back within about 1.2s.
  let lastY = scrollY, lastT = performance.now(), boost = 0;
  addEventListener('scroll', () => {
    const now = performance.now();
    const v = Math.abs(scrollY - lastY) / Math.max(16, now - lastT) * 1000;
    boost = Math.min(4, Math.max(boost, v / 400));
    lastY = scrollY; lastT = now;
  }, { passive: true });
  function marquee(rootEl) {
    if (rootEl.dataset.vmMarqueeReady) return;
    const track = rootEl.querySelector('[data-vm-marquee-track]');
    const set = track?.firstElementChild;
    if (!set) return;
    rootEl.dataset.vmMarqueeReady = '1';
    const dir = Number(rootEl.dataset.vmMarquee) < 0 ? 1 : -1;
    let width = 0, x = 0, raf = 0, prev = 0, visible = false;
    const fill = () => {
      [...track.children].slice(1).forEach(node => node.dataset.vmClone && node.remove());
      width = set.getBoundingClientRect().width;
      if (!width) return;
      for (let i = 1; i < Math.ceil(innerWidth * 2 / width) + 1; i++) {
        const clone = set.cloneNode(true);
        clone.dataset.vmClone = '1';
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a, button, input, [tabindex]').forEach(n => n.setAttribute('tabindex', '-1'));
        track.append(clone);
      }
    };
    fill();
    if (off()) return;
    const speed = Number(rootEl.dataset.vmSpeed) || 28;
    const tick = now => {
      const dt = Math.min(64, now - prev) / 1000;
      prev = now;
      boost *= Math.pow(0.07, dt);
      if (width) {
        x += dir * speed * (1 + boost) * dt;
        x = ((x % width) - width) % width;
        track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    const run = on => {
      cancelAnimationFrame(raf);
      if (on && !reduced.matches && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(tick); }
    };
    new IntersectionObserver(entries => entries.forEach(entry => { visible = entry.isIntersecting; run(visible); })).observe(rootEl);
    document.addEventListener('visibilitychange', () => run(visible));
    reduced.addEventListener('change', () => { if (reduced.matches) { run(false); track.style.transform = ''; } });
    let timer = 0;
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(fill, 200); });
    document.fonts?.ready.then(fill);
  }

  function scan(scope = document) {
    scope.querySelectorAll('[data-vm-rail-root]').forEach(rail);
    scope.querySelectorAll('[data-vm-marquee]').forEach(marquee);
    if (off()) return;
    const fresh = [...scope.querySelectorAll('[data-vm-reveal]:not(.vm-in)')];
    fresh.forEach(el => { prepare(el); pending.add(el); io.observe(el); });
    // Above the fold never waits for the observer, images or fonts: reveal it in the next frame,
    // with a timer as backup for throttled tabs, so the first screen is readable within ~800ms.
    const firstScreen = () => {
      let batch = 0;
      for (const el of fresh) {
        if (!pending.has(el)) continue;
        const box = el.getBoundingClientRect();
        if (box.top < innerHeight && box.bottom > 0) {
          if (el.dataset.vmReveal === 'up' && !el.style.getPropertyValue('--vm-i')) el.style.setProperty('--vm-i', Math.min(batch++, 5));
          el.classList.add('vm-in'); io.unobserve(el); pending.delete(el);
        }
      }
    };
    requestAnimationFrame(firstScreen);
    setTimeout(firstScreen, 250);
    scope.querySelectorAll('[data-vm-parallax]').forEach(el => parallax.add(el));
    onScroll();
  }

  function start() {
    if (!off()) {
      root.classList.add('vm-motion');
      io = new IntersectionObserver(reveal, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('scroll', catchUp, { passive: true });
      setTimeout(() => { for (const el of pending) { const box = el.getBoundingClientRect(); if (box.top < innerHeight && box.bottom > 0) { el.classList.add('vm-in'); io.unobserve(el); pending.delete(el); } } }, 1500);
      addEventListener('resize', onScroll, { passive: true });
    }
    scan();
    document.addEventListener('shopify:section:load', event => scan(event.target));
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      root.classList.remove('vm-motion');
      document.querySelectorAll('[data-vm-reveal]').forEach(el => el.classList.add('vm-in'));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  return { scan };
})();
window.blkoVmMotion = vmMotion;

// Header scrolled state (tone only; nothing moves).
{
  let raf = 0;
  const mark = () => {
    raf = 0;
    const scrolled = scrollY > 40;
    document.querySelectorAll('[data-vm-header]').forEach(node => node.toggleAttribute('data-scrolled', scrolled));
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(mark); }, { passive: true });
  mark();
}
})();

/* section */
/* blko-vm-cart.js */
(() => {
const cartHeaders = { Accept: 'application/json' };
let mutation = Promise.resolve();

if (!customElements.get('blko-vm-bag')) {
  customElements.define('blko-vm-bag', class extends HTMLElement {
    #listeners;
    #refresh;
    #busy = false;
    #stale = false;

    connectedCallback() {
      if (this.#listeners) return;
      this.#listeners = new AbortController();
      const options = { signal: this.#listeners.signal };
      this.#enhance();
      this.addEventListener('click', this.#click, options);
      this.addEventListener('change', this.#change, options);
      this.querySelector('dialog')?.addEventListener('close', () => {
        this.#status('');
        this.removeAttribute('data-vm-settled');
      }, options);
      this.addEventListener('submit', this.#submit, options);
      document.addEventListener('blko:cart:updated', this.#updated, options);
      if (this.dataset.bagMode === 'page') this.#initialCart(options.signal);
    }

    disconnectedCallback() {
      this.#listeners?.abort();
      this.#listeners = undefined;
      this.#refresh?.abort();
    }

    get #active() {
      return this.dataset.bagMode === 'page' || this.querySelector('dialog')?.open;
    }

    async #initialCart(signal) {
      try {
        const response = await fetch(this.dataset.root + 'cart.js', { headers: cartHeaders, signal });
        if (response.ok && !signal.aborted && !this.#busy) {
          const cart = await response.json();
          if (!signal.aborted && !this.#busy) this.#updated({ detail: cart });
        }
      } catch {
        // The native bag remains available.
      }
    }

    #enhance() {
      this.dataset.bagReady = '';
      this.querySelectorAll('[data-bag-action][hidden], [data-bag-js][hidden]').forEach(node => { node.hidden = false; });
    }

    #status(message, error = false) {
      const status = this.querySelector('[data-bag-status]');
      status.textContent = message;
      status.dataset.error = String(error);
    }

    async #post(endpoint, body) {
      const response = await fetch(this.dataset.root + 'cart/' + endpoint + '.js', {
        method: 'POST',
        headers: { ...cartHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.description || result.message || 'Your bag could not be updated.');
      return result;
    }

    async #cart() {
      const response = await fetch(this.dataset.root + 'cart.js', { headers: cartHeaders, cache: 'no-store' });
      if (!response.ok) throw new Error('Your bag could not be refreshed.');
      return response.json();
    }

    #publish(cart) {
      document.dispatchEvent(new CustomEvent('blko:cart:updated', { detail: { ...cart, source: this } }));
    }

    #updated = ({ detail }) => {
      if (!this.#active || this.#busy || detail?.source === this) return;
      this.#stale = true;
      this.#render(detail).then(rendered => {
        if (rendered && this.#invalidGift()) this.#run(async () => '', { focus: '[data-bag-status]' });
      }).catch(error => { if (error.name !== 'AbortError') this.#status(error.message, true); });
    };

    #invalidGift() {
      return this.querySelector('[data-bag-gift][data-gift-remove="true"]')?.dataset.giftKey;
    }

    async #render(cart, focus, owned = false) {
      this.#refresh?.abort();
      const controller = new AbortController();
      this.#refresh = controller;
      const url = new URL(location.href);
      url.searchParams.set('sections', this.dataset.section);
      // DIGENT 07/12: no Accept: application/json here. On /cart or a product URL Shopify then answers with the cart or product JSON instead of the rendered sections.
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Your bag could not be refreshed. Reload this page to try again.');
      const sections = await response.json();
      const fragment = new DOMParser().parseFromString(sections[this.dataset.section] || '', 'text/html');
      const content = fragment.querySelector('[data-bag-content]');
      if (!content) throw new Error('Your bag could not be refreshed. Reload this page to try again.');
      if (controller.signal.aborted || !this.isConnected || (this.#busy && !owned)) return false;
      const old = this.querySelector('[data-bag-content]');
      const active = old.contains(document.activeElement) ? document.activeElement : null;
      const focusedId = active?.id;
      if (!owned) {
        old.querySelectorAll('input:not([type="hidden"]):not([type="radio"]), select, textarea').forEach(control => {
          const replacement = control.id && content.querySelector('#' + CSS.escape(control.id));
          if (!replacement || control.closest('[data-key]')?.dataset.key !== replacement.closest('[data-key]')?.dataset.key) return;
          if (control instanceof HTMLSelectElement) {
            const defaultOption = [...control.options].find(option => option.defaultSelected) || control.options[0];
            if (control.value !== defaultOption?.value && [...replacement.options].some(option => option.value === control.value && !option.disabled)) {
              replacement.value = control.value;
            }
          } else if (control.value !== control.defaultValue) {
            replacement.value = control.value;
          }
          if (control.closest('details')?.open && replacement.closest('details')) replacement.closest('details').open = true;
        });
      }
      const app = old.querySelector('[data-app-on]');
      if (app && content.querySelector('[data-app-on]')) content.querySelector('[data-app-on]').replaceWith(app);
      if (this.querySelector('dialog')?.open) this.setAttribute('data-vm-settled', '');
      content.querySelectorAll('[data-vm-reveal]').forEach(node => node.classList.add('vm-in'));
      old.replaceWith(content);
      window.blkoVmMotion?.scan(content);
      this.#enhance();
      this.#stale = false;
      this.dataset.bagSynced = '';
      if (!owned && cart?.item_count === 0) this.#status('');
      if (focus || active) {
        const target = (focus && this.querySelector(focus))
          || (focusedId && this.querySelector('#' + CSS.escape(focusedId)))
          || this.querySelector('[data-bag-status]');
        if (target.matches('[data-bag-status]')) target.tabIndex = -1;
        const disclosure = target.closest('details');
        if (disclosure) disclosure.open = true;
        target.focus({ preventScroll: true });
      }
      return true;
    }

    #run(operation, { focus = '[data-bag-status]', addingGift = false } = {}) {
      if (this.#busy) return;
      this.#refresh?.abort();
      this.#busy = true;
      this.setAttribute('aria-busy', 'true');
      this.#status('Updating your bag…');
      const task = mutation.then(async () => {
        let message;
        let failure;
        try {
          message = await operation();
        } catch (error) {
          failure = error;
        }
        this.#stale = true;
        let cart = await this.#cart();
        await this.#render(cart, focus, true);
        const invalidGift = this.#invalidGift();
        if (invalidGift) {
          const line = cart.items.find(item => item.key === invalidGift);
          if (addingGift && line?.final_line_price > 0 && !failure) {
            failure = new Error('This sample could not be added for free.');
          }
          this.#stale = true;
          cart = await this.#post('change', { id: invalidGift, quantity: 0 });
          await this.#render(cart, focus, true);
        }
        this.#publish(cart);
        if (failure) throw failure;
        this.#status(message || 'Bag updated.');
      });
      mutation = task.catch(() => {});
      task.catch(error => this.#status(error.message, true)).finally(() => {
        this.#busy = false;
        this.removeAttribute('aria-busy');
      });
    }

    async #swap(line) {
      const id = line.querySelector('[data-bag-shade]').value;
      if (line.dataset.variant === id) return 'This shade is already in your bag.';
      const cart = await this.#cart();
      const original = cart.items.find(item => item.key === line.dataset.key);
      if (!original) throw new Error('This item has changed. Choose your shade again.');
      const properties = original.properties || {};
      const item = { id, quantity: original.quantity, properties };
      if (line.dataset.sellingPlan) item.selling_plan = line.dataset.sellingPlan;
      const added = (await this.#post('add', { items: [item] })).items[0];
      try {
        const afterAdd = await this.#cart();
        const source = afterAdd.items.find(current => current.key === original.key)
          || afterAdd.items.find(current => current.variant_id === original.variant_id
            && (current.selling_plan_allocation?.selling_plan.id || null) === (original.selling_plan_allocation?.selling_plan.id || null)
            && JSON.stringify(current.properties || {}) === JSON.stringify(properties));
        if (!source || source.quantity !== original.quantity) throw new Error('Your bag changed while the shade was being updated.');
        await this.#post('change', { id: source.key, quantity: 0 });
      } catch (error) {
        try {
          const afterError = await this.#cart();
          const replacement = afterError.items.find(current => current.key === added.key);
          if (replacement) await this.#post('change', { id: added.key, quantity: Math.max(0, replacement.quantity - original.quantity) });
        } catch {
          throw new Error('The shade change could not be completed. Check both lines in your bag.');
        }
        throw error;
      }
      return 'Shade updated.';
    }

    #click = event => {
      const button = event.target.closest('[data-bag-step], [data-bag-remove], [data-bag-swap], [data-bag-code-remove]');
      if (!button || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (this.#busy) return;
      const line = button.closest('[data-bag-line]');
      if (button.hasAttribute('data-bag-remove')) {
        this.#run(async () => {
          await this.#post('change', { id: line.dataset.key, quantity: 0 });
          return 'Item removed.';
        });
      } else if (button.hasAttribute('data-bag-step')) {
        const input = line.querySelector('input[type="number"]');
        const quantity = Math.max(0, Number(input.value) + Number(button.dataset.bagStep));
        this.#run(async () => {
          await this.#post('change', { id: line.dataset.key, quantity });
          return 'Quantity updated.';
        }, { focus: '[data-index="' + line.dataset.index + '"] input[type="number"]' });
      } else if (button.hasAttribute('data-bag-swap')) {
        this.#run(() => this.#swap(line), { focus: '[data-index="' + line.dataset.index + '"] summary' });
      } else {
        this.#run(async () => {
          const codes = await this.#codes();
          await this.#post('update', { discount: codes.filter(code => code.toLowerCase() !== button.dataset.bagCodeRemove.toLowerCase()).join(',') });
          return 'Discount code removed.';
        }, { focus: '[name="code"]' });
      }
    };

    #change = event => {
      const input = event.target;
      if (input.matches('[data-bag-plan]') && !this.#busy) {
        const line = input.closest('[data-bag-line]');
        const quantity = Number(line.querySelector('[name="updates[]"]').value);
        this.#run(async () => {
          await this.#post('change', { id: line.dataset.key, quantity, selling_plan: input.value || null });
          return input.value ? 'Delivery plan updated.' : 'Changed to a one-time purchase.';
        }, { focus: '[data-index="' + line.dataset.index + '"] [data-bag-plan]' });
        return;
      }
      if (!input.matches('input[name="updates[]"][type="number"]') || this.#busy || !input.reportValidity()) return;
      const line = input.closest('[data-bag-line]');
      if (input.value === input.defaultValue) return;
      this.#run(async () => {
        await this.#post('change', { id: line.dataset.key, quantity: Number(input.value) });
        return 'Quantity updated.';
      }, { focus: '#' + CSS.escape(input.id) });
    };

    async #codes() {
      return ((await this.#cart()).discount_codes || []).filter(code => code.applicable).map(code => code.code);
    }

    #submit = event => {
      const form = event.target;
      const action = form.dataset.bagAction;
      if (!action || event.defaultPrevented) return;
      const checkout = event.submitter?.name === 'checkout';
      if (checkout && !this.#busy && !this.#stale && !this.#invalidGift()) return;
      event.preventDefault();
      if (this.#busy) return;
      if (checkout) {
        this.#run(async () => 'Please review your updated bag before checking out.');
        return;
      }
      const data = new FormData(form);
      if (action === 'quantities') {
        if (event.submitter?.name === 'save-note') {
          this.#run(async () => {
            await this.#post('update', { note: data.get('note') });
            return 'Order note saved.';
          }, { focus: '[name="note"]' });
          return;
        }
        const updates = Object.fromEntries([...form.querySelectorAll('[data-bag-line]')].map(line => [
          line.dataset.key, Number(line.querySelector('[name="updates[]"]').value)
        ]));
        this.#run(async () => {
          const note = data.get('note');
          await this.#post('update', note === null ? { updates } : { updates, note });
          return 'Quantities updated.';
        });
      } else if (action === 'gift') {
        this.#run(async () => {
          const cart = await this.#cart();
          if (cart.items.some(item => item.properties?._blko_vm_sample === '1')) return 'A sample is already in your bag.';
          if (cart.items_subtotal_price < Number(form.dataset.giftMinimum)) throw new Error('Your bag no longer qualifies for a sample.');
          await this.#post('add', { items: [{ id: data.get('variant'), quantity: 1, properties: { _blko_vm_sample: '1' } }] });
          return 'Sample shade added.';
        }, { addingGift: true });
      } else if (action === 'pairing') {
        this.#run(async () => {
          await this.#post('add', { items: [{ id: data.get('id'), quantity: 1 }] });
          return 'Added to your bag.';
        });
      } else if (action === 'code') {
        const code = data.get('code').trim();
        if (!code || code.includes(',')) return this.#status('Enter one discount code.', true);
        this.#run(async () => {
          const codes = (await this.#codes()).filter(existing => existing.toLowerCase() !== code.toLowerCase());
          const cart = await this.#post('update', { discount: [...codes, code].join(',') });
          if (!cart.discount_codes?.some(result => result.applicable && result.code.toLowerCase() === code.toLowerCase())) {
            throw new Error('This code does not apply to your bag.');
          }
          return 'Discount code applied.';
        }, { focus: '[name="code"]' });
      }
    };
  });
}

// Count tick: when a bag count changes, the digit rises softly into place (CSS in blko-vm-cart.css).
if (!window.blkoVmCountTick) {
  window.blkoVmCountTick = true;
  const seen = new WeakMap();
  const remember = () => document.querySelectorAll('[data-cart-count]').forEach(node => seen.set(node, node.textContent.trim()));
  const tick = () => requestAnimationFrame(() => {
    document.querySelectorAll('[data-cart-count]').forEach(node => {
      const value = node.textContent.trim();
      if (seen.has(node) && seen.get(node) !== value) {
        node.classList.remove('blko-vm-count-tick');
        void node.offsetWidth;
        node.classList.add('blko-vm-count-tick');
      }
      seen.set(node, value);
    });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', remember, { once: true });
  else remember();
  document.addEventListener('blko:cart:updated', tick);
}
})();
