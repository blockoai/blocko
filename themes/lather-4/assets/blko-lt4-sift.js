/* <blko-lt4-sift>: buttons, a checkbox or a text field narrow a list that is already on the page. */
customElements.get('blko-lt4-sift') || customElements.define('blko-lt4-sift', class extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', e => { const b = e.target.closest('button[data-sift]'); if (!b) return; this.querySelectorAll('button[data-sift]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); this.run(); });
    this.addEventListener('input', () => this.run()); this.querySelector('form')?.addEventListener('submit', e => e.preventDefault());
  }
  run() {
    const job = this.querySelector('button[data-sift][aria-pressed=true]')?.dataset.sift || '', text = (this.querySelector('input[type=search]')?.value || '').trim().toLowerCase(), need = this.querySelector('input[type=checkbox][data-sift]')?.checked; let n = 0;
    this.querySelectorAll('[data-sift-item]').forEach(i => { const on = (!job || i.dataset.siftItem === job) && (!need || i.dataset.siftYes === 'true') && (!text || i.textContent.toLowerCase().includes(text)); i.hidden = !on; if (on) n++; });
    const none = this.querySelector('[data-sift-none]'); if (none) none.hidden = n > 0;
  }
});
