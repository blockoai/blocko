// Linen predictive search: a full-width panel that drops from under the header.
// Combobox pattern: focus stays in the field, arrow keys move the active option, Enter opens it.
class LinenSearchOverlay extends HTMLElement {
  #listeners;
  #request;
  #timer;
  #trigger;
  #dialog;
  #input;
  #clear;
  #status;
  #results;
  #idle;
  #active = -1;

  connectedCallback() {
    this.#dialog = this.querySelector('dialog');
    this.#input = this.querySelector('input[type="search"]');
    this.#clear = this.querySelector('[data-search-clear]');
    this.#status = this.querySelector('[role="status"]');
    this.#results = this.querySelector('[data-search-results]');
    this.#idle = this.querySelector('.blko-ln-search-idle');
    this.#listeners = new AbortController();
    const options = { signal: this.#listeners.signal };
    document.addEventListener('click', this.#open, options);
    this.#dialog.addEventListener('click', event => {
      if (event.target === this.#dialog || event.target.closest('[data-search-close]')) this.#dialog.close();
    }, options);
    this.#dialog.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.isComposing) return;
      event.preventDefault();
      this.#dialog.close();
    }, options);
    this.#dialog.addEventListener('close', () => {
      this.#reset();
      this.#trigger?.focus();
    }, options);
    this.#input.addEventListener('input', this.#queue, options);
    this.#input.addEventListener('compositionend', this.#queue, options);
    this.#input.addEventListener('keydown', this.#keys, options);
    this.#clear?.addEventListener('click', () => {
      this.#input.value = '';
      this.#queue();
      this.#input.focus();
    }, options);
    this.#dialog.addEventListener('pointermove', event => {
      const option = event.target.closest('[data-search-option]');
      if (option) this.#select(this.#options().indexOf(option), false);
    }, options);
    addEventListener('resize', () => this.#dialog.open && this.#place(), options);
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#reset();
  }

  #open = event => {
    const trigger = event.target.closest('[data-ln-search-trigger], [data-blko-predictive-open]');
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!this.#dialog.showModal) return;
    event.preventDefault();
    if (this.#dialog.open) return;
    this.#trigger = trigger;
    this.#place();
    this.#dialog.showModal();
    this.#input.select();
    this.#queue();
  };

  // Sit directly under the header while it is on screen; otherwise drop from the top edge.
  #place() {
    const header = document.querySelector('[data-ln-header]');
    const bottom = header ? Math.round(header.getBoundingClientRect().bottom) : 0;
    const top = bottom > 0 && bottom < innerHeight / 2 ? bottom : 0;
    this.#dialog.style.setProperty('--ln-search-top', top + 'px');
  }

  #options() {
    const found = [...this.#results.querySelectorAll('[data-search-option]')];
    if (found.length || !this.#idle || this.#idle.hidden) return found;
    return [...this.#idle.querySelectorAll('[data-search-option]')];
  }

  #select(index, scroll = true) {
    const options = this.#options();
    options.forEach(option => option.setAttribute('aria-selected', 'false'));
    this.#active = index;
    const option = options[index];
    if (!option) {
      this.#input.removeAttribute('aria-activedescendant');
      return;
    }
    option.setAttribute('aria-selected', 'true');
    this.#input.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest' });
  }

  #keys = event => {
    if (event.isComposing) return;
    const options = this.#options();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!options.length) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = this.#active < 0 ? (step > 0 ? 0 : options.length - 1) : (this.#active + step + options.length) % options.length;
      this.#select(next);
    } else if (event.key === 'Enter') {
      const link = options[this.#active]?.querySelector('a');
      if (!link) return;
      event.preventDefault();
      link.click();
    }
  };

  // Stop any pending request; the panel keeps what it shows.
  #cancel() {
    clearTimeout(this.#timer);
    this.#request?.abort();
    this.#results.removeAttribute('aria-busy');
  }

  // Back to the idle panel (popular searches). Only for an empty query, clear, close or a failed request.
  #reset() {
    this.#cancel();
    this.#status.textContent = '';
    this.#results.replaceChildren();
    this.#idle?.removeAttribute('hidden');
    this.#sync();
  }

  // The combobox points at the listboxes on screen, and the active option is cleared.
  #sync() {
    this.#select(-1);
    const scope = this.#results.querySelector('[data-search-option]') || !this.#idle || this.#idle.hidden ? this.#results : this.#idle;
    const ids = [...scope.querySelectorAll('[role="listbox"]')].map(list => list.id).filter(Boolean);
    if (ids.length) this.#input.setAttribute('aria-controls', ids.join(' '));
    else this.#input.removeAttribute('aria-controls');
    this.#input.setAttribute('aria-expanded', String(this.#options().length > 0));
  }

  #queue = event => {
    const query = this.#input.value.trim();
    if (this.#clear) this.#clear.hidden = this.#input.value === '';
    if (event?.isComposing) return;
    if (!query || !this.dataset.suggest) {
      this.#reset();
      return;
    }
    // R2 #7: keep the current results while typing; they are replaced when the new fragment arrives.
    this.#cancel();
    this.#select(-1);
    this.#timer = setTimeout(() => this.#suggest(query), 200);
  };

  async #suggest(query) {
    const controller = new AbortController();
    this.#request = controller;
    this.#status.textContent = 'Searching…';
    this.#results.setAttribute('aria-busy', 'true');
    const url = new URL(this.dataset.suggest, location.origin);
    url.search = new URLSearchParams({
      q: query,
      section_id: this.dataset.section,
      'resources[type]': 'product,collection,page,query',
      'resources[limit]': '4',
      'resources[limit_scope]': 'each',
      'resources[options][unavailable_products]': 'last'
    });
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('Suggestions unavailable');
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const fragment = html.querySelector('template[data-search-fragment]');
      if (!fragment) throw new Error('Missing predictive search response');
      if (controller.signal.aborted) return;
      this.#results.replaceChildren(document.importNode(fragment.content, true));
      const products = this.#results.querySelectorAll('.blko-ln-search-results .blko-ln-search-card').length;
      const empty = Boolean(this.#results.querySelector('[data-search-none]'));
      this.#status.textContent = empty ? 'No suggestions' : `${products} ${products === 1 ? 'product' : 'products'} suggested`;
      if (!empty) this.#idle?.setAttribute('hidden', '');
      else {
        this.#results.replaceChildren(...this.#results.querySelector('.blko-ln-search-results').childNodes);
        this.#idle?.removeAttribute('hidden');
      }
      this.#sync();
    } catch {
      if (!controller.signal.aborted) {
        this.#status.textContent = '';
        const note = document.createElement('p');
        note.className = 'blko-ln-search-none';
        note.textContent = 'Suggestions did not load. Press Enter to see all results.';
        this.#results.replaceChildren(note);
        this.#idle?.removeAttribute('hidden');
        this.#sync();
      }
    } finally {
      if (!controller.signal.aborted) this.#results.removeAttribute('aria-busy');
    }
  }
}

if (!customElements.get('blko-ln-search-overlay')) {
  customElements.define('blko-ln-search-overlay', LinenSearchOverlay);
}
