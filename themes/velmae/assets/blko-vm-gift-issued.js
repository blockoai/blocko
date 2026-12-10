if (!customElements.get('blko-vm-gift-issued')) {
  customElements.define('blko-vm-gift-issued', class extends HTMLElement {
    #listener;

    connectedCallback() {
      const qr = this.querySelector('[data-qr]');
      if (qr && window.QRCode && !qr.childElementCount) {
        new window.QRCode(qr, { text: qr.dataset.qr, width: 128, height: 128 });
        qr.hidden = false;
      }
      if (!navigator.clipboard) return;
      this.#listener?.abort();
      this.#listener = new AbortController();
      const copy = this.querySelector('[data-copy]');
      copy.hidden = false;
      copy.addEventListener('click', async () => {
        const status = this.querySelector('[data-copy-status]');
        try {
          await navigator.clipboard.writeText(this.querySelector('[data-gift-code]').dataset.copyValue);
          status.textContent = 'Code copied.';
        } catch {
          status.textContent = 'Select the code above to copy it.';
        }
      }, { signal: this.#listener.signal });
    }

    disconnectedCallback() { this.#listener?.abort(); }
  });
}
