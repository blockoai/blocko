if (!customElements.get('blko-vm-home-bestsellers')) {
  customElements.define('blko-vm-home-bestsellers', class extends HTMLElement {
    #tabs = [];
    #panels = [];
    #listeners;
    #reduce = matchMedia('(prefers-reduced-motion: reduce)');

    connectedCallback() {
      if (this.#listeners) return;
      this.#listeners = new AbortController();
      const options = { signal: this.#listeners.signal };
      this.querySelectorAll('[data-card-skin-toggle]').forEach(button => { button.hidden = false; });
      this.addEventListener('click', this.#click, { capture: true, signal: options.signal });
      const list = this.querySelector('[data-tabs]');
      this.#tabs = list ? [...list.querySelectorAll('[data-tab]')].filter(tab => !tab.hidden) : [];
      this.#panels = [...this.querySelectorAll('[data-panel]')];
      if (!list || this.#tabs.length !== this.#panels.length || this.#tabs.length < 2) return;

      list.hidden = false;
      list.setAttribute('role', 'tablist');
      this.#tabs.forEach((tab, index) => {
        tab.setAttribute('role', 'tab');
        const panel = this.#panels[index];
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        const heading = panel.querySelector('[data-shelf-heading]');
        if (heading) heading.hidden = true;
      });
      this.addEventListener('keydown', this.#key, options);
      this.addEventListener('shopify:block:select', this.#editorSelect, options);
      this.#select(0);
    }

    disconnectedCallback() {
      this.#listeners?.abort();
      this.#listeners = undefined;
    }

    #select(index, focus = false) {
      this.#tabs.forEach((tab, position) => {
        const selected = index === position;
        const panel = this.#panels[position];
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        const wasHidden = panel.hidden;
        panel.hidden = !selected;
        if (selected && wasHidden && !this.#reduce.matches) {
          panel.setAttribute('data-entering', '');
          panel.addEventListener('animationend', () => panel.removeAttribute('data-entering'), { once: true });
        }
      });
      if (focus) this.#tabs[index].focus();
    }

    #click = event => {
      const toggle = event.target.closest('[data-card-skin-toggle]');
      if (toggle) {
        const selected = toggle.getAttribute('aria-pressed') !== 'true';
        toggle.setAttribute('aria-pressed', String(selected));
        // One state for assistive tech: the label stays "See on skin", aria-pressed (and the dark fill) carries on/off.
        toggle.parentElement.toggleAttribute('data-skin-visible', selected);
        return;
      }
      const index = this.#tabs.indexOf(event.target.closest('[data-tab]'));
      if (index >= 0) this.#select(index);
    };

    #key = event => {
      const index = this.#tabs.indexOf(event.target);
      if (index < 0) return;
      const count = this.#tabs.length;
      const destinations = { ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count, Home: 0, End: count - 1 };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      this.#select(destinations[event.key], true);
    };

    #editorSelect = event => {
      const index = this.#panels.indexOf(event.target.closest('[data-panel]'));
      if (index >= 0) this.#select(index);
    };
  });
}
