// Before/after slider: a native range input drives --vm-pos, so keyboard, touch and screen readers work without extra code.
if (!customElements.get('blko-vm-compare')) {
  customElements.define('blko-vm-compare', class extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('[data-vm-compare-input]');
      if (!this.input) return;
      this.progress = this.closest('figure')?.querySelector('.blko-vm-pdp-compare-progress');
      this.update = () => {
        const value = this.input.value + '%';
        this.style.setProperty('--vm-pos', value);
        this.progress?.style.setProperty('--vm-pos', value);
        const before = this.querySelector('.blko-vm-pdp-compare-label--before')?.textContent || 'Before';
        this.input.setAttribute('aria-valuetext', value + ' ' + before);
      };
      this.input.addEventListener('input', this.update);
      this.update();
    }
    disconnectedCallback() { this.input?.removeEventListener('input', this.update); }
  });
}

// Review list (FIX3 04/12): every review is in the HTML; with JS the later ones wait behind "Load more".
if (!customElements.get('blko-vm-review-list')) {
  customElements.define('blko-vm-review-list', class extends HTMLElement {
    connectedCallback() {
      this.button = this.querySelector('[data-review-more]');
      if (!this.button) return;
      this.size = Number(this.dataset.pageSize) || 4;
      this.items = [...this.querySelectorAll('.blko-vm-pdp-review')];
      this.shown = Math.min(this.size, this.items.length);
      this.status = this.querySelector('[data-review-status]');
      this.toggleAttribute('data-ready', true);
      this.button.closest('[hidden]')?.removeAttribute('hidden');
      this.more = () => {
        const first = this.items[this.shown];
        this.shown = Math.min(this.shown + this.size, this.items.length);
        this.items.slice(0, this.shown).forEach(item => item.classList.add('is-shown'));
        if (this.status) this.status.textContent = `Showing ${this.shown} of ${this.items.length}`;
        if (this.shown >= this.items.length) this.button.hidden = true;
        first?.setAttribute('tabindex', '-1');
        first?.focus({ preventScroll: true });
      };
      this.button.addEventListener('click', this.more);
    }
    disconnectedCallback() { this.button?.removeEventListener('click', this.more); }
  });
}

// How-to video (P7 HOWTO 07/12): muted, looped and playing only while on screen, with a play/pause button.
// With reduced motion it stays on the poster until the shopper presses play. Without JS the native controls stay.
if (!customElements.get('blko-vm-howto-video')) {
  customElements.define('blko-vm-howto-video', class extends HTMLElement {
    connectedCallback() {
      this.video = this.querySelector('video');
      this.button = this.querySelector('[data-howto-toggle]');
      if (!this.video || !this.button) return;
      this.video.removeAttribute('controls');
      this.video.removeAttribute('autoplay');
      this.button.hidden = false;
      this.chosen = null;
      this.still = matchMedia('(prefers-reduced-motion: reduce)');
      this.sync = () => {
        const playing = !this.video.paused;
        this.button.setAttribute('aria-pressed', String(playing));
        this.button.querySelector('[data-howto-label]').textContent = playing ? this.button.dataset.pause : this.button.dataset.play;
        this.toggleAttribute('data-playing', playing);
      };
      this.toggle = () => {
        this.chosen = this.video.paused ? 'play' : 'pause';
        if (this.chosen === 'play') this.video.play().catch(() => {}); else this.video.pause();
      };
      this.button.addEventListener('click', this.toggle);
      this.video.addEventListener('play', this.sync);
      this.video.addEventListener('pause', this.sync);
      this.observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) { if (!this.video.paused) this.video.pause(); return; }
        const wanted = this.chosen ? this.chosen === 'play' : !this.still.matches;
        if (wanted && this.video.paused) {
          this.video.preload = 'auto';
          this.video.play().catch(() => {});
        }
      }, { threshold: 0.35 });
      this.observer.observe(this);
      this.sync();
    }
    disconnectedCallback() {
      this.observer?.disconnect();
      this.button?.removeEventListener('click', this.toggle);
      this.video?.removeEventListener('play', this.sync);
      this.video?.removeEventListener('pause', this.sync);
    }
  });
}

// Claims photo with shade swatches (SIMPLE2 07/12): a swatch picks that shade in the buy box (its chip, else the
// native select) and follows picks made there. The photo swaps to the shade's own photo only once that file loads.
if (!customElements.get('blko-vm-shade-photo')) {
  customElements.define('blko-vm-shade-photo', class extends HTMLElement {
    connectedCallback() {
      this.swatches = [...this.querySelectorAll('[data-shade-pick]')];
      this.photo = this.querySelector('[data-shade-photo]');
      this.name = this.querySelector('[data-shade-name]');
      if (!this.swatches.length) return;
      this.controller = new AbortController();
      const on = { signal: this.controller.signal };
      this.addEventListener('click', event => {
        const swatch = event.target.closest('[data-shade-pick]');
        if (swatch) this.pick(swatch);
      }, on);
      this.addEventListener('keydown', event => {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        const current = event.target.closest('[data-shade-pick]');
        if (!current || !(event.key in keys || event.key === 'Home' || event.key === 'End')) return;
        event.preventDefault();
        const i = this.swatches.indexOf(current);
        const n = this.swatches.length;
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : (i + keys[event.key] + n) % n;
        this.swatches[next].focus();
        this.pick(this.swatches[next]);
      }, on);
      document.addEventListener('click', event => {
        const chip = event.target.closest('.blko-vm-product-buy [data-shade][data-variant]');
        if (chip) this.mark(chip.dataset.variant);
      }, on);
      document.addEventListener('change', event => {
        if (event.target.matches?.('.blko-vm-product-buy select[name="id"]')) this.mark(event.target.value);
      }, on);
    }
    disconnectedCallback() { this.controller?.abort(); }
    mark(id) {
      let picked;
      for (const swatch of this.swatches) {
        const on = swatch.dataset.shadePick === String(id);
        swatch.setAttribute('aria-checked', String(on));
        swatch.tabIndex = on ? 0 : -1;
        if (on) picked = swatch;
      }
      if (!picked) return;
      if (this.name) this.name.textContent = picked.dataset.name;
      this.showPhoto(picked);
    }
    showPhoto(swatch) {
      if (!this.photo) return;
      const src = swatch.dataset.photo;
      const token = (this.token = Symbol());
      const reset = () => { if (this.token === token && this.photo.getAttribute('src') !== this.photo.dataset.defaultSrc) { this.photo.src = this.photo.dataset.defaultSrc; this.photo.alt = this.photo.dataset.defaultAlt; } };
      if (!src) return reset();
      const probe = new Image();
      probe.onload = () => { if (this.token === token) { this.photo.src = src; this.photo.alt = `${swatch.dataset.name} on skin`; } };
      probe.onerror = reset;
      probe.src = src;
    }
    pick(swatch) {
      const id = swatch.dataset.shadePick;
      const buy = document.querySelector('.blko-vm-product-buy');
      const chip = buy?.querySelector(`[data-shade][data-variant="${CSS.escape(id)}"]`);
      if (chip) {
        if (chip.hidden || chip.closest('[hidden]')) buy.querySelector('[data-vm-depth="all"]')?.click();
        chip.click();
      } else {
        const select = buy?.querySelector('select[name="id"]');
        if (select) { select.value = id; select.dispatchEvent(new Event('change', { bubbles: true })); }
      }
      this.mark(id);
    }
  });
}
