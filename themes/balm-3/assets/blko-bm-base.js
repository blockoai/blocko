// Balm runtime: bag, saved items, cards, reveals. No imports, so it works as a module or a deferred script.
(() => {
  const def = (name, cls) => customElements.get(name) || customElements.define(name, cls);
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = () => { const r = window.Shopify?.routes?.root || $('blko-bm-store')?.dataset.root || '/'; return r.endsWith('/') ? r : r + '/'; };
  // Shopify answers 429 when a store is busy: wait a moment and ask again, at most three times.
  const get = async (url, opt) => {
    for (let n = 0; ; n++) {
      const r = await fetch(url, opt); if (!(r.status === 429 || (r.status === 503 && !opt)) || n === 3) return r;
      await new Promise(ok => setTimeout(ok, Math.min(Number(r.headers.get('Retry-After')) * 1000 || 1200 * (n + 1), 6000)));
    }
  };
  const json = async (path, body) => {
    const form = body instanceof FormData;
    const res = await get(root() + path, { method: 'POST', headers: form ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' }, body: form ? body : JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.status >= 400) throw Object.assign(new Error('cart'), { customer: data.description || data.message || '' });
    return data;
  };
  const bags = () => $$('[data-bm-bag]');
  const ids = () => [...new Set(bags().map(b => b.dataset.bmBag))];
  const paint = sections => {
    for (const [id, html] of Object.entries(sections || {})) {
      if (!html) continue; const next = new DOMParser().parseFromString(html, 'text/html');
      const from = next.querySelector('[data-bm-bag]'), to = $(`[data-bm-bag="${CSS.escape(id)}"]`); if (!from || !to) continue;
      const open = $$('details[open][id]', to).map(d => d.id), focus = to.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null, y = $('[data-bm-scroll]', to)?.scrollTop;
      to.replaceChildren(...from.childNodes);
      open.forEach(i => { const d = to.querySelector('#' + CSS.escape(i)); if (d) d.open = true; });
      if (y) $('[data-bm-scroll]', to).scrollTop = y;
      if (focus) (to.querySelector(`[data-k="${CSS.escape(focus)}"]`) || $('h1, h2', to))?.focus?.({ preventScroll: true });
      $$('[data-bm-level]', to).forEach(l => { const v = l.style.getPropertyValue('--to'); l.style.setProperty('--to', l.dataset.from || v); requestAnimationFrame(() => requestAnimationFrame(() => l.style.setProperty('--to', v))); });
    }
  };
  const count = n => $$('[data-cart-count]').forEach(e => { e.textContent = n; e.hidden = !n; const a = e.closest('[data-cart-label]'); if (a) a.setAttribute('aria-label', a.dataset.cartLabel.replace('#', n)); });

  def('blko-bm-store', class extends HTMLElement {
    #q = Promise.resolve(); #undo; #off;
    connectedCallback() {
      this.#off = new AbortController(); const o = { signal: this.#off.signal };
      this.addEventListener('submit', e => this.#submit(e), o); this.addEventListener('click', e => this.#click(e), o); this.addEventListener('change', e => this.#change(e), o);
      document.addEventListener('cart:refresh', e => this.refresh(e.detail?.open), o);
      document.addEventListener('blko:cart:open', e => this.open(e.detail?.trigger), o);
      window.addEventListener('pageshow', e => e.persisted && this.refresh(), o);
    }
    disconnectedCallback() { this.#off?.abort(); }
    #run(fn) { const p = this.#q.then(fn); this.#q = p.catch(() => {}); return p; }
    open(trigger) {
      const d = $('[data-bm-cart-sheet]', this); if (!d) return false;
      if (!d.open) { $$('dialog[open]', this).forEach(x => x.close()); d.showModal(); if (trigger) d.addEventListener('close', () => trigger.isConnected && trigger.focus(), { once: true }); } return true;
    }
    async refresh(open) {
      const list = ids(); if (!list.length) return;
      const r = await get(`${location.pathname}?sections=${list.join(',')}`), s = r.ok ? await r.json().catch(() => null) : null; paint(s);
      const b = bags()[0]?.querySelector('[data-bag-count]'); if (b) count(Number(b.dataset.bagCount)); if (open) this.open();
    }
    // add(payload): FormData or { items: [...] }
    add(payload, { trigger, open = true } = {}) {
      return this.#run(async () => {
        const list = ids(); if (payload instanceof FormData) { if (list.length) payload.set('sections', list.join(',')); payload.set('sections_url', location.pathname); } else Object.assign(payload, { sections: list, sections_url: location.pathname });
        const data = await json('cart/add.js', payload); if (list.every(i => data.sections?.[i])) paint(data.sections); else await this.refresh().catch(() => {});
        const b = bags()[0]?.querySelector('[data-bag-count]'); if (b) count(Number(b.dataset.bagCount));
        emit('blko:cart:add', { items: data.items || [data], trigger }); if (open) this.open(trigger) || (location.href = root() + 'cart'); return data;
      });
    }
    #fail(e) { $$('[data-bag-error]').forEach(m => { m.textContent = e.customer || m.dataset.bagError; m.hidden = false; }); }
    // the same add, from inside the bag: a failure is said in the bag
    #put(items) { return this.add({ items }, { open: false }).catch(e => { this.#fail(e); return null; }); }
    update(path, body) {
      return this.#run(async () => {
        bags().forEach(b => b.setAttribute('aria-busy', 'true'));
        try { const cart = await json(path, { ...body, sections: ids(), sections_url: location.pathname }); if (ids().every(i => cart.sections?.[i])) paint(cart.sections); else await this.refresh().catch(() => {}); count(cart.item_count); emit('blko:cart:updated', cart); return cart; }
        catch (e) { this.#fail(e); throw e; }
        finally { bags().forEach(b => b.removeAttribute('aria-busy')); }
      });
    }
    async #submit(e) {
      const f = e.target; if (e.defaultPrevented) return;
      if (f.matches('[data-bm-add]')) {
        e.preventDefault(); if (f.ariaBusy === 'true') return; const btn = e.submitter || $('[type="submit"]', f), msg = $('[data-add-msg]', f), label = btn.innerHTML;
        // never add without a size: say so on the row and go to the picker
        if (!new FormData(f).get('id')) { const pick = $('[name="id"]', f), box = pick?.closest('fieldset'); if (msg) { msg.dataset.state = 'error'; msg.textContent = msg.dataset.pick || msg.dataset.error; } box?.setAttribute('aria-invalid', 'true'); f.addEventListener('change', () => { box?.removeAttribute('aria-invalid'); if (msg) { msg.textContent = ''; delete msg.dataset.state; } }, { once: true }); pick?.focus(); return; }
        if (!f.checkValidity()) { f.reportValidity(); return; }
        f.ariaBusy = 'true'; btn.setAttribute('aria-disabled', 'true'); if (btn.dataset.adding) btn.textContent = btn.dataset.adding; if (msg) { msg.textContent = ''; delete msg.dataset.state; }
        try { await this.add(new FormData(f), { trigger: btn, open: f.dataset.open !== 'false' }); if (btn.dataset.added) { btn.textContent = btn.dataset.added; if (msg) msg.textContent = ''; await new Promise(r => setTimeout(r, 1300)); } }
        catch (x) { if (msg) { msg.dataset.state = 'error'; msg.textContent = x.customer || msg.dataset.error; /* pressed from the sticky bar: bring the message into view */ if (!f.contains(btn)) msg.scrollIntoView({ block: 'center' }); } }
        finally { btn.innerHTML = label; f.ariaBusy = 'false'; btn.removeAttribute('aria-disabled'); }
      }
      if (f.matches('[data-bag-code]')) { e.preventDefault(); const code = new FormData(f).get('discount').trim(); if (!code) return; const c = await this.update('cart/update.js', { discount: code }).catch(() => null); const ok = c && (c.discount_codes || []).some(d => d.applicable !== false); if (c && !ok) $$('[data-bag-code-error]').forEach(m => { m.hidden = false; }); }
    }
    async #click(e) {
      const t = e.target.closest('[data-cart-open],[data-close],[data-open],[data-qty],[data-remove],[data-undo],[data-gift],[data-swap],[data-apply]'); if (!t) { if (e.target.matches?.('dialog[open]')) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); } return; }
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; const d = t.dataset;
      if ('cartOpen' in d) { if (this.open(t)) e.preventDefault(); return; }
      if ('close' in d) { t.closest('dialog')?.close(); return; }
      if ('open' in d && t.tagName !== 'FORM') { const x = document.getElementById(d.open); if (x?.showModal) { e.preventDefault(); $$('dialog[open]', this).forEach(y => y.close()); x.showModal(); emit('blko:sheet', { id: d.open, trigger: t }); } return; }
      if (d.qty) { e.preventDefault(); const i = t.closest('[data-line]'); return this.update('cart/change.js', { id: i.dataset.line, quantity: Number(i.dataset.n) + Number(d.qty) }).catch(() => {}); }
      if ('remove' in d) { e.preventDefault(); const i = t.closest('[data-line]'), back = [{ id: i.dataset.variant, quantity: Number(i.dataset.n), selling_plan: i.dataset.plan || undefined, properties: i.dataset.gift ? { _gift: 'trial' } : undefined }]; if (!await this.update('cart/change.js', { id: i.dataset.line, quantity: 0 }).catch(() => null)) return; this.#undo = back; $$('[data-undo-bar]').forEach(b => { b.hidden = false; $('[data-undo-name]', b).textContent = i.dataset.name; }); return; }
      if ('undo' in d) { const u = this.#undo; this.#undo = null; if (u && !await this.#put(u)) this.#undo = u; return; }
      if (d.gift) { const old = $('[data-line][data-gift]', t.closest('[data-bm-bag]')); if (old && !await this.update('cart/change.js', { id: old.dataset.line, quantity: 0 }).catch(() => null)) return; this.#put([{ id: d.gift, quantity: 1, properties: { _gift: 'trial' } }]); return; }
      if (d.swap) { const updates = Object.fromEntries(d.lines.split(',').filter(Boolean).map(k => { const l = $(`[data-line="${CSS.escape(k)}"]`); return [k, Number(l.dataset.n) - 1]; })); if (await this.update('cart/update.js', { updates }).catch(() => null)) this.#put([{ id: d.swap, quantity: 1 }]); return; }
      if (d.apply !== undefined) this.update('cart/update.js', { discount: d.apply }).catch(() => {});
    }
    #change(e) {
      const t = e.target; if (t.matches('[data-line-plan]')) { const i = t.closest('[data-line]'); this.update('cart/change.js', { id: i.dataset.line, quantity: Number(i.dataset.n), selling_plan: t.value || null }).catch(() => {}); }
      if (t.matches('[data-bag-note]')) json('cart/update.js', { note: t.value }).catch(() => {});
    }
  });

  // Card and buy form: the size radios are the variant id, so the form works without this script.
  def('blko-bm-buy', class extends HTMLElement {
    connectedCallback() { this.addEventListener('change', this.#pick); const c = $('input[name="id"]:checked', this); if (c) this.#paint(c); }
    disconnectedCallback() { this.removeEventListener('change', this.#pick); }
    #pick = e => { if (e.target.name === 'id') this.#paint(e.target); };
    #paint(i) { const d = i.dataset; $$('[data-price]:not(input)', this).forEach(p => { p.innerHTML = d.price; }); const b = $('[type="submit"]', this); if (b) { b.disabled = i.hasAttribute('data-out'); const l = $('[data-label]', b); if (l) l.textContent = i.hasAttribute('data-out') ? b.dataset.out : b.dataset.add; } $$('[data-wish]', this).forEach(h => { h.dataset.variant = i.value; }); this.dispatchEvent(new CustomEvent('blko:size', { bubbles: true, detail: { id: i.value, ...d } })); }
  });

  // Saved items: shared key with the other Blocko themes.
  const KEY = 'blko-wishlist'; let mem = [];
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter(x => typeof x === 'string').map(x => x.split(':')[0]) : mem; } catch { return mem; } };
  const write = v => { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode keeps the list for this page */ } };
  const hearts = () => { const l = read(); $$('[data-wish]').forEach(h => { const on = l.includes(h.dataset.wish); h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', on ? h.dataset.off : h.dataset.on); }); $$('[data-wish-count]').forEach(c => { c.textContent = l.length; c.hidden = !l.length; }); };
  document.addEventListener('click', e => { const h = e.target.closest('[data-wish]'); if (!h) return; e.preventDefault(); const l = read(), k = h.dataset.wish; write(l.includes(k) ? l.filter(x => x !== k) : [...l, k]); hearts(); emit('blko:wishlist', { list: read(), handle: k }); });
  window.addEventListener('storage', hearts); document.addEventListener('blko:hearts', hearts);

  // Reveals: anything already on screen settles at once; the rest when it arrives.
  let io; const reveal = (scope = document) => {
    const els = $$('[data-bm-in]:not(.is-in)', scope); if (!document.documentElement.classList.contains('bm-motion')) return els.forEach(e => e.classList.add('is-in'));
    io ||= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { (e.target.dataset.bmIn === undefined ? $$(':scope > [data-bm-in="level"]', e.target) : [e.target]).forEach(x => x.classList.add('is-in')); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .05 });
    /* a fully clipped element never intersects, so level reveals watch their parent */ els.forEach(e => io.observe(e.dataset.bmIn === 'level' ? e.parentElement : e));
  };

  // Rack focus: everything under the first screen waits out of focus and settles when it arrives (blko-bm-motion.css).
  const moving = () => document.documentElement.classList.contains('bm-motion');
  const KINDS = [['draw', '[data-bm-draw]'], ['focus', 'h1, h2'], ['tile', '.blko-bm-cards > *, [data-bm-tiles] > *, ul > li:has(img), ol > li:has(img)'], ['pull', '.blko-bm-cover'], ['soft', '.blko-bm-lead, h2 + p, .blko-bm-head > a, .blko-bm-acc > details, [data-bm-soft]']];
  // Heading words rise line by line; the original text goes back once they have landed.
  const lines = h => {
    if (h.querySelector('img, svg, input, button') || h.textContent.trim().split(/\s+/).length > 26) return null;
    const keep = [...h.childNodes].map(n => n.cloneNode(true)), walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), texts = []; while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach(n => n.replaceWith(...n.nodeValue.split(/(\s+)/).filter(Boolean).map(x => { if (!x.trim()) return x; const s = document.createElement('span'); s.className = 'blko-bm-word'; s.textContent = x; return s; })));
    /* a comma right after an italic word stays on its line */
    $$('em', h).forEach(e => { const n = e.nextSibling; if (n?.className !== 'blko-bm-word') return; const first = e.childNodes, g = document.createElement('span'); g.style.whiteSpace = 'nowrap'; if (first.length === 1) { e.before(g); g.append(e, n); } });
    let top = null, l = -1; $$('.blko-bm-word', h).forEach(s => { if (top === null || Math.abs(s.offsetTop - top) > 6) { top = s.offsetTop; l++; } s.style.setProperty('--bm-l', l); });
    return () => h.replaceChildren(...keep);
  };
  const settle = (x, seen) => {
    if (!x.classList.contains('bm-wait')) return; const undo = x.dataset.bmKind === 'focus' && seen ? lines(x) : null;
    x.classList.replace('bm-wait', 'bm-show'); if (x.dataset.bmKind === 'focus' && !undo) x.dataset.bmKind = 'soft';
    setTimeout(() => { undo?.(); x.classList.remove('bm-show'); delete x.dataset.bmKind; x.style.removeProperty('--bm-n'); }, 2200);
  };
  const kids = new WeakMap(); let fo;
  const focus = (scope = document) => {
    if (!moving()) return;
    fo ||= new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && e.boundingClientRect.top > 0) return; fo.unobserve(e.target); (kids.get(e.target) || [e.target]).forEach(x => settle(x, e.isIntersecting)); }), { rootMargin: '0px 0px -9% 0px' });
    for (const [kind, sel] of KINDS) $$(sel, scope).forEach(x => {
      if (x.dataset.bmKind || x.closest('dialog, [hidden], [data-bm-in], [data-bm-still], header') || x.parentElement.closest('[data-bm-kind]') || !x.getClientRects().length || x.getBoundingClientRect().top < innerHeight * .94) return;
      x.dataset.bmKind = kind; x.classList.add('bm-wait'); const box = x.parentElement;
      if (kind === 'tile') {
        const row = [...box.children].filter(y => Math.abs(y.offsetTop - x.offsetTop) < 8); x.style.setProperty('--bm-n', Math.min(Math.max(row.indexOf(x), 0), 7));
        /* a sideways rail settles as one, or its far cards would wait out of sight */ if (box.scrollWidth > box.clientWidth + 4) { kids.set(box, [...(kids.get(box) || []), x]); return fo.observe(box); }
      }
      fo.observe(x);
    });
  };
  const swap = x => { if (!x || !moving()) return; x.classList.remove('bm-swap'); void x.offsetWidth; x.classList.add('bm-swap'); x.addEventListener('animationend', () => x.classList.remove('bm-swap'), { once: true }); };
  const boot = e => { focus(e?.target?.querySelectorAll ? e.target : document); reveal(e?.target?.querySelectorAll ? e.target : document); hearts(); };
  document.addEventListener('shopify:section:load', boot); window.blkoBmReady = true; window.blkoBm = { $, $$, emit, root, get, json, read, write, hearts, reveal, swap, store: () => $('blko-bm-store') };
  boot(); matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', m => { if (m.matches) { document.documentElement.classList.remove('bm-motion'); $$('.bm-wait').forEach(x => x.classList.remove('bm-wait')); reveal(); } });
})();
