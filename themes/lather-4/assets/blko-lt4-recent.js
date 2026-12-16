/* <blko-lt4-seen>: products opened on this device. Hidden until there is one. */
customElements.get('blko-lt4-seen') || customElements.define('blko-lt4-seen', class extends HTMLElement {
  connectedCallback() {
    let all = []; try { all = JSON.parse(localStorage.getItem('blko-lt4-seen')) || []; } catch {}
    const list = this.querySelector('ul'); list.innerHTML = '';
    for (const p of all.filter(x => x.h !== this.dataset.now).slice(0, 4)) { const li = document.createElement('li'), a = Object.assign(document.createElement('a'), { href: p.url }); if (p.image) a.append(Object.assign(new Image(56, 70), { src: p.image, alt: '', loading: 'lazy' })); a.append(p.title); li.append(a); list.append(li); }
    this.hidden = !list.children.length;
  }
});
