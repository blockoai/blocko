customElements.get('blko-lt4-header') || customElements.define('blko-lt4-header', class extends HTMLElement {
  connectedCallback() {
    const menu = this.querySelector('dialog');
    if (this.classList.contains('is-over')) { const set = () => this.classList.toggle('is-solid', scrollY > 80); addEventListener('scroll', set, { passive: true }); set(); }
    this.querySelector('[data-lt4-menu]')?.addEventListener('click', () => menu.showModal());
    menu?.addEventListener('click', e => { if (e.target === menu || e.target.closest('[data-lt4-close]')) menu.close(); });
    let timer;
    const open = (li, on) => { clearTimeout(timer); this.querySelectorAll('[data-lt4-drop]').forEach(x => { const y = on && x === li; x.classList.toggle('is-open', y); x.querySelector('[aria-expanded]').setAttribute('aria-expanded', String(y)); }); };
    this.querySelectorAll('[data-lt4-drop]').forEach(li => {
      li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(() => open(li, true), 90); } });
      li.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(() => open(li, false), 180); } });
      li.querySelector('button').addEventListener('click', () => open(li, !li.classList.contains('is-open')));
      li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) open(li, false); });
    });
    (this.off = new AbortController()); document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = this.querySelector('[data-lt4-drop].is-open'); if (o) { const here = o.contains(document.activeElement); open(o, false); if (here) o.querySelector('button').focus(); } } }, { signal: this.off.signal });
  }
  disconnectedCallback() {
    this.off?.abort();
  }
});
