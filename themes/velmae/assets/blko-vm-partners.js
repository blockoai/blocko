// Partners page: a step player. Without script every step shows in order.
// With script one step shows at a time; its bar (shared data-vm-progress) fills and the next step follows
// when the bar ends. It pauses on hover, focus or when off screen, and never plays with reduced motion.
const define = (name, element) => {
  if (!customElements.get(name)) customElements.define(name, element);
};

define('blko-vm-step-player', class extends HTMLElement {
  #controller;
  #observer;
  #index = 0;

  connectedCallback() {
    if (this.#controller) return;
    this.steps = [...this.querySelectorAll('[data-step]')];
    if (this.steps.length < 2) return;
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    this.dataset.ready = '';
    this.steps.forEach((step, i) => {
      const tab = step.querySelector('[data-step-tab]');
      tab.hidden = false;
      tab.style.gridRow = String(i + 1);
      tab.addEventListener('click', () => this.show(i, true), { signal });
      tab.addEventListener('keydown', event => this.#key(event, i), { signal });
      step.querySelector('[data-step-progress], [data-vm-progress]')?.addEventListener('animationend', () => this.#next(), { signal });
    });
    const pause = on => this.toggleAttribute('data-paused', on || this.matches(':hover') || this.contains(document.activeElement));
    this.addEventListener('pointerenter', () => pause(true), { signal });
    this.addEventListener('pointerleave', () => pause(false), { signal });
    this.addEventListener('focusin', () => pause(true), { signal });
    this.addEventListener('focusout', () => requestAnimationFrame(() => pause(false)), { signal });
    this.#observer = new IntersectionObserver(entries => {
      this.toggleAttribute('data-offscreen', !entries[0].isIntersecting);
    });
    this.#observer.observe(this);
    this.show(0, false);
  }

  disconnectedCallback() {
    this.#controller?.abort();
    this.#controller = undefined;
    this.#observer?.disconnect();
  }

  show(index, user) {
    this.#index = index;
    this.steps.forEach((step, i) => {
      const on = i === index;
      const tab = step.querySelector('[data-step-tab]');
      const bar = step.querySelector('[data-vm-progress]');
      tab.setAttribute('aria-expanded', String(on));
      step.querySelector('[data-step-panel]').hidden = !on;
      step.toggleAttribute('data-active', on);
      bar?.removeAttribute('aria-current');
      if (on && bar) {
        void bar.offsetWidth; // restart the fill
        bar.setAttribute('aria-current', 'true');
      }
    });
    if (user) this.toggleAttribute('data-chosen', true);
  }

  #next() {
    if (this.hasAttribute('data-chosen')) return; // a shopper picked a step: stop playing
    if (!matchMedia('(min-width: 750px)').matches) return; // phones: no autoplay
    this.show((this.#index + 1) % this.steps.length, false);
  }

  #key(event, i) {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = (i + keys[event.key] + this.steps.length) % this.steps.length;
    this.show(next, true);
    this.steps[next].querySelector('[data-step-tab]').focus();
  }
});
