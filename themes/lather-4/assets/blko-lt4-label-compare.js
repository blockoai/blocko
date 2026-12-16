/* <blko-lt4-compare>: marks the ingredients that only one of the two chosen products has. */
customElements.get('blko-lt4-compare') || customElements.define('blko-lt4-compare', class extends HTMLElement {
  connectedCallback() { this.addEventListener('blko:lt4:pick', () => this.mark()); this.mark(); }
  mark() {
    const on = [...this.querySelectorAll('.blko-lt4-cmp__pane.is-on')], sets = on.map(p => new Set([...p.querySelectorAll('li')].map(l => l.textContent))); if (sets.length < 2) return; let n = 0;
    on.forEach((p, i) => p.querySelectorAll('li').forEach(l => { const only = !sets[1 - i].has(l.textContent); l.classList.toggle('is-only', only); if (only) n++; }));
    const s = this.querySelector('[role=status]'); s.textContent = n ? s.dataset.only : s.dataset.same;
  }
});
