/* Motion: marks what should move, plays it once when it comes into view, then removes every mark. Loaded last; a page without it is complete. */
(() => {
  const root = document.documentElement; if (!root.classList.contains('blko-lt4-motion')) return;
  const HEADS = '.blko-lt4-h1,.blko-lt4-h2,.blko-lt4-voice blockquote', skip = el => el.closest('dialog,[hidden],template,[data-lt4-still],.blko-lt4-sr,[data-lt4-lit]') || !el.getClientRects().length;
  const words = (el, cls, mask) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), texts = []; while (walk.nextNode()) texts.push(walk.currentNode);
    const out = []; for (const t of texts) { const bits = t.textContent.split(/(\s+)/); if (!bits.some(b => b.trim())) continue; const f = document.createDocumentFragment(); for (const b of bits) { if (!b.trim()) { f.append(b); continue; } const s = document.createElement('span'); s.className = cls; if (mask) { const i = document.createElement('span'); i.textContent = b; s.append(i); } else s.textContent = b; f.append(s); out.push(s); } t.replaceWith(f); }
    return out;
  };
  const clean = el => { if (el._lt4) { el.innerHTML = el._lt4; delete el._lt4; } el.removeAttribute('data-lt4-in'); el.classList.remove('is-in'); el.style.removeProperty('--i'); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; io.unobserve(el); el.classList.add('is-in');
    setTimeout(() => clean(el), el.dataset.lt4In === 'photo' ? 1900 : 1800);
  }), { rootMargin: '0px 0px -9% 0px', threshold: .01 });
  const mark = (el, kind, i = 0) => { if (el.dataset.lt4In && el.dataset.lt4In !== 'auto' || el._lt4) return; el.dataset.lt4In = kind; if (i) el.style.setProperty('--i', Math.min(i, 5)); io.observe(el); };
  const line = el => {
    if (el._lt4 || el.querySelector('input,button,a,svg,[data-lt4-pane]')) return mark(el, 'blur');
    el._lt4 = el.innerHTML; const all = words(el, 'blko-lt4-w', true); let top = null, n = -1;
    for (const w of all) { const y = w.offsetTop + w.offsetHeight / 2; if (top === null || Math.abs(y - top) > w.offsetHeight * .5) { n++; top = y; } w.style.setProperty('--l', n); }
    el.dataset.lt4In = 'line'; io.observe(el);
  };
  const lit = el => {
    if (el._lit) return; el._lit = true; const units = words(el, 'blko-lt4-lit-w'); let raf = 0, live = false;
    const paint = () => { raf = 0; const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .88 - r.top) / (r.height + innerHeight * .34))), on = p * (units.length + 3); units.forEach((u, i) => u.style.setProperty('--o', (.22 + .78 * Math.min(1, Math.max(0, (on - i) / 2.4))).toFixed(3))); };
    const ask = () => { if (live && !raf) raf = requestAnimationFrame(paint); };
    new IntersectionObserver(es => { live = es[0].isIntersecting; paint(); }, { rootMargin: '10% 0px' }).observe(el);
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); paint();
  };
  const arm = scope => {
    scope.querySelectorAll('[data-lt4-lit]').forEach(el => { lit(el); el.closest('section')?.querySelector('[class*="__photo"]')?.classList.add('blko-lt4-drift'); });
    // a block of copy: its heading rises, the rest comes into focus after it
    scope.querySelectorAll('[data-lt4-in]').forEach(el => {
      if (el.dataset.lt4In) return; el.removeAttribute('data-lt4-in');
      if (el.matches(HEADS)) return; const kids = [...el.children].filter(k => !k.matches(HEADS) && !k.querySelector(HEADS) && !k.hasAttribute('data-lt4-lit')); if (el.children.length < 2 && !el.querySelector(HEADS)) mark(el, 'blur'); else kids.forEach((k, i) => skip(k) || mark(k, 'blur', i));
    });
    scope.querySelectorAll(HEADS).forEach(el => { if (!skip(el)) line(el); });
    scope.querySelectorAll(':is(.blko-lt4-h1,.blko-lt4-h2)+.blko-lt4-lead,.blko-lt4-ledge__names,.blko-lt4-ledge__buy').forEach((el, i) => { if (!skip(el)) mark(el, 'blur', el.matches('.blko-lt4-lead') ? 0 : 1 + i); });
    const seen = new Map();
    scope.querySelectorAll('[class*="__photo"],[class*="__pic"],[class*="__frame"],.blko-lt4-photo').forEach(pic => {
      if (skip(pic) || pic.closest('.blko-lt4-ledge,[data-lt4-in],.blko-lt4-drift,form') || !pic.querySelector('img,svg.blko-lt4-ph,video')) return;
      const li = pic.closest('li'), box = li || pic, w = pic.getBoundingClientRect().width;
      if (w > innerWidth * .42 && !(li && li.parentElement.children.length > 2 && innerWidth > 899)) return mark(pic, 'photo');
      const row = li?.parentElement, i = row ? seen.get(row) || 0 : 0; if (row) seen.set(row, i + 1);
      if (!box.querySelector('[data-lt4-in]')) mark(box, 'settle', i % 4);
    });
    scope.querySelectorAll('.blko-lt4-out li').forEach((el, i) => { if (!skip(el)) mark(el, 'settle', i); });
    scope.querySelectorAll('[data-lt4-draw]>*,.blko-lt4-ans__group>details,.blko-lt4-which dl>div,.blko-lt4-revs li,.blko-lt4-plain dl>div').forEach((el, i) => { if (!skip(el)) mark(el, 'draw', i % 6); });
  };
  // hero: one slow round through the bottles, then it rests. Any touch, key or hover holds it; the button stops it.
  const round = h => {
    const names = [...h.querySelectorAll('.blko-lt4-ledge__names input')], hold = h.querySelector('.blko-lt4-ledge__hold'); if (h._auto || names.length < 2 || !hold || h.dataset.auto !== 'true') return; h._auto = true;
    const buy = h.querySelector('.blko-lt4-ledge__buy'); let left = names.length; const end = () => { h.classList.remove('is-auto'); buy?.setAttribute('aria-live', 'polite'); off.abort(); }, off = new AbortController(), o = { signal: off.signal };
    buy?.setAttribute('aria-live', 'off'); h.classList.add('is-auto');
    h.addEventListener('animationend', e => { if (e.animationName === 'blko-lt4-hold-line') { h._self = true; h.step(1); h._self = false; if (!--left) end(); } }, o);
    const copy = h.querySelector('.blko-lt4-ledge__copy'); copy.addEventListener('pointerenter', () => h.classList.add('is-held'), o); copy.addEventListener('pointerleave', () => h.classList.remove('is-held'), o);
    h.addEventListener('focusin', () => h.classList.add('is-held'), o); h.addEventListener('focusout', () => h.classList.remove('is-held'), o);
    h.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('label,button')) end(); }, o); h.addEventListener('change', () => end(), o); hold.addEventListener('click', end, o);
    new IntersectionObserver(es => h.classList.toggle('is-held', !es[0].isIntersecting)).observe(h);
  };
  const tick = e => { const t = e.target.closest('form,blko-lt4-pick')?.querySelectorAll('[data-lt4-total],[data-lt4-price],[data-lt4-sum]'); t?.forEach(x => { x.classList.remove('blko-lt4-tick'); void x.offsetWidth; x.classList.add('blko-lt4-tick'); }); };
  const go = () => { arm(document); root.classList.add('blko-lt4-armed'); document.querySelectorAll('.blko-lt4-ledge').forEach(h => setTimeout(() => round(h), 1400)); };
  (document.fonts?.status === 'loading' ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 350))]) : Promise.resolve()).then(go);
  document.addEventListener('change', tick);
  document.addEventListener('shopify:section:load', e => { arm(e.target); e.target.querySelectorAll('.blko-lt4-ledge').forEach(round); });
})();
