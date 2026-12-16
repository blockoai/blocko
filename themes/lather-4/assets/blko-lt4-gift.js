/* <blko-lt4-gift>: amount on the button, fields for someone else. Names follow Shopify's gift card recipient form. */
customElements.get('blko-lt4-gift') || customElements.define('blko-lt4-gift', class extends HTMLElement {
  connectedCallback() {
    const $ = s => this.querySelector(s), them = $('[data-lt4-them]'), d = $('[data-lt4-date]'), iso = x => x.toISOString().slice(0, 10), now = new Date();
    d.min = iso(now); d.max = iso(new Date(now.getTime() + 90 * 864e5)); $('[data-lt4-offset]').value = now.getTimezoneOffset();
    this.addEventListener('change', e => {
      if (e.target.dataset.money) $('[data-lt4-sum]').textContent = e.target.dataset.money;
      if (e.target.name === 'lt4-to') { const on = !!e.target.value; them.hidden = !on; them.querySelectorAll('input,textarea').forEach(i => { i.disabled = !on; }); if (on) them.querySelector('[type=email]').focus(); }
    });
  }
});
