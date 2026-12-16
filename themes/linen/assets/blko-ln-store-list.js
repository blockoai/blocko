// Shows the places that offer one thing.
if (!customElements.get('blko-ln-store-list')) customElements.define('blko-ln-store-list', class extends HTMLElement {
  connectedCallback() {
    const filter = this.querySelector('[data-doors-filter]');
    if (!filter || this.ready) return;
    this.ready = true;
    filter.hidden = false;
    filter.addEventListener('change', event => {
      const want = event.target.value, rows = [...this.querySelectorAll('[data-services]')];
      rows.forEach(row => { row.hidden = !!want && !row.dataset.services.split(',').some(name => name.trim() === want); });
      this.querySelector('[data-doors-count]').textContent = String(rows.filter(row => !row.hidden).length);
    });
  }
});
