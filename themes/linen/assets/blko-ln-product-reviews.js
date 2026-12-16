if (!customElements.get('blko-ln-reviews')) customElements.define('blko-ln-reviews', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.items = [...this.querySelectorAll('[data-reviews-list] > li')];
    if (!this.items.length) return;
    this.limit = 6;
    const size = this.querySelector('[data-by="size"]');
    if (size) [...new Set(this.items.map(item => item.dataset.size).filter(Boolean))].forEach(value => size.add(new Option(value, value)));
    this.querySelector('[data-reviews-filter]').hidden = this.items.length < 2 || !this.querySelector('[data-by]');
    this.addEventListener('change', event => { if (event.target.dataset.by) { this.limit = 6; this.paint(); } });
    this.querySelector('[data-reviews-more]').addEventListener('click', () => { this.limit += 6; this.paint(); });
    this.querySelector('[data-reviews-clear]').addEventListener('click', () => { this.querySelectorAll('[data-by]').forEach(field => { field.value = ''; }); this.paint(); });
    this.paint();
  }

  paint() {
    const rules = [...this.querySelectorAll('[data-by]')].filter(field => field.value);
    const fits = item => rules.every(({ dataset: { by }, value }) => {
      if (by === 'size') return item.dataset.size === value;
      const [low, high] = value.split('-').map(Number), number = Number(item.dataset[by]);
      return item.dataset[by] !== '' && number >= low && number <= high;
    });
    const match = this.items.filter(fits);
    this.items.forEach(item => { item.hidden = !match.slice(0, this.limit).includes(item); });
    this.querySelector('[data-reviews-none]').hidden = match.length > 0;
    this.querySelector('[data-reviews-more]').hidden = match.length <= this.limit;
  }
});
