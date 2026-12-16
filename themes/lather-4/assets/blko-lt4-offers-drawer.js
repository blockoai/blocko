/* <blko-lt4-offers>: any [data-lt4-offers] link opens the drawer. Without JS the link goes to the offers page. */
customElements.get('blko-lt4-offers') || customElements.define('blko-lt4-offers', class extends HTMLElement {
  connectedCallback() {
    const d = this.querySelector('dialog'), off = this.off = new AbortController(), o = { signal: off.signal }; let from;
    document.addEventListener('click', e => { const t = e.target.closest('[data-lt4-offers]'); if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); from = t; d.showModal(); document.documentElement.style.overflow = 'hidden'; }, o);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-lt4-close]')) d.close(); }, o);
    d.addEventListener('close', () => { document.documentElement.style.overflow = ''; from?.focus({ preventScroll: true }); }, o);
    document.addEventListener('blko:lt4:bag', e => this.querySelectorAll('[data-lt4-left]').forEach(p => { const left = p.dataset.lt4Left - e.detail.total; p.textContent = left > 0 ? p.dataset.go.replace('%', window.blkoLt4.money(left)) : p.dataset.yes; }), o);
    document.addEventListener('shopify:section:select', e => { if (e.target.contains(this) && !d.open) d.showModal(); }, o);
    document.addEventListener('shopify:section:deselect', e => { if (e.target.contains(this)) d.close(); }, o);
  }
  disconnectedCallback() { this.off?.abort(); document.documentElement.style.overflow = ''; }
});
