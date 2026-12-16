/* <blko-lt4-bottles>: people in, bottles out. 52 weeks x people / weeks per bottle, less the one you keep. */
customElements.get('blko-lt4-bottles') || customElements.define('blko-lt4-bottles', class extends HTMLElement {
  connectedCallback() { this.n = 2; this.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; this.n = Math.min(6, Math.max(1, this.n + Number(b.dataset.step))); this.show(); }); }
  show() {
    const d = this.dataset, q = s => this.querySelector(s), less = Math.max(0, Math.round(52 * this.n / d.weeks) - 1);
    q('[data-who]').textContent = this.n === 1 ? d.one : d.other.replace('99', this.n); q('[data-big]').textContent = less;
    q('[data-label]').textContent = less === 1 ? d.labelOne : d.labelOther; q('[data-refills-line]').textContent = d.refills.replace('99', Math.ceil(less / d.times));
    q('[data-step="-1"]').disabled = this.n === 1; q('[data-step="1"]').disabled = this.n === 6;
  }
});
