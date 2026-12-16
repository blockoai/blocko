// Four answers give one size. "Cut wide" and "cut slim" come from the store; nothing is sent anywhere.
if (!customElements.get('blko-ln-fit-finder')) customElements.define('blko-ln-fit-finder', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const { signal } = this.abort, $ = this.$ = s => this.querySelector(s);
    this.steps = $('[data-fit-steps]');
    this.steps.hidden = false;
    const next = $('[data-fit-next]'), height = $('[data-fit-height]'), tall = $('[data-fit-tall]');
    const say = () => { const inch = Math.round(height.value / 2.54), feet = document.createElement('small'); feet.textContent = `${Math.floor(inch / 12)} ft ${inch % 12} in`; tall.replaceChildren(`${height.value} cm`, feet); height.setAttribute('aria-valuetext', `${height.value} cm, ${Math.floor(inch / 12)} feet ${inch % 12}`); };
    height.addEventListener('input', say, { signal });
    say();
    this.steps.addEventListener('blko:step', event => { this.last = event.detail.last; $('[data-fit-foot] [data-back]').hidden = event.detail.at === 0; next.textContent = this.last ? next.dataset.done : next.dataset.more; }, { signal });
    next.dataset.more = next.textContent;
    next.addEventListener('click', () => { if (!this.steps.ok()) return; if (this.last) this.answer(); else this.steps.go(this.steps.at + 1); }, { signal });
    $('[data-fit-again]').addEventListener('click', () => { $('[data-fit-answer]').hidden = true; this.steps.hidden = false; this.steps.go(0); }, { signal });
    const type = new URLSearchParams(location.search).get('type');
    if (type) [...this.querySelectorAll('[name="fit-piece"]')].forEach(input => { if (input.value === type) input.checked = true; });
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; }

  answer() {
    const { $ } = this, names = this.dataset.sizes.split(','), box = $('[data-fit-answer]'), said = box.dataset;
    const piece = $('[name="fit-piece"]:checked'), how = $('[name="fit-how"]:checked').value, usual = Number($('[name="fit-usual"]:checked').value), height = Number($('[data-fit-height]').value), cut = piece.dataset.cut;
    const move = how === 'close' ? (cut === 'wide' ? -1 : 0) : how === 'loose' ? (cut === 'wide' ? 0 : 1) : 0, step = cut === 'slim' && how !== 'close' ? Math.max(move, 1) : move;
    const at = Math.max(0, Math.min(usual + step, names.length - 1)), size = names[at];
    const why = at !== usual + step ? said.whyEdge : step < 0 ? said.whyDown : step > 0 ? said.whyUp : said.whySame;
    $('[data-fit-size]').textContent = size;
    const title = $('[data-fit-title]');
    title.textContent = title.dataset.text.replace('#', size);
    $('[data-fit-why]').textContent = why.replace('#', names[usual]);
    $('[data-fit-note]').textContent = [height >= 186 ? said.tall : height <= 157 ? said.short : '', piece.dataset.note].filter(Boolean).join(' ');
    try {
      const all = JSON.parse(localStorage.getItem('blko-ln-size') || '{}');
      localStorage.setItem('blko-ln-size', JSON.stringify({ ...all, [piece.value]: size }));
    } catch {}
    const from = new URLSearchParams(location.search).get('product'), go = $('[data-fit-go]');
    if (from && /^[^\s/?#:%\\]+$/u.test(from)) {
      go.href = `${window.Shopify?.routes?.root || '/'}products/${encodeURIComponent(from)}`;
      go.textContent = said.backTo;
    } else {
      const url = new URL(piece.dataset.url, location.origin);
      url.searchParams.set('filter.v.option.size', size);
      go.href = url.pathname + url.search;
      go.textContent = said.shop.replace('#a', piece.value.toLowerCase()).replace('#b', size);
    }
    this.steps.hidden = true;
    box.hidden = false;
    title.focus({ preventScroll: true });
    if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: 'start' });
  }
});
