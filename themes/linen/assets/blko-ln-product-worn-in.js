if (!customElements.get('blko-ln-worn-in')) customElements.define('blko-ln-worn-in', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.addEventListener('input', event => this.style.setProperty('--at', event.target.value + '%'));
  }
});
