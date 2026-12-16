/* <blko-lt4-cookies>: asks once through Shopify's Customer Privacy API. No API, or another banner on the page: it stays away. */
customElements.get('blko-lt4-cookies') || customElements.define('blko-lt4-cookies', class extends HTMLElement {
  connectedCallback() {
    const box = this.querySelector('section'), say = this.querySelector('[role=alert]'), off = this.off = new AbortController(), o = { signal: off.signal }; let api, from;
    const other = () => document.querySelector('#shopify-pc__banner,[data-cookie-consent-app],#onetrust-banner-sdk,#CybotCookiebotDialog,.cky-consent-container,#pandectes-banner');
    const links = () => document.querySelectorAll('[data-lt4-cookies]').forEach(b => { b.hidden = !api || !!other(); });
    const show = t => { from = t; const was = api.currentVisitorConsent?.() || {}; box.querySelectorAll('input').forEach(i => { i.checked = was[i.name] === 'yes'; }); say.textContent = ''; box.hidden = false; if (t) box.querySelector('h2').focus(); };
    document.addEventListener('click', e => { const t = e.target.closest('[data-lt4-cookies]'); if (t && api) show(t); }, o);
    document.addEventListener('visitorConsentCollected', () => { box.hidden = true; }, o);
    document.addEventListener('shopify:section:select', e => { if (e.target.contains(this)) box.hidden = false; }, o);
    document.addEventListener('shopify:section:deselect', e => { if (e.target.contains(this)) box.hidden = true; }, o);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-choice]'); if (!b) return; if (!api) { box.hidden = true; return; }
      const pick = Object.fromEntries([...box.querySelectorAll('input')].map(i => [i.name, b.dataset.choice === 'all' || b.dataset.choice === 'custom' && i.checked]));
      box.setAttribute('aria-busy', 'true'); say.textContent = ''; const fail = () => { clearTimeout(late); box.removeAttribute('aria-busy'); box.hidden = false; say.textContent = say.dataset.error; }, late = setTimeout(fail, 8000);
      try { api.setTrackingConsent(pick, r => { if (r?.error) return fail(); clearTimeout(late); box.removeAttribute('aria-busy'); box.hidden = true; from?.focus(); }); } catch { fail(); }
    }, o);
    const ready = () => { api = window.Shopify?.customerPrivacy; if (!api || off.signal.aborted) return; links(); if (!window.Shopify.designMode && !other() && api.shouldShowBanner?.()) show(); };
    if (window.Shopify?.customerPrivacy) ready(); else try { window.Shopify?.loadFeatures?.([{ name: 'consent-tracking-api', version: '0.1' }], e => { if (!e) ready(); }); } catch {}
    const watch = new MutationObserver(() => { if (other()) { box.hidden = true; links(); watch.disconnect(); } }); watch.observe(document.body, { childList: true }); off.signal.addEventListener('abort', () => watch.disconnect());
  }
  disconnectedCallback() { this.off?.abort(); }
});
