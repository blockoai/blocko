if (!customElements.get('blko-ln-gift-recipient')) {
  customElements.define('blko-ln-gift-recipient', class extends HTMLElement {
    #listener;

    connectedCallback() {
      this.#write();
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

    // The amount and the name go on the tag.
    #write() {
      const amount = this.querySelector('[data-gift-amount]'), tag = this.querySelector('[data-gift-name]');
      if (!amount) return;
      this.addEventListener('change', event => {
        const money = event.target.dataset.money;
        if (!money) return;
        amount.innerHTML = money;
        amount.removeAttribute('data-fresh'); amount.getBoundingClientRect(); amount.setAttribute('data-fresh', '');
      });
      const name = () => { const field = this.querySelector('[name="properties[Recipient name]"]'); const on = field && !field.closest('fieldset').disabled && field.value.trim(); tag.textContent = on ? tag.dataset.before.replace('#', field.value.trim()) : ''; };
      this.addEventListener('input', name);
      this.addEventListener('change', () => queueMicrotask(name));
    }

    disconnectedCallback() { this.#listener?.abort(); }
  });
}
