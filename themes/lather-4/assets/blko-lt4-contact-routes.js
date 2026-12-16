/* <blko-lt4-topics>: the chosen topic shows its fastest answer, and the order number only when it helps. */
customElements.get('blko-lt4-topics') || customElements.define('blko-lt4-topics', class extends HTMLElement {
  connectedCallback() { this.addEventListener('change', e => { if (e.target.matches('[data-i]')) this.show(); }); this.show(); this.querySelector('.blko-lt4-form__ok')?.focus(); }
  show() { const on = this.querySelector('[data-i]:checked'); if (!on) return; this.querySelectorAll('[data-tip]').forEach(p => { p.hidden = p.dataset.tip !== on.dataset.i || !p.textContent.trim(); }); const o = this.querySelector('[data-lt4-order]'); if (o) { o.hidden = on.dataset.order !== 'true'; o.querySelector('input').disabled = o.hidden; } }
});
