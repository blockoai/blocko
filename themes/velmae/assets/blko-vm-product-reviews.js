// Velmae PDP reviews (REVIEWS2 07/12), for the metafield review list only; a reviews app block brings its own UI.
// Every review is in the HTML. With JS: shade and skin chips filter, the select sorts, later reviews wait behind
// "Load more", Helpful counts one vote per review on this device, and customer photos open in a lightbox.
// Photos inserted later by blko-vm-demo-slot are picked up because clicks are delegated and the gallery is read on open.
const STORE = 'blko-vm-review-helpful';

class VelmaeReviews extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '';
    this.list = this.querySelector('.blko-vm-pdp-review-list');
    this.items = [...this.list.children];
    this.items.forEach((item, i) => { item.dataset.order = i; });
    this.pageSize = Number(this.dataset.pageSize || 4);
    this.shown = this.pageSize;
    this.filters = { shade: null, skin: null };
    this.sort = this.querySelector('[data-review-sort]');
    this.status = this.querySelector('[data-review-status]');
    this.moreRow = this.querySelector('[data-review-more-row]');
    this.none = this.querySelector('[data-review-none]');
    this.dialog = this.querySelector('[data-review-lightbox]');
    this.voted = new Set(JSON.parse(localStorage.getItem(STORE) || '[]'));
    this.items.forEach(item => {
      const button = item.querySelector('[data-review-helpful]');
      if (button && this.voted.has(this.key(item))) this.setHelpful(button, true);
    });
    // Demo stores: a thumb lists candidate theme files; the first that loads is shown, otherwise none.
    this.querySelectorAll('img[data-demo-src]').forEach(img => this.tryDemo(img, img.dataset.demoSrc.split('|').filter(Boolean)));
    this.addEventListener('click', event => this.onClick(event));
    this.sort?.addEventListener('change', () => { this.shown = this.pageSize; this.render(); });
    this.dialog?.addEventListener('click', event => { if (event.target === this.dialog) this.dialog.close(); });
    this.dialog?.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') this.step(1);
      if (event.key === 'ArrowLeft') this.step(-1);
    });
    this.render();
  }

  tryDemo(img, list) {
    if (!list.length) { img.remove(); return; }
    const probe = new Image();
    probe.onload = () => { img.src = probe.src; img.hidden = false; };
    probe.onerror = () => this.tryDemo(img, list.slice(1));
    probe.src = list[0];
  }

  key(item) { return location.pathname + '#' + item.dataset.review; }

  onClick(event) {
    const t = event.target.closest('button');
    if (!t || !this.contains(t)) return;
    if (t.matches('[data-review-filter]')) {
      const group = t.dataset.reviewFilter;
      const on = t.getAttribute('aria-pressed') !== 'true';
      this.querySelectorAll(`[data-review-filter="${group}"]`).forEach(b => b.setAttribute('aria-pressed', 'false'));
      t.setAttribute('aria-pressed', String(on));
      this.filters[group] = on ? t.dataset.value : null;
      this.shown = this.pageSize;
      this.render();
    } else if (t.matches('[data-review-clear]')) {
      this.filters = { shade: null, skin: null };
      this.querySelectorAll('[data-review-filter]').forEach(b => b.setAttribute('aria-pressed', 'false'));
      this.render();
      this.querySelector('[data-review-filter]')?.focus();
    } else if (t.matches('[data-review-more]')) {
      const first = this.visible().length;
      this.shown += this.pageSize;
      this.render();
      const next = this.visible()[first];
      if (next) { next.tabIndex = -1; next.focus({ preventScroll: false }); }
    } else if (t.matches('[data-review-helpful]')) {
      const item = t.closest('.blko-vm-pdp-review');
      const on = t.getAttribute('aria-pressed') !== 'true';
      on ? this.voted.add(this.key(item)) : this.voted.delete(this.key(item));
      localStorage.setItem(STORE, JSON.stringify([...this.voted]));
      this.setHelpful(t, on);
    } else if (t.matches('[data-review-open]')) {
      this.open(t.dataset.reviewOpen, t);
    } else if (t.matches('[data-lightbox-close]')) {
      this.dialog.close();
    } else if (t.matches('[data-lightbox-prev]')) {
      this.step(-1);
    } else if (t.matches('[data-lightbox-next]')) {
      this.step(1);
    }
  }

  setHelpful(button, on) {
    const base = Number(button.dataset.count || 0);
    button.setAttribute('aria-pressed', String(on));
    const n = base + (on ? 1 : 0);
    button.querySelector('[data-helpful-count]').textContent = n > 0 ? String(n) : '';
  }

  hasPhoto(item) { return !!item.querySelector('[data-review-photo][src]:not([src=""])'); }

  matches(item) {
    return (!this.filters.shade || item.dataset.shade === this.filters.shade) && (!this.filters.skin || item.dataset.skin === this.filters.skin);
  }

  sorted() {
    const mode = this.sort?.value || 'recent';
    const by = {
      recent: (a, b) => (b.dataset.date || '').localeCompare(a.dataset.date || '') || a.dataset.order - b.dataset.order,
      highest: (a, b) => b.dataset.rating - a.dataset.rating || a.dataset.order - b.dataset.order,
      lowest: (a, b) => a.dataset.rating - b.dataset.rating || a.dataset.order - b.dataset.order,
      photos: (a, b) => this.hasPhoto(b) - this.hasPhoto(a) || a.dataset.order - b.dataset.order
    }[mode];
    return [...this.items].sort(by);
  }

  visible() { return this.items.filter(item => !item.hidden); }

  render() {
    const order = this.sorted();
    order.forEach(item => this.list.append(item));
    const matching = order.filter(item => this.matches(item));
    order.forEach(item => { item.hidden = true; });
    matching.slice(0, this.shown).forEach(item => { item.hidden = false; });
    const showing = Math.min(this.shown, matching.length);
    if (this.status) this.status.textContent = matching.length ? `Showing ${showing} of ${matching.length}` : 'No reviews match these filters';
    if (this.moreRow) {
      this.moreRow.hidden = false;
      this.moreRow.querySelector('[data-review-more]').hidden = showing >= matching.length;
      this.moreRow.toggleAttribute('data-done', showing >= matching.length);
    }
    if (this.none) this.none.hidden = matching.length > 0;
  }

  gallery() {
    return [...this.list.querySelectorAll('[data-review-photo]')].filter(img => img.getAttribute('src'));
  }

  open(key, from) {
    if (!this.dialog) return;
    this.photos = this.gallery();
    this.index = Math.max(0, this.photos.findIndex(img => img.dataset.reviewPhoto === key));
    if (!this.photos.length) return;
    this.returnTo = from;
    this.show();
    this.dialog.showModal();
    this.dialog.addEventListener('close', () => this.returnTo?.focus(), { once: true });
  }

  step(delta) {
    if (!this.photos?.length) return;
    this.index = (this.index + delta + this.photos.length) % this.photos.length;
    this.show();
  }

  show() {
    const img = this.photos[this.index];
    const item = img.closest('.blko-vm-pdp-review');
    const name = item.querySelector('.blko-vm-pdp-review-name')?.textContent || '';
    const view = this.dialog.querySelector('[data-lightbox-img]');
    view.src = img.currentSrc || img.src;
    view.alt = `Photo from ${name}`;
    this.dialog.querySelector('[data-lightbox-name]').textContent = name;
    this.dialog.querySelector('[data-lightbox-title]').textContent = item.querySelector('h3')?.textContent || '';
    const stars = item.querySelector('.blko-vm-pdp-review-meta .blko-vm-stars');
    this.dialog.querySelector('[data-lightbox-stars]').style.setProperty('--vm-stars', stars?.style.getPropertyValue('--vm-stars') || '0%');
    const many = this.photos.length > 1;
    this.dialog.querySelector('.blko-vm-reviews-lightbox-nav').hidden = !many;
    this.dialog.querySelector('[data-lightbox-pos]').textContent = `${this.index + 1} of ${this.photos.length}`;
  }
}

if (!customElements.get('blko-vm-reviews')) customElements.define('blko-vm-reviews', VelmaeReviews);
