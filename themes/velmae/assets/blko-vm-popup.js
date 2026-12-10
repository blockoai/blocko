const dismissed = new Set();

class VelmaePopup extends HTMLElement {
  connectedCallback() {
    this.listeners?.abort();
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const dialog = this.querySelector('dialog');
    const editor = window.Shopify?.designMode;
    const key = `blko-vm-signup:${this.dataset.campaign}`;
    const open = () => { if (!dialog.open) dialog.showModal(); };

    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    }, { signal });
    dialog.addEventListener('close', () => {
      if (editor) return;
      dismissed.add(key);
      try { localStorage.setItem(key, 'dismissed'); } catch { /* Available for this page. */ }
    }, { signal });
    document.addEventListener('shopify:section:select', event => {
      if (event.target.contains(this)) open();
    }, { signal });
    document.addEventListener('shopify:section:deselect', event => {
      if (event.target.contains(this) && dialog.open) dialog.close();
    }, { signal });
    if (editor) return;

    const returned = location.hash === '#blko-vm-popup-form';
    if (returned && this.querySelector('[data-vm-popup-result]')) {
      open();
      return;
    }

    try {
      if (localStorage.getItem(key)) return;
    } catch { /* Check the current page's dismissal. */ }
    if (dismissed.has(key)) return;

    const showWhenIdle = () => {
      if (document.querySelector('dialog[open], :popover-open, .blko-vm-cookie:not([hidden])') ||
          document.activeElement?.matches('input, select, textarea, [contenteditable]')) {
        this.timer = setTimeout(showWhenIdle, 2000);
        return;
      }
      open();
    };
    this.timer = setTimeout(showWhenIdle, Number(this.dataset.delay) * 1000);
  }

  disconnectedCallback() {
    this.listeners?.abort();
    clearTimeout(this.timer);
  }
}

if (!customElements.get('blko-vm-popup')) customElements.define('blko-vm-popup', VelmaePopup);
