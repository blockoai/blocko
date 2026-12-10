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
/* blko-vm-product-main.js */
(() => {
// Selection and URL follow product-detail-37. Shared storefront owns cart submission.
// "05 Medium cool" reads as "05: Medium, cool"; other titles stay as they are.
const shadeLabel = title => {
  const parts = String(title).split(' ');
  if (parts.length < 3 || !/^\d+$/.test(parts[0])) return title;
  return parts[0] + ': ' + parts.slice(1, -1).join(' ') + ', ' + parts.at(-1);
};
if (!customElements.get('blko-vm-product')) {
  customElements.define('blko-vm-product', class extends HTMLElement {
    connectedCallback() {
      this.events?.abort();
      this.events = new AbortController();
      const options = { signal: this.events.signal };
      this.variants = JSON.parse(this.querySelector('[data-vm-variants]').textContent);
      this.form = this.querySelector('form[data-vm-cart-add]');
      this.input = this.form.elements.namedItem('id');
      this.add = this.querySelector('[data-vm-add]');
      this.sticky = this.querySelector('[data-vm-sticky]');
      this.stickyAdd = this.querySelector('[data-vm-sticky-add]');
      this.chips = [...this.querySelectorAll('[data-shade]')];
      this.plan = this.querySelector('[name="selling_plan"]');
      this.pair = this.querySelector('[data-vm-pair]');
      this.pairButton = this.querySelector('[data-vm-pair-add]');
      this.store = this.closest('blko-vm-store');
      if (this.pair && this.store?.add) {
        this.pair.hidden = false;
        this.pairButton.addEventListener('click', () => this.addPair(), options);
      }
      if (this.chips.length > 1) {
        this.querySelector('[data-vm-native]').hidden = true;
        this.querySelector('[data-vm-picker]').hidden = false;
        const filters = this.querySelector('[data-vm-filters]');
        filters.querySelectorAll('[data-vm-depth]').forEach(button => {
          const depth = button.dataset.vmDepth;
          button.hidden = depth !== 'all' && !this.chips.some(chip => chip.dataset.depth === depth);
        });
        filters.hidden = !this.chips.some(chip => chip.dataset.depth);
      }
      const ranges = this.querySelector('[data-vm-ranges]');
      if (ranges) {
        this.querySelector('[data-vm-native]').hidden = true;
        ranges.hidden = false;
        ranges.addEventListener('change', event => this.select(event.target.value), options);
      }
      const optionBox = this.querySelector('[data-vm-options]');
      if (optionBox && this.input.tagName === 'SELECT') {
        // One picker per option (Color, Size...). Each variant option carries its option values; the id select stays the source of truth.
        this.optionSelects = [...optionBox.querySelectorAll('[data-vm-option]')];
        this.optionMap = [...this.input.options].map(option => ({ id: option.value, values: JSON.parse(option.dataset.options || '[]') }));
        this.querySelector('[data-vm-native]').hidden = true;
        optionBox.hidden = false;
        optionBox.addEventListener('change', event => {
          const changed = Number(event.target.dataset.vmOption);
          const wanted = this.optionSelects.map(select => select.value);
          const same = entry => entry.values.every((value, index) => value === wanted[index]);
          const available = entry => this.variants.find(item => item.id === entry.id)?.available;
          const match = this.optionMap.find(same)
            || this.optionMap.find(entry => entry.values[changed] === wanted[changed] && available(entry))
            || this.optionMap.find(entry => entry.values[changed] === wanted[changed]);
          if (match) this.select(match.id);
        }, options);
      }
      this.addEventListener('blko:shade', event => this.select(event.detail.variantId), options);
      this.input.addEventListener('change', () => this.select(this.input.value), options);
      this.plan?.addEventListener('change', () => {
        const planRadio = this.querySelector('[data-vm-purchase-plan]');
        if (planRadio && this.plan.value) planRadio.checked = true;
        this.select(this.input.value, false);
      }, options);
      this.querySelector('[data-vm-purchase]')?.addEventListener('change', event => {
        if (!event.target.matches('[data-vm-purchase-once], [data-vm-purchase-plan]')) return;
        if (event.target.value === 'once') this.plan.value = '';
        else if (!this.plan.value) this.plan.selectedIndex = [...this.plan.options].findIndex(option => option.value && !option.disabled);
        this.select(this.input.value, false);
      }, options);
      this.addEventListener('click', event => {
        const filter = event.target.closest('[data-vm-depth]');
        if (filter) this.filter(filter.dataset.vmDepth);
      }, options);
      this.form.addEventListener('submit', event => {
        if (this.add.disabled || this.form.hasAttribute('aria-busy')) event.preventDefault();
      }, options);
      // Shown once the Add button has scrolled above the screen. The observer covers normal scrolling; the scroll check
      // covers jumps (anchor links, a phone that starts with the button below the fold) where it never crosses the screen.
      const showSticky = () => {
        const shown = this.add.getBoundingClientRect().bottom < 0;
        if (this.sticky.dataset.shown === String(shown)) return;
        this.sticky.dataset.shown = String(shown);
        this.sticky.inert = !shown;
      };
      let stickyFrame = 0;
      addEventListener('scroll', () => { if (!stickyFrame) stickyFrame = requestAnimationFrame(() => { stickyFrame = 0; showSticky(); }); }, { ...options, passive: true });
      this.addObserver = new IntersectionObserver(showSticky);
      this.sticky.inert = true;
      this.setupGallery(options);
      this.addObserver.observe(this.add);
      this.busyObserver = new MutationObserver(() => {
        const busy = this.form.hasAttribute('aria-busy');
        this.stickyAdd.setAttribute('aria-disabled', String(busy));
        if (!busy) this.select(this.input.value, false);
      });
      this.busyObserver.observe(this.form, { attributes: true, attributeFilter: ['aria-busy'] });
      this.statusObserver = new MutationObserver(() => {
        if (this.status.dataset.state === 'success') this.stickyAdd.textContent = this.stickyAdd.dataset.added;
      });
      this.status = this.querySelector('[data-cart-status]');
      this.statusObserver.observe(this.status, { childList: true, attributes: true });
      this.select(this.input.value, false);
      this.remember();
    }

    disconnectedCallback() {
      this.events?.abort();
      this.addObserver?.disconnect();
      this.busyObserver?.disconnect();
      this.thumbObserver?.disconnect();
      this.statusObserver?.disconnect();
    }

    async addPair() {
      const button = this.pairButton;
      if (button.disabled || this.pair.hasAttribute('aria-busy')) return;
      const status = this.querySelector('[data-vm-pair-status]');
      this.pair.setAttribute('aria-busy', 'true');
      button.setAttribute('aria-disabled', 'true');
      status.textContent = '';
      try {
        const items = [{ id: this.input.value, quantity: 1 }, { id: button.dataset.companion, quantity: 1 }];
        if (this.plan?.value) items[0].selling_plan = this.plan.value;
        await this.store.add({ items }, { trigger: button, open: true });
        status.textContent = this.dataset.tPairAdded || 'Both items added.';
        status.dataset.state = 'success';
      } catch (error) {
        status.textContent = error.customerMessage || this.dataset.tPairError || 'Couldn’t add both items. Please try again.';
        delete status.dataset.state;
      } finally {
        this.pair.removeAttribute('aria-busy');
        button.removeAttribute('aria-disabled');
      }
    }

    filter(depth) {
      this.querySelectorAll('[data-vm-depth]').forEach(button => {
        button.setAttribute('aria-pressed', String(depth === button.dataset.vmDepth));
      });
      this.chips.forEach(chip => {
        chip.hidden = depth !== 'all' && chip.dataset.depth !== depth;
        chip.tabIndex = -1;
      });
      const visible = this.chips.filter(chip => !chip.hidden);
      const current = visible.find(chip => chip.getAttribute('aria-checked') === 'true') || visible[0];
      if (current) current.tabIndex = 0;
    }

    select(id, updateUrl = true) {
      const variant = this.variants.find(item => item.id === id);
      if (!variant) return;
      this.input.value = id;
      const picked = this.optionMap?.find(entry => entry.id === id);
      if (picked) this.optionSelects.forEach((select, index) => { if (picked.values[index] != null) select.value = picked.values[index]; });
      const chip = this.chips.find(item => item.dataset.variant === id);
      const name = this.input.type === 'hidden' ? this.dataset.title : shadeLabel(variant.title);
      const choice = this.querySelector('[data-vm-choice]');
      if (choice) choice.textContent = name;
      this.querySelector('[data-vm-sticky-label]').textContent = name;
      const paint = chip?.firstElementChild.style.getPropertyValue('--blko-vm-swatch');
      const stickyChip = this.querySelector('[data-vm-sticky-chip]');
      stickyChip.hidden = !paint;
      if (paint) stickyChip.style.setProperty('--blko-vm-swatch', paint);
      const undertone = this.querySelector('[data-vm-undertone]');
      if (undertone) {
        const parts = String(variant.title).split(' ');
        const tone = parts.length > 2 && /^\d+$/.test(parts[0]) ? parts.at(-1).toLowerCase() : '';
        undertone.hidden = !tone;
        undertone.textContent = tone ? tone[0].toUpperCase() + tone.slice(1) + ' undertone' : '';
      }
      const points = this.querySelector('[data-vm-points]');
      if (points) points.querySelector('[data-vm-points-value]').textContent = Math.floor(variant.cents * Number(points.dataset.rate) / 100);
      const heart = this.querySelector('blko-vm-wish-heart');
      if (heart && heart.dataset.variant !== id) heart.dataset.variant = id;

      this.updateImage('[data-vm-main-image]', variant.image, this.dataset.title + (chip ? ', ' + name : ''));
      this.updateImage('[data-vm-skin-image]', variant.skin, this.dataset.title + ' on skin');
      this.updateImage('[data-vm-swatch-image]', variant.swatches, this.dataset.title + ' shade range');
      this.querySelector('[data-vm-stock]').textContent = variant.available ? (this.dataset.tInStock || 'In stock') : (this.dataset.tSoldOut || 'Sold out');
      const sku = this.querySelector('[data-vm-sku]');
      if (sku) { sku.textContent = variant.sku || ''; sku.parentElement.hidden = !variant.sku; }
      const dot = this.querySelector('.blko-vm-product-dot');
      if (dot) dot.dataset.available = String(variant.available);
      const dispatch = this.querySelector('[data-vm-dispatch]');
      if (dispatch) dispatch.hidden = !variant.available;
      const contact = this.querySelector('[data-vm-notify]');
      contact.hidden = variant.available;
      const message = contact.querySelector('[data-vm-notify-body]');
      if (message) message.value = (this.dataset.tRestock || 'Restock request for') + ' ' + this.dataset.title + ' — ' + name + ' (' + id + ')';
      const link = contact.querySelector('[data-vm-notify-link]');
      if (link) {
        const url = new URL(link.getAttribute('href'), location.href);
        url.searchParams.set('variant', id);
        link.href = url;
      }
      let validPlan = true;
      let activePlan;
      if (this.plan) {
        for (const option of this.plan.options) {
          option.disabled = !!option.value && !variant.plans.some(plan => plan.id === option.value);
        }
        if (!this.plan.selectedOptions.length || this.plan.selectedOptions[0].disabled) {
          this.plan.selectedIndex = [...this.plan.options].findIndex(option => !option.disabled);
        }
        validPlan = this.plan.selectedIndex >= 0;
        activePlan = variant.plans.find(plan => plan.id === this.plan.value);
        const oncePrice = this.querySelector('[data-vm-once-price]');
        if (oncePrice) oncePrice.textContent = variant.plain;
        const planPrice = this.querySelector('[data-vm-plan-price]');
        const shownPlan = activePlan || variant.plans[0];
        if (planPrice) planPrice.textContent = shownPlan?.plain || '';
        const once = this.querySelector('[data-vm-purchase-once]');
        if (once && !this.plan.value) once.checked = true;
      }
      this.querySelector('[data-vm-price]').innerHTML = activePlan?.price ?? variant.price;
      for (const button of [this.add, this.stickyAdd]) {
        button.textContent = variant.available && !validPlan ? (this.dataset.tUnavailable || 'Unavailable') : (activePlan?.label ?? variant.label);
        button.disabled = !variant.available || !validPlan;
      }
      if (this.pairButton) this.pairButton.disabled = !variant.available || !validPlan;
      const terms = this.querySelector('[data-vm-terms-variant]');
      if (terms && terms.value !== id) {
        terms.value = id;
        terms.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (updateUrl) {
        const url = new URL(location.href);
        url.searchParams.set('variant', id);
        history.replaceState(history.state, '', url);
      }
    }

    setupGallery(options) {
      this.gallery = this.querySelector('[data-vm-gallery]');
      this.zoom = this.querySelector('[data-vm-lightbox]');
      if (!this.gallery) return;
      const figures = () => [...this.gallery.querySelectorAll('.blko-vm-product-image img')];
      const thumbs = this.querySelector('[data-vm-thumbs]');
      const thumbsWrap = this.querySelector('[data-vm-thumbs-wrap]');
      const galleryCount = this.querySelector('[data-vm-gallery-count]');
      const steps = [...this.querySelectorAll('[data-vm-gallery-step]')];
      const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      this.galleryIndex = 0;
      const goTo = index => {
        const images = figures();
        const target = Math.max(0, Math.min(images.length - 1, index));
        const figure = images[target].closest('figure');
        this.gallery.scrollTo({ left: figure.offsetLeft - this.gallery.firstElementChild.offsetLeft, behavior: reduce() });
      };
      const mark = index => {
        const images = figures();
        this.galleryIndex = index;
        thumbs.querySelectorAll('button').forEach((button, i) => i === index ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current'));
        const active = thumbs.querySelectorAll('button')[index];
        if (active) {
          const top = active.offsetTop - thumbs.offsetTop, left = active.offsetLeft - thumbs.offsetLeft;
          if (top < thumbs.scrollTop || top + active.offsetHeight > thumbs.scrollTop + thumbs.clientHeight) thumbs.scrollTop = top;
          if (left < thumbs.scrollLeft || left + active.offsetWidth > thumbs.scrollLeft + thumbs.clientWidth) thumbs.scrollLeft = left;
        }
        if (galleryCount) galleryCount.textContent = images.length > 1 ? (index + 1) + ' / ' + images.length : '';
        steps.forEach(step => { step.disabled = Number(step.dataset.vmGalleryStep) < 0 ? index === 0 : index === images.length - 1; });
      };
      steps.forEach(step => {
        step.hidden = figures().length < 2;
        step.addEventListener('click', () => goTo(this.galleryIndex + Number(step.dataset.vmGalleryStep)), options);
      });
      this.querySelectorAll('[data-vm-thumbs-step]').forEach(step => step.addEventListener('click', () => {
        const vertical = getComputedStyle(thumbs).flexDirection === 'column';
        const amount = Number(step.dataset.vmThumbsStep) * (vertical ? thumbs.clientHeight : thumbs.clientWidth) * .8;
        thumbs.scrollBy({ top: vertical ? amount : 0, left: vertical ? 0 : amount, behavior: reduce() });
      }, options));
      const build = () => {
        const images = figures();
        thumbs.replaceChildren(...images.map((image, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.setAttribute('aria-label', (this.dataset.tShowImage || 'Show image {{ index }} of {{ count }}').replace('{{ index }}', index + 1).replace('{{ count }}', images.length));
          if (!index) button.setAttribute('aria-current', 'true');
          const thumb = document.createElement('img');
          thumb.src = image.currentSrc || image.src;
          thumb.alt = '';
          thumb.loading = 'lazy';
          button.append(thumb);
          button.addEventListener('click', () => goTo(index));
          return button;
        }));
        thumbsWrap.hidden = images.length < 2;
      };
      build();
      mark(0);
      this.thumbObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.intersectionRatio < .6) continue;
          mark(figures().indexOf(entry.target.querySelector('img')));
        }
      }, { root: this.gallery, threshold: [.6] });
      this.gallery.querySelectorAll('.blko-vm-product-image').forEach(figure => this.thumbObserver.observe(figure));
      if (!this.zoom?.showModal) return;
      const image = this.zoom.querySelector('[data-vm-zoom-image]');
      const count = this.zoom.querySelector('[data-vm-zoom-count]');
      let current = 0;
      const show = index => {
        const images = figures();
        current = (index + images.length) % images.length;
        const source = images[current];
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
        count.textContent = (current + 1) + ' of ' + images.length;
      };
      this.gallery.addEventListener('click', event => {
        const target = event.target.closest('.blko-vm-product-image img');
        if (!target) return;
        this.zoomTrigger = target;
        show(figures().indexOf(target));
        this.zoom.showModal();
      }, options);
      this.gallery.addEventListener('keydown', event => {
        if (event.key !== 'Enter' || event.target !== this.gallery) return;
        this.zoomTrigger = this.gallery;
        show(0);
        this.zoom.showModal();
      }, options);
      this.zoom.addEventListener('click', event => {
        const step = event.target.closest('[data-vm-zoom-step]');
        if (step) return show(current + Number(step.dataset.vmZoomStep));
        if (event.target === this.zoom || event.target.closest('[data-vm-zoom-close]')) this.zoom.close();
      }, options);
      this.zoom.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight') show(current + 1);
        if (event.key === 'ArrowLeft') show(current - 1);
      }, options);
      this.zoom.addEventListener('close', () => this.zoomTrigger?.focus?.(), options);
    }

    updateImage(selector, src, alt) {
      const image = this.querySelector(selector);
      if (!image || !src || image.getAttribute('src') === src) return;
      image.src = src;
      image.alt = alt;
      const index = [...(this.gallery?.querySelectorAll('.blko-vm-product-image img') || [])].indexOf(image);
      const thumb = this.querySelectorAll('[data-vm-thumbs] img')[index];
      if (thumb) thumb.src = src;
      image.classList.remove('blko-vm-product-changing');
      requestAnimationFrame(() => image.classList.add('blko-vm-product-changing'));
    }

    remember() {
      try {
        const key = 'blko-vm-recent-products';
        const { handle, title, url, image } = this.dataset;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([{ handle, title, url, image }, ...existing.filter(item => item.handle !== handle)].slice(0, 8)));
      } catch {}
    }
  });
}
})();
