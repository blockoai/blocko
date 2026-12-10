const categories = ['preferences', 'analytics', 'marketing', 'sale_of_data'];
const appSelectors = '#shopify-pc__banner, #shopify-pc__prefs, [data-cookie-consent-app], #onetrust-banner-sdk, #CybotCookiebotDialog, [id^="avada-cookie"], [id^="avada-gdpr"], .cky-consent-container, #pandectes-banner';

function loadPrivacy() {
  const shopify = window.Shopify;
  if (shopify?.customerPrivacy) return Promise.resolve(shopify.customerPrivacy);
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve(null), 5000);
    try {
      if (!shopify?.loadFeatures) {
        clearTimeout(timer);
        resolve(null);
        return;
      }
      shopify.loadFeatures([{ name: 'consent-tracking-api', version: '0.1' }], error => {
        clearTimeout(timer);
        resolve(error ? null : shopify.customerPrivacy);
      });
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

class VelmaeCookie extends HTMLElement {
  connectedCallback() {
    this.listeners?.abort();
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const panel = this.querySelector('aside');
    const error = this.querySelector('[role="alert"]');
    const heading = panel.querySelector('h2');
    let privacy;
    let trigger;
    let saving = false;

    const hasApp = () => {
      if (document.querySelector(appSelectors)) return true;
      try {
        return Boolean(this.dataset.privacyApp && document.querySelector(this.dataset.privacyApp));
      } catch {
        return false;
      }
    };
    const canOpen = () => privacy && !hasApp();
    const syncTriggers = () => {
      document.querySelectorAll('button[data-vm-cookie-trigger]').forEach(button => {
        button.hidden = !canOpen();
      });
    };
    const open = from => {
      trigger = from;
      const consent = privacy?.currentVisitorConsent?.() ?? {};
      categories.forEach(name => {
        panel.querySelector(`input[name="${name}"]`).checked = consent[name] === 'yes';
      });
      error.hidden = true;
      panel.hidden = false;
      if (trigger) heading.focus();
    };

    document.addEventListener('click', event => {
      const link = event.target.closest('[data-vm-cookie-trigger]');
      if (!link || !canOpen() || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(link);
    }, { signal });
    document.addEventListener('shopify:section:load', syncTriggers, { signal });
    document.addEventListener('shopify:section:select', event => {
      if (event.target.contains(this)) open();
    }, { signal });
    document.addEventListener('shopify:section:deselect', event => {
      if (event.target.contains(this)) panel.hidden = true;
    }, { signal });
    document.addEventListener('visitorConsentCollected', () => {
      if (!saving) panel.hidden = true;
    }, { signal });

    panel.addEventListener('click', async event => {
      const button = event.target.closest('button[data-vm-cookie-choice]');
      if (!button || saving) return;
      if (window.Shopify?.designMode) {
        panel.hidden = true;
        return;
      }

      const choice = button.dataset.vmCookieChoice;
      const consent = Object.fromEntries(categories.map(name => [
        name,
        choice === 'all' || (choice === 'custom' && panel.querySelector(`input[name="${name}"]`).checked)
      ]));
      const buttons = [...panel.querySelectorAll('button')];
      saving = true;
      buttons.forEach(control => { control.disabled = true; });
      error.hidden = true;
      try {
        if (!canOpen()) throw new Error('Privacy API unavailable');
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Consent request timed out')), 8000);
          try {
            privacy.setTrackingConsent(consent, result => {
              clearTimeout(timeout);
              if (result?.error) reject(new Error('Consent request failed'));
              else resolve();
            });
          } catch (failure) {
            clearTimeout(timeout);
            reject(failure);
          }
        });
        if (!signal.aborted) {
          panel.hidden = true;
          trigger?.focus();
        }
      } catch {
        if (!signal.aborted) error.hidden = false;
      } finally {
        saving = false;
        buttons.forEach(control => { control.disabled = false; });
      }
    }, { signal });

    loadPrivacy().then(api => {
      if (signal.aborted || !api) return;
      privacy = api;
      syncTriggers();
      if (window.Shopify?.designMode) return;
      if (canOpen() && api.shouldShowBanner?.()) open();
      const observer = new MutationObserver(() => {
        if (!hasApp()) return;
        panel.hidden = true;
        syncTriggers();
        observer.disconnect();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const timer = setTimeout(() => observer.disconnect(), 15000);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        observer.disconnect();
      }, { once: true });
    });
  }

  disconnectedCallback() {
    this.listeners?.abort();
    document.querySelectorAll('button[data-vm-cookie-trigger]').forEach(button => { button.hidden = true; });
  }
}

if (!customElements.get('blko-vm-cookie')) customElements.define('blko-vm-cookie', VelmaeCookie);
