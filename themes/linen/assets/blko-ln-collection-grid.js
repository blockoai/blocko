// Filters change the grid in place. Without JavaScript the form submits as a normal page.
if (!customElements.get('blko-ln-browse')) customElements.define('blko-ln-browse', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const { signal } = this.abort;
    this.addEventListener('change', event => {
      const form = event.target.closest('[data-browse-form]');
      if (!form || !event.target.name || !form.reportValidity()) return;
      const data = new URLSearchParams();
      for (const [name, value] of new FormData(form)) if (value !== '') data.append(name, value);
      this.go(form.action.split('?')[0] + '?' + data, event.target);
    }, { signal });
    this.addEventListener('click', event => {
      const view = event.target.closest('[data-browse-view] button');
      if (view) { this.view(view.value); try { sessionStorage.setItem('blko-ln-view', view.value); } catch {} return; }
      const link = event.target.closest('[data-browse-link]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      this.go(link.href);
    }, { signal });
    document.addEventListener('click', event => {
      if (!event.target.closest('.blko-ln-browse-more details')) this.querySelectorAll('.blko-ln-browse-more details[open]').forEach(d => { if (innerWidth > 989) d.open = false; });
    }, { signal });
    this.addEventListener('keydown', event => {
      const open = event.key === 'Escape' && event.target.closest('.blko-ln-browse-more details[open]');
      if (open && innerWidth > 989) { open.open = false; open.querySelector('summary').focus(); }
    }, { signal });
    addEventListener('popstate', () => this.go(location.href, null, false), { signal });
    this.ready();
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; }

  ready() {
    const toggle = this.querySelector('[data-browse-view]');
    if (toggle) toggle.hidden = !this.querySelector('.blko-ln-piece-worn');
    let view = 'hung';
    try { view = sessionStorage.getItem('blko-ln-view') || view; } catch {}
    this.view(view);
  }

  view(name) {
    this.dataset.view = name;
    this.querySelectorAll('[data-browse-view] button').forEach(button => button.setAttribute('aria-pressed', String(button.value === name)));
  }

  async go(url, from, push = true) {
    this.request?.abort();
    const request = this.request = new AbortController();
    this.setAttribute('aria-busy', 'true');
    try {
      const ask = new URL(url, location.href);
      ask.searchParams.set('section_id', this.dataset.section);
      const reply = await fetch(ask, { signal: request.signal });
      if (!reply.ok) throw new Error();
      const page = new DOMParser().parseFromString(await reply.text(), 'text/html');
      const fresh = page.querySelector('[data-browse-body]'), old = this.querySelector('[data-browse-body]');
      if (!fresh) throw new Error();
      const sheet = !!old.querySelector('.blko-ln-browse-more:popover-open');
      const group = from?.closest('[data-browse-group]')?.dataset.browseGroup;
      // Entrances belong to the first load, not to every filter.
      fresh.querySelectorAll('[data-ln-reveal]').forEach(node => node.removeAttribute('data-ln-reveal'));
      old.replaceWith(fresh);
      if (sheet) fresh.querySelector('.blko-ln-browse-more')?.showPopover();
      if (group) { const again = [...fresh.querySelectorAll('[data-browse-group]')].find(node => node.dataset.browseGroup === group); if (again) again.open = true; }
      if (from) [...fresh.querySelectorAll('[name]')].find(node => node.name === from.name && (node.type !== 'checkbox' || node.value === from.value))?.focus({ preventScroll: true });
      if (push) history.pushState(null, '', url);
      this.ready();
    } catch (error) {
      if (error.name !== 'AbortError') location.assign(url);
    } finally {
      if (this.request === request) this.removeAttribute('aria-busy');
    }
  }
});
