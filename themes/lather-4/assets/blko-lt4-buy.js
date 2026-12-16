/* <blko-lt4-gallery>: photo count on phones, larger photo, jump to the photo of the chosen option. */
customElements.get('blko-lt4-gallery') || customElements.define('blko-lt4-gallery', class extends HTMLElement {
  connectedCallback() {
    if (this.box) return;
    const t = this.querySelector('ul'), n = this.querySelector('[data-lt4-n]'), all = [...this.querySelectorAll('[data-lt4-zoom]')]; this.box = this.querySelector('dialog');
    const img = this.box.querySelector('img'), still = matchMedia('(prefers-reduced-motion: reduce)'); let at = 0;
    const show = i => { at = (i + all.length) % all.length; img.src = all[at].href; img.alt = all[at].querySelector('img')?.alt || ''; img.hidden = false; };
    if (n) t.addEventListener('scroll', () => { n.textContent = n.dataset.text.replace('%', Math.round(t.scrollLeft / t.clientWidth) + 1); }, { passive: true });
    this.addEventListener('click', e => {
      const a = e.target.closest('[data-lt4-zoom]'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); show(all.indexOf(a)); this.box.showModal(); }
      const g = e.target.closest('[data-go]'); if (g) show(at + Number(g.dataset.go));
      if (e.target.closest('[data-lt4-shut]') || e.target === this.box) this.box.close();
    });
    this.box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
    this.box.querySelector('.blko-lt4-rail__btns').hidden = all.length < 2;
    this.closest('section').addEventListener('blko:lt4:variant', e => {
      const li = e.detail.media && this.querySelector(`[data-media="${CSS.escape(String(e.detail.media))}"]`); if (!li) return;
      const wide = matchMedia('(min-width: 900px)').matches, first = t.firstElementChild;
      if (wide) { if (li !== first) { t.prepend(li); } } else t.scrollTo({ left: li.offsetLeft - t.offsetLeft, behavior: still.matches ? 'auto' : 'smooth' });
    });
  }
});
