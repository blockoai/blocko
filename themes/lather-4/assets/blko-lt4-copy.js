/* <blko-lt4-copy>: copies a code or a link and says so on the button. */
customElements.get('blko-lt4-copy') || customElements.define('blko-lt4-copy', class extends HTMLElement {
  connectedCallback() { this.addEventListener('click', async e => { const b = e.target.closest('button[data-copy]'); if (!b || b.dataset.was) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const i = document.createElement('textarea'); i.value = b.dataset.copy; this.append(i); i.select(); document.execCommand('copy'); i.remove(); b.focus(); }
    b.dataset.was = b.textContent; b.style.minWidth = b.offsetWidth + 'px'; b.setAttribute('aria-live', 'polite'); b.textContent = b.dataset.done; setTimeout(() => { b.textContent = b.dataset.was; delete b.dataset.was; }, 1800); }); }
});
