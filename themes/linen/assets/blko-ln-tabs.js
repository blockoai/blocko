// Tabs: [data-tab] buttons or links show the [data-tab-panel] they name. Arrow keys move between them.
// Without this file a link still opens its collection and every look stays readable.
if (!customElements.get('blko-ln-tabs')) customElements.define('blko-ln-tabs', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const { signal } = this.abort;
    this.tabs = [...this.querySelectorAll('[data-tab]')];
    this.panels = [...this.querySelectorAll('[data-tab-panel]')];
    this.querySelector('[data-tab-list]')?.setAttribute('role', 'tablist');
    this.tabs.forEach(tab => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', tab.dataset.tab);
      tab.addEventListener('click', event => { event.preventDefault(); this.show(tab.dataset.tab); }, { signal });
      tab.addEventListener('keydown', event => {
        const turn = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (event.key === ' ') { event.preventDefault(); this.show(tab.dataset.tab); }
        if (!turn) return;
        event.preventDefault();
        const next = this.tabs[(this.tabs.indexOf(tab) + turn + this.tabs.length) % this.tabs.length];
        next.focus();
        this.show(next.dataset.tab);
      }, { signal });
    });
    this.panels.forEach(panel => panel.setAttribute('role', 'tabpanel'));
    this.addEventListener('shopify:block:select', event => { const panel = event.target.closest('[data-tab-panel]'); if (panel) this.show(panel.dataset.tabPanel); }, { signal });
    // After a form is sent, its own panel opens again.
    const sent = this.panels.find(panel => panel.querySelector('.blko-ln-form-error, .blko-ln-form-done:not([hidden])') || (location.hash.length > 1 && panel.querySelector(`[id="${CSS.escape(location.hash.slice(1))}"]`)));
    this.show((sent?.dataset.tabPanel) || this.tabs[0]?.dataset.tab, true);
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; }

  show(name, first) {
    if (!name) return;
    this.tabs.forEach(tab => { const on = tab.dataset.tab === name; tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1; });
    this.panels.forEach(panel => {
      const on = panel.dataset.tabPanel === name;
      if (on && panel.hidden && !first) panel.dataset.fresh = '';
      panel.hidden = !on;
    });
    if (!first) dispatchEvent(new Event('resize'));
  }
});
