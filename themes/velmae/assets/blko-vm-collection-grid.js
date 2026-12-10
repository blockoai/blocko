class VelmaeCollectionFilters extends HTMLElement {
  #form;

  connectedCallback() {
    this.#form = this.querySelector('form');
    if (!this.#form?.requestSubmit) return;
    this.#form.querySelector('[type="submit"]').hidden = true;
    this.#form.addEventListener('change', this.#apply);
    this.querySelectorAll('[data-filters-close]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', this.#close);
    });
    this.addEventListener('keydown', this.#key);
    document.addEventListener('click', this.#outside);
    this.#restoreFocus();
  }

  disconnectedCallback() {
    this.#form?.removeEventListener('change', this.#apply);
    this.removeEventListener('keydown', this.#key);
    document.removeEventListener('click', this.#outside);
  }

  // Desktop panel is a dropdown: a click elsewhere on the page closes it.
  #outside = event => {
    const disclosure = this.querySelector('details');
    if (!disclosure?.open || this.contains(event.target) || matchMedia('(max-width: 680px)').matches) return;
    disclosure.open = false;
  };

  #close = () => {
    const disclosure = this.querySelector('details');
    if (!disclosure?.open) return;
    disclosure.open = false;
    disclosure.querySelector('summary')?.focus();
  };

  #key = event => {
    if (event.key === 'Escape') this.#close();
  };

  get #focusKey() {
    return `velmae:browse-focus:${location.pathname}:${this.#form.id}`;
  }

  #apply = event => {
    const control = event.target;
    if (!control.matches('select, input[type="checkbox"], input[type="number"]')) return;
    if (!this.#form.reportValidity()) return;
    try {
      sessionStorage.setItem(this.#focusKey, JSON.stringify({
        name: control.name,
        value: control.type === 'checkbox' ? control.value : null,
        expires: Date.now() + 60_000
      }));
    } catch {
      // Filtering still works when session storage is unavailable.
    }
    this.#form.requestSubmit();
  };

  #restoreFocus() {
    let previous;
    try {
      const value = sessionStorage.getItem(this.#focusKey);
      sessionStorage.removeItem(this.#focusKey);
      previous = JSON.parse(value);
    } catch {
      return;
    }
    if (!previous || previous.expires < Date.now()) return;
    const control = Array.from(this.#form.elements).find(element =>
      element.name === previous.name && (previous.value === null || element.value === previous.value)
    );
    const disclosure = this.querySelector('details');
    disclosure.open = true;
    const group = control?.closest('.blko-vm-collection-group');
    if (group) group.open = true;
    const target = control && !control.disabled ? control : (group || disclosure).querySelector('summary');
    target?.focus();
  }
}

if (!customElements.get('blko-vm-collection-filters')) {
  customElements.define('blko-vm-collection-filters', VelmaeCollectionFilters);
}

// Cards keep their shade chips out of sight until "Select shade" is pressed.
document.addEventListener('click', event => {
  const trigger = event.target.closest('.blko-vm-collection-card [data-select-shade]');
  if (trigger && event.defaultPrevented) trigger.closest('.blko-vm-collection-card').dataset.picking = '';
});

class VelmaeCollectionMore extends HTMLElement {
  connectedCallback() {
    const body = this.querySelector('.blko-vm-collection-seo-body');
    const button = this.querySelector('button');
    if (!body || !button) return;
    this.dataset.clamp = '';
    if (body.scrollHeight <= body.clientHeight + 2) {
      delete this.dataset.clamp;
      return;
    }
    button.hidden = false;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      button.textContent = open ? 'Read more' : 'Read less';
      if (open) this.dataset.clamp = '';
      else delete this.dataset.clamp;
    });
  }
}

if (!customElements.get('blko-vm-collection-more')) {
  customElements.define('blko-vm-collection-more', VelmaeCollectionMore);
}
