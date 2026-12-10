if (!customElements.get('blko-vm-home-proof')) {
  customElements.define('blko-vm-home-proof', class extends HTMLElement {
    #listeners;
    #observer;
    #visible = false;

    connectedCallback() {
      if (this.#listeners) return;
      const figures = [...this.querySelectorAll('[data-depth-figure]')];
      const tabs = this.querySelector('[data-depth-tabs]');
      if (figures.length < 2 || !tabs) return;
      this.#listeners = new AbortController();
      tabs.replaceChildren(...figures.map((figure, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-controls', figure.id);
        const source = figure.querySelector('img');
        if (source) {
          const thumb = document.createElement('img');
          thumb.src = source.currentSrc || source.src;
          thumb.alt = '';
          thumb.width = 38;
          thumb.height = 38;
          button.append(thumb);
        }
        button.append(figure.querySelector('figcaption strong')?.textContent.trim() || `Photo ${index + 1}`);
        const progress = document.createElement('i');
        progress.className = 'blko-vm-home-proof-progress';
        progress.setAttribute('aria-hidden', 'true');
        progress.append(document.createElement('b'));
        button.append(progress);
        return button;
      }));
      tabs.hidden = false;
      const signal = this.#listeners.signal;
      tabs.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        this.removeAttribute('data-auto'); // a choice made by the shopper stays put
        this.#show([...tabs.children].indexOf(button));
      }, { signal });
      // Calm autoplay: each depth holds while a thin bar fills, then the next wipes in.
      const motion = document.documentElement.classList.contains('vm-motion') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (motion) {
        this.setAttribute('data-auto', '');
        this.setAttribute('data-paused', '');
        tabs.addEventListener('animationend', event => {
          if (!this.hasAttribute('data-auto') || !event.target.closest('.blko-vm-home-proof-progress')) return;
          const current = [...tabs.children].findIndex(button => button.getAttribute('aria-pressed') === 'true');
          this.#show((current + 1) % figures.length);
        }, { signal });
        const hold = () => this.setAttribute('data-paused', '');
        const resume = () => { if (this.#visible && !this.matches(':hover') && !this.contains(document.activeElement)) this.removeAttribute('data-paused'); };
        this.addEventListener('pointerenter', hold, { signal });
        this.addEventListener('pointerleave', resume, { signal });
        this.addEventListener('focusin', hold, { signal });
        this.addEventListener('focusout', () => requestAnimationFrame(resume), { signal });
        this.#observer = new IntersectionObserver(([entry]) => {
          this.#visible = entry.isIntersecting;
          this.#visible ? resume() : hold();
        }, { threshold: .35 });
        this.#observer.observe(this);
      }
      this.addEventListener('shopify:block:select', event => {
        const index = figures.indexOf(event.target.closest('[data-depth-figure]'));
        if (index < 0) return;
        this.removeAttribute('data-auto');
        this.#show(index);
      }, { signal: this.#listeners.signal });
      figures.forEach(figure => figure.querySelector('img')?.setAttribute('loading', 'eager'));
      this.setAttribute('data-ready', '');
      this.#show(0);
    }

    disconnectedCallback() {
      this.#listeners?.abort();
      this.#listeners = undefined;
      this.#observer?.disconnect();
    }

    #show(index) {
      const buttons = [...this.querySelectorAll('[data-depth-tabs] button')];
      this.querySelectorAll('[data-depth-figure]').forEach((figure, position) => {
        const active = position === index;
        figure.toggleAttribute('data-active', active);
        figure.toggleAttribute('inert', !active);
        figure.setAttribute('aria-hidden', String(!active));
        buttons[position]?.setAttribute('aria-pressed', String(active));
      });
    }
  });
}
