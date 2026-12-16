/* <blko-lt4-answers>: filters the questions on the page and opens the first match. A link to #question opens it too. */
customElements.get('blko-lt4-answers') || customElements.define('blko-lt4-answers', class extends HTMLElement {
  connectedCallback() {
    const i = this.querySelector('input[type=search]'), say = this.querySelector('form [role=status]'); if (!i) return;
    this.querySelector('form').addEventListener('submit', e => e.preventDefault());
    i.addEventListener('input', () => {
      const words = i.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      this.querySelectorAll('details').forEach(d => { const t = d.textContent.toLowerCase(), on = words.every(w => t.includes(w)); d.hidden = !on; d.open = on && !!words.length && !n; if (on) n++; });
      this.querySelectorAll('[data-lt4-group]').forEach(g => { g.hidden = !g.querySelector('details:not([hidden])'); });
      const nav = this.querySelector('nav'); if (nav) nav.style.visibility = words.length ? 'hidden' : '';
      say.textContent = !words.length ? '' : n ? this.dataset[n === 1 ? 'one' : 'many'].replace('%n', n) : this.dataset.none;
    });
  }
});
