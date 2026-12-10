// Selection and URL follow product-detail-37. Shared storefront owns cart submission.
// "05 Medium cool" reads as "05: Medium, cool"; other titles stay as they are.
const shadeLabel = title => {
  const parts = String(title).split(' ');
  if (parts.length < 3 || !/^\d+$/.test(parts[0])) return title;
  return parts[0] + ': ' + parts.slice(1, -1).join(' ') + ', ' + parts.at(-1);
};
if (!customElements.get('blko-vm-product')) {
  customElements.define('blko-vm-product', class extends HTMLElement {
    connectedCallback() {
      this.events?.abort();
      this.events = new AbortController();
      const options = { signal: this.events.signal };
      this.variants = JSON.parse(this.querySelector('[data-vm-variants]').textContent);
      this.form = this.querySelector('form[data-vm-cart-add]');
      this.input = this.form.elements.namedItem('id');
      this.add = this.querySelector('[data-vm-add]');
      this.sticky = this.querySelector('[data-vm-sticky]');
      this.stickyAdd = this.querySelector('[data-vm-sticky-add]');
      this.chips = [...this.querySelectorAll('[data-shade]')];
      this.plan = this.querySelector('[name="selling_plan"]');
      this.pair = this.querySelector('[data-vm-pair]');
      this.pairButton = this.querySelector('[data-vm-pair-add]');
      this.store = this.closest('blko-vm-store');
      if (this.pair && this.store?.add) {
        this.pair.hidden = false;
        this.pairButton.addEventListener('click', () => this.addPair(), options);
      }
      if (this.chips.length > 1) {
        this.querySelector('[data-vm-native]').hidden = true;
        this.querySelector('[data-vm-picker]').hidden = false;
        const filters = this.querySelector('[data-vm-filters]');
        filters.querySelectorAll('[data-vm-depth]').forEach(button => {
          const depth = button.dataset.vmDepth;
          button.hidden = depth !== 'all' && !this.chips.some(chip => chip.dataset.depth === depth);
        });
        filters.hidden = !this.chips.some(chip => chip.dataset.depth);
      }
      const ranges = this.querySelector('[data-vm-ranges]');
      if (ranges) {
        this.querySelector('[data-vm-native]').hidden = true;
        ranges.hidden = false;
        ranges.addEventListener('change', event => this.select(event.target.value), options);
      }
      const optionBox = this.querySelector('[data-vm-options]');
      if (optionBox && this.input.tagName === 'SELECT') {
        // One picker per option (Color, Size...). Each variant option carries its option values; the id select stays the source of truth.
        this.optionSelects = [...optionBox.querySelectorAll('[data-vm-option]')];
        this.optionMap = [...this.input.options].map(option => ({ id: option.value, values: JSON.parse(option.dataset.options || '[]') }));
        this.querySelector('[data-vm-native]').hidden = true;
        optionBox.hidden = false;
        optionBox.addEventListener('change', event => {
          const changed = Number(event.target.dataset.vmOption);
          const wanted = this.optionSelects.map(select => select.value);
          const same = entry => entry.values.every((value, index) => value === wanted[index]);
          const available = entry => this.variants.find(item => item.id === entry.id)?.available;
          const match = this.optionMap.find(same)
            || this.optionMap.find(entry => entry.values[changed] === wanted[changed] && available(entry))
            || this.optionMap.find(entry => entry.values[changed] === wanted[changed]);
          if (match) this.select(match.id);
        }, options);
      }
      this.addEventListener('blko:shade', event => this.select(event.detail.variantId), options);
      this.input.addEventListener('change', () => this.select(this.input.value), options);
      this.plan?.addEventListener('change', () => {
        const planRadio = this.querySelector('[data-vm-purchase-plan]');
        if (planRadio && this.plan.value) planRadio.checked = true;
        this.select(this.input.value, false);
      }, options);
      this.querySelector('[data-vm-purchase]')?.addEventListener('change', event => {
        if (!event.target.matches('[data-vm-purchase-once], [data-vm-purchase-plan]')) return;
        if (event.target.value === 'once') this.plan.value = '';
        else if (!this.plan.value) this.plan.selectedIndex = [...this.plan.options].findIndex(option => option.value && !option.disabled);
        this.select(this.input.value, false);
      }, options);
      this.addEventListener('click', event => {
        const filter = event.target.closest('[data-vm-depth]');
        if (filter) this.filter(filter.dataset.vmDepth);
      }, options);
      this.form.addEventListener('submit', event => {
        if (this.add.disabled || this.form.hasAttribute('aria-busy')) event.preventDefault();
      }, options);
      // Shown once the Add button has scrolled above the screen. The observer covers normal scrolling; the scroll check
      // covers jumps (anchor links, a phone that starts with the button below the fold) where it never crosses the screen.
      const showSticky = () => {
        const shown = this.add.getBoundingClientRect().bottom < 0;
        if (this.sticky.dataset.shown === String(shown)) return;
        this.sticky.dataset.shown = String(shown);
        this.sticky.inert = !shown;
      };
      let stickyFrame = 0;
      addEventListener('scroll', () => { if (!stickyFrame) stickyFrame = requestAnimationFrame(() => { stickyFrame = 0; showSticky(); }); }, { ...options, passive: true });
      this.addObserver = new IntersectionObserver(showSticky);
      this.sticky.inert = true;
      this.setupGallery(options);
      this.addObserver.observe(this.add);
      this.busyObserver = new MutationObserver(() => {
        const busy = this.form.hasAttribute('aria-busy');
        this.stickyAdd.setAttribute('aria-disabled', String(busy));
        if (!busy) this.select(this.input.value, false);
      });
      this.busyObserver.observe(this.form, { attributes: true, attributeFilter: ['aria-busy'] });
      this.statusObserver = new MutationObserver(() => {
        if (this.status.dataset.state === 'success') this.stickyAdd.textContent = this.stickyAdd.dataset.added;
      });
      this.status = this.querySelector('[data-cart-status]');
      this.statusObserver.observe(this.status, { childList: true, attributes: true });
      this.select(this.input.value, false);
      this.remember();
    }

    disconnectedCallback() {
      this.events?.abort();
      this.addObserver?.disconnect();
      this.busyObserver?.disconnect();
      this.thumbObserver?.disconnect();
      this.statusObserver?.disconnect();
    }

    async addPair() {
      const button = this.pairButton;
      if (button.disabled || this.pair.hasAttribute('aria-busy')) return;
      const status = this.querySelector('[data-vm-pair-status]');
      this.pair.setAttribute('aria-busy', 'true');
      button.setAttribute('aria-disabled', 'true');
      status.textContent = '';
      try {
        const items = [{ id: this.input.value, quantity: 1 }, { id: button.dataset.companion, quantity: 1 }];
        if (this.plan?.value) items[0].selling_plan = this.plan.value;
        await this.store.add({ items }, { trigger: button, open: true });
        status.textContent = 'Both items added.';
        status.dataset.state = 'success';
      } catch (error) {
        status.textContent = error.customerMessage || 'Couldn’t add both items. Please try again.';
        delete status.dataset.state;
      } finally {
        this.pair.removeAttribute('aria-busy');
        button.removeAttribute('aria-disabled');
      }
    }

    filter(depth) {
      this.querySelectorAll('[data-vm-depth]').forEach(button => {
        button.setAttribute('aria-pressed', String(depth === button.dataset.vmDepth));
      });
      this.chips.forEach(chip => {
        chip.hidden = depth !== 'all' && chip.dataset.depth !== depth;
        chip.tabIndex = -1;
      });
      const visible = this.chips.filter(chip => !chip.hidden);
      const current = visible.find(chip => chip.getAttribute('aria-checked') === 'true') || visible[0];
      if (current) current.tabIndex = 0;
    }

    select(id, updateUrl = true) {
      const variant = this.variants.find(item => item.id === id);
      if (!variant) return;
      this.input.value = id;
      const picked = this.optionMap?.find(entry => entry.id === id);
      if (picked) this.optionSelects.forEach((select, index) => { if (picked.values[index] != null) select.value = picked.values[index]; });
      const chip = this.chips.find(item => item.dataset.variant === id);
      const name = this.input.type === 'hidden' ? this.dataset.title : shadeLabel(variant.title);
      const choice = this.querySelector('[data-vm-choice]');
      if (choice) choice.textContent = name;
      this.querySelector('[data-vm-sticky-label]').textContent = name;
      const paint = chip?.firstElementChild.style.getPropertyValue('--blko-vm-swatch');
      const stickyChip = this.querySelector('[data-vm-sticky-chip]');
      stickyChip.hidden = !paint;
      if (paint) stickyChip.style.setProperty('--blko-vm-swatch', paint);
      const undertone = this.querySelector('[data-vm-undertone]');
      if (undertone) {
        const parts = String(variant.title).split(' ');
        const tone = parts.length > 2 && /^\d+$/.test(parts[0]) ? parts.at(-1).toLowerCase() : '';
        undertone.hidden = !tone;
        undertone.textContent = tone ? tone[0].toUpperCase() + tone.slice(1) + ' undertone' : '';
      }
      const points = this.querySelector('[data-vm-points]');
      if (points) points.querySelector('[data-vm-points-value]').textContent = Math.floor(variant.cents * Number(points.dataset.rate) / 100);
      const heart = this.querySelector('blko-vm-wish-heart');
      if (heart && heart.dataset.variant !== id) heart.dataset.variant = id;

      this.updateImage('[data-vm-main-image]', variant.image, this.dataset.title + (chip ? ', ' + name : ''));
      this.updateImage('[data-vm-skin-image]', variant.skin, this.dataset.title + ' on skin');
      this.updateImage('[data-vm-swatch-image]', variant.swatches, this.dataset.title + ' shade range');
      this.querySelector('[data-vm-stock]').textContent = variant.available ? 'In stock' : 'Sold out';
      const sku = this.querySelector('[data-vm-sku]');
      if (sku) { sku.textContent = variant.sku || ''; sku.parentElement.hidden = !variant.sku; }
      const dot = this.querySelector('.blko-vm-product-dot');
      if (dot) dot.dataset.available = String(variant.available);
      const dispatch = this.querySelector('[data-vm-dispatch]');
      if (dispatch) dispatch.hidden = !variant.available;
      const contact = this.querySelector('[data-vm-notify]');
      contact.hidden = variant.available;
      const message = contact.querySelector('[data-vm-notify-body]');
      if (message) message.value = 'Restock request for ' + this.dataset.title + ' — ' + name + ' (' + id + ')';
      const link = contact.querySelector('[data-vm-notify-link]');
      if (link) {
        const url = new URL(link.getAttribute('href'), location.href);
        url.searchParams.set('variant', id);
        link.href = url;
      }
      let validPlan = true;
      let activePlan;
      if (this.plan) {
        for (const option of this.plan.options) {
          option.disabled = !!option.value && !variant.plans.some(plan => plan.id === option.value);
        }
        if (!this.plan.selectedOptions.length || this.plan.selectedOptions[0].disabled) {
          this.plan.selectedIndex = [...this.plan.options].findIndex(option => !option.disabled);
        }
        validPlan = this.plan.selectedIndex >= 0;
        activePlan = variant.plans.find(plan => plan.id === this.plan.value);
        const oncePrice = this.querySelector('[data-vm-once-price]');
        if (oncePrice) oncePrice.textContent = variant.plain;
        const planPrice = this.querySelector('[data-vm-plan-price]');
        const shownPlan = activePlan || variant.plans[0];
        if (planPrice) planPrice.textContent = shownPlan?.plain || '';
        const once = this.querySelector('[data-vm-purchase-once]');
        if (once && !this.plan.value) once.checked = true;
      }
      this.querySelector('[data-vm-price]').innerHTML = activePlan?.price ?? variant.price;
      for (const button of [this.add, this.stickyAdd]) {
        button.textContent = variant.available && !validPlan ? 'Unavailable' : (activePlan?.label ?? variant.label);
        button.disabled = !variant.available || !validPlan;
      }
      if (this.pairButton) this.pairButton.disabled = !variant.available || !validPlan;
      const terms = this.querySelector('[data-vm-terms-variant]');
      if (terms && terms.value !== id) {
        terms.value = id;
        terms.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (updateUrl) {
        const url = new URL(location.href);
        url.searchParams.set('variant', id);
        history.replaceState(history.state, '', url);
      }
    }

    setupGallery(options) {
      this.gallery = this.querySelector('[data-vm-gallery]');
      this.zoom = this.querySelector('[data-vm-lightbox]');
      if (!this.gallery) return;
      const figures = () => [...this.gallery.querySelectorAll('.blko-vm-product-image img')];
      const thumbs = this.querySelector('[data-vm-thumbs]');
      const thumbsWrap = this.querySelector('[data-vm-thumbs-wrap]');
      const galleryCount = this.querySelector('[data-vm-gallery-count]');
      const steps = [...this.querySelectorAll('[data-vm-gallery-step]')];
      const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      this.galleryIndex = 0;
      const goTo = index => {
        const images = figures();
        const target = Math.max(0, Math.min(images.length - 1, index));
        const figure = images[target].closest('figure');
        this.gallery.scrollTo({ left: figure.offsetLeft - this.gallery.firstElementChild.offsetLeft, behavior: reduce() });
      };
      const mark = index => {
        const images = figures();
        this.galleryIndex = index;
        thumbs.querySelectorAll('button').forEach((button, i) => i === index ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current'));
        const active = thumbs.querySelectorAll('button')[index];
        if (active) {
          const top = active.offsetTop - thumbs.offsetTop, left = active.offsetLeft - thumbs.offsetLeft;
          if (top < thumbs.scrollTop || top + active.offsetHeight > thumbs.scrollTop + thumbs.clientHeight) thumbs.scrollTop = top;
          if (left < thumbs.scrollLeft || left + active.offsetWidth > thumbs.scrollLeft + thumbs.clientWidth) thumbs.scrollLeft = left;
        }
        if (galleryCount) galleryCount.textContent = images.length > 1 ? (index + 1) + ' / ' + images.length : '';
        steps.forEach(step => { step.disabled = Number(step.dataset.vmGalleryStep) < 0 ? index === 0 : index === images.length - 1; });
      };
      steps.forEach(step => {
        step.hidden = figures().length < 2;
        step.addEventListener('click', () => goTo(this.galleryIndex + Number(step.dataset.vmGalleryStep)), options);
      });
      this.querySelectorAll('[data-vm-thumbs-step]').forEach(step => step.addEventListener('click', () => {
        const vertical = getComputedStyle(thumbs).flexDirection === 'column';
        const amount = Number(step.dataset.vmThumbsStep) * (vertical ? thumbs.clientHeight : thumbs.clientWidth) * .8;
        thumbs.scrollBy({ top: vertical ? amount : 0, left: vertical ? 0 : amount, behavior: reduce() });
      }, options));
      const build = () => {
        const images = figures();
        thumbs.replaceChildren(...images.map((image, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.setAttribute('aria-label', 'Show image ' + (index + 1) + ' of ' + images.length);
          if (!index) button.setAttribute('aria-current', 'true');
          const thumb = document.createElement('img');
          thumb.src = image.currentSrc || image.src;
          thumb.alt = '';
          thumb.loading = 'lazy';
          button.append(thumb);
          button.addEventListener('click', () => goTo(index));
          return button;
        }));
        thumbsWrap.hidden = images.length < 2;
      };
      build();
      mark(0);
      this.thumbObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.intersectionRatio < .6) continue;
          mark(figures().indexOf(entry.target.querySelector('img')));
        }
      }, { root: this.gallery, threshold: [.6] });
      this.gallery.querySelectorAll('.blko-vm-product-image').forEach(figure => this.thumbObserver.observe(figure));
      if (!this.zoom?.showModal) return;
      const image = this.zoom.querySelector('[data-vm-zoom-image]');
      const count = this.zoom.querySelector('[data-vm-zoom-count]');
      let current = 0;
      const show = index => {
        const images = figures();
        current = (index + images.length) % images.length;
        const source = images[current];
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
        count.textContent = (current + 1) + ' of ' + images.length;
      };
      this.gallery.addEventListener('click', event => {
        const target = event.target.closest('.blko-vm-product-image img');
        if (!target) return;
        this.zoomTrigger = target;
        show(figures().indexOf(target));
        this.zoom.showModal();
      }, options);
      this.gallery.addEventListener('keydown', event => {
        if (event.key !== 'Enter' || event.target !== this.gallery) return;
        this.zoomTrigger = this.gallery;
        show(0);
        this.zoom.showModal();
      }, options);
      this.zoom.addEventListener('click', event => {
        const step = event.target.closest('[data-vm-zoom-step]');
        if (step) return show(current + Number(step.dataset.vmZoomStep));
        if (event.target === this.zoom || event.target.closest('[data-vm-zoom-close]')) this.zoom.close();
      }, options);
      this.zoom.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight') show(current + 1);
        if (event.key === 'ArrowLeft') show(current - 1);
      }, options);
      this.zoom.addEventListener('close', () => this.zoomTrigger?.focus?.(), options);
    }

    updateImage(selector, src, alt) {
      const image = this.querySelector(selector);
      if (!image || !src || image.getAttribute('src') === src) return;
      image.src = src;
      image.alt = alt;
      const index = [...(this.gallery?.querySelectorAll('.blko-vm-product-image img') || [])].indexOf(image);
      const thumb = this.querySelectorAll('[data-vm-thumbs] img')[index];
      if (thumb) thumb.src = src;
      image.classList.remove('blko-vm-product-changing');
      requestAnimationFrame(() => image.classList.add('blko-vm-product-changing'));
    }

    remember() {
      try {
        const key = 'blko-vm-recent-products';
        const { handle, title, url, image } = this.dataset;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([{ handle, title, url, image }, ...existing.filter(item => item.handle !== handle)].slice(0, 8)));
      } catch {}
    }
  });
}
