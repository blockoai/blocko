/* <blko-lt4-saved>: the list kept on this device, read fresh from the store so prices and stock are right. Products that are gone drop out. */
customElements.get('blko-lt4-saved') || customElements.define('blko-lt4-saved', class extends HTMLElement {
  connectedCallback() { if (this.on) return; this.on = true; const go = () => this.load(); window.blkoLt4 ? go() : document.addEventListener('blko:lt4:ready', go, { once: true });
    this.addEventListener('click', e => { const d = e.target.closest('[data-lt4-drop]'); if (d) this.drop(d); if (e.target.closest('[data-lt4-all]')) this.all(e.target.closest('[data-lt4-all]')); });
    document.addEventListener('blko:lt4:saved', e => { if (e.detail.on && !this.querySelector(`[data-lt4-item-of="${CSS.escape(e.detail.handle)}"]`)) this.load(); });
  }
  async load() {
    const b = window.blkoLt4, ul = this.querySelector('ul'), all = b.saved();
    const got = await Promise.all(all.map(async h => { try { const r = await fetch(`${b.root()}products/${h}?section_id=blko-lt4-saved-item`); if (r.status === 404) { b.save(h, false); return null; } return new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('li'); } catch { return null; } }));
    ul.replaceChildren(...got.filter(Boolean)); this.paint();
  }
  paint() { const n = this.querySelectorAll('ul>li').length; this.querySelector('[data-lt4-say]').textContent = n ? this.dataset[n === 1 ? 'one' : 'many'].replace('%n', n) : ''; this.querySelector('[data-lt4-none]').hidden = !!n; this.querySelector('[data-lt4-all]').hidden = this.querySelectorAll('[data-lt4-variant]').length < 2; }
  drop(b) { const li = b.closest('li'), next = li.nextElementSibling || li.previousElementSibling; window.blkoLt4.save(b.dataset.lt4Drop, false); li.classList.add('is-going'); setTimeout(() => { li.remove(); this.paint(); (next?.querySelector('a[href]:not([tabindex])') || this.querySelector('h1')).focus?.(); }, 250); }
  all(b) { window.blkoLt4.add([...this.querySelectorAll('[data-lt4-variant]')].map(i => ({ id: Number(i.value), quantity: 1 })), { trigger: b, status: this.querySelector('[data-lt4-status]') }); }
});
