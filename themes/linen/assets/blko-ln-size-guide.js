// Writes the chosen size on the drawing, lights the line of the row under the pointer, and turns cm into inches.
if (!customElements.get('blko-ln-size-guide')) customElements.define('blko-ln-size-guide', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const { signal } = this.abort;
    this.base = this.dataset.base === 'in' ? 'in' : 'cm';
    this.unit = this.base;
    this.units = this.querySelector('[data-units]');
    if (!this.units) return;
    this.units.hidden = false;
    this.panels = [...this.querySelectorAll('[data-flat]')];
    const corner = this.querySelector('[data-unit-name]'), cornerCm = corner?.dataset.cm || (this.base === 'cm' ? corner?.textContent : '') || 'cm', cornerIn = corner?.dataset.unitIn || 'inches';
    let mine = {};
    try { mine = JSON.parse(localStorage.getItem('blko-ln-size') || '{}'); } catch {}
    this.panels.forEach(panel => {
      const sizes = panel.querySelector('[data-flat-sizes]');
      if (sizes) {
        sizes.hidden = false;
        const title = panel.querySelector('h2').textContent.trim(), names = [...sizes.querySelectorAll('span')].map(n => n.textContent.trim());
        const at = names.indexOf(mine[title]);
        sizes.querySelectorAll('input')[at < 0 ? Math.floor(names.length / 2) : at].checked = true;
      }
      panel.querySelectorAll('[data-row]').forEach(row => {
        const light = on => {
          panel.toggleAttribute('data-mark', on);
          panel.querySelectorAll('[data-line]').forEach(line => line.toggleAttribute('data-lit', on && line.dataset.line === row.dataset.row));
        };
        row.addEventListener('pointerenter', () => light(true), { signal });
        row.addEventListener('pointerleave', () => light(false), { signal });
      });
      this.draw(panel);
    });
    this.addEventListener('change', event => { const panel = event.target.closest('[data-flat]'); if (panel) this.draw(panel, true); }, { signal });
    this.units.addEventListener('click', event => {
      const button = event.target.closest('[data-unit]');
      if (!button) return;
      this.unit = button.dataset.unit;
      this.units.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      this.querySelectorAll('[data-unit-name]').forEach(n => { n.textContent = this.unit === 'cm' ? cornerCm : cornerIn; });
      this.querySelectorAll('td[data-cm]').forEach(cell => { cell.textContent = this.say(cell.dataset.cm); });
      this.panels.forEach(panel => this.draw(panel));
    }, { signal });
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; }

  // Converts every number in a cell, so a range such as 52-54 stays a range.
  say(text) {
    if (this.unit === this.base) return text;
    return text.replace(/\d+(?:\.\d+)?/g, n => String(this.unit === 'in' ? Math.round(n / 2.54 * 4) / 4 : Math.round(n * 2.54)));
  }

  draw(panel, moved) {
    const at = Number(panel.querySelector('[data-flat-sizes] input:checked')?.value ?? 0);
    panel.querySelectorAll('tr').forEach(row => [...row.children].forEach((cell, i) => cell.toggleAttribute('data-on', i === at + 1)));
    panel.querySelectorAll('[data-row]').forEach(row => {
      const line = panel.querySelector(`[data-line="${row.dataset.row}"]`), cell = row.children[at + 1];
      if (!line || !cell) return;
      line.querySelector('text').textContent = `${this.say(cell.dataset.cm)} ${this.unit === 'cm' ? 'cm' : 'in'}`;
      if (moved) { line.removeAttribute('data-drawn'); line.getBoundingClientRect(); line.setAttribute('data-drawn', ''); }
    });
  }
});
