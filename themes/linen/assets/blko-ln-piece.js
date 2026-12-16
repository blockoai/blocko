// One button per size: a press adds that size. Choosing a colour changes the photo and the sizes in stock.
if (!customElements.get('blko-ln-piece')) customElements.define('blko-ln-piece', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const options = { signal: this.abort.signal };
    this.addEventListener('click', this.colour, options);
    this.addEventListener('submit', this.add, options);
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; }

  get variants() {
    return (this.list ||= JSON.parse(this.querySelector('[data-piece-variants]')?.textContent || '[]'));
  }

  colour = event => {
    const chip = event.target.closest('[data-piece-colour]');
    if (!chip) return this.choose(event.target.closest('[data-pick] [data-piece-size]'));
    const name = chip.dataset.pieceColour;
    this.querySelectorAll('[data-piece-colour]').forEach(node => node.setAttribute('aria-pressed', String(node === chip)));
    if (chip.dataset.photo) this.querySelectorAll('[data-piece-photo]').forEach(photo => { photo.removeAttribute('srcset'); photo.src = chip.dataset.photo; });
    if (chip.dataset.second) this.querySelectorAll('[data-piece-second]').forEach(photo => { photo.removeAttribute('srcset'); photo.src = chip.dataset.second; });
    if (chip.dataset.url) this.querySelector('[data-piece-link]').href = chip.dataset.url;
    const mine = this.variants.filter(v => v.c === name);
    this.querySelectorAll('[data-piece-size]').forEach(button => {
      const match = mine.find(v => v.s === button.dataset.pieceSize);
      button.value = match?.id ?? '';
      button.disabled = !match?.a;
    });
    const go = this.querySelector('[data-piece-go]'), held = this.querySelector('[data-piece-size][aria-pressed="true"]');
    if (go) { if (held?.disabled) held.setAttribute('aria-pressed', 'false'); this.label(mine.some(v => v.a)); }
    const one = this.querySelector('[data-piece-one]');
    if (one && mine[0]) { one.value = mine[0].id; one.disabled = !mine[0].a; }
    const first = mine.find(v => v.a) || mine[0];
    if (first) this.querySelector('blko-ln-wish-heart')?.setAttribute('data-variant', first.id);
  };

  // Quick view: a size is chosen first, then the button adds it.
  choose(size) {
    if (!size) return;
    this.querySelectorAll('[data-piece-size]').forEach(node => node.setAttribute('aria-pressed', String(node === size)));
    this.querySelector('[data-piece-status]').textContent = '';
    this.label(true);
  }

  label(left) {
    const go = this.querySelector('[data-piece-go]'), size = this.querySelector('[data-piece-size][aria-pressed="true"]');
    go.value = size?.value || '';
    go.disabled = !left;
    const price = this.querySelector('[data-piece-price]');
    if (price) { this.fromPrice ??= price.innerHTML; price.innerHTML = this.variants.find(v => String(v.id) === go.value)?.p || this.fromPrice; }
    go.textContent = left ? go.dataset[size ? 'label' : 'ask'] : go.dataset.gone;
  }

  add = async event => {
    const button = event.submitter;
    if (button?.matches('[data-piece-go]') && !button.value) {
      event.preventDefault();
      this.querySelector('[data-piece-status]').textContent = button.dataset.ask;
      return this.querySelector('[data-piece-size]:not(:disabled)')?.focus();
    }
    const store = this.closest('blko-ln-store');
    if (!button?.value || !store?.add) return;
    event.preventDefault();
    if (this.busy) return;
    this.busy = true;
    const status = this.querySelector('[data-piece-status]');
    delete status.dataset.state;
    status.textContent = '';
    try {
      await store.add({ items: [{ id: Number(button.value), quantity: 1 }] }, { trigger: button });
      status.dataset.state = 'success';
      status.textContent = status.dataset.added;
      setTimeout(() => { status.textContent = ''; }, 1600);
    } catch (error) {
      status.textContent = error.customerMessage || status.dataset.error;
    } finally { this.busy = false; }
  };
});
