/* <blko-lt4-tray>: each choice fills its place in the picture and the total. */
customElements.get('blko-lt4-tray') || customElements.define('blko-lt4-tray', class extends HTMLElement {
  connectedCallback() { this.form = this.querySelector('form'); this.form.addEventListener('change', e => { this.place(e.target); this.sum(); }); this.sum(); document.addEventListener('blko:lt4:ready', () => this.sum(), { once: true }); }
  place(i) {
    const slot = i.dataset.slot && this.querySelector(`.blko-lt4-tray__slot[data-slot="${i.dataset.slot}"]`); if (!slot) return;
    slot.classList.toggle('is-full', !!i.dataset.src); const img = i.dataset.src && Object.assign(new Image(), { src: i.dataset.src, alt: '' }); slot.replaceChildren(...(img ? [img] : []));
  }
  sum() {
    const on = [...this.form.querySelectorAll('[data-lt4-item]:checked')], total = on.reduce((n, i) => n + Number(i.dataset.price), 0), d = this.dataset, two = Number(d.two), three = Number(d.three), line = this.querySelector('[data-lt4-save-line]'), b = this.form.querySelector('[type=submit]'), off = on.length > 2 ? three : on.length === 2 ? two : 0, max = this.querySelectorAll('fieldset').length;
    line.textContent = on.length < 2 ? d.pick : on.length === 2 && three > two && max > 2 ? (two ? d.saves.replace('%n', two) + '. ' : '') + d.more.replace('%n', three) : off ? d.saves.replace('%n', off) : '';
    b.disabled = on.length < 2; const s = this.querySelector('[data-lt4-sum]'); if (window.blkoLt4 && s) s.innerHTML = total ? `, <span class="blko-lt4-num">${window.blkoLt4.money(Math.round(total * (100 - off) / 100))}</span>` : '';
  }
});
