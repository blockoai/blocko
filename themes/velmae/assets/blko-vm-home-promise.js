// Rotating highlight: one commitment is dark at a time and its photo shows; the others stay grey.
// Autoplay pauses on hover, focus and off-screen, stops after a shopper picks one, and never runs with reduced motion.
if (!customElements.get('blko-vm-home-promise')) {
  customElements.define('blko-vm-home-promise', class extends HTMLElement {
    #items = [];
    #photos = [];
    #index = 0;
    #timer;
    #visible = false;
    #hold = false;
    #manual = false;
    #observer;
    #abort;
    #reduce = matchMedia('(prefers-reduced-motion: reduce)');

    connectedCallback() {
      this.#items = [...this.querySelectorAll('[data-promise-item]')];
      this.#photos = [...this.querySelectorAll('[data-promise-photo]')];
      if (this.#items.length < 2) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.#items.forEach((item, i) => {
        item.tabIndex = 0;
        item.addEventListener('click', () => this.#pick(i), { signal });
        item.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.#pick(i); }
        }, { signal });
      });
      this.addEventListener('pointerenter', () => this.#pause(true), { signal });
      this.addEventListener('pointerleave', () => this.#pause(false), { signal });
      this.addEventListener('focusin', () => this.#pause(true), { signal });
      this.addEventListener('focusout', () => this.#pause(false), { signal });
      this.#observer = new IntersectionObserver(([entry]) => { this.#visible = entry.isIntersecting; this.#schedule(); }, { threshold: .35 });
      this.#observer.observe(this);
      this.setAttribute('data-ready', '');
      this.#show(0);
    }

    disconnectedCallback() {
      clearTimeout(this.#timer);
      this.#observer?.disconnect();
      this.#abort?.abort();
    }

    #show(i) {
      this.#index = i;
      this.#items.forEach((item, n) => item.setAttribute('aria-current', String(n === i)));
      const key = this.#items[i].dataset.promiseItem;
      this.#photos.forEach(photo => photo.toggleAttribute('data-active', photo.dataset.promisePhoto === key));
      this.#schedule();
    }

    #pick(i) {
      this.#manual = true;
      this.setAttribute('data-manual', '');
      this.#show(i);
    }

    #pause(state) {
      this.#hold = state;
      this.toggleAttribute('data-paused', state);
      this.#schedule();
    }

    #schedule() {
      clearTimeout(this.#timer);
      if (this.#manual || this.#hold || !this.#visible || this.#reduce.matches) return;
      // Restart the bar for the current item so it fills in step with the timer.
      const bar = this.#items[this.#index].querySelector('[data-vm-progress] > span');
      if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      this.#timer = setTimeout(() => this.#show((this.#index + 1) % this.#items.length), 5500);
    }
  });
}
