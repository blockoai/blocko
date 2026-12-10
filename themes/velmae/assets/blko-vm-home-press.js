// Press band: with more than one quote, quotes cross-fade every 6s while the band is on screen.
// Pauses on hover and focus; static with reduced motion (the first quote shows) and without JavaScript (all quotes stack).
if (!customElements.get('blko-vm-home-press-band')) {
  customElements.define('blko-vm-home-press-band', class extends HTMLElement {
    #quotes = [];
    #index = 0;
    #timer;
    #visible = false;
    #hold = false;
    #observer;
    #reduce = matchMedia('(prefers-reduced-motion: reduce)');

    connectedCallback() {
      this.#quotes = [...this.querySelectorAll('[data-press-quote]')];
      if (this.#quotes.length < 2) return;
      this.setAttribute('data-ready', '');
      this.#show(0);
      this.onpointerenter = () => { this.#hold = true; this.#schedule(); };
      this.onpointerleave = () => { this.#hold = false; this.#schedule(); };
      this.onfocusin = this.onpointerenter;
      this.onfocusout = this.onpointerleave;
      this.#observer = new IntersectionObserver(([entry]) => { this.#visible = entry.isIntersecting; this.#schedule(); });
      this.#observer.observe(this);
    }

    disconnectedCallback() {
      clearTimeout(this.#timer);
      this.#observer?.disconnect();
    }

    #show(i) {
      this.#index = i;
      this.#quotes.forEach((quote, n) => quote.toggleAttribute('data-active', n === i));
      this.#schedule();
    }

    #schedule() {
      clearTimeout(this.#timer);
      if (this.#hold || !this.#visible || this.#reduce.matches) return;
      this.#timer = setTimeout(() => this.#show((this.#index + 1) % this.#quotes.length), 6000);
    }
  });
}
