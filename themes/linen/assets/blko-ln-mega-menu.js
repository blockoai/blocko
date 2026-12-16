// Mega menu: hover intent on pointer devices, ArrowDown / Escape on keyboard, closes on leave or focus out.
class LinenMegaMenu extends HTMLElement {
  connectedCallback() {
    this.listeners?.abort();
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const wide = matchMedia('(min-width: 1081px)');
    let openTimer = 0;
    let closeTimer = 0;
    this.current = null;

    const panelFor = trigger => trigger && this.querySelector(`[data-ln-mega-panel="${CSS.escape(trigger.dataset.lnMenuTrigger)}"]`);
    const triggers = () => document.querySelectorAll('[data-ln-menu-trigger]');
    const place = () => {
      const header = document.querySelector('[data-ln-header]');
      if (header) this.style.setProperty('--ln-mega-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
    };
    const sync = () => triggers().forEach(trigger => {
      const panel = panelFor(trigger);
      if (!panel) return;
      trigger.setAttribute('aria-controls', panel.id);
      trigger.setAttribute('aria-expanded', String(this.current === trigger));
    });
    const close = (returnFocus = false) => {
      clearTimeout(openTimer);
      const trigger = this.current;
      this.querySelectorAll('[data-ln-mega-panel]').forEach(panel => { panel.hidden = true; });
      this.current = null;
      sync();
      if (returnFocus) trigger?.focus();
    };
    const open = trigger => {
      clearTimeout(closeTimer);
      const panel = panelFor(trigger);
      if (!panel || !wide.matches) return close();
      place();
      this.querySelectorAll('[data-ln-mega-panel]').forEach(other => { other.hidden = other !== panel; });
      this.current = trigger;
      sync();
      return panel;
    };
    const later = () => { clearTimeout(openTimer); clearTimeout(closeTimer); closeTimer = setTimeout(() => close(), 180); };

    document.addEventListener('pointerover', event => {
      if (event.pointerType === 'touch') return;
      const trigger = event.target.closest?.('[data-ln-menu-trigger]');
      if (trigger && panelFor(trigger)) {
        clearTimeout(closeTimer);
        clearTimeout(openTimer);
        openTimer = setTimeout(() => open(trigger), this.current ? 0 : 90);
      } else if (this.current && !event.target.closest?.('[data-ln-mega-panel], [data-ln-header] nav')) later();
    }, { signal });
    document.addEventListener('pointerleave', later, { signal });
    this.addEventListener('pointerenter', () => clearTimeout(closeTimer), { signal });
    document.addEventListener('keydown', event => {
      const trigger = event.target.closest?.('[data-ln-menu-trigger]');
      if (trigger && event.key === 'ArrowDown') {
        const panel = open(trigger);
        if (panel) { event.preventDefault(); panel.querySelector('a[href]:not([tabindex="-1"])')?.focus(); }
      } else if (event.key === 'Escape' && this.current) {
        event.preventDefault();
        close(true);
      }
    }, { signal });
    document.addEventListener('focusin', event => {
      if (this.current && !this.contains(event.target) && event.target !== this.current) close();
    }, { signal });
    addEventListener('scroll', () => { if (this.current) place(); }, { signal, passive: true });
    wide.addEventListener('change', () => close(), { signal });
    document.addEventListener('shopify:section:load', sync, { signal });
    document.addEventListener('shopify:section:select', event => {
      if (event.target.contains(this)) open(triggers()[0]);
    }, { signal });
    document.addEventListener('shopify:section:deselect', event => {
      if (event.target.contains(this)) close();
    }, { signal });
    sync();
  }

  disconnectedCallback() {
    this.listeners?.abort();
    document.querySelectorAll('[data-ln-menu-trigger]').forEach(link => {
      for (const attr of ['aria-controls', 'aria-expanded']) link.removeAttribute(attr);
    });
  }
}

if (!customElements.get('blko-ln-mega')) customElements.define('blko-ln-mega', LinenMegaMenu);
