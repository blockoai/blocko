/* <blko-lt4-welcome>: one offer, once. It waits for time and a little scrolling, never covers an open drawer or a field in use, and stays closed for good. */
customElements.get('blko-lt4-welcome') || customElements.define('blko-lt4-welcome', class extends HTMLElement {
  connectedCallback() {
    const box = this.querySelector('section'), key = 'blko-lt4-welcome:' + this.dataset.key, off = this.off = new AbortController(), o = { signal: off.signal };
    const get = s => { try { return s.getItem(key); } catch { return '1'; } }, set = (s, v) => { try { v ? s.setItem(key, v) : s.removeItem(key); } catch {} };
    const close = () => { const had = box.contains(document.activeElement); box.hidden = true; set(localStorage, '1'); if (had) document.querySelector('main')?.focus({ preventScroll: true }); };
    box.querySelector('[data-lt4-no]').addEventListener('click', close, o);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden && !document.querySelector('dialog[open]')) close(); }, o);
    box.querySelector('form').addEventListener('submit', () => { set(sessionStorage, 'sent'); set(localStorage, '1'); }, o);
    document.addEventListener('shopify:section:select', e => { if (e.target.contains(this)) box.hidden = false; }, o);
    document.addEventListener('shopify:section:deselect', e => { if (e.target.contains(this)) box.hidden = true; }, o);
    if (get(sessionStorage) === 'sent') { set(sessionStorage, ''); if (box.querySelector('[data-lt4-back]')) { box.hidden = false; return; } }
    if (get(localStorage) || window.Shopify?.designMode) return;
    let time = false; const wait = setTimeout(() => { time = true; ask(); }, this.dataset.wait * 1000);
    const ask = () => { if (!time || scrollY < innerHeight * .4) return; if (document.querySelector('dialog[open],.blko-lt4-ck:not([hidden])') || document.activeElement?.matches('input,textarea,select')) return; stop.abort(); box.hidden = false; };
    const stop = new AbortController(); ['scroll', 'click', 'focusout'].forEach(n => document.addEventListener(n, () => setTimeout(ask, 400), { passive: true, signal: stop.signal }));
    off.signal.addEventListener('abort', () => { clearTimeout(wait); stop.abort(); });
  }
  disconnectedCallback() { this.off?.abort(); }
});
