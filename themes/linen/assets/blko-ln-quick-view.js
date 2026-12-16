class LinenQuickView extends HTMLElement {
  #listeners;
  #request;
  #trigger;
  #dialog;
  #body;
  #status;
  #link;

  connectedCallback() {
    this.#dialog = this.querySelector('dialog');
    this.#body = this.querySelector('[data-quick-content]');
    this.#status = this.querySelector('[role="status"]');
    this.#link = this.querySelector('[data-quick-pdp]');
    this.#listeners = new AbortController();
    const options = { signal: this.#listeners.signal };
    document.addEventListener('click', this.#open, options);
    this.#dialog.addEventListener('click', event => {
      if (event.target === this.#dialog || event.target.closest('[data-quick-close]')) this.#dialog.close();
    }, options);
    this.#dialog.addEventListener('close', () => {
      this.#request?.abort();
      if (!document.querySelector('[data-blko-ln-cart-drawer][open], [data-blko-ln-cart-drawer] dialog[open]')) {
        this.#trigger?.focus();
      }
    }, options);
    document.addEventListener('blko:cart:add', event => {
      if (!this.#dialog.open || !this.#dialog.contains(event.detail?.trigger)) return;
      queueMicrotask(() => {
        const drawer = document.querySelector('[data-blko-ln-cart-drawer][open], [data-blko-ln-cart-drawer] dialog[open]');
        if (!drawer || !this.#dialog.open) return;
        const trigger = this.#trigger;
        this.#dialog.close();
        drawer.addEventListener('close', () => trigger?.focus(), { once: true });
      });
    }, options);
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#request?.abort();
  }

  #open = async event => {
    const trigger = event.target.closest('a[data-ln-quick-trigger]');
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!this.#dialog.showModal || !this.dataset.section || this.#dialog.open) return;
    event.preventDefault();
    this.#trigger = trigger;
    this.#link.href = trigger.href;
    this.#body.replaceChildren();
    this.#status.textContent = 'Loading product…';
    this.#dialog.showModal();
    this.#request?.abort();
    const controller = new AbortController();
    this.#request = controller;
    const url = new URL(trigger.href);
    url.searchParams.set('section_id', this.dataset.section);
    try {
      let response = await fetch(url, { signal: controller.signal });
      if (response.status === 429 || response.status >= 500) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        response = await fetch(url, { signal: controller.signal });
      }
      if (!response.ok) throw new Error('Product unavailable');
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const fragment = html.querySelector('template[data-quick-fragment]');
      if (!fragment) throw new Error('Missing product response');
      if (controller.signal.aborted) return;
      this.#body.replaceChildren(document.importNode(fragment.content, true));
      this.#status.textContent = '';
    } catch {
      if (!controller.signal.aborted) this.#status.textContent = 'Quick view is unavailable. Open the product page to continue.';
    }
  };
}

if (!customElements.get('blko-ln-quick-view')) {
  customElements.define('blko-ln-quick-view', LinenQuickView);
}
