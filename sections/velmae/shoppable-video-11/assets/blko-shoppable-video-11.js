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
/* blko-vm-home-shoppable-video.js */
(() => {
if (!customElements.get('blko-vm-home-shoppable-video')) {
  customElements.define('blko-vm-home-shoppable-video', class extends HTMLElement {
    #abort;
    #observer;
    #reduced = matchMedia('(prefers-reduced-motion: reduce)');
    #phone = matchMedia('(max-width: 749px)');
    #manualPause = new WeakSet();
    #manualPlay = new WeakSet();
    #pending = new WeakSet();
    #frame;
    #track;
    #cards = [];
    #timers = [];
    #drag;
    #swiped = false;

    connectedCallback() {
      if (this.#abort) return;
      this.#track = this.querySelector('[data-video-track]');
      if (!this.#track) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.#cards = [...this.#track.querySelectorAll('[data-clip]')];
      if (!this.#cards.some(card => card.hasAttribute('data-active'))) this.#cards[0]?.setAttribute('data-active', '');
      this.querySelectorAll('[data-video-controls], [data-video-add]').forEach(node => { node.hidden = false; });
      if (this.#cards.length > 1) {
        this.querySelectorAll('[data-clip-nav], [data-clip-select]').forEach(node => { node.hidden = false; });
        // First placement without animation, then the coverflow takes over.
        this.toggleAttribute('data-flow-still', true);
        this.toggleAttribute('data-flow', true);
        this.#place(this.#activeIndex, 0);
        requestAnimationFrame(() => requestAnimationFrame(() => this.removeAttribute('data-flow-still')));
        this.#track.addEventListener('pointerdown', this.#dragStart, { signal });
        this.#track.addEventListener('pointermove', this.#dragMove, { signal });
        this.#track.addEventListener('pointerup', this.#dragEnd, { signal });
        this.#track.addEventListener('pointercancel', this.#dragEnd, { signal });
        this.#track.addEventListener('click', this.#afterSwipe, { capture: true, signal });
      }
      window.addEventListener('scroll', this.#schedule, { passive: true, signal });
      window.addEventListener('resize', this.#schedule, { passive: true, signal });
      document.addEventListener('visibilitychange', this.#schedule, { signal });
      this.#reduced.addEventListener('change', this.#schedule, { signal });
      this.#phone.addEventListener('change', this.#schedule, { signal });
      this.addEventListener('click', this.#click, { signal });
      this.addEventListener('keydown', this.#key, { signal });
      this.addEventListener('blko:shade', this.#shade, { signal });
      this.addEventListener('play', this.#syncPlayback, { capture: true, signal });
      this.addEventListener('pause', this.#syncPlayback, { capture: true, signal });
      this.addEventListener('shopify:block:select', this.#editorSelect, { signal });
      this.#observer = new IntersectionObserver(this.#schedule, { threshold: [0, .25, .5, 1] });
      this.#observer.observe(this);
      this.#schedule();
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = undefined;
      this.#observer?.disconnect();
      cancelAnimationFrame(this.#frame);
      this.#timers.forEach(clearTimeout);
      this.#timers = [];
      this.querySelectorAll('video').forEach(video => video.pause());
    }

    #schedule = () => {
      cancelAnimationFrame(this.#frame);
      this.#frame = requestAnimationFrame(this.#update);
    };

    get #activeIndex() {
      return Math.max(0, this.#cards.findIndex(card => card.hasAttribute('data-active')));
    }

    // Only the centre clip plays. Never with reduced motion or in a hidden tab,
    // unless the shopper pressed play.
    #update = () => {
      this.#cards.forEach(card => {
        const video = card.querySelector('video');
        if (!video) return;
        const rect = card.querySelector('.blko-vm-home-shoppable-video-media').getBoundingClientRect();
        const visibleWidth = Math.min(innerWidth, rect.right) - Math.max(0, rect.left);
        const visibleHeight = Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top);
        const inView = visibleWidth >= rect.width * .6 && visibleHeight >= rect.height * .5;
        const active = card.hasAttribute('data-active');
        const auto = active && inView && !document.hidden && !this.#reduced.matches;
        if (this.#manualPause.has(video) || (!auto && !(active && inView && this.#manualPlay.has(video)))) video.pause();
        else if (video.paused) video.play().catch(() => {});
      });
    };

    // Announces only when the active clip changes, so a swipe across the rail is read once per clip, not per frame.
    #mark(index) {
      if (index === this.#activeIndex && this.#cards[index]?.hasAttribute('data-active')) return;
      this.#cards.forEach((card, position) => card.toggleAttribute('data-active', position === index));
      const live = this.querySelector('[data-clip-live]');
      const template = this.dataset.labelShowing || 'Showing [title], clip [index] of [count]';
      if (live) live.textContent = template.replace('[title]', this.#cards[index].dataset.clipTitle || '').replace('[index]', index + 1).replace('[count]', this.#cards.length);
    }

    // Coverflow positions: each clip gets an offset from the centre (-2…2). With four clips one waits hidden on the right.
    // dir is the way the row travels (-1 = left, for Next). A clip that wraps round from one end to the other first slides
    // out in the travel direction, then jumps unseen and slides in from the side it enters on, so nothing crosses the stage.
    #place(index, dir) {
      const count = this.#cards.length;
      const low = -Math.floor((count - 1) / 2);
      const duration = this.#reduced.matches ? 0 : parseFloat(getComputedStyle(this).getPropertyValue('--vm-cf-dur')) || 500;
      this.#timers.forEach(clearTimeout);
      this.#timers = [];
      this.#cards.forEach((card, i) => {
        let pos = (((i - index) % count) + count) % count;
        if (pos > low + count - 1) pos -= count;
        const old = card.hasAttribute('data-pos') ? Number(card.dataset.pos) : pos;
        card.removeAttribute('data-snap');
        const settle = () => {
          card.dataset.pos = String(pos);
          card.inert = Math.abs(pos) > 1;
          const line = card.querySelector('.blko-vm-home-shoppable-video-product');
          if (line) line.inert = pos !== 0;
        };
        if (!dir || !duration || Math.abs(pos - old) <= 1) return settle();
        const clamp = value => Math.max(-2, Math.min(2, value));
        const enter = () => {
          if (Math.abs(pos) > 1) return settle();
          card.setAttribute('data-snap', '');
          card.dataset.pos = String(clamp(pos - dir));
          card.offsetWidth;
          card.removeAttribute('data-snap');
          settle();
        };
        card.inert = true;
        if (Math.abs(old) <= 1) {
          card.dataset.pos = String(clamp(old + dir));
          this.#timers.push(setTimeout(enter, duration));
        } else enter();
      });
    }

    // Make a clip the centre one: arrows, a tap on a side clip, a swipe, the keyboard or the Theme Editor.
    #show(index, { focus = false } = {}) {
      const count = this.#cards.length;
      if (count < 2) return;
      const from = this.#activeIndex;
      index = (index + count) % count;
      if (index === from) return;
      let dir = index > from ? -1 : 1;
      if (Math.abs(index - from) > count / 2) dir = -dir;
      this.#cards.forEach(card => {
        card.querySelector('video')?.pause();
        const picker = card.querySelector('[data-video-picker]');
        if (picker && !picker.hidden) {
          picker.hidden = true;
          card.querySelector('[data-video-add]')?.setAttribute('aria-expanded', 'false');
        }
      });
      this.#place(index, dir);
      this.#mark(index);
      this.#schedule();
      // Play once the clip has settled in the centre (it may start half off screen on phones).
      this.#timers.push(setTimeout(this.#schedule, this.#reduced.matches ? 0 : 540));
      if (focus) this.#cards[index].querySelector('[data-play], .blko-vm-home-shoppable-video-product-link')?.focus({ preventScroll: true });
    }

    // Swipe (touch, pen or mouse drag): the row follows the finger a little, then a flick of 40px switches clips.
    #dragStart = event => {
      if (event.button !== 0 || event.target.closest('[data-video-picker], [data-video-controls], .blko-vm-home-shoppable-video-product')) return;
      this.#drag = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
    };

    #dragMove = event => {
      const drag = this.#drag;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - drag.y))) return;
      if (!drag.moved) this.#track.setPointerCapture?.(event.pointerId);
      drag.moved = true;
      if (this.#reduced.matches) return;
      this.#track.toggleAttribute('data-dragging', true);
      this.#track.style.setProperty('--vm-cf-drag', `${Math.max(-120, Math.min(120, dx * .5))}px`);
    };

    #dragEnd = event => {
      const drag = this.#drag;
      if (!drag || drag.id !== event.pointerId) return;
      this.#drag = undefined;
      this.#track.removeAttribute('data-dragging');
      this.#track.style.removeProperty('--vm-cf-drag');
      const dx = event.clientX - drag.x;
      if (!drag.moved || event.type === 'pointercancel' || Math.abs(dx) < 40) return;
      this.#swiped = true;
      setTimeout(() => { this.#swiped = false; });
      const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      this.#show(this.#activeIndex + (dx < 0 ? 1 : -1) * rtl);
    };

    // A drag that switched clips is not also a tap on the clip under the finger.
    #afterSwipe = event => {
      if (!this.#swiped) return;
      this.#swiped = false;
      event.preventDefault();
      event.stopPropagation();
    };

    #syncPlayback = ({ target }) => {
      const toggle = target.closest('[data-clip]')?.querySelector('[data-play]');
      if (!toggle) return;
      // One state only: the label says what the button does next (no aria-pressed).
      toggle.setAttribute('aria-label', target.paused ? this.dataset.labelPlay || 'Play video' : this.dataset.labelPause || 'Pause video');
      toggle.firstElementChild.textContent = target.paused ? '▶' : 'Ⅱ';
    };

    #click = event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.matches('[data-clip-prev], [data-clip-next]')) {
        this.#show(this.#activeIndex + (button.matches('[data-clip-next]') ? 1 : -1));
        return;
      }
      const card = button.closest('[data-clip]');
      if (!card) return;
      if (button.matches('[data-clip-select]')) {
        this.#show(this.#cards.indexOf(card), { focus: true });
        return;
      }
      if (button.matches('[data-play], [data-sound]')) {
        const video = card.querySelector('video');
        if (button.matches('[data-sound]')) {
          video.muted = !video.muted;
          button.setAttribute('aria-label', video.muted ? this.dataset.labelUnmute || 'Unmute video' : this.dataset.labelMute || 'Mute video');
        } else if (video.paused) {
          this.#manualPause.delete(video);
          this.#manualPlay.add(video);
          video.play().catch(() => {});
        } else {
          this.#manualPause.add(video);
          video.pause();
        }
      } else if (button.matches('[data-video-add], [data-video-confirm]')) {
        const picker = card.querySelector('[data-video-picker]');
        const trigger = card.querySelector('[data-video-add]');
        if (picker && button === trigger) {
          picker.hidden = !picker.hidden;
          trigger.setAttribute('aria-expanded', String(!picker.hidden));
          if (!picker.hidden) picker.querySelector('[aria-checked="true"], [data-shade]')?.focus();
        } else {
          this.#add(card, trigger.dataset.variant, button);
        }
      }
    };

    // Left/right arrow keys switch clips while focus is in the rail or on its arrows (not inside the shade picker).
    #key = event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.target.closest('[data-video-picker], input, select, textarea')) return;
      if (!event.target.closest('[data-video-track], [data-clip-nav]')) return;
      event.preventDefault();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      this.#show(this.#activeIndex + step * rtl, { focus: !event.target.closest('[data-clip-nav]') });
    };

    #editorSelect = event => {
      const index = this.#cards.indexOf(event.target.closest('[data-clip]'));
      if (index >= 0) this.#show(index);
    };

    #shade = ({ detail, target }) => {
      const card = target.closest('[data-clip]');
      if (!card) return;
      card.querySelector('[data-video-add]').dataset.variant = detail.variantId;
      card.querySelector('[data-video-shade-name]').textContent = detail.name;
      card.querySelector('[data-video-price]').innerHTML = detail.priceMarkup;
      card.querySelector('[data-video-confirm]').disabled = !detail.available;
    };

    async #add(card, id, button) {
      const store = this.closest('blko-vm-store');
      if (!store?.add || !id || this.#pending.has(card)) return;
      this.#pending.add(card);
      const status = card.querySelector('[data-video-status]');
      button.setAttribute('aria-busy', 'true');
      status.textContent = '';
      try {
        await store.add({ items: [{ id, quantity: 1 }] }, { trigger: button });
        status.textContent = 'Added to bag';
      } catch (error) {
        status.textContent = error.customerMessage || 'Couldn’t add to bag. Try again.';
      } finally {
        button.removeAttribute('aria-busy');
        this.#pending.delete(card);
      }
    }
  });
}
})();
