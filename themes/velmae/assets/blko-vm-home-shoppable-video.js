if (!customElements.get('blko-vm-home-shoppable-video')) {
  customElements.define('blko-vm-home-shoppable-video', class extends HTMLElement {
    #abort;
    #observer;
    #reduced = matchMedia('(prefers-reduced-motion: reduce)');
    #phone = matchMedia('(max-width: 749px)');
    #manualPause = new WeakSet();
    #manualPlay = new WeakSet();
    #pending = new WeakSet();
    #frame;
    #track;
    #cards = [];
    #timers = [];
    #drag;
    #swiped = false;

    connectedCallback() {
      if (this.#abort) return;
      this.#track = this.querySelector('[data-video-track]');
      if (!this.#track) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.#cards = [...this.#track.querySelectorAll('[data-clip]')];
      if (!this.#cards.some(card => card.hasAttribute('data-active'))) this.#cards[0]?.setAttribute('data-active', '');
      this.querySelectorAll('[data-video-controls], [data-video-add]').forEach(node => { node.hidden = false; });
      if (this.#cards.length > 1) {
        this.querySelectorAll('[data-clip-nav], [data-clip-select]').forEach(node => { node.hidden = false; });
        // First placement without animation, then the coverflow takes over.
        this.toggleAttribute('data-flow-still', true);
        this.toggleAttribute('data-flow', true);
        this.#place(this.#activeIndex, 0);
        requestAnimationFrame(() => requestAnimationFrame(() => this.removeAttribute('data-flow-still')));
        this.#track.addEventListener('pointerdown', this.#dragStart, { signal });
        this.#track.addEventListener('pointermove', this.#dragMove, { signal });
        this.#track.addEventListener('pointerup', this.#dragEnd, { signal });
        this.#track.addEventListener('pointercancel', this.#dragEnd, { signal });
        this.#track.addEventListener('click', this.#afterSwipe, { capture: true, signal });
      }
      window.addEventListener('scroll', this.#schedule, { passive: true, signal });
      window.addEventListener('resize', this.#schedule, { passive: true, signal });
      document.addEventListener('visibilitychange', this.#schedule, { signal });
      this.#reduced.addEventListener('change', this.#schedule, { signal });
      this.#phone.addEventListener('change', this.#schedule, { signal });
      this.addEventListener('click', this.#click, { signal });
      this.addEventListener('keydown', this.#key, { signal });
      this.addEventListener('blko:shade', this.#shade, { signal });
      this.addEventListener('play', this.#syncPlayback, { capture: true, signal });
      this.addEventListener('pause', this.#syncPlayback, { capture: true, signal });
      this.addEventListener('shopify:block:select', this.#editorSelect, { signal });
      this.#observer = new IntersectionObserver(this.#schedule, { threshold: [0, .25, .5, 1] });
      this.#observer.observe(this);
      this.#schedule();
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = undefined;
      this.#observer?.disconnect();
      cancelAnimationFrame(this.#frame);
      this.#timers.forEach(clearTimeout);
      this.#timers = [];
      this.querySelectorAll('video').forEach(video => video.pause());
    }

    #schedule = () => {
      cancelAnimationFrame(this.#frame);
      this.#frame = requestAnimationFrame(this.#update);
    };

    get #activeIndex() {
      return Math.max(0, this.#cards.findIndex(card => card.hasAttribute('data-active')));
    }

    // Only the centre clip plays. Never with reduced motion or in a hidden tab,
    // unless the shopper pressed play.
    #update = () => {
      this.#cards.forEach(card => {
        const video = card.querySelector('video');
        if (!video) return;
        const rect = card.querySelector('.blko-vm-home-shoppable-video-media').getBoundingClientRect();
        const visibleWidth = Math.min(innerWidth, rect.right) - Math.max(0, rect.left);
        const visibleHeight = Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top);
        const inView = visibleWidth >= rect.width * .6 && visibleHeight >= rect.height * .5;
        const active = card.hasAttribute('data-active');
        const auto = active && inView && !document.hidden && !this.#reduced.matches;
        if (this.#manualPause.has(video) || (!auto && !(active && inView && this.#manualPlay.has(video)))) video.pause();
        else if (video.paused) video.play().catch(() => {});
      });
    };

    // Announces only when the active clip changes, so a swipe across the rail is read once per clip, not per frame.
    #mark(index) {
      if (index === this.#activeIndex && this.#cards[index]?.hasAttribute('data-active')) return;
      this.#cards.forEach((card, position) => card.toggleAttribute('data-active', position === index));
      const live = this.querySelector('[data-clip-live]');
      const template = this.dataset.labelShowing || 'Showing [title], clip [index] of [count]';
      if (live) live.textContent = template.replace('[title]', this.#cards[index].dataset.clipTitle || '').replace('[index]', index + 1).replace('[count]', this.#cards.length);
    }

    // Coverflow positions: each clip gets an offset from the centre (-2…2). With four clips one waits hidden on the right.
    // dir is the way the row travels (-1 = left, for Next). A clip that wraps round from one end to the other first slides
    // out in the travel direction, then jumps unseen and slides in from the side it enters on, so nothing crosses the stage.
    #place(index, dir) {
      const count = this.#cards.length;
      const low = -Math.floor((count - 1) / 2);
      const duration = this.#reduced.matches ? 0 : parseFloat(getComputedStyle(this).getPropertyValue('--vm-cf-dur')) || 500;
      this.#timers.forEach(clearTimeout);
      this.#timers = [];
      this.#cards.forEach((card, i) => {
        let pos = (((i - index) % count) + count) % count;
        if (pos > low + count - 1) pos -= count;
        const old = card.hasAttribute('data-pos') ? Number(card.dataset.pos) : pos;
        card.removeAttribute('data-snap');
        const settle = () => {
          card.dataset.pos = String(pos);
          card.inert = Math.abs(pos) > 1;
          const line = card.querySelector('.blko-vm-home-shoppable-video-product');
          if (line) line.inert = pos !== 0;
        };
        if (!dir || !duration || Math.abs(pos - old) <= 1) return settle();
        const clamp = value => Math.max(-2, Math.min(2, value));
        const enter = () => {
          if (Math.abs(pos) > 1) return settle();
          card.setAttribute('data-snap', '');
          card.dataset.pos = String(clamp(pos - dir));
          card.offsetWidth;
          card.removeAttribute('data-snap');
          settle();
        };
        card.inert = true;
        if (Math.abs(old) <= 1) {
          card.dataset.pos = String(clamp(old + dir));
          this.#timers.push(setTimeout(enter, duration));
        } else enter();
      });
    }

    // Make a clip the centre one: arrows, a tap on a side clip, a swipe, the keyboard or the Theme Editor.
    #show(index, { focus = false } = {}) {
      const count = this.#cards.length;
      if (count < 2) return;
      const from = this.#activeIndex;
      index = (index + count) % count;
      if (index === from) return;
      let dir = index > from ? -1 : 1;
      if (Math.abs(index - from) > count / 2) dir = -dir;
      this.#cards.forEach(card => {
        card.querySelector('video')?.pause();
        const picker = card.querySelector('[data-video-picker]');
        if (picker && !picker.hidden) {
          picker.hidden = true;
          card.querySelector('[data-video-add]')?.setAttribute('aria-expanded', 'false');
        }
      });
      this.#place(index, dir);
      this.#mark(index);
      this.#schedule();
      // Play once the clip has settled in the centre (it may start half off screen on phones).
      this.#timers.push(setTimeout(this.#schedule, this.#reduced.matches ? 0 : 540));
      if (focus) this.#cards[index].querySelector('[data-play], .blko-vm-home-shoppable-video-product-link')?.focus({ preventScroll: true });
    }

    // Swipe (touch, pen or mouse drag): the row follows the finger a little, then a flick of 40px switches clips.
    #dragStart = event => {
      if (event.button !== 0 || event.target.closest('[data-video-picker], [data-video-controls], .blko-vm-home-shoppable-video-product')) return;
      this.#drag = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
    };

    #dragMove = event => {
      const drag = this.#drag;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - drag.y))) return;
      if (!drag.moved) this.#track.setPointerCapture?.(event.pointerId);
      drag.moved = true;
      if (this.#reduced.matches) return;
      this.#track.toggleAttribute('data-dragging', true);
      this.#track.style.setProperty('--vm-cf-drag', `${Math.max(-120, Math.min(120, dx * .5))}px`);
    };

    #dragEnd = event => {
      const drag = this.#drag;
      if (!drag || drag.id !== event.pointerId) return;
      this.#drag = undefined;
      this.#track.removeAttribute('data-dragging');
      this.#track.style.removeProperty('--vm-cf-drag');
      const dx = event.clientX - drag.x;
      if (!drag.moved || event.type === 'pointercancel' || Math.abs(dx) < 40) return;
      this.#swiped = true;
      setTimeout(() => { this.#swiped = false; });
      const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      this.#show(this.#activeIndex + (dx < 0 ? 1 : -1) * rtl);
    };

    // A drag that switched clips is not also a tap on the clip under the finger.
    #afterSwipe = event => {
      if (!this.#swiped) return;
      this.#swiped = false;
      event.preventDefault();
      event.stopPropagation();
    };

    #syncPlayback = ({ target }) => {
      const toggle = target.closest('[data-clip]')?.querySelector('[data-play]');
      if (!toggle) return;
      // One state only: the label says what the button does next (no aria-pressed).
      toggle.setAttribute('aria-label', target.paused ? this.dataset.labelPlay || 'Play video' : this.dataset.labelPause || 'Pause video');
      toggle.firstElementChild.textContent = target.paused ? '▶' : 'Ⅱ';
    };

    #click = event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.matches('[data-clip-prev], [data-clip-next]')) {
        this.#show(this.#activeIndex + (button.matches('[data-clip-next]') ? 1 : -1));
        return;
      }
      const card = button.closest('[data-clip]');
      if (!card) return;
      if (button.matches('[data-clip-select]')) {
        this.#show(this.#cards.indexOf(card), { focus: true });
        return;
      }
      if (button.matches('[data-play], [data-sound]')) {
        const video = card.querySelector('video');
        if (button.matches('[data-sound]')) {
          video.muted = !video.muted;
          button.setAttribute('aria-label', video.muted ? this.dataset.labelUnmute || 'Unmute video' : this.dataset.labelMute || 'Mute video');
        } else if (video.paused) {
          this.#manualPause.delete(video);
          this.#manualPlay.add(video);
          video.play().catch(() => {});
        } else {
          this.#manualPause.add(video);
          video.pause();
        }
      } else if (button.matches('[data-video-add], [data-video-confirm]')) {
        const picker = card.querySelector('[data-video-picker]');
        const trigger = card.querySelector('[data-video-add]');
        if (picker && button === trigger) {
          picker.hidden = !picker.hidden;
          trigger.setAttribute('aria-expanded', String(!picker.hidden));
          if (!picker.hidden) picker.querySelector('[aria-checked="true"], [data-shade]')?.focus();
        } else {
          this.#add(card, trigger.dataset.variant, button);
        }
      }
    };

    // Left/right arrow keys switch clips while focus is in the rail or on its arrows (not inside the shade picker).
    #key = event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.target.closest('[data-video-picker], input, select, textarea')) return;
      if (!event.target.closest('[data-video-track], [data-clip-nav]')) return;
      event.preventDefault();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      this.#show(this.#activeIndex + step * rtl, { focus: !event.target.closest('[data-clip-nav]') });
    };

    #editorSelect = event => {
      const index = this.#cards.indexOf(event.target.closest('[data-clip]'));
      if (index >= 0) this.#show(index);
    };

    #shade = ({ detail, target }) => {
      const card = target.closest('[data-clip]');
      if (!card) return;
      card.querySelector('[data-video-add]').dataset.variant = detail.variantId;
      card.querySelector('[data-video-shade-name]').textContent = detail.name;
      card.querySelector('[data-video-price]').innerHTML = detail.priceMarkup;
      card.querySelector('[data-video-confirm]').disabled = !detail.available;
    };

    async #add(card, id, button) {
      const store = this.closest('blko-vm-store');
      if (!store?.add || !id || this.#pending.has(card)) return;
      this.#pending.add(card);
      const status = card.querySelector('[data-video-status]');
      button.setAttribute('aria-busy', 'true');
      status.textContent = '';
      try {
        await store.add({ items: [{ id, quantity: 1 }] }, { trigger: button });
        status.textContent = 'Added to bag';
      } catch (error) {
        status.textContent = error.customerMessage || 'Couldn’t add to bag. Try again.';
      } finally {
        button.removeAttribute('aria-busy');
        this.#pending.delete(card);
      }
    }
  });
}
