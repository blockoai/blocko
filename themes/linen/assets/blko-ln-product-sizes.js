if (!customElements.get('blko-ln-sizes')) customElements.define('blko-ln-sizes', class extends HTMLElement {
  connectedCallback() {
    if (this.chart) return;
    this.chart = JSON.parse(this.querySelector('[data-sizes-chart]').textContent);
    this.sides = [...this.querySelectorAll('[data-sizes-side]')];
    this.querySelector('[data-sizes-pick]').hidden = false;
    this.addEventListener('change', () => this.draw());
    // Follows the size chosen in the order card above.
    this.follow = event => {
      const names = [...this.sides[0].options].map(o => o.value);
      const size = event.detail.options.find(value => names.includes(value));
      if (!size) return;
      const at = names.indexOf(size);
      this.sides[0].value = size;
      this.sides[1].value = names[at + 1] || names[at - 1];
      this.draw();
    };
    document.addEventListener('blko:variant', this.follow);
    this.draw();
  }

  disconnectedCallback() { document.removeEventListener('blko:variant', this.follow); this.chart = null; }

  draw() {
    const [a, b] = this.sides.map(side => side.value);
    const box = this.querySelector('[data-sizes-rows]');
    const unit = this.chart.unit === 'in' ? 'in' : 'cm';
    // A range such as 52-54 is drawn at its middle.
    const mid = value => { const parts = String(value ?? '').match(/\d+(?:\.\d+)?/g)?.map(Number) || [0]; return (parts[0] + parts.at(-1)) / 2; };
    const make = (tag, text, name) => { const node = document.createElement(tag); if (text != null) node.textContent = text; if (name) node.className = name; return node; };
    box.replaceChildren(...this.chart.rows.map((label, i) => {
      const row = make('div', null, 'blko-ln-sizes-row'), head = make('p'), first = this.chart[a][i], second = this.chart[b][i], one = mid(first), two = mid(second), gap = Math.round((two - one) * 10) / 10;
      head.append(make('strong', label), make('span', gap ? `${b} is ${Math.abs(gap)} ${unit} ${gap > 0 ? 'bigger' : 'smaller'}` : 'The same'));
      head.firstChild.style.fontWeight = 500;
      row.append(head);
      const top = Math.max(one, two) * 1.06;
      for (const [size, value, text] of [[a, one, first], [b, two, second]]) {
        const bar = make('div', null, 'blko-ln-sizes-bar'), fill = make('i', `${text} ${unit}`);
        fill.style.setProperty('--w', value / top * 100 + '%');
        bar.append(make('span', size), fill);
        row.append(bar);
      }
      return row;
    }));
  }
});
