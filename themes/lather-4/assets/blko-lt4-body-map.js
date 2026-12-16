/* <blko-lt4-areas>: the open body part shows its own photo. */
customElements.get('blko-lt4-areas') || customElements.define('blko-lt4-areas', class extends HTMLElement {
  connectedCallback() {
    const all = [...this.querySelectorAll('details')], pics = [...this.querySelectorAll('.blko-lt4-body__layer')];
    all.forEach((d, i) => d.addEventListener('toggle', () => { if (d.open && pics[i]?.querySelector('img')) pics.forEach((p, n) => p.classList.toggle('is-on', n === i)); }));
    document.addEventListener('shopify:block:select', e => { if (all.includes(e.target)) e.target.open = true; });
  }
});
