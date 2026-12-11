// Velmae program pages: invite sharing, drifting band line, event filter and booking, swap form shades.
// Reveals, parallax and rail arrows come from blko-vm-base.js (data-vm-* contract).
const define = (name, element) => {
  if (!customElements.get(name)) customElements.define(name, element);
};

define('blko-vm-refer-share', class extends HTMLElement {
  #abort;
  connectedCallback() {
    if (this.#abort) return;
    this.#abort = new AbortController();
    const { signal } = this.#abort;
    const share = this.querySelector('[data-share]');
    const data = { title: this.dataset.title || document.title, url: this.dataset.url || location.origin };
    if (share && navigator.share && (!navigator.canShare || navigator.canShare(data))) share.hidden = false;
    this.addEventListener('click', async event => {
      if (event.target.closest('[data-copy]')) await this.#copy();
      if (event.target.closest('[data-share]')) navigator.share(data).catch(() => {});
    }, { signal });
  }
  disconnectedCallback() { this.#abort?.abort(); this.#abort = undefined; }
  async #copy() {
    const input = this.querySelector('input');
    const status = this.querySelector('[data-status]');
    let done = false;
    try {
      await navigator.clipboard.writeText(input.value);
      done = true;
    } catch {
      input.select();
      done = document.execCommand?.('copy') ?? false;
    }
    if (status) status.textContent = done ? (this.dataset.copied || 'Link copied.') : (this.dataset.copyFailed || 'Select the link and copy it.');
  }
});

// A slow drifting line on the closing band. Page scroll nudges it faster, then it eases back within
// about a second. Static and fully readable without .vm-motion (reduced motion, ?motion=off, no JS).
define('blko-vm-pp-ribbon', class extends HTMLElement {
  #abort;
  #raf = 0;
  connectedCallback() {
    if (this.#abort) return;
    this.#abort = new AbortController();
    const { signal } = this.#abort;
    const track = this.querySelector('[data-ribbon-track]');
    const set = this.querySelector('[data-ribbon-set]');
    if (!track || !set) return;
    const html = document.documentElement;
    const start = () => {
      if (!html.classList.contains('vm-motion') || this.dataset.running) return;
      this.dataset.running = '';
      const width = set.getBoundingClientRect().width;
      if (!width) return;
      const copies = Math.ceil((innerWidth * 2) / width);
      for (let i = 0; i < copies; i += 1) track.append(set.cloneNode(true));
      const base = 18; // px per second: calm
      let x = 0, boost = 0, lastY = scrollY, lastT = performance.now(), prev = lastT, visible = false;
      addEventListener('scroll', () => {
        const now = performance.now();
        const speed = Math.abs(scrollY - lastY) / Math.max(16, now - lastT) * 1000;
        boost = Math.min(4, Math.max(boost, speed / 400));
        lastY = scrollY; lastT = now;
      }, { passive: true, signal });
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(this);
      const tick = now => {
        const dt = Math.min(64, now - prev) / 1000;
        prev = now;
        boost *= Math.pow(0.05, dt);
        if (visible) {
          x -= base * (1 + boost) * dt;
          if (-x >= width) x += width;
          track.style.translate = `${x.toFixed(2)}px 0`;
        }
        this.#raf = requestAnimationFrame(tick);
      };
      this.#raf = requestAnimationFrame(tick);
    };
    // the base script adds .vm-motion on DOMContentLoaded; wait a frame for it
    requestAnimationFrame(start);
    setTimeout(start, 300);
  }
  disconnectedCallback() {
    this.#abort?.abort();
    this.#abort = undefined;
    cancelAnimationFrame(this.#raf);
    delete this.dataset.running;
  }
});

define('blko-vm-events-filter', class extends HTMLElement {
  #abort;
  connectedCallback() {
    if (this.#abort) return;
    this.#abort = new AbortController();
    const { signal } = this.#abort;
    const chips = this.querySelector('[data-chips]');
    if (chips) chips.hidden = false;
    this.addEventListener('click', event => {
      const chip = event.target.closest('[data-city]');
      if (chip && chip.matches('button')) this.#filter(chip);
      const book = event.target.closest('[data-book]');
      if (book) this.#book(book, event);
    }, { signal });
    const done = this.querySelector('[data-form-done]');
    if (done && location.hash.includes(this.dataset.form)) done.focus();
  }
  disconnectedCallback() { this.#abort?.abort(); this.#abort = undefined; }
  #filter(chip) {
    const city = chip.dataset.city;
    this.querySelectorAll('[data-chips] [data-city]').forEach(button => button.setAttribute('aria-pressed', String(button === chip)));
    const rows = [...this.querySelectorAll('[data-events] > li')];
    let shown = 0;
    rows.forEach(row => {
      const match = !city || row.dataset.city === city;
      row.hidden = !match;
      if (match) shown += 1;
    });
    const empty = this.querySelector('[data-empty]');
    if (empty) empty.hidden = shown > 0;
    const count = this.querySelector('[data-count]');
    if (count) count.textContent = (shown === 1 ? (this.dataset.countOne || '1 event shown') : (this.dataset.countMany || '[count] events shown')).replace('[count]', shown);
  }
  #book(link, event) {
    const form = document.getElementById(this.dataset.form);
    const select = form?.querySelector('[data-event-select]');
    if (!form || !select) return;
    event.preventDefault();
    const option = [...select.options].find(item => item.value === link.dataset.book);
    if (option) select.value = option.value;
    form.closest('.blko-vm-events__booking')?.scrollIntoView({ block: 'start' });
    history.replaceState(null, '', '#' + form.id);
    form.querySelector('input[name="contact[name]"]')?.focus({ preventScroll: true });
  }
});

define('blko-vm-swap-form', class extends HTMLElement {
  #abort;
  connectedCallback() {
    if (this.#abort) return;
    this.#abort = new AbortController();
    const product = this.querySelector('[data-swap-product]');
    if (!product) return;
    product.addEventListener('change', () => this.#sync(), { signal: this.#abort.signal });
    this.#sync();
    const done = this.querySelector('[data-form-done]');
    if (done && location.hash.startsWith('#SwapRequest')) done.focus();
  }
  disconnectedCallback() { this.#abort?.abort(); this.#abort = undefined; }
  #sync() {
    const product = this.querySelector('[data-swap-product]');
    const handle = product.selectedOptions[0]?.dataset.handle;
    this.querySelectorAll('[data-swap-shade]').forEach(select => {
      let firstMatch;
      select.querySelectorAll('optgroup').forEach(group => {
        const match = group.dataset.handle === handle;
        group.hidden = !match;
        group.disabled = !match;
        if (match && !firstMatch) firstMatch = group.querySelector('option');
      });
      const current = select.selectedOptions[0];
      if (current?.parentElement?.disabled) {
        const loose = [...select.options].find(option => option.parentElement === select);
        select.value = (loose || firstMatch)?.value ?? '';
      }
    });
  }
});
