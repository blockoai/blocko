// Saved shades page (WISH-BUG 07/12). Storage format is the one blko-vm-wish-heart writes in blko-vm-base.js:
// 'blko-wishlist' = [handle, …] and 'blko-wishlist-variants' = { handle: [variantId, …] }; 'blko:wishlist:v1' is legacy.
// Each saved item is rendered by Shopify (Section Rendering API, section blko-vm-wish-item) on its product URL under
// routes.root_url, so preview themes, markets, locales and the shop currency all work. A product that no longer exists
// is dropped from storage without a message; one failed request never hides the others; the error + Retry shows only
// when every request failed.
const listKey = 'blko-wishlist';
const variantKey = 'blko-wishlist-variants';
const legacyKey = 'blko:wishlist:v1';
const keys = [listKey, variantKey, legacyKey];
const section = 'blko-vm-wish-item';
// Shopify handles can hold non-ASCII letters (e.g. "body-wash-nº-green"); only reject what cannot be a path segment.
const handlePattern = /^[^\s/?#:%\\]{1,255}$/u;

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch { return null; }
}

// [[handle, variantId | ''], …], newest save first.
function savedEntries() {
  const handles = read(listKey);
  const variants = read(variantKey);
  const legacy = read(legacyKey);
  const entries = new Map();
  const add = (handle, variant = '') => {
    if (typeof handle !== 'string' || !handlePattern.test(handle)) return;
    if (!entries.has(handle)) entries.set(handle, new Set());
    if (variant && /^\d+$/.test(String(variant))) entries.get(handle).add(String(variant));
  };
  for (const entry of Array.isArray(handles) ? handles : []) {
    if (typeof entry !== 'string') continue;
    const [handle, variant] = entry.split(':', 2);
    add(handle, variant);
    const ids = variants && typeof variants === 'object' ? variants[handle] : null;
    if (Array.isArray(ids)) ids.forEach(id => add(handle, id));
  }
  for (const item of Array.isArray(legacy) ? legacy : []) {
    add(item?.handle || item?.url?.match?.(/\/products\/([^/?#]+)/)?.[1], item?.variantId);
  }
  return [...entries].reverse().flatMap(([handle, ids]) => ids.size ? [...ids].map(id => [handle, id]) : [[handle, '']]);
}

// Forget products and shades that no longer exist. Same keys and shape as blko-vm-wish-heart writes.
function forget(handles, variantIds) {
  if (!handles.size && !variantIds.size) return false;
  const list = (Array.isArray(read(listKey)) ? read(listKey) : []).filter(entry => typeof entry === 'string');
  const raw = read(variantKey);
  const variants = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  for (const [handle, ids] of Object.entries(variants)) {
    if (!Array.isArray(ids)) continue;
    const kept = ids.map(String).filter(id => !variantIds.has(handle + ':' + id));
    if (kept.length) variants[handle] = kept; else delete variants[handle];
  }
  const keptList = list.filter(entry => {
    const [handle, id] = entry.split(':', 2);
    return !handles.has(handle) && !(id && variantIds.has(handle + ':' + id));
  });
  for (const handle of handles) delete variants[handle];
  try {
    localStorage.setItem(listKey, JSON.stringify(keptList));
    localStorage.setItem(variantKey, JSON.stringify(variants));
    const legacy = read(legacyKey);
    if (Array.isArray(legacy)) {
      localStorage.setItem(legacyKey, JSON.stringify(legacy.filter(item => {
        const handle = item?.handle || item?.url?.match?.(/\/products\/([^/?#]+)/)?.[1];
        return !handles.has(handle) && !variantIds.has(handle + ':' + item?.variantId);
      })));
    }
    return true;
  } catch {
    return false;
  }
}

if (!customElements.get('blko-vm-wishlist-page')) {
  customElements.define('blko-vm-wishlist-page', class extends HTMLElement {
    #lifecycle;
    #request;
    #cache = new Map();
    #root;

    connectedCallback() {
      this.#lifecycle?.abort();
      this.#lifecycle = new AbortController();
      this.#root = new URL((this.dataset.root || '/').replace(/\/?$/, '/'), location.origin);
      const options = { signal: this.#lifecycle.signal };
      document.addEventListener('blko:wishlist', event => {
        if (event.detail?.source !== 'wishlist-page') this.#render();
      }, options);
      window.addEventListener('storage', event => {
        if (event.key === null || keys.includes(event.key)) this.#render();
      }, options);
      this.#render();
    }

    disconnectedCallback() {
      this.#request?.abort();
      this.#lifecycle?.abort();
    }

    // { state: 'ok', html } | { state: 'missing' } | { state: 'failed' }
    async #load(handle, variant, signal) {
      const key = handle + ':' + variant;
      if (this.#cache.has(key)) return this.#cache.get(key);
      const url = new URL('products/' + encodeURIComponent(handle), this.#root);
      url.searchParams.set('section_id', section);
      if (variant) url.searchParams.set('variant', variant);
      let result;
      try {
        const response = await fetch(url, { signal, headers: { accept: 'text/html' } });
        if (response.status === 404) result = { state: 'missing' };
        else if (!response.ok) result = { state: 'failed' };
        else {
          const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
          const item = doc.querySelector('[data-wish-item]');
          if (item) result = { state: 'ok', html: item.outerHTML, variant: item.dataset.variant || '' };
          else result = { state: doc.querySelector('[data-wish-missing]') ? 'missing' : 'failed' };
        }
      } catch (error) {
        if (signal.aborted) throw error;
        result = { state: 'failed' };
      }
      if (result.state !== 'failed') this.#cache.set(key, result);
      return result;
    }

    #render = async () => {
      this.#request?.abort();
      this.#request = new AbortController();
      const { signal } = this.#request;
      const list = this.querySelector('[data-list]');
      const status = this.querySelector('[data-list-status]');
      const empty = this.querySelector('[data-empty]');
      const entries = savedEntries();
      if (entries.some(([handle, variant]) => !this.#cache.has(handle + ':' + variant))) {
        this.setAttribute('aria-busy', 'true');
        if (!list.children.length) status.textContent = 'Loading saved items…';
      }
      let results;
      try {
        results = await Promise.all(entries.map(([handle, variant]) => this.#load(handle, variant, signal)));
      } catch {
        return; // A newer render took over.
      }
      if (signal.aborted) return;
      this.removeAttribute('aria-busy');

      const goneProducts = new Set();
      const goneShades = new Set();
      const shown = new Set();
      const cards = [];
      results.forEach((result, index) => {
        const [handle, variant] = entries[index];
        if (result.state === 'missing') { goneProducts.add(handle); return; }
        if (result.state !== 'ok') return;
        // The saved shade was removed from the product: forget the shade, keep the product once.
        if (variant && result.variant !== variant) goneShades.add(handle + ':' + variant);
        const id = handle + ':' + result.variant;
        if (shown.has(id)) return;
        shown.add(id);
        cards.push(result.html);
      });

      const hadFocus = list.contains(document.activeElement);
      const template = document.createElement('template');
      template.innerHTML = cards.join('');
      list.replaceChildren(template.content);

      const failed = results.length > 0 && results.every(result => result.state === 'failed');
      if (failed) {
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'blko-vm-button blko-vm-button--outline';
        retry.textContent = 'Retry';
        retry.addEventListener('click', this.#render);
        status.replaceChildren('Saved items could not load. ', retry);
      } else {
        status.textContent = '';
      }
      empty.hidden = failed || cards.length > 0 || results.some(result => result.state === 'failed');

      if (forget(goneProducts, goneShades)) {
        goneProducts.forEach(handle => [...this.#cache.keys()].filter(key => key.startsWith(handle + ':')).forEach(key => this.#cache.delete(key)));
        document.dispatchEvent(new CustomEvent('blko:wishlist', { detail: { source: 'wishlist-page', removed: [...goneProducts] } }));
      }
      if (hadFocus) (list.querySelector('a[href]:not([tabindex="-1"]), button') || empty.querySelector('a') || status.querySelector('button'))?.focus();
    };
  });
}
