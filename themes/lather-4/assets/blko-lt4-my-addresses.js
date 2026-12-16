/* <blko-lt4-addresses>: country to region lists, and a second press before an address is deleted. */
customElements.get('blko-lt4-addresses') || customElements.define('blko-lt4-addresses', class extends HTMLElement {
  connectedCallback() {
    this.querySelectorAll('[data-lt4-country]').forEach(c => {
      const want = c.dataset.default; if (want) for (const o of c.options) if (o.value === want || o.text === want) o.selected = true;
      const fill = () => { const box = c.closest('form').querySelector('[data-lt4-province]'), s = box?.querySelector('select'); if (!s) return; let list = []; try { list = JSON.parse(c.selectedOptions[0]?.dataset.provinces || '[]'); } catch {} s.replaceChildren(...list.map(([v, t]) => new Option(t, v, false, v === s.dataset.default))); box.hidden = s.disabled = !list.length; };
      c.addEventListener('change', fill); fill();
    });
    this.addEventListener('submit', e => { const f = e.target.closest('[data-lt4-delete]'); if (!f || f.sure) return; e.preventDefault(); e.stopPropagation(); f.sure = true; f.closest('li').querySelector('[role=status]').textContent = this.dataset.sure; setTimeout(() => { f.sure = false; const s = f.closest('li')?.querySelector('[role=status]'); if (s) s.textContent = ''; }, 5000); });
  }
});
