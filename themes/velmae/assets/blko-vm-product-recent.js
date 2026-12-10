if (!customElements.get('blko-vm-product-recent')) {
  customElements.define('blko-vm-product-recent', class extends HTMLElement {
    async connectedCallback() {
      this.request?.abort();
      this.request = new AbortController();
      const { signal } = this.request;
      const shelf = this.querySelector('.blko-vm-product-shelf-grid');
      shelf.replaceChildren();
      this.hidden = true;
      try {
        const products = JSON.parse(localStorage.getItem('blko-vm-recent-products') || '[]');
        const recent = products.filter(item => item.handle !== this.dataset.current).slice(0, 6);
        const cards = await Promise.allSettled(recent.map(item => this.loadCard(item, signal)));
        if (signal.aborted) return;
        for (const result of cards) {
          if (result.status === 'fulfilled' && result.value) shelf.append(result.value);
        }
      } catch {}
      this.hidden = !shelf.childElementCount;
    }

    disconnectedCallback() {
      this.request?.abort();
    }

    async loadCard(item, signal) {
      const url = new URL(item.url, location.href);
      if (url.origin !== location.origin) return;
      const response = await fetch(url, { signal });
      if (!response.ok || new URL(response.url).origin !== location.origin) return;
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const card = page.querySelector('template[data-vm-recent-card]');
      if (card) return document.importNode(card.content, true);
    }
  });
}
