const tag = 'blko-vm-finder-quiz';

function depthOf(name) {
  if (/\b(tan|deep)\b/i.test(name)) return 'deep';
  if (/\b(fair|light)\b/i.test(name)) return 'light';
  if (/\bmedium\b/i.test(name)) return 'medium';
  return '';
}

class ShadeFinder extends HTMLElement {
  connectedCallback() {
    if (this.listeners) return;
    this.variants = Array.from(this.querySelector('[data-finder-variants]').content.children, node => ({
      ...node.dataset,
      depth: depthOf(node.dataset.name),
      undertone: node.dataset.name.toLowerCase().match(/\b(cool|neutral|warm)\b/)?.[0]
    }));
    this.panels = [...this.querySelectorAll('[data-finder-panel]')];
    this.quiz = this.querySelector('[data-finder-quiz]');
    this.fallback = this.querySelector('[data-finder-fallback]');
    this.current = this.querySelector('[data-finder-current]');
    if (!this.variants.some(variant => variant.depth)) return;

    this.answers = {};
    this.listeners = new AbortController();
    const options = { signal: this.listeners.signal };
    this.quiz.hidden = false;
    this.fallback.hidden = true;

    const finish = this.panels.find(panel => panel.dataset.finderPanel === 'finish');
    for (const button of finish.querySelectorAll('[data-finder-answer]')) {
      const formula = button.dataset.finderAnswer;
      button.hidden = !!formula && !this.variants.some(variant => variant.formula === formula && variant.depth);
    }
    this.current.options.length = 1;
    for (const variant of this.variants) {
      this.current.add(new Option(variant.product + ' — ' + variant.name, variant.id));
    }
    this.querySelector('[data-finder-back]').addEventListener('click', () => this.show(this.step - 1), options);
    this.querySelector('[data-finder-edit]').addEventListener('click', () => this.show(this.panels.length - 1), options);
    // Suites 04/12: each question moves on only when an answer is chosen; the chosen one stays marked for Back.
    this.querySelectorAll('[data-finder-answer]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    this.querySelector('[data-finder-restart]').addEventListener('click', () => {
      this.answers = {};
      this.querySelectorAll('[data-finder-answer]').forEach(button => button.setAttribute('aria-pressed', 'false'));
      this.current.value = '';
      this.show(0);
    }, options);
    this.querySelector('[data-finder-next]').addEventListener('click', () => this.showResult(), options);
    this.addEventListener('click', event => {
      const choice = event.target.closest('[data-finder-answer]');
      if (choice) {
        const panel = choice.closest('[data-finder-panel]');
        this.answers[panel.dataset.finderPanel] = choice.dataset.finderAnswer;
        panel.querySelectorAll('[data-finder-answer]').forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
        if (panel.dataset.finderPanel === 'depth') this.updateRefinement(Number(choice.dataset.finderDepthIndex));
        this.show(this.step + 1);
        return;
      }
      const skip = event.target.closest('[data-finder-skip-email]');
      if (!skip) return;
      const detail = skip.closest('details');
      detail.open = false;
      detail.querySelector('summary').focus();
    }, options);
    this.show(0, false);
  }

  disconnectedCallback() {
    this.listeners?.abort();
    this.listeners = null;
  }

  answer(key) {
    return this.answers[key];
  }

  updateRefinement(depthIndex) {
    const tiles = [...this.querySelectorAll('[data-finder-depth-index]')];
    const first = Math.max(0, Math.min(tiles.length - 5, depthIndex - 2));

    this.querySelectorAll('[data-finder-refine-index]').forEach(button => {
      const source = tiles[first + Number(button.dataset.finderRefineIndex)].firstElementChild;
      button.firstElementChild.replaceWith(source.cloneNode(true));
    });
  }

  show(step, focus = true) {
    this.step = step;
    this.panels.forEach((panel, index) => { panel.hidden = index !== step; });
    this.querySelector('[data-finder-result]').hidden = true;
    this.querySelector('[data-finder-back]').hidden = step === 0;
    this.querySelector('[data-finder-step]').textContent = 'Question ' + (step + 1) + ' of ' + this.panels.length;
    this.quiz.dataset.step = String(step + 1);
    this.panels[step].classList.add('is-entering');
    if (focus) {
      this.panels[step].querySelector('legend').focus({ preventScroll: true });
      const header = document.querySelector('[data-vm-header]');
      const clearance = Math.max(0, header?.getBoundingClientRect().bottom || 0);
      const top = this.quiz.getBoundingClientRect().top;
      if (top < clearance || top > innerHeight / 2) {
        window.scrollTo({ top: window.scrollY + top - clearance - 12, behavior: 'instant' });
      }
    }
  }

  shortlist() {
    const depths = ['light', 'medium', 'deep'];
    const depth = this.answer('depth');
    const undertone = this.answer('undertone');
    const deeper = this.answer('sun') === 'deeper';
    const known = this.variants.find(variant => variant.id === this.current.value);
    const formula = this.answer('finish') || known?.formula
      || (this.variants.some(variant => variant.formula === 'tint' && variant.depth) ? 'tint' : 'concealer');
    const range = this.variants.filter(variant => variant.formula === formula && (variant.depth || variant === known));
    const depthDistance = variant => Math.abs(depths.indexOf(variant.depth) - depths.indexOf(depth));
    const tones = ['cool', 'cool-neutral', 'neutral', 'warm-neutral', 'warm'];
    const toneDistance = variant => {
      if (!undertone) return 0;
      if (!variant.undertone) return 2;
      return Math.abs(tones.indexOf(variant.undertone) - tones.indexOf(undertone));
    };
    const tieBreak = (a, b) => (deeper ? -1 : 1) * (range.indexOf(a) - range.indexOf(b));
    const ranked = [...range].sort((a, b) => depthDistance(a) - depthDistance(b)
      || toneDistance(a) - toneDistance(b) || tieBreak(a, b));
    const main = range.includes(known) ? known : ranked[0];
    const near = range.indexOf(main);
    const neighbors = [range[near - 1], range[near + 1]].filter(Boolean);
    neighbors.sort((a, b) => depthDistance(a) - depthDistance(b) || toneDistance(a) - toneDistance(b) || tieBreak(a, b));
    return [main, neighbors[0]];
  }

  showResult() {
    const result = this.querySelector('[data-finder-result]');
    const shades = this.shortlist();
    result.querySelectorAll('[data-finder-card]').forEach((card, index) => {
      const shade = shades[index];
      card.hidden = !shade;
      if (!shade) return;
      const image = card.querySelector('[data-finder-image]');
      image.hidden = !shade.image;
      if (shade.image) image.src = shade.image;
      else image.removeAttribute('src');
      const swatch = card.querySelector('[data-finder-swatch]');
      const color = shade.swatch;
      swatch.hidden = !/^#[0-9a-f]{6}$/i.test(color);
      swatch.style.backgroundColor = swatch.hidden ? '' : color;
      card.querySelector('[data-finder-name]').textContent = shade.name + ' — ' + shade.product;
      card.querySelector('[data-finder-link]').href = shade.url;
      const form = card.querySelector('form');
      form.hidden = shade.requiresPlan === 'true';
      form.elements.id.value = shade.id;
      const button = form.querySelector('button');
      button.disabled = shade.available !== 'true';
      button.textContent = button.disabled ? 'Sold out' : 'Add to bag — ' + shade.price;
      form.querySelector('[data-cart-status]').textContent = '';
    });
    this.panels[this.step].hidden = true;
    this.querySelector('[data-finder-back]').hidden = true;
    this.querySelector('[data-finder-step]').textContent = 'Your results';
    this.quiz.dataset.step = String(this.panels.length + 1);
    result.hidden = false;
    result.classList.add('is-entering');
    result.querySelector('h2').focus();
  }
}

if (!customElements.get(tag)) customElements.define(tag, ShadeFinder);
