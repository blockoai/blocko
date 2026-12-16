/* <blko-lt4-shelf>: filter, sort and "show more" without leaving the page. Every control is a real link or form, so it works without JS. */
customElements.get('blko-lt4-shelf') || customElements.define('blko-lt4-shelf', class extends HTMLElement {
  connectedCallback() {
    if (this.on) return; this.on = true;
    this.addEventListener('change', e => { if (e.target.closest('[data-lt4-filters]')) { clearTimeout(this.wait); this.wait = setTimeout(() => this.go(this.url(), true), 250); } });
    this.addEventListener('submit', e => { if (e.target.matches('[data-lt4-filters]')) { e.preventDefault(); this.shut(); } });
    this.addEventListener('click', e => {
      const go = e.target.closest('[data-lt4-go]'), next = e.target.closest('[data-lt4-next]');
      if (go) { e.preventDefault(); return this.go(go.href, true); }
      if (next) { e.preventDefault(); return this.more(next); }
      if (e.target.closest('[data-lt4-shut]') || e.target.matches('[data-lt4-panel]')) this.shut();
    });
    this.addEventListener('keydown', e => { if (e.key === 'Escape') this.shut(); });
    this.addEventListener('toggle', e => { if (e.target.matches('[data-lt4-panel]')) document.documentElement.style.overflow = e.target.open ? 'hidden' : ''; }, true);
    document.addEventListener('pointerdown', this.out = e => { const p = this.querySelector('[data-lt4-panel][open]'); if (p && !p.contains(e.target)) this.shut(); });
    window.addEventListener('popstate', this.back = () => this.go(location.href, false));
  }
  disconnectedCallback() { document.removeEventListener('pointerdown', this.out); window.removeEventListener('popstate', this.back); document.documentElement.style.overflow = ''; }
  shut() { const p = this.querySelector('[data-lt4-panel][open]'); if (p) { p.open = false; p.querySelector('summary').focus({ preventScroll: true }); } }
  url() { const f = this.querySelector('[data-lt4-filters]'), u = new URL(f.action, location.href); u.search = new URLSearchParams([...new FormData(f)].filter(([, v]) => v !== '')).toString(); return u.href; }
  async page(href) { const u = new URL(href, location.href); u.searchParams.set('section_id', this.dataset.section); const r = await fetch(u); if (!r.ok) throw new Error('shelf'); return new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('blko-lt4-shelf'); }
  fail() { const s = this.querySelector('[data-lt4-shelf-status]'); if (s) s.textContent = this.dataset.error; this.querySelector('[data-lt4-list]')?.removeAttribute('aria-busy'); }
  async go(href, push) {
    const key = this.key = {}, open = !!this.querySelector('[data-lt4-panel][open]'), at = this.querySelector('.blko-lt4-shelf__groups')?.scrollTop, f = document.activeElement, pick = f?.name ? `[name="${CSS.escape(f.name)}"]${f.type === 'checkbox' ? `[value="${CSS.escape(f.value)}"]` : ''}` : '';
    this.querySelector('[data-lt4-list]')?.setAttribute('aria-busy', 'true');
    try {
      const next = await this.page(href); if (key !== this.key) return;
      if (open) { const p = next.querySelector('[data-lt4-panel]'); if (p) { p.open = true; p.querySelector('.blko-lt4-shelf__panel').style.animation = 'none'; } }
      this.replaceChildren(...next.childNodes); if (push) try { history.pushState({}, '', href); } catch {}
      const g = this.querySelector('.blko-lt4-shelf__groups'); if (g && at) g.scrollTop = at;
      if (pick) this.querySelector(pick)?.focus({ preventScroll: true }); if (!open) document.documentElement.style.overflow = '';
      window.blkoLt4?.hearts();
    } catch { this.fail(); }
  }
  async more(link) {
    link.setAttribute('aria-busy', 'true');
    try {
      const next = await this.page(link.href), list = this.querySelector('[data-lt4-list]'), from = list.children.length;
      list.append(...next.querySelector('[data-lt4-list]').children); this.querySelector('[data-lt4-more]').replaceWith(next.querySelector('[data-lt4-more]') || ''); this.querySelector('[data-lt4-more] .blko-lt4-link')?.remove();
      list.children[from]?.querySelector('h3 a')?.focus({ preventScroll: true }); window.blkoLt4?.hearts();
    } catch { link.removeAttribute('aria-busy'); this.fail(); }
  }
});
