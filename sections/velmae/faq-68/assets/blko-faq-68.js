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
/* blko-vm-faq-search.js */
(() => {
// Velmae content pages: help search, in-page index with active section, copy link.
const mobile = () => matchMedia('(max-width: 759px)').matches;

function spy(links, targets, signal) {
  if (!('IntersectionObserver' in window) || !targets.length) return;
  const visible = new Map();
  const mark = () => {
    const current = [...visible.entries()].filter(([, on]) => on).map(([el]) => el)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
    if (!current) return;
    for (const link of links) link.setAttribute('aria-current', String(link.dataset.target === current.id));
  };
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) visible.set(entry.target, entry.isIntersecting);
    mark();
  }, { rootMargin: '-110px 0px -55% 0px' });
  targets.forEach(target => io.observe(target));
  signal.addEventListener('abort', () => io.disconnect());
}

class BlkoVmFaq extends HTMLElement {
  connectedCallback() {
    this.abort?.abort();
    this.abort = new AbortController();
    const { signal } = this.abort;
    const scope = this.closest('section') || this;
    const control = scope.querySelector('[data-faq-control]');
    const input = control?.querySelector('[data-faq-input]');
    const status = control?.querySelector('[data-faq-status]');
    const empty = this.querySelector('[data-faq-empty]');
    const topics = [...this.querySelectorAll('[data-faq-topic]')];
    const groups = [...this.querySelectorAll('[data-faq-group]')].map(group => ({
      group,
      heading: group.querySelector('h2').textContent,
      items: [...group.querySelectorAll('[data-faq-item]')],
      topic: topics.find(link => link.getAttribute('href') === '#' + group.id)
    }));
    for (const topic of topics) topic.dataset.target = topic.getAttribute('href').slice(1);
    spy(topics, groups.map(({ group }) => group), signal);
    if (!input) return;
    const update = () => {
      const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let total = 0;
      for (const { group, heading, items, topic } of groups) {
        let matches = 0;
        for (const item of items) {
          const text = (heading + ' ' + item.textContent).toLowerCase();
          const hit = terms.every(term => text.includes(term));
          item.hidden = !hit;
          if (hit) matches++;
          if (terms.length && hit && matches === 1) item.open = true;
        }
        group.hidden = matches === 0;
        if (topic) topic.parentElement.hidden = matches === 0;
        total += matches;
      }
      if (empty) empty.hidden = !(terms.length && total === 0);
      status.textContent = terms.length
        ? (total === 0 ? status.dataset.none || 'No matching questions.' : (total === 1 ? status.dataset.one || '# matching question.' : status.dataset.other || '# matching questions.').replace('#', total))
        : '';
    };
    input.addEventListener('input', update, { signal });
    control.hidden = !groups.some(({ items }) => items.length);
    const query = new URLSearchParams(location.search).get('q');
    if (query) input.value = query;
    update();
  }

  disconnectedCallback() {
    this.abort?.abort();
  }
}

class BlkoVmContents extends HTMLElement {
  connectedCallback() {
    this.abort?.abort();
    this.abort = new AbortController();
    const nav = this.querySelector('[data-reading-nav]');
    if (!nav) return;
    const list = nav.querySelector('ol, ul');
    const details = nav.querySelector('details');
    const headings = [...this.querySelectorAll('[data-reading-body] h2')].filter(heading => heading.textContent.trim());
    list.replaceChildren();
    const links = headings.map((heading, index) => {
      heading.id ||= `${this.dataset.prefix}-${index + 1}`;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + encodeURIComponent(heading.id);
      link.dataset.target = heading.id;
      link.textContent = heading.textContent.trim();
      link.addEventListener('click', () => { if (details && mobile()) details.open = false; }, { signal: this.abort.signal });
      item.append(link);
      list.append(item);
      return link;
    });
    nav.hidden = headings.length < 2;
    if (details && mobile()) details.open = false;
    spy(links, headings, this.abort.signal);
    const current = headings.find(heading => '#' + encodeURIComponent(heading.id) === location.hash);
    current?.scrollIntoView();
  }

  disconnectedCallback() {
    this.abort?.abort();
  }
}

class BlkoVmCopyLink extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector('button');
    const status = this.querySelector('[role="status"]');
    if (!button || !navigator.clipboard) return;
    this.hidden = false;
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(this.dataset.url ? new URL(this.dataset.url, location.href).href : location.href);
        status.textContent = 'Link copied';
      } catch {
        status.textContent = 'Copy the address from your browser bar';
      }
      clearTimeout(this.timer);
      this.timer = setTimeout(() => { status.textContent = ''; }, 2400);
    };
  }
}

if (!customElements.get('blko-vm-faq')) customElements.define('blko-vm-faq', BlkoVmFaq);
if (!customElements.get('blko-vm-contents')) customElements.define('blko-vm-contents', BlkoVmContents);
if (!customElements.get('blko-vm-copy-link')) customElements.define('blko-vm-copy-link', BlkoVmCopyLink);
})();
