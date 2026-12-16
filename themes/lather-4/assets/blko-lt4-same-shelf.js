/* <blko-lt4-recs>: swaps the first four store products for Shopify's recommendations when they exist. */
customElements.get('blko-lt4-recs') || customElements.define('blko-lt4-recs', class extends HTMLElement {
  connectedCallback() {
    if ('done' in this.dataset) return;
    new IntersectionObserver(async (es, io) => {
      if (!es[0].isIntersecting) return; io.disconnect();
      try { const r = await fetch(this.dataset.url); if (!r.ok) return; const got = new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('.blko-lt4-cards'); if (got?.children.length > 1) { this.querySelector('.blko-lt4-cards').replaceWith(got); window.blkoLt4?.hearts(); } } catch {}
    }, { rootMargin: '600px' }).observe(this);
  }
});
