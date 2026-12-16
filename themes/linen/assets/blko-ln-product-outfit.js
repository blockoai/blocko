if (!customElements.get('blko-ln-outfit')) customElements.define('blko-ln-outfit', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.querySelector('[data-outfit-foot]').hidden = false;
    this.addEventListener('change', () => this.sum());
    this.querySelector('[data-outfit-add]').addEventListener('click', () => this.add());
    this.follow = event => {
      const first = this.querySelector('[data-outfit-piece]'), field = first.querySelector('[data-outfit-variant]');
      if (field.tagName === 'SELECT' && [...field.options].some(o => o.value === String(event.detail.id) && !o.disabled)) { field.value = event.detail.id; this.sum(); }
    };
    document.addEventListener('blko:variant', this.follow);
    this.sum();
  }

  disconnectedCallback() { document.removeEventListener('blko:variant', this.follow); this.ready = false; }

  get picked() {
    return [...this.querySelectorAll('[data-outfit-piece]')].filter(piece => {
      const on = piece.querySelector('[type="checkbox"]').checked;
      piece.toggleAttribute('data-off', !on);
      return on;
    }).map(piece => {
      const field = piece.querySelector('[data-outfit-variant]');
      const from = field.matches('fieldset') ? field.querySelector(':checked') || piece : field.tagName === 'SELECT' ? field.selectedOptions[0] : field;
      const image = piece.querySelector('img');
      if (image && from.dataset.image && image.getAttribute('src') !== from.dataset.image) { image.removeAttribute('srcset'); image.src = from.dataset.image; }
      return { field, id: Number(from.value || 0), cents: Number(from.dataset.cents) };
    });
  }

  sum() {
    const list = this.picked, cents = list.reduce((all, item) => all + item.cents, 0);
    // Reuses the store's own money format: 123.45 in the sample is replaced by the sum.
    const whole = cents % 100 === 0, sample = this.dataset.format;
    const value = (cents / 100).toLocaleString(document.documentElement.lang || 'en', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
    this.querySelector('[data-outfit-sum]').textContent = sample.replace(/\d[\d.,\s]*\d/, value);
    this.querySelector('[data-outfit-count]').textContent = (list.length === 1 ? this.dataset.one : this.dataset.many).replace('#', list.length);
    this.querySelector('[data-outfit-add]').disabled = !list.length;
  }

  async add() {
    const store = this.closest('blko-ln-store'), status = this.querySelector('[data-outfit-status]'), button = this.querySelector('[data-outfit-add]');
    if (this.busy || !store?.add) return;
    status.textContent = '';
    const open = this.picked.filter(({ id }) => !id);
    if (open.length) { open.reverse().forEach(({ field }) => window.blkoLnAskFor?.(field, status.dataset.choose)); return; }
    this.busy = true;
    try {
      await store.add({ items: this.picked.map(({ id }) => ({ id, quantity: 1 })) }, { trigger: button, open: true });
      status.textContent = status.dataset.added;
    } catch (error) { status.textContent = error.customerMessage || status.dataset.error; }
    finally { this.busy = false; }
  }
});
