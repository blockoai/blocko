if (!customElements.get('blko-ln-recs')) customElements.define('blko-ln-recs', class extends HTMLElement {
  async connectedCallback() {
    const { url } = this.dataset;
    if (!url) return;
    delete this.dataset.url;
    try {
      const reply = await fetch(url);
      if (!reply.ok) return;
      const page = new DOMParser().parseFromString(await reply.text(), 'text/html');
      const fresh = page.querySelector('blko-ln-recs:not([data-url]) ul');
      if (fresh && fresh.children.length > 3) this.querySelector('ul').replaceWith(fresh);
    } catch {}
  }
});
