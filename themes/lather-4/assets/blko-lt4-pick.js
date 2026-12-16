/* <blko-lt4-pick>: one choice drives every matching pane. Choices: radio, select, or [data-lt4-to]. Layers crossfade, other panes hide. */
customElements.get('blko-lt4-pick') || customElements.define('blko-lt4-pick', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return; this.ready = true;
    this.value = this.dataset.value || this.querySelector('.is-on[data-lt4-pane]')?.dataset.lt4Pane;
    this.addEventListener('change', e => { if (e.target.matches('[data-lt4-choice]')) this.set(e.target.value); });
    this.addEventListener('click', e => { const b = e.target.closest('button[data-lt4-to]'); if (b) { this.set(b.dataset.lt4To); this.querySelectorAll('input[data-lt4-choice]').forEach(i => { i.checked = i.value === b.dataset.lt4To; }); } });
    if (this.hasAttribute('data-hover')) for (const ev of ['pointerover', 'focusin']) this.addEventListener(ev, e => { const b = e.target.closest('[data-lt4-to]'); if (b) this.set(b.dataset.lt4To); });
    const swipe = this.querySelector('[data-lt4-swipe]'); let x = null;
    swipe?.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
    swipe?.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 44) this.step(d < 0 ? 1 : -1); }, { passive: true });
  }
  step(n) {
    const all = [...this.querySelectorAll('input[data-lt4-choice]')], i = all.findIndex(r => r.checked), to = all[(i + n + all.length) % all.length];
    if (to) { to.checked = true; this.set(to.value); }
  }
  set(v) {
    v = String(v); if (v === this.value) return;
    const old = this.value; this.value = v; this.dataset.turned = '';
    this.querySelectorAll('[data-lt4-pane]').forEach(p => {
      const on = p.dataset.lt4Pane === v; p.classList.toggle('was-on', p.dataset.lt4Pane === old); p.classList.toggle('is-on', on);
      if (p.hasAttribute('data-lt4-layer')) p.setAttribute('aria-hidden', String(!on)); else p.hidden = !on;
    });
    this.querySelectorAll('[data-lt4-to]').forEach(b => { const on = b.dataset.lt4To === v; b.classList.toggle('is-on', on); if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(on)); });
    this.dispatchEvent(new CustomEvent('blko:lt4:pick', { bubbles: true, detail: { value: v } }));
  }
});
document.addEventListener('shopify:block:select', e => { const p = e.target.closest('blko-lt4-pick'), v = e.target.dataset.lt4Pane || e.target.dataset.lt4To; if (p?.set && v) p.set(v); });
