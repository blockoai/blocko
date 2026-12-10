if (!customElements.get('blko-vm-notify')) {
  customElements.define('blko-vm-notify', class extends HTMLElement {
    #listeners;
    #selection;
    #request = 0;

    connectedCallback() {
      if (this.#listeners) return;
      this.#listeners = new AbortController();
      const options = { signal: this.#listeners.signal };
      document.addEventListener('blko:notify:open', this.#open, options);
      this.addEventListener('submit', this.#submit, options);
      this.querySelector('[data-notify-close]').addEventListener('click', () => this.querySelector('dialog').close(), options);
    }

    disconnectedCallback() {
      this.#listeners?.abort();
      this.#listeners = undefined;
      this.#request++;
    }

    #open = event => {
      if (event.defaultPrevented) return;
      const detail = event.detail || {};
      if (!/^\d+$/.test(String(detail.variantId)) || detail.available !== false) return;
      const dialog = this.querySelector('dialog');
      if (dialog.open) return;
      event.preventDefault();
      this.#request++;
      this.#selection = {
        variantId: String(detail.variantId),
        handle: String(detail.handle || ''),
        name: String(detail.name || ''),
        title: String(detail.title || '')
      };
      this.querySelector('[data-notify-shade]').textContent = [this.#selection.title, this.#selection.name].filter(Boolean).join(' — ');
      const form = this.querySelector('[data-notify-form]');
      if (form) {
        form.reset();
        form.querySelector('button').disabled = false;
        this.#status('');
      }
      dialog.showModal();
      dialog.addEventListener('close', () => {
        this.#request++;
        if (detail.trigger?.isConnected) detail.trigger.focus();
      }, { once: true });
      this.dispatchEvent(new CustomEvent('blko:notify:opened', { bubbles: true, detail: { ...this.#selection } }));
    };

    #status(message, error = false) {
      const status = this.querySelector('[data-notify-status]');
      status.textContent = message;
      status.dataset.error = String(error);
    }

    #submit = async event => {
      const form = event.target;
      if (!form.matches('[data-notify-form]') || !this.#selection) return;
      event.preventDefault();
      const button = form.querySelector('button');
      if (button.disabled) return;
      const current = ++this.#request;
      let response;
      const detail = {
        ...this.#selection,
        email: new FormData(form).get('email').trim(),
        respond(promise) { response ??= Promise.resolve(promise); }
      };
      this.dispatchEvent(new CustomEvent('blko:notify:subscribe', { bubbles: true, detail }));
      if (!response) {
        this.#status('Stock alerts are currently unavailable.', true);
        return;
      }
      button.disabled = true;
      this.#status('Saving your alert…');
      try {
        await response;
        if (current === this.#request) {
          form.reset();
          this.#status('Your stock alert is saved.');
        }
      } catch {
        if (current === this.#request) this.#status('Your alert could not be saved. Please try again.', true);
      } finally {
        if (current === this.#request) button.disabled = false;
      }
    };
  });
}
