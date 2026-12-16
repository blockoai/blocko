// Draws the code a shop scans. Shopify's own QR script is loaded before this file.
if (!customElements.get('blko-ln-gift-issued')) customElements.define('blko-ln-gift-issued', class extends HTMLElement {
  connectedCallback() {
    const qr = this.querySelector('[data-qr]');
    if (!qr || !window.QRCode || qr.childElementCount) return;
    new window.QRCode(qr, { text: qr.dataset.qr, width: 128, height: 128 });
    qr.hidden = false;
  }
});
