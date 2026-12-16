/* Issued gift card: copy, print and the code a till can scan. The card reads fine without this. */
customElements.get('blko-lt4-issued') || customElements.define('blko-lt4-issued', class extends HTMLElement {
  connectedCallback() {
    const copy = this.querySelector('[data-copy]'), say = this.querySelector('[role=status]'), qr = this.querySelector('[data-qr]');
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(copy.dataset.copy); say.textContent = copy.dataset.done; } catch { const r = document.createRange(); r.selectNodeContents(this.querySelector('[data-code]')); getSelection().removeAllRanges(); getSelection().addRange(r); } });
    this.querySelector('[data-print]').addEventListener('click', () => window.print());
    if (qr) { const draw = () => { if (window.QRCode) { new window.QRCode(qr, { text: qr.dataset.qr, width: 112, height: 112 }); qr.hidden = false; } }; document.readyState === 'complete' ? draw() : addEventListener('load', draw); }
  }
});
