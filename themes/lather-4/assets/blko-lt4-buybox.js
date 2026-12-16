/* <blko-lt4-buy>: options, price, plans, add-on, quantity, sold-out form, sticky bar. The bag itself is in base.js. */
customElements.get('blko-lt4-buy') || customElements.define('blko-lt4-buy', class extends HTMLElement {
  connectedCallback() {
    if (this.list) return;
    this.list = JSON.parse(this.querySelector('[data-lt4-variants]').textContent); this.form = this.querySelector('form[data-lt4-add]');
    const $ = s => this.querySelector(s), chips = [...this.querySelectorAll('[data-lt4-opt]')];
    this.pickOpts = chips;
    if (chips.length) { $('.blko-lt4-buy__all').hidden = true; $('[data-lt4-options]').hidden = false; }
    $('[data-lt4-qty]').hidden = false;
    this.form.addEventListener('change', e => {
      if (e.target.matches('[data-lt4-opt]')) { const v = this.match(); const s = this.form.elements.id; this.none = !v; if (v) s.value = v.id; }
      if (e.target.matches('[data-lt4-how]')) this.plans(e.target.value === 'plan');
      if (e.target.name === 'quantity') e.target.value = Math.min(99, Math.max(1, parseInt(e.target.value, 10) || 1));
      this.paint(true);
    });
    this.addEventListener('click', e => {
      const s = e.target.closest('[data-step]'); if (s) { const q = this.form.elements.quantity; q.value = Math.min(99, Math.max(1, Number(q.value) + Number(s.dataset.step))); this.paint(); }
      if (e.target.closest('[data-lt4-edit]')) { const o = $('[data-lt4-options]') || this.form; o.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); o.querySelector('input:checked')?.focus({ preventScroll: true }); }
    });
    const bar = $('[data-lt4-bar]'), main = this.form.querySelector('[data-lt4-main]');
    if (bar) { const show = on => { bar.classList.toggle('is-up', on); bar.inert = !on; }; new IntersectionObserver(([x]) => show(!x.isIntersecting && x.boundingClientRect.top < 0)).observe(main); }
    if (bar) { this.remember(); $('[data-lt4-parts]').append(...[...document.querySelectorAll('[data-lt4-part]')].filter(s => s.dataset.lt4Part).slice(0, 4).map(s => Object.assign(document.createElement('a'), { href: '#' + s.id, textContent: s.dataset.lt4Part }))); document.addEventListener('blko:lt4:bag', this.bagged = e => { this.inBag = e.detail?.total ?? this.inBag; this.paint(); }); }
    this.paint();
  }
  get variant() { const f = this.form.elements.id, id = f.value ?? [...f].find(r => r.checked)?.value; return this.list.find(v => String(v.id) === String(id)); }
  match() { const want = this.pickOpts.filter(i => i.checked).map(i => i.value); return this.list.find(v => v.o.every((x, n) => x === want[n])); }
  plans(on) { const s = this.form.elements.selling_plan; s.disabled = !on; const n = this.querySelector('[data-lt4-plan-note]'); if (n) n.hidden = !on; }
  paint(picked) {
    const v = this.variant, m = window.blkoLt4?.money || (c => '$' + c / 100), $ = s => this.querySelector(s), put = (s, t) => { const el = $(s); if (el) el.textContent = t; };
    if (!v) return;
    const s = this.form.elements.selling_plan, plan = s && !s.disabled ? v.pl[s.value] : null, unit = plan ?? v.p, mate = $('[data-lt4-mate]:checked'), n = Number(this.form.elements.quantity.value) || 1, total = unit * n + (mate ? Number(mate.dataset.lt4Mate) : 0), ok = v.ok && !this.none;
    const price = $('[data-lt4-price] .blko-lt4-price'), was = plan != null && plan < v.p ? v.p : v.c > v.p ? v.c : 0;
    if (price) { price.className = 'blko-lt4-price' + (was ? ' blko-lt4-price--sale' : ''); price.innerHTML = ''; price.append(Object.assign(document.createElement('span'), { textContent: m(unit) })); if (was) price.append(Object.assign(document.createElement('s'), { textContent: m(was) })); }
    put('[data-lt4-unit]', v.u); put('[data-lt4-once]', m(v.p)); if (s && v.pl[s.value] != null) put('[data-lt4-sub]', m(v.pl[s.value]));
    this.querySelectorAll('[data-lt4-main]').forEach(b => { b.disabled = !ok; if (b.getAttribute('aria-busy') === 'true') return; b.innerHTML = ''; if (!ok) { b.textContent = this.none ? b.dataset.none : b.dataset.out; return; } const t = document.createElement('span'), num = Object.assign(document.createElement('span'), { className: 'blko-lt4-num', textContent: m(total) }); t.append((mate ? b.dataset.two : b.dataset.one) + ', ', num); b.append(t); });
    const back = $('[data-lt4-back]'); if (back) back.hidden = ok || this.none; const body = $('[data-lt4-back-body]'); if (body) body.value = `${this.dataset.title}, ${v.t}`;
    const stock = $('[data-lt4-stock]'); if (stock) { stock.hidden = !ok; const low = Number(this.dataset.low); put('[data-lt4-stock-text]', low && v.q > 0 && v.q <= low ? (stock.dataset.few || '%').replace('%', v.q) : stock.dataset.in); }
    const ship = $('[data-lt4-ship]'); if (ship) { ship.hidden = !ok; const left = Number(ship.dataset.lt4Ship) - (this.inBag ?? Number(this.dataset.bag || 0)) - total; ship.lastElementChild.textContent = left > 0 ? ship.dataset.more.replace('%', m(left)) : ship.dataset.free; }
    const pts = $('[data-lt4-points]'); if (pts) pts.textContent = pts.dataset.text.replace('%', Math.floor(unit * Number(this.dataset.points) / 100));
    if (this.list.length > 1) put('[data-lt4-bar-text]', v.t + (plan != null ? ', ' + s.selectedOptions[0].textContent.toLowerCase() : ''));
    if (!picked) return;
    this.dispatchEvent(new CustomEvent('blko:lt4:variant', { bubbles: true, detail: { id: v.id, media: v.m } }));
    if (!this.classList.contains('is-quick') && this.list.length > 1) { const u = new URL(location.href); u.searchParams.set('variant', v.id); try { history.replaceState({}, '', u); } catch {} }
  }
  remember() {
    try { const k = 'blko-lt4-seen', { handle: h, title, url, image } = this.dataset, all = (JSON.parse(localStorage.getItem(k)) || []).filter(x => x.h !== h); localStorage.setItem(k, JSON.stringify([{ h, title, url, image }, ...all].slice(0, 9))); } catch {}
  }
});
