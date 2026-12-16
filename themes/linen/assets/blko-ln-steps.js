// One step of a form at a time. Every step is a [data-step]; without this file all steps show at once and the form still sends.
if (!customElements.get('blko-ln-steps')) customElements.define('blko-ln-steps', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const { signal } = this.abort;
    this.steps = [...this.querySelectorAll('[data-step]')];
    if (this.steps.length < 2) return;
    this.addEventListener('click', event => {
      if (event.target.closest('[data-next]') && this.ok()) this.go(this.at + 1);
      if (event.target.closest('[data-back]')) this.go(this.at - 1);
    }, { signal });
    this.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || !event.target.matches('input:not([type="radio"], [type="checkbox"])') || this.at === this.steps.length - 1) return;
      event.preventDefault();
      if (this.ok()) this.go(this.at + 1);
    }, { signal });
    this.toggleAttribute('data-ready', true);
    this.go(0, true);
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; }

  // Only the fields of the step on screen are checked. A missing choice is named next to the choices.
  ok() {
    const step = this.steps[this.at];
    for (const group of step.querySelectorAll('[data-need]')) {
      if (group.offsetParent && !group.querySelector('input:checked')) { window.blkoLnAskFor?.(group, group.dataset.need); return false; }
    }
    const bad = [...step.querySelectorAll('input, select, textarea')].find(field => field.offsetParent && !field.checkValidity());
    bad?.reportValidity();
    return !bad;
  }

  go(at, quiet) {
    this.at = Math.max(0, Math.min(at, this.steps.length - 1));
    this.steps.forEach((step, i) => { step.hidden = i !== this.at; step.toggleAttribute('data-fresh', i === this.at && !quiet); });
    this.querySelectorAll('[data-dot]').forEach((dot, i) => { dot.toggleAttribute('data-on', i <= this.at); if (i === this.at) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current'); });
    this.dispatchEvent(new CustomEvent('blko:step', { detail: { at: this.at, last: this.at === this.steps.length - 1 } }));
    if (quiet) return;
    const title = this.steps[this.at].querySelector('[data-step-title]');
    title?.setAttribute('tabindex', '-1');
    title?.focus({ preventScroll: true });
    if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: 'start' });
  }
});
