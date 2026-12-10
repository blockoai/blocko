// Recycling guide: turns the product links into tabs. Without this script every panel stays visible and each link jumps to its panel.
if (!customElements.get('blko-vm-recycling-picker')) {
  class BlkoVmRecyclingPicker extends HTMLElement {
    connectedCallback() {
      if (this.ready) return;
      this.tabs = [...this.querySelectorAll('[data-recycle-tab]')];
      this.panels = [...this.querySelectorAll('[data-recycle-panel]')];
      if (this.tabs.length < 2 || this.tabs.length !== this.panels.length) return;
      this.ready = true;
      const list = this.querySelector('[data-recycle-tabs]');
      list.setAttribute('role', 'tablist');
      this.tabs.forEach((tab, index) => {
        const panel = this.panels[index];
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panel.id);
        tab.removeAttribute('aria-current');
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.tabIndex = 0;
      });
      this.onClick = event => {
        const tab = event.target.closest('[data-recycle-tab]');
        if (!tab || !this.contains(tab)) return;
        event.preventDefault();
        this.select(this.tabs.indexOf(tab), true);
      };
      this.onKey = event => {
        const index = this.tabs.indexOf(document.activeElement);
        if (index < 0) return;
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let next = null;
        if (event.key in keys) next = (index + keys[event.key] + this.tabs.length) % this.tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = this.tabs.length - 1;
        if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); this.select(index, true); return; }
        if (next === null) return;
        event.preventDefault();
        this.select(next, true);
      };
      list.addEventListener('click', this.onClick);
      list.addEventListener('keydown', this.onKey);
      this.list = list;
      const hash = location.hash.slice(1);
      const start = Math.max(0, this.panels.findIndex(panel => panel.id === hash));
      this.select(start, false);
      this.classList.add('is-tabbed');
    }

    disconnectedCallback() {
      this.list?.removeEventListener('click', this.onClick);
      this.list?.removeEventListener('keydown', this.onKey);
      this.ready = false;
    }

    select(index, focus) {
      this.tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        this.panels[i].hidden = !active;
      });
      const tab = this.tabs[index];
      if (focus) {
        tab.focus({ preventScroll: true });
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
      if (!this.ready) { this.ready = true; return; } // first panel shows at once; only a change animates
      const panel = this.panels[index];
      panel.classList.remove('is-entering');
      void panel.offsetWidth;
      panel.classList.add('is-entering');
    }
  }
  customElements.define('blko-vm-recycling-picker', BlkoVmRecyclingPicker);
}
