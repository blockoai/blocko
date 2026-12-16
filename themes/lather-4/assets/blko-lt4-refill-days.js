/* <blko-lt4-days>: "Save my place" chooses that day in the form and moves to it. */
customElements.get('blko-lt4-days') || customElements.define('blko-lt4-days', class extends HTMLElement {
  connectedCallback() { this.addEventListener('click', e => { const a = e.target.closest('[data-day]'); if (!a) return; const s = this.querySelector('select[name="contact[day]"]'); s.value = a.dataset.day; s.removeAttribute('aria-invalid'); setTimeout(() => this.querySelector('#lt4-place input[type=email]').focus({ preventScroll: true }), 60); }); }
});
