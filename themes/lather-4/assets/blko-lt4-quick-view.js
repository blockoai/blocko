/* <blko-lt4-quick>: opens any "Choose" link over the page. Without JS the link goes to the product. */
customElements.get('blko-lt4-quick') || customElements.define('blko-lt4-quick', class extends HTMLElement {
  connectedCallback() {
    const box = this.querySelector('dialog'), slot = this.querySelector('[data-lt4-slot]'); if (!box) return;
    this.on = async e => {
      const a = e.target.closest('a[data-lt4-quick]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); a.setAttribute('aria-busy', 'true');
      try { const r = await fetch(a.href + (a.href.includes('?') ? '&' : '?') + 'section_id=blko-lt4-quick-view'); const body = new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('[data-lt4-quick-body]'); if (!body) throw 0; slot.replaceChildren(body); window.blkoLt4?.hearts(); box.showModal(); } catch { location.href = a.href; }
      a.removeAttribute('aria-busy');
    };
    document.addEventListener('click', this.on, true);
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-lt4-shut]')) box.close(); });
    this.shut = () => box.open && box.close(); document.addEventListener('blko:lt4:bag-open', this.shut);
  }
  disconnectedCallback() { document.removeEventListener('click', this.on, true); document.removeEventListener('blko:lt4:bag-open', this.shut); }
});
