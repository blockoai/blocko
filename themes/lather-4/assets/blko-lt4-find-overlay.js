/* <blko-lt4-find>: opens from any link to search and answers while you type. Without JS the link goes to the search page. */
customElements.get('blko-lt4-find') || customElements.define('blko-lt4-find', class extends HTMLElement {
  connectedCallback() {
    if (this.on) return; this.on = true;
    this.box = this.querySelector('dialog'); this.input = this.querySelector('input'); this.hits = this.querySelector('[data-lt4-hits]'); this.start = this.querySelector('[data-lt4-find-start]');
    document.addEventListener('click', this.tap = e => { const t = e.target.closest('[data-lt4-search]'); if (t && !e.metaKey && !e.ctrlKey) { e.preventDefault(); this.from = t; this.box.showModal(); document.documentElement.style.overflow = 'hidden'; this.input.focus(); } });
    this.box.addEventListener('click', e => { if (e.target === this.box || e.target.closest('[data-lt4-close]')) this.box.close(); });
    this.box.addEventListener('close', () => { document.documentElement.style.overflow = ''; this.from?.focus({ preventScroll: true }); });
    this.input.addEventListener('input', () => { clearTimeout(this.wait); this.wait = setTimeout(() => this.look(), 220); });
  }
  disconnectedCallback() { document.removeEventListener('click', this.tap); }
  async look() {
    const q = this.input.value.trim(); this.stop?.abort(); this.start.hidden = !!q; if (!q) { this.hits.replaceChildren(); return; }
    this.stop = new AbortController(); this.hits.setAttribute('aria-busy', 'true');
    try {
      const u = `${this.dataset.url}?q=${encodeURIComponent(q)}&resources[type]=product,collection,article,page&resources[limit]=4&section_id=${this.dataset.section}`;
      const r = await fetch(u, { signal: this.stop.signal }); if (!r.ok) throw new Error('find');
      this.hits.replaceChildren(...new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('[data-lt4-hits]').childNodes);
      this.querySelector('[data-lt4-find-status]').textContent = this.hits.textContent.trim().slice(0, 90);
    } catch (e) { if (e.name === 'AbortError') return; this.start.hidden = false; }
    this.hits.removeAttribute('aria-busy');
  }
});
