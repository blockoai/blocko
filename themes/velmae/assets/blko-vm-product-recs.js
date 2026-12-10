// P7 PDPLIVE 07/12: "You may also like" and "Complete the look" from Shopify's own product recommendations.
// The section's Liquid already shows real store products (same collection, then the store), so nothing here is needed
// for the shelf to appear. This only swaps in Shopify's picks when it has any, and keeps the two shelves from showing
// the same product.
const handleOf = card => {
  const href = card.querySelector('a[href*="/products/"]')?.getAttribute('href') || '';
  return href.split('/products/')[1]?.split(/[?#/]/)[0] || '';
};

function dedupe() {
  const pairings = new Set();
  document.querySelectorAll('[data-vm-pairings] .blko-vm-card').forEach(card => pairings.add(handleOf(card)));
  for (const shelf of document.querySelectorAll('blko-vm-product-recs')) {
    const grid = shelf.querySelector('[data-vm-recs-grid]');
    if (!grid) continue;
    for (const card of [...grid.children]) if (pairings.has(handleOf(card))) card.remove();
    shelf.hidden = !grid.childElementCount;
  }
}

async function fetchShelf(el, signal) {
  const base = el.dataset.url;
  if (!base || !el.dataset.product) return null;
  const url = new URL(base, location.href);
  url.searchParams.set('section_id', el.dataset.section);
  url.searchParams.set('product_id', el.dataset.product);
  url.searchParams.set('limit', el.dataset.limit || '8');
  url.searchParams.set('intent', el.dataset.intent || 'related');
  const response = await fetch(url, { signal });
  if (!response.ok) return null;
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
  const grid = doc.querySelector('[data-vm-recs-grid]');
  return grid && grid.querySelector('.blko-vm-card') ? grid : null;
}

// P7 CARD 07/12: never swap in cards whose photos have not arrived. The first row's card images are loaded and
// decoded before the swap (at most 5 s); until then the server-rendered cards stay, so a card is never blank.
const FIRST_ROW = 4;
async function ready(grid) {
  const images = [...grid.querySelectorAll('img[data-card-image]')].slice(0, FIRST_ROW);
  const loads = images.map(img => {
    const src = img.getAttribute('src');
    img.loading = 'eager';
    if (!src) return Promise.resolve();
    const probe = new Image();
    probe.src = new URL(src, location.href).href;
    return probe.decode().catch(() => {});
  });
  await Promise.race([Promise.all(loads), new Promise(resolve => setTimeout(resolve, 5000))]);
}

if (!customElements.get('blko-vm-product-recs')) {
  customElements.define('blko-vm-product-recs', class extends HTMLElement {
    async connectedCallback() {
      this.request?.abort();
      this.request = new AbortController();
      const grid = this.querySelector('[data-vm-recs-grid]');
      try {
        const fresh = await fetchShelf(this, this.request.signal);
        if (fresh && grid) {
          await ready(fresh);
          if (this.request.signal.aborted) return;
          grid.replaceChildren(...[...fresh.children].map(node => document.importNode(node, true)));
        }
      } catch {}
      dedupe();
    }

    disconnectedCallback() {
      this.request?.abort();
    }
  });
}

// "Complete the look" without picked products asks for complementary products (Shopify Search & Discovery).
// It stays hidden when the store has none, so it never repeats the store-wide fallback of "You may also like".
if (!customElements.get('blko-vm-product-pairs')) {
  customElements.define('blko-vm-product-pairs', class extends HTMLElement {
    async connectedCallback() {
      this.request?.abort();
      this.request = new AbortController();
      const grid = this.querySelector('[data-vm-recs-grid]');
      try {
        const fresh = await fetchShelf(this, this.request.signal);
        if (fresh && grid) {
          await ready(fresh);
          if (this.request.signal.aborted) return;
          grid.replaceChildren(...[...fresh.children].map(node => document.importNode(node, true)));
          this.hidden = false;
        }
      } catch {}
      dedupe();
    }

    disconnectedCallback() {
      this.request?.abort();
    }
  });
}

document.addEventListener('shopify:section:load', dedupe);
