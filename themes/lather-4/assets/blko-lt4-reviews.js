/* <blko-lt4-reviews>: show reviews from one skin type. */
customElements.get('blko-lt4-reviews') || customElements.define('blko-lt4-reviews', class extends HTMLElement {
  connectedCallback() {
    const by = this.querySelector('[data-lt4-by]'); if (!by) return; by.hidden = false;
    by.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; by.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); this.querySelectorAll('li').forEach(li => { li.hidden = b.dataset.pic ? !li.hasAttribute('data-has-pic') : !!b.dataset.skin && li.dataset.skin !== b.dataset.skin; }); });
  }
});
