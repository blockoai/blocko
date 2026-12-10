// Promotions page: copy a discount code. The product rail uses the shared data-vm-rail helper in blko-vm-base.js.
const define = (name, element) => {
  if (!customElements.get(name)) customElements.define(name, element);
};

define('blko-vm-promo-code', class extends HTMLElement {
  #controller;

  connectedCallback() {
    const button = this.querySelector('[data-copy]');
    if (!button || this.#controller || !navigator.clipboard) return;
    this.#controller = new AbortController();
    button.hidden = false;
    button.addEventListener('click', () => this.#copy(button), { signal: this.#controller.signal });
  }

  disconnectedCallback() {
    this.#controller?.abort();
    this.#controller = undefined;
  }

  async #copy(button) {
    const code = this.querySelector('[data-code]')?.textContent.trim();
    const status = this.querySelector('[data-copy-status]');
    if (!code) return;
    const label = button.dataset.label || button.textContent;
    button.dataset.label = label;
    try {
      await navigator.clipboard.writeText(code);
      button.textContent = this.dataset.copied || 'Copied';
      if (status) status.textContent = `${code} copied`;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(this.querySelector('[data-code]'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      if (status) status.textContent = 'Select and copy the code';
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { button.textContent = label; }, 1600);
  }
});
