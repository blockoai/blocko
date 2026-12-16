customElements.get('blko-lt4-films') || customElements.define('blko-lt4-films', class extends HTMLElement {
  connectedCallback() {
    const clips = [...this.querySelectorAll('[data-lt4-clip]')], quiet = !document.documentElement.classList.contains('blko-lt4-motion'); let touched = false;
    const play = (li, on) => { const v = li.querySelector('video'), b = li.querySelector('button'); if (!v) return; v.muted = true; on ? v.play().catch(() => {}) : v.pause(); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? this.dataset.pause : this.dataset.play); };
    const only = li => clips.forEach(c => play(c, c === li));
    this.addEventListener('click', e => { const b = e.target.closest('.blko-lt4-films__frame button'); if (!b) return; touched = true; const li = b.closest('[data-lt4-clip]'); only(b.getAttribute('aria-pressed') === 'true' ? null : li); });
    if (!clips.length || !('IntersectionObserver' in window)) return;
    this.io = new IntersectionObserver(([x]) => { if (!x.isIntersecting) { only(null); } else if (!touched && !quiet) only(clips[1] || clips[0]); }, { threshold: .35 }); this.io.observe(this);
  }
  disconnectedCallback() { this.io?.disconnect(); }
});
