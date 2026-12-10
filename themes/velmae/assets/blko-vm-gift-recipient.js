if (!customElements.get('blko-vm-gift-recipient')) {
  customElements.define('blko-vm-gift-recipient', class extends HTMLElement {
    #listener;

    connectedCallback() {
      const recipient = this.querySelector('[data-gift-recipient]');
      if (!recipient) return;
      this.#listener?.abort();
      this.#listener = new AbortController();
      const toggle = recipient.querySelector('input[type=checkbox]');
      const fields = recipient.querySelector('fieldset');
      const date = fields.querySelector('input[type=date]');
      const offset = fields.querySelector('input[type=hidden]');
      const now = new Date();
      offset.value = now.getTimezoneOffset();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      date.min = now.toISOString().slice(0, 10);
      const update = () => {
        fields.disabled = !toggle.checked;
        fields.hidden = !toggle.checked;
      };
      update();
      recipient.hidden = false;
      toggle.addEventListener('change', update, { signal: this.#listener.signal });
    }

    disconnectedCallback() { this.#listener?.abort(); }
  });
}
