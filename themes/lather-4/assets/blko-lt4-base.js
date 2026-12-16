/* Lather base behaviour: one bag queue, every product form, drawer opening, reveals. Classic script, no imports. */
(() => {
  if (window.blkoLt4) return;
  const root = () => { const r = window.Shopify?.routes?.root || document.documentElement.dataset.root || '/'; return r.endsWith('/') ? r : r + '/'; };
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
  let queue = Promise.resolve();
  const post = (path, body) => {
    const run = async () => {
      const res = await fetch(root() + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error('bag'), { shopper: typeof data.description === 'string' ? data.description : '' });
      return data;
    };
    const out = queue.then(run); queue = out.catch(() => {}); return out;
  };
  const drawer = () => document.querySelector('blko-lt4-bag-drawer');
  const count = n => document.querySelectorAll('[data-lt4-count]').forEach(el => { el.textContent = n; el.hidden = !n; });
  async function sync(open, trigger) {
    const d = drawer(), page = document.querySelector('blko-lt4-bag-page');
    if (d || page) { await customElements.whenDefined('blko-lt4-bag-page'); await Promise.all([d, page].filter(Boolean).map(b => b.refresh())); if (open && !page) d.open(trigger); else if (open) emit('blko:lt4:bag-open'); return; }
    const cart = await (await fetch(root() + 'cart.js', { headers: { Accept: 'application/json' } })).json();
    count(cart.item_count);
    if (open && location.pathname.indexOf('/cart') < 0) location.href = root() + 'cart';
  }
  async function add(items, { trigger, status } = {}) {
    const label = trigger?.innerHTML;
    if (trigger) { if (trigger.getAttribute('aria-busy') === 'true') return false; trigger.setAttribute('aria-busy', 'true'); trigger.textContent = trigger.dataset.adding || 'Adding'; }
    if (status) status.textContent = '';
    let ok = false;
    try {
      await post('cart/add.js', { items }); ok = true;
      if (trigger) {
        trigger.textContent = trigger.dataset.added || 'In your bag';
        const rise = Object.assign(document.createElement('span'), { className: 'blko-lt4-rise', innerHTML: '<i></i><i></i>' }); rise.setAttribute('aria-hidden', 'true');
        trigger.append(rise); setTimeout(() => rise.remove(), 1100);
      }
      await sync(true, trigger);
    } catch (e) { if (status) status.textContent = e.shopper || status.dataset.error || 'That didn\'t go into your bag. Try again.'; }
    if (trigger) setTimeout(() => { trigger.innerHTML = label; trigger.removeAttribute('aria-busy'); }, ok ? 1500 : 0);
    return ok;
  }
  document.addEventListener('submit', e => {
    const form = e.target.closest('form[data-lt4-add]');
    if (!form || e.defaultPrevented) return;
    e.preventDefault();
    // A size that was never chosen: say so next to it and go there. Nothing is added.
    const open = [...form.querySelectorAll('select')].find(s => !s.disabled && !s.value && (s.required || s.name === 'id' || s.hasAttribute('data-lt4-item')));
    if (open) { const say = open.parentElement.querySelector('[data-lt4-choose]') || form.querySelector('[data-lt4-status]'); open.setAttribute('aria-invalid', 'true'); if (say) say.textContent = document.documentElement.dataset.choose; open.addEventListener('change', () => { open.removeAttribute('aria-invalid'); if (say) say.textContent = ''; }, { once: true }); open.focus(); return; }
    const plan = form.querySelector('[name="selling_plan"]:not(:disabled):not([type=checkbox]:not(:checked))')?.value, many = Number(form.querySelector('[name="quantity"]')?.value || 1);
    const props = [...form.querySelectorAll('[name^="properties["]')].filter(i => !i.disabled && i.value && (i.type !== 'checkbox' || i.checked)).map(i => [i.name.slice(11, -1), i.value]);
    // The plan and quantity belong to the main product, never to an add-on ticked beside it.
    const items = [...form.querySelectorAll('[name="id"], [data-lt4-item]')].filter(i => i.value && !i.disabled && (i.type !== 'radio' && i.type !== 'checkbox' || i.checked)).map(i => ({ id: Number(i.value), quantity: i.name === 'id' ? many : Number(i.dataset.qty) || 1, ...(plan && i.name === 'id' ? { selling_plan: Number(plan) } : {}), ...(i.name === 'id' && props.length ? { properties: Object.fromEntries(props) } : {}) }));
    if (items.length) add(items, { trigger: e.submitter || form.querySelector('[type=submit]'), status: form.querySelector('[data-lt4-status]') });
  });
  document.addEventListener('change', e => {
    const form = e.target.closest('form[data-lt4-add]'), out = form?.querySelector('[data-lt4-total]');
    if (!out || !e.target.dataset.price && !e.target.matches('[data-lt4-plan], select[data-lt4-item]')) return;
    const again = form.querySelector('[data-lt4-plan]')?.checked;
    const on = [...form.querySelectorAll('[data-price]')].filter(i => i.checked || i.selected || i.type === 'hidden');
    out.textContent = window.blkoLt4.money(on.reduce((n, i) => n + Number(again && i.dataset.planPrice || i.dataset.price), 0));
    const b = form.querySelector('[type=submit]'); if (b) b.disabled = !on.length;
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-lt4-bag]');
    if (!t || !drawer() || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); (document.querySelector('blko-lt4-bag-page') || drawer()).open(t);
  });
  // Saved items: handles kept on this device.
  const KEY = 'blko-lt4-saved', saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const hearts = () => { const all = saved(); document.querySelectorAll('[data-lt4-save]').forEach(b => { const on = all.includes(b.dataset.lt4Save); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? b.dataset.on : b.dataset.off); }); };
  const save = (h, on) => { const all = saved().filter(x => x !== h); if (on) all.unshift(h); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} hearts(); emit('blko:lt4:saved', { handle: h, on }); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-lt4-save]'); if (b) { e.preventDefault(); save(b.dataset.lt4Save, b.getAttribute('aria-pressed') !== 'true'); } });
  const root_ = document.documentElement;
  window.blkoLt4 = { post, add, sync, saved, save, hearts, count, root, emit, money: c => { const f = root_.dataset.money || '${{amount}}', v = c / 100; return f.replace(/{{\s*\w+\s*}}/, Number.isInteger(v) ? v : v.toFixed(2)); } };
  const start = () => { hearts(); emit('blko:lt4:ready'); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
  document.addEventListener('shopify:section:load', e => hearts());
  window.addEventListener('pageshow', e => { if (e.persisted) sync(false); });
})();
/* <blko-lt4-rail>: a scroll-snap row with two buttons. Without JS it is still a row you can swipe. */
customElements.get('blko-lt4-rail') || customElements.define('blko-lt4-rail', class extends HTMLElement {
  connectedCallback() {
    const t = this.querySelector('[data-lt4-track]'), box = this.querySelector('[data-lt4-btns]'); if (!t || !box) return;
    const [a, b] = box.querySelectorAll('button'), set = () => { box.hidden = t.scrollWidth <= t.clientWidth + 2; a.disabled = t.scrollLeft < 4; b.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 4; };
    box.addEventListener('click', e => { const x = e.target.closest('[data-to]'); if (x) t.scrollBy({ left: Number(x.dataset.to) * (t.children[1].offsetLeft - t.children[0].offsetLeft), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    t.addEventListener('scroll', set, { passive: true }); new ResizeObserver(set).observe(t); set();
  }
});
