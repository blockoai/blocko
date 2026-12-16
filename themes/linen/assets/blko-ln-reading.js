// Builds the side index of a policy or long page: each heading with the first sentence under it.
if (!customElements.get('blko-ln-reading')) customElements.define('blko-ln-reading', class extends HTMLElement {
  connectedCallback() {
    const nav = this.querySelector('[data-index]'), list = nav?.querySelector('ol');
    const heads = [...this.querySelectorAll('[data-text] h2')].filter(h => h.textContent.trim());
    if (!list || heads.length < 2) return;
    list.replaceChildren(...heads.map((head, i) => {
      head.id ||= 'part-' + (i + 1);
      const item = document.createElement('li'), link = document.createElement('a'), name = document.createElement('strong');
      link.href = '#' + encodeURIComponent(head.id);
      name.textContent = head.textContent.trim();
      link.append(name);
      const next = head.nextElementSibling, line = next?.matches('p') ? next.textContent.trim().match(/^.*?[.!?](?=\s|$)/)?.[0] : '';
      if (line && line.length < 90) { const sum = document.createElement('span'); sum.textContent = line; link.append(sum); }
      item.append(link);
      return item;
    }));
    nav.hidden = false;
    const links = [...list.querySelectorAll('a')];
    this.eye = new IntersectionObserver(rows => rows.forEach(row => {
      if (row.isIntersecting) links.forEach((a, i) => a.setAttribute('aria-current', heads[i] === row.target));
    }), { rootMargin: '-100px 0px -60% 0px' });
    heads.forEach(h => this.eye.observe(h));
  }
  disconnectedCallback() { this.eye?.disconnect(); }
});
