// One source of truth: the checked options name a variant; everything on the page follows it.
if (!customElements.get('blko-ln-product')) customElements.define('blko-ln-product', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const { signal } = this.abort;
    const $ = this.$ = s => this.querySelector(s);
    this.list = JSON.parse($('[data-pdp-variants]').textContent);
    this.input = $('[data-pdp-id]');
    this.groups = [...this.querySelectorAll('[data-pdp-option]')];
    this.addButton = $('[data-pdp-add]');
    this.bar = $('[data-pdp-bar]');
    this.addEventListener('change', event => { if (event.target.closest('[data-pdp-option]')) this.pick(event.target); }, { signal });
    this.addEventListener('click', this.press, { signal });
    // A link from a card names a colour, not a size: "choose" in the address opens the size again.
    if (new URLSearchParams(location.search).has('choose')) this.groups.forEach(group => { if (group.dataset.ask) group.querySelectorAll('input').forEach(input => { input.checked = false; }); });
    this.addEventListener('submit', event => {
      const first = event.target === this.addButton.form && this.waiting[0];
      if (!first) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.blkoLnAskFor?.(first, first.dataset.ask);
      first.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, { signal, capture: true });
    this.seen = new IntersectionObserver(([entry]) => {
      const on = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      this.bar.toggleAttribute('data-on', on);
      this.bar.inert = !on;
    });
    this.seen.observe(this.addButton);
    // The store labels the button itself while adding; afterwards the label has to match the choice again.
    this.busy = new MutationObserver(() => { if (!this.addButton.form.hasAttribute('aria-busy')) setTimeout(() => this.paint(false), 1600); });
    this.busy.observe(this.addButton.form, { attributes: true, attributeFilter: ['aria-busy'] });
    this.dates();
    this.mine();
    this.paint(false);
    this.remember();
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; this.seen?.disconnect(); this.busy?.disconnect(); }

  // Options still waiting for the shopper. The colour always has a value; a size never gets one by itself.
  get waiting() { return this.groups.filter(group => !group.querySelector('input:checked')); }
  get wanted() { return this.groups.map(group => group.querySelector('input:checked')?.value); }
  fits(want) { return this.list.filter(v => want.every((value, i) => value == null || v.o[i] === value)); }
  // The variant on show: the chosen one, or one that stands in for the choices so far (photo and price only).
  get current() { const list = this.fits(this.wanted); return list.find(v => v.a) || list[0] || this.list[0]; }

  pick(target) {
    const at = Number(target.closest('[data-pdp-option]').dataset.pdpOption);
    // A new colour keeps the size when it is in stock in that colour, and lets it go when it is not.
    if (!this.fits(this.wanted).some(v => v.a)) this.groups.forEach((group, i) => {
      if (i !== at && group.dataset.ask) group.querySelectorAll('input').forEach(input => { input.checked = false; });
    });
    this.paint(true);
  }

  paint(moved) {
    const now = this.current, { $ } = this, want = this.wanted, waiting = this.waiting, open = waiting.length > 0;
    const left = this.fits(want).some(v => v.a);
    this.groups.forEach((group, i) => {
      group.querySelectorAll('input').forEach(input => {
        const match = this.fits(want.map((value, n) => (n === i ? input.value : value))).some(v => v.a);
        input.closest('label').toggleAttribute('data-gone', !match);
        if (group.dataset.ask) input.disabled = !match && !input.checked;
      });
      group.querySelector('[data-pdp-picked]').textContent = want[i] || '';
    });
    this.input.value = open ? '' : now.id;
    $('[data-pdp-price]').innerHTML = now.p;
    for (const button of [this.addButton, $('[data-pdp-bar-add]')]) {
      button.disabled = !left;
      button.textContent = !left ? this.addButton.dataset.gone : open ? waiting[0].dataset.ask : this.addButton.dataset.label;
    }
    const label = $('[data-pdp-bar-label]'), change = $('[data-pdp-change]');
    if (label && this.groups.length) label.textContent = want.filter(Boolean).join(', ');
    if (change) change.hidden = open;
    const low = $('[data-pdp-low]');
    low.hidden = open || !(now.q > 0 && now.q <= Number(this.dataset.low));
    low.textContent = low.dataset.text.replace('#', now.q);
    this.restock(want, left);
    const when = $('[data-pdp-when]');
    if (Number(when.dataset.max)) when.hidden = !left;
    const points = $('[data-pdp-points]');
    if (points) points.querySelector('a').textContent = points.dataset.text.replace('#', Math.floor(now.c * Number(points.dataset.rate) / 100));
    $('blko-ln-wish-heart')?.setAttribute('data-variant', now.id);
    if (!moved) { this.pickup(open ? null : now.id); return; }
    this.querySelectorAll('[data-colour]').forEach(shot => { shot.hidden = !now.o.includes(shot.dataset.colour); });
    const photo = $('[data-pdp-main]');
    if (photo && now.i && photo.getAttribute('src') !== now.i) {
      photo.classList.add('is-out');
      const next = new Image();
      next.onload = next.onerror = () => { photo.removeAttribute('srcset'); photo.src = now.i; photo.alt = now.l || photo.alt; photo.classList.remove('is-out'); };
      next.src = now.i;
      $('[data-pdp-roll]').scrollTo({ left: 0 });
    }
    if (!open) this.input.dispatchEvent(new Event('change', { bubbles: true }));
    const url = new URL(location.href);
    url.searchParams.set('variant', now.id);
    if (open) url.searchParams.set('choose', '1'); else url.searchParams.delete('choose');
    try { history.replaceState(history.state, '', url); } catch {}
    this.pickup(open ? null : now.id);
    this.dispatchEvent(new CustomEvent('blko:variant', { bubbles: true, detail: { id: open ? null : now.id, options: want.filter(Boolean) } }));
  }

  // Sold-out choices in the colour on show, by the part the shopper still has to choose.
  restock(want, left) {
    const box = this.$('[data-pdp-notify]');
    if (!box) return;
    const colours = this.groups.map(group => 'pdpColour' in group.dataset);
    const gone = this.list.filter(v => !v.a && v.o.every((value, i) => !colours[i] || value === want[i]));
    box.hidden = !gone.length;
    if (!left) box.open = true;
    const rows = [...box.querySelectorAll('[data-gone-id]')];
    rows.forEach(row => {
      const v = gone.find(item => String(item.id) === row.dataset.goneId);
      row.hidden = !v;
      if (v) row.querySelector('span').textContent = v.o.filter((_, i) => !colours[i]).join(', ') || v.t;
      else row.querySelector('input').checked = false;
    });
    const shown = rows.filter(row => !row.hidden);
    if (shown.length === 1) shown[0].querySelector('input').checked = true;
  }

  async pickup(id) {
    const slot = this.$('[data-pdp-pickup]');
    if (this.asked === id) return;
    this.asked = id;
    if (!id) { slot.replaceChildren(); return; }
    try {
      const reply = await fetch(`${window.Shopify?.routes?.root || '/'}variants/${id}/?section_id=blko-ln-pickup`);
      const html = reply.ok ? await reply.text() : '';
      if (this.asked !== id) return;
      const list = new DOMParser().parseFromString(html, 'text/html').querySelector('.blko-ln-pdp-pickup');
      slot.replaceChildren(...(list ? [list] : []));
    } catch { slot.replaceChildren(); }
  }

  dates() {
    const row = this.$('[data-pdp-when]');
    const after = days => {
      const day = new Date();
      for (let left = days; left > 0;) { day.setDate(day.getDate() + 1); if (day.getDay() % 6) left--; }
      return day.toLocaleDateString(document.documentElement.lang || 'en', { weekday: 'short', day: 'numeric', month: 'short' });
    };
    if (Number(row.dataset.max)) row.querySelector('span').textContent = row.dataset.text.replace('#a', after(Number(row.dataset.min))).replace('#b', after(Number(row.dataset.max)));
  }

  // The size saved by the fit finder is offered, never chosen for the shopper.
  mine() {
    const line = this.$('[data-pdp-mine]');
    let size;
    try { size = JSON.parse(localStorage.getItem('blko-ln-size') || '{}')[this.dataset.type]; } catch {}
    if (!line || !size || !this.list.some(v => v.o.includes(size))) return;
    line.textContent = line.dataset.text.replace('#', size);
    line.hidden = false;
  }

  press = event => {
    const target = event.target;
    if (target.closest('[data-pdp-chart]')) return this.$('[data-pdp-chart-dialog]').showModal();
    if (target.closest('[data-pdp-close]') || target.matches('dialog')) return target.closest('dialog').close();
    if (target.closest('[data-pdp-change]')) {
      this.$('[data-pdp-options]').scrollIntoView({ block: 'center', behavior: 'smooth' });
      return this.groups.at(-1)?.querySelector('input:checked')?.focus({ preventScroll: true });
    }
    const shot = target.closest('button[data-pdp-shot]');
    if (shot) {
      const from = shot.querySelector('img'), zoom = this.$('[data-pdp-zoom]'), image = zoom.querySelector('img');
      image.src = from.currentSrc || from.src;
      image.alt = from.alt;
      zoom.showModal();
    }
  };

  remember() {
    try {
      const key = 'blko-ln-recent-products';
      const { handle, title, url, image } = this.dataset;
      const past = JSON.parse(localStorage.getItem(key) || '[]').filter(item => item.handle !== handle);
      localStorage.setItem(key, JSON.stringify([{ handle, title, url, image }, ...past].slice(0, 8)));
    } catch {}
  }
});
