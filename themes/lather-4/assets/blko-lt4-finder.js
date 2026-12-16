/* <blko-lt4-finder>: one question at a time, then the best match by product tags. Answers stay in the page; nothing is sent or stored. */
customElements.get('blko-lt4-finder') || customElements.define('blko-lt4-finder', class extends HTMLElement {
  connectedCallback() {
    this.qs = [...this.querySelectorAll('[data-lt4-q]')]; this.pics = [...this.querySelectorAll('.blko-lt4-fnd__photo>div')]; this.box = this.closest('section'); this.said = []; this.i = 0;
    if (!this.qs.length) { this.box.classList.add('is-done'); this.finish(); return; }
    this.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-tags')) { const q = t.closest('fieldset'); q.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === t))); this.said[this.i] = { name: t.textContent.trim(), tags: t.dataset.tags.split(',').map(x => x.trim().toLowerCase()).filter(Boolean) }; if (this.i + 1 < this.qs.length) this.go(this.i + 1); else this.finish(true); }
      else if (t.hasAttribute('data-lt4-back')) this.go(this.i - 1);
      else if (t.hasAttribute('data-lt4-again')) { this.said = []; this.querySelectorAll('[aria-pressed=true]').forEach(b => b.setAttribute('aria-pressed', 'false')); this.box.classList.remove('is-done'); this.go(0); }
      else if (t.hasAttribute('data-lt4-both')) window.blkoLt4?.add(this.ids.map(id => ({ id, quantity: 1 })), { trigger: t, status: this.querySelector('[data-lt4-said]') });
    });
    document.addEventListener('shopify:block:select', e => { const n = this.qs.indexOf(e.target); if (n > -1) { this.box.classList.remove('is-done'); this.go(n); } });
  }
  pic(i) { if (this.pics[i]?.querySelector('img')) this.pics.forEach((p, n) => p.classList.toggle('is-on', n === i)); }
  top() { if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: 'start' }); }
  go(i) { this.i = i; this.qs.forEach((q, n) => { q.hidden = n !== i; }); this.querySelector('[data-lt4-back]').hidden = !i; this.pic(i); this.top(); this.qs[i].querySelector('legend').focus({ preventScroll: true }); }
  finish(focus) {
    const tags = this.said.flatMap(s => s.tags), refill = tags.includes('refill'), $ = s => this.querySelector(s), rows = $('[data-lt4-rows]'), or = $('[data-lt4-or]');
    rows.append(...or.children);
    const rank = g => {
      let all = [...rows.children].filter(r => r.dataset.group === g).map(el => ({ el, t: el.dataset.tags.toLowerCase().split(',') }));
      for (const x of tags) { const must = x[0] === '+', not = x[0] === '-', k = x.slice(1); if (!must && !not) continue; const keep = all.filter(r => r.t.includes(k) === must); if (keep.length) all = keep; }
      return all.map((r, n) => ({ ...r, s: tags.reduce((a, x, i) => a + (r.t.includes(x) ? 10 - i : 0), 0) - n / 100 })).sort((a, b) => b.s - a.s).map(r => r.el);
    };
    const a = rank('a'), b = rank('b').filter(x => x.dataset.title !== a[0]?.dataset.title), won = [a[0], b[0]].filter(Boolean); [...rows.children].forEach(r => { r.hidden = !won.includes(r); });
    this.ids = []; let sum = 0;
    for (const r of won) { const v = r.dataset.ids.split(','), use = refill && v[1] || v[0] || v[1]; if (!use) continue; const [id, p] = use.split(':'); this.ids.push(+id); sum += +p; const f = r.querySelector('form'); if (f) { f.elements.id.value = id; const n = f.querySelector('.blko-lt4-num'); if (n) n.textContent = window.blkoLt4?.money(+p) ?? n.textContent; } }
    if (a[1]) { or.append(a[1]); a[1].hidden = false; } $('.blko-lt4-fnd__or').hidden = !a[1];
    const h = $('[data-lt4-result] h2'); if (won.length) h.textContent = (won[1] ? this.dataset.both : this.dataset.one).replace('%a', won[0].dataset.title).replace('%b', won[1]?.dataset.title);
    $('[data-lt4-why]').textContent = this.said.length ? this.dataset.why.replace('%s', this.said.map(s => s.name.toLowerCase()).join(', ')) : '';
    const both = $('[data-lt4-both]'); both.hidden = this.ids.length < 2; if (window.blkoLt4) both.querySelector('.blko-lt4-num').textContent = window.blkoLt4.money(sum);
    const end = $('[data-lt4-end]'); if (end && won[0]?.dataset.pic) { end.innerHTML = ''; end.append(Object.assign(new Image(), { src: won[0].dataset.pic, alt: '' })); this.pic(this.pics.length - 1); }
    this.box.classList.add('is-done'); this.top(); if (focus) h.focus({ preventScroll: true });
  }
});
