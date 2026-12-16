const cartHeaders = { Accept: 'application/json' };
let mutation = Promise.resolve();

if (!customElements.get('blko-ln-bag')) {
  customElements.define('blko-ln-bag', class extends HTMLElement {
    #listeners;
    #refresh;
    #busy = false;
    #stale = false;
    #held;
    #waiting = [];

    connectedCallback() {
      if (this.#listeners) return;
      this.#listeners = new AbortController();
      const options = { signal: this.#listeners.signal };
      this.#enhance();
      this.addEventListener('click', this.#click, options);
      // The list is never swapped under a pressed finger: the tap would be lost with the old button.
      this.addEventListener('pointerdown', () => {
        this.#held = new Promise(resolve => {
          const up = () => setTimeout(resolve, 60);
          setTimeout(resolve, 5000);
          window.addEventListener('pointerup', up, { once: true });
          window.addEventListener('pointercancel', up, { once: true });
        });
      }, options);
      this.addEventListener('change', this.#change, options);
      this.querySelector('dialog')?.addEventListener('close', () => {
        this.#status('');
        this.removeAttribute('data-ln-settled');
      }, options);
      this.addEventListener('submit', this.#submit, options);
      document.addEventListener('blko:cart:updated', this.#updated, options);
      // The first piece just went in: never show "empty" while the list is on its way.
      document.addEventListener('blko:cart:add', () => {
        if (this.#busy || this.querySelector('[data-bag-content] [data-bag-line]')) return;
        this.setAttribute('data-bag-wait', '');
        this.#status('Updating your bag…');
      }, options);
      if (this.dataset.bagMode === 'page') this.#initialCart(options.signal);
    }

    disconnectedCallback() {
      this.#listeners?.abort();
      this.#listeners = undefined;
      this.#refresh?.abort();
    }

    get #active() {
      return this.dataset.bagMode === 'page' || this.querySelector('dialog')?.open;
    }

    async #initialCart(signal) {
      try {
        const response = await fetch(this.dataset.root + 'cart.js', { headers: cartHeaders, signal });
        if (response.ok && !signal.aborted && !this.#busy) {
          const cart = await response.json();
          if (!signal.aborted && !this.#busy) this.#updated({ detail: cart });
        }
      } catch {
        // The native bag remains available.
      }
    }

    #enhance() {
      this.dataset.bagReady = '';
      this.querySelectorAll('[data-bag-action][hidden], [data-bag-js][hidden]').forEach(node => { node.hidden = false; });
    }

    #status(message, error = false) {
      const status = this.querySelector('[data-bag-status]');
      status.textContent = message;
      status.dataset.error = String(error);
    }

    async #post(endpoint, body) {
      const ask = () => fetch(this.dataset.root + 'cart/' + endpoint + '.js', {
        method: 'POST',
        headers: { ...cartHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      // Setting a line to a number is safe to send again, adding is not.
      const safe = endpoint === 'change';
      let again = false;
      let response = await ask().catch(error => { if (!safe) throw error; });
      if (safe && (!response || response.status === 429 || response.status >= 500)) {
        again = true;
        await new Promise(resolve => setTimeout(resolve, 600));
        response = await ask();
      }
      const result = await response.json().catch(() => ({}));
      // The first try did go through after all: the line is gone already.
      if (again && body.quantity === 0 && response.status >= 400 && response.status < 500 && response.status !== 429) return result;
      if (!response.ok) throw new Error(result.description || result.message || 'Your bag could not be updated.');
      return result;
    }

    async #cart() {
      const ask = () => fetch(this.dataset.root + 'cart.js', { headers: cartHeaders, cache: 'no-store' }).catch(() => null);
      let response = await ask();
      if (!response?.ok) {
        await new Promise(resolve => setTimeout(resolve, 600));
        response = await ask();
      }
      if (!response?.ok) throw new Error('Your bag could not be refreshed.');
      return response.json();
    }

    #publish(cart) {
      document.dispatchEvent(new CustomEvent('blko:cart:updated', { detail: { ...cart, source: this } }));
    }

    #updated = ({ detail }) => {
      if (!this.#active || this.#busy || detail?.source === this) return;
      this.#stale = true;
      this.#render(detail).catch(error => { if (error.name !== 'AbortError') this.#status(error.message, true); });
    };

    async #render(cart, focus, owned = false) {
      this.#refresh?.abort();
      const controller = new AbortController();
      this.#refresh = controller;
      const url = new URL(location.href);
      url.searchParams.set('sections', this.dataset.section);
      // No Accept: application/json here. On /cart or a product URL Shopify then answers with the cart or product JSON instead of the rendered sections.
      let response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      // A busy store answers 429 or 5xx for a moment: wait, then ask once or twice more.
      for (const wait of [1200, 3000]) {
        if (response.ok || (response.status !== 429 && response.status < 500)) break;
        await new Promise(resolve => setTimeout(resolve, wait));
        if (controller.signal.aborted) return false;
        response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      }
      if (!response.ok) throw new Error('Your bag could not be refreshed. Reload this page to try again.');
      const sections = await response.json();
      const fragment = new DOMParser().parseFromString(sections[this.dataset.section] || '', 'text/html');
      const content = fragment.querySelector('[data-bag-content]');
      if (!content) throw new Error('Your bag could not be refreshed. Reload this page to try again.');
      await this.#held;
      if (controller.signal.aborted || !this.isConnected || (this.#busy && !owned)) return false;
      const old = this.querySelector('[data-bag-content]');
      const active = old.contains(document.activeElement) ? document.activeElement : null;
      const focusedId = active?.id;
      if (!owned) {
        old.querySelectorAll('input:not([type="hidden"]):not([type="radio"]), select, textarea').forEach(control => {
          const replacement = control.id && content.querySelector('#' + CSS.escape(control.id));
          if (!replacement || control.closest('[data-key]')?.dataset.key !== replacement.closest('[data-key]')?.dataset.key) return;
          if (control instanceof HTMLSelectElement) {
            const defaultOption = [...control.options].find(option => option.defaultSelected) || control.options[0];
            if (control.value !== defaultOption?.value && [...replacement.options].some(option => option.value === control.value && !option.disabled)) {
              replacement.value = control.value;
            }
          } else if (control.value !== control.defaultValue) {
            replacement.value = control.value;
          }
          if (control.closest('details')?.open && replacement.closest('details')) replacement.closest('details').open = true;
        });
      }
      const app = old.querySelector('[data-app-on]');
      if (app && content.querySelector('[data-app-on]')) content.querySelector('[data-app-on]').replaceWith(app);
      if (this.querySelector('dialog')?.open) this.setAttribute('data-ln-settled', '');
      content.querySelectorAll('[data-ln-reveal]').forEach(node => node.classList.add('ln-in'));
      old.replaceWith(content);
      window.blkoLnMotion?.scan(content);
      this.#enhance();
      this.#stale = false;
      this.dataset.bagSynced = '';
      if (this.hasAttribute('data-bag-wait')) {
        this.removeAttribute('data-bag-wait');
        if (!owned) this.#status('');
      }
      if (!owned && cart?.item_count === 0) this.#status('');
      if (focus || active) {
        const target = (focus && this.querySelector(focus))
          || (focusedId && this.querySelector('#' + CSS.escape(focusedId)))
          || this.querySelector('[data-bag-status]');
        if (target.matches('[data-bag-status]')) target.tabIndex = -1;
        const disclosure = target.closest('details');
        if (disclosure) disclosure.open = true;
        target.focus({ preventScroll: true });
      }
      return true;
    }

    #run(operation, { focus = '[data-bag-status]', undo = false } = {}) {
      if (this.#busy) return;
      this.#refresh?.abort();
      this.#busy = true;
      this.setAttribute('aria-busy', 'true');
      this.#status('Updating your bag…');
      const task = mutation.then(async () => {
        let message;
        let failure;
        try {
          message = await operation();
        } catch (error) {
          failure = error;
        }
        this.#stale = true;
        const cart = await this.#cart();
        await this.#render(cart, focus, true);
        this.#publish(cart);
        if (failure) throw failure;
        this.#status(message || 'Bag updated.');
        if (undo && this.gone) {
          const back = document.createElement('button');
          back.type = 'button';
          back.dataset.bagUndo = '';
          back.textContent = 'Undo';
          this.querySelector('[data-bag-status]').append(' ', back);
        }
      });
      mutation = task.catch(() => {});
      task.catch(error => this.#status(error.message, true)).finally(() => {
        this.#busy = false;
        this.removeAttribute('aria-busy');
        this.#drain();
      });
    }

    // Taps made while the bag was still updating: done next, in order. Taps on one + or - add up.
    #drain() {
      while (this.#waiting.length && !this.#busy) {
        const { key, step } = this.#waiting.shift();
        const line = this.querySelector('[data-bag-line][data-key="' + CSS.escape(key) + '"]');
        if (!line) continue;
        if (step) this.#step(line, step);
        else this.#take(line);
      }
    }

    #step(line, step) {
      const quantity = Math.max(0, Number(line.querySelector('input[type="number"]').value) + step);
      this.#run(async () => {
        await this.#post('change', { id: line.dataset.key, quantity });
        return 'Quantity updated.';
      }, { focus: '[data-index="' + line.dataset.index + '"] input[type="number"]' });
    }

    #take(line) {
      this.#run(async () => {
        const gone = (await this.#cart()).items.find(item => item.key === line.dataset.key);
        await this.#post('change', { id: line.dataset.key, quantity: 0 });
        this.gone = gone && { id: gone.variant_id, quantity: gone.quantity, properties: gone.properties || {}, ...(gone.selling_plan_allocation ? { selling_plan: gone.selling_plan_allocation.selling_plan.id } : {}) };
        return 'Removed.';
      }, { undo: true });
    }

    async #swap(line) {
      const id = line.querySelector('[data-bag-swap]').value;
      if (line.dataset.variant === id) return 'That one is already in your bag.';
      const cart = await this.#cart();
      const original = cart.items.find(item => item.key === line.dataset.key);
      if (!original) throw new Error('This item has changed. Choose again.');
      const properties = original.properties || {};
      const item = { id, quantity: original.quantity, properties };
      if (line.dataset.sellingPlan) item.selling_plan = line.dataset.sellingPlan;
      const added = (await this.#post('add', { items: [item] })).items[0];
      try {
        const afterAdd = await this.#cart();
        const source = afterAdd.items.find(current => current.key === original.key)
          || afterAdd.items.find(current => current.variant_id === original.variant_id
            && (current.selling_plan_allocation?.selling_plan.id || null) === (original.selling_plan_allocation?.selling_plan.id || null)
            && JSON.stringify(current.properties || {}) === JSON.stringify(properties));
        if (!source || source.quantity !== original.quantity) throw new Error('Your bag changed while the size was being changed.');
        await this.#post('change', { id: source.key, quantity: 0 });
      } catch (error) {
        try {
          const afterError = await this.#cart();
          const replacement = afterError.items.find(current => current.key === added.key);
          if (replacement) await this.#post('change', { id: added.key, quantity: Math.max(0, replacement.quantity - original.quantity) });
        } catch {
          throw new Error('The change could not be completed. Check both lines in your bag.');
        }
        throw error;
      }
      return 'Changed.';
    }

    #click = event => {
      const button = event.target.closest('[data-bag-step], [data-bag-remove], [data-bag-undo], [data-bag-code-remove]');
      if (!button || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const line = button.closest('[data-bag-line]');
      if (this.#busy) {
        if (!line) return;
        const key = line.dataset.key;
        const step = Number(button.dataset.bagStep) || 0;
        const last = this.#waiting.at(-1);
        if (step && last?.key === key && last.step) last.step += step;
        else this.#waiting.push({ key, step });
        return;
      }
      if (button.hasAttribute('data-bag-remove')) {
        this.#take(line);
      } else if (button.hasAttribute('data-bag-step')) {
        this.#step(line, Number(button.dataset.bagStep));
      } else if (button.hasAttribute('data-bag-undo')) {
        this.#run(async () => { await this.#post('add', { items: [this.gone] }); return 'Back in your bag.'; });
      } else {
        this.#run(async () => {
          const codes = await this.#codes();
          await this.#post('update', { discount: codes.filter(code => code.toLowerCase() !== button.dataset.bagCodeRemove.toLowerCase()).join(',') });
          return 'Discount code removed.';
        }, { focus: '[name="code"]' });
      }
    };

    #change = event => {
      const input = event.target;
      if (input.matches('[data-bag-swap]') && !this.#busy) {
        const line = input.closest('[data-bag-line]');
        this.#run(() => this.#swap(line), { focus: '#' + CSS.escape(input.id) });
        return;
      }
      if (input.matches('[data-bag-plan]') && !this.#busy) {
        const line = input.closest('[data-bag-line]');
        const quantity = Number(line.querySelector('[name="updates[]"]').value);
        this.#run(async () => {
          await this.#post('change', { id: line.dataset.key, quantity, selling_plan: input.value || null });
          return input.value ? 'Delivery plan updated.' : 'Changed to a one-time purchase.';
        }, { focus: '[data-index="' + line.dataset.index + '"] [data-bag-plan]' });
        return;
      }
      if (!input.matches('input[name="updates[]"][type="number"]') || this.#busy || !input.reportValidity()) return;
      const line = input.closest('[data-bag-line]');
      if (input.value === input.defaultValue) return;
      this.#run(async () => {
        await this.#post('change', { id: line.dataset.key, quantity: Number(input.value) });
        return 'Quantity updated.';
      }, { focus: '#' + CSS.escape(input.id) });
    };

    async #codes() {
      return ((await this.#cart()).discount_codes || []).filter(code => code.applicable).map(code => code.code);
    }

    #submit = event => {
      const form = event.target;
      const action = form.dataset.bagAction;
      if (!action || event.defaultPrevented) return;
      const checkout = event.submitter?.name === 'checkout';
      if (checkout && !this.#busy && !this.#stale) return;
      event.preventDefault();
      if (this.#busy) return;
      if (checkout) {
        this.#run(async () => 'Please review your updated bag before checking out.');
        return;
      }
      const data = new FormData(form);
      if (action === 'quantities') {
        if (event.submitter?.name === 'save-note') {
          this.#run(async () => {
            await this.#post('update', { note: data.get('note') });
            return 'Order note saved.';
          }, { focus: '[name="note"]' });
          return;
        }
        const updates = Object.fromEntries([...form.querySelectorAll('[data-bag-line]')].map(line => [
          line.dataset.key, Number(line.querySelector('[name="updates[]"]').value)
        ]));
        this.#run(async () => {
          const note = data.get('note');
          await this.#post('update', note === null ? { updates } : { updates, note });
          return 'Quantities updated.';
        });
      } else if (action === 'pairing') {
        const size = form.querySelector('select[name="id"]');
        if (size && !size.value) return window.blkoLnAskFor?.(size, size.dataset.ask);
        this.#run(async () => {
          await this.#post('add', { items: [{ id: data.get('id'), quantity: 1 }] });
          return 'Added to your bag.';
        });
      } else if (action === 'code') {
        const code = data.get('code').trim();
        if (!code || code.includes(',')) return this.#status('Enter one discount code.', true);
        this.#run(async () => {
          const codes = (await this.#codes()).filter(existing => existing.toLowerCase() !== code.toLowerCase());
          const cart = await this.#post('update', { discount: [...codes, code].join(',') });
          if (!cart.discount_codes?.some(result => result.applicable && result.code.toLowerCase() === code.toLowerCase())) {
            throw new Error('This code does not apply to your bag.');
          }
          return 'Discount code applied.';
        }, { focus: '[name="code"]' });
      }
    };
  });
}

// Count tick: when a bag count changes, the digit rises softly into place (CSS in blko-ln-cart.css).
if (!window.blkoLnCountTick) {
  window.blkoLnCountTick = true;
  const seen = new WeakMap();
  const remember = () => document.querySelectorAll('[data-cart-count]').forEach(node => seen.set(node, node.textContent.trim()));
  const tick = () => requestAnimationFrame(() => {
    document.querySelectorAll('[data-cart-count]').forEach(node => {
      const value = node.textContent.trim();
      if (seen.has(node) && seen.get(node) !== value) {
        node.classList.remove('blko-ln-count-tick');
        void node.offsetWidth;
        node.classList.add('blko-ln-count-tick');
      }
      seen.set(node, value);
    });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', remember, { once: true });
  else remember();
  document.addEventListener('blko:cart:updated', tick);
}
