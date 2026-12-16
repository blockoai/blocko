/* The bag: one class for the drawer and the bag page. Both redraw from their own section after every change. */
(() => {
if (customElements.get('blko-lt4-bag-page')) return;
const all = () => [...document.querySelectorAll('blko-lt4-bag-drawer, blko-lt4-bag-page')];
class Bag extends HTMLElement {
  connectedCallback() {
    if (this.ready) return; this.ready = true;
    this.box = this.querySelector('dialog') || this;
    this.box.addEventListener('click', e => this.click(e));
    this.box.addEventListener('change', e => {
      if (e.target.matches('[data-lt4-plan]')) this.change({ id: this.line(e.target).dataset.lt4Line, quantity: Number(this.line(e.target).dataset.qty), selling_plan: e.target.value || null });
      if (e.target.matches('[data-lt4-note]')) window.blkoLt4.post('cart/update.js', { note: e.target.value }).catch(() => this.fail());
    });
    this.box.addEventListener('submit', e => { if (e.target.matches('[data-lt4-code]')) { e.preventDefault(); this.code(e.target.code.value.trim()); } });
    this.box.addEventListener('close', () => { document.documentElement.style.overflow = ''; this.from?.isConnected && this.from.focus({ preventScroll: true }); });
  }
  line(el) { return el.closest('[data-lt4-line]'); }
  open(from) { if (this.box === this) return this.scrollIntoView({ block: 'start' }); this.from = from || document.activeElement; document.dispatchEvent(new CustomEvent('blko:lt4:bag-open')); if (!this.box.open) { this.box.showModal(); document.documentElement.style.overflow = 'hidden'; } }
  fail(e) { const s = this.querySelector('[data-lt4-bag-status]'); if (s) s.textContent = e?.shopper || this.dataset.error; }
  click(e) {
    if (this.box !== this && (e.target === this.box || e.target.closest('[data-lt4-close]'))) return this.box.close();
    const b = e.target.closest('button, a'); if (!b) return;
    const li = this.line(b), d = li?.dataset;
    if (b.dataset.lt4Step) this.change({ id: d.lt4Line, quantity: Number(d.qty) + Number(b.dataset.lt4Step) }, Number(d.qty) === 1 && b.dataset.lt4Step === '-1' && d);
    else if (b.hasAttribute('data-lt4-remove')) { e.preventDefault(); this.change({ id: d.lt4Line, quantity: 0 }, d); }
    else if (b.dataset.lt4Swap) this.run(async () => {
      const put = { id: Number(b.dataset.lt4Swap), quantity: Number(d.qty) }; if (d.plan) put.selling_plan = Number(d.plan);
      await window.blkoLt4.post('cart/add.js', { items: [put] }); await window.blkoLt4.post('cart/change.js', { id: d.lt4Line, quantity: 0 });
    });
    else if (b.dataset.lt4Gift) this.run(() => window.blkoLt4.post('cart/add.js', { items: [{ id: Number(b.dataset.id), quantity: 1, properties: { _lt4_gift: b.dataset.lt4Gift } }] }));
    else if (b.closest('[data-lt4-undo]') && this.gone) { const g = this.gone; this.gone = null; this.run(() => window.blkoLt4.post('cart/add.js', { items: [g] })); }
  }
  /* A code that doesn't apply says so, stays in the field and leaves the codes that already work in place. */
  async code(code) {
    if (!code) return;
    const same = a => a.code.toLowerCase() === code.toLowerCase(), on = c => (c.discount_codes || []).filter(a => a.applicable).map(a => a.code);
    let good = null;
    await this.run(async () => {
      const before = on(await (await fetch((window.Shopify?.routes?.root || '/') + 'cart.js', { headers: { Accept: 'application/json' } })).json());
      const cart = await window.blkoLt4.post('cart/update.js', { discount: [...before.filter(a => !same({ code: a })), code].join(',') });
      good = (cart.discount_codes || []).some(a => a.applicable && same(a));
      if (!good) await window.blkoLt4.post('cart/update.js', { discount: before.join(',') });
    });
    const say = this.querySelector('[data-lt4-code-say]'), field = this.querySelector('[data-lt4-code] input'); if (good === null || !say) return;
    say.closest('details').open = true; say.textContent = say.dataset[good ? 'ok' : 'no'].replace('%', code);
    if (!good) { field.value = code; field.setAttribute('aria-invalid', 'true'); }
    field.focus({ preventScroll: true });
  }
  change(body, gone) {
    this.run(async () => { await window.blkoLt4.post('cart/change.js', body); this.gone = gone ? { id: Number(gone.id), quantity: Number(gone.qty), ...(gone.plan ? { selling_plan: Number(gone.plan) } : {}), title: gone.title } : null; });
  }
  async run(job) {
    this.box.setAttribute('aria-busy', 'true');
    try { await job(); await Promise.all(all().map(b => b.refresh())); } catch (e) { this.fail(e); }
    this.box.removeAttribute('aria-busy');
  }
  async refresh() {
    const res = await fetch(location.pathname + '?section_id=' + this.dataset.section); if (!res.ok) throw new Error('section');
    const next = new DOMParser().parseFromString(await res.text(), 'text/html').querySelector(this.localName), body = this.querySelector('[data-lt4-bag-body]'), top = body.scrollTop, label = document.activeElement?.getAttribute?.('aria-label');
    body.replaceWith(next.querySelector('[data-lt4-bag-body]')); this.querySelector('[data-lt4-bag-foot]').replaceWith(next.querySelector('[data-lt4-bag-foot]'));
    const now = this.querySelector('[data-lt4-bag-body]'); now.scrollTop = top; window.blkoLt4.count(Number(next.dataset.count)); window.blkoLt4.emit("blko:lt4:bag", { total: Number(next.dataset.total) || 0 });
    this.toggleAttribute('data-empty', next.dataset.count === '0');
    if (next.dataset.stale && this === all()[0]) { await window.blkoLt4.post('cart/change.js', { id: next.dataset.stale, quantity: 0 }); await Promise.all(all().map(b => b.refresh())); return; }
    if (label && (this.box.open || this.contains(document.activeElement) || this.box === this)) (now.querySelector(`[aria-label="${CSS.escape(label)}"]`) || now.querySelector('[data-lt4-close]'))?.focus({ preventScroll: true });
    if (this.gone) { const u = now.querySelector('[data-lt4-undo]'); u.hidden = false; u.querySelector('span').textContent = (this.dataset.removed || '% removed.').replace('%', this.gone.title); }
  }
}
customElements.define('blko-lt4-bag-drawer', class extends Bag {});
customElements.define('blko-lt4-bag-page', class extends Bag {});
})();
