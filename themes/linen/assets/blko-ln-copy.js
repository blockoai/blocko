// Copies a code or a link, or opens the phone's share sheet. Both buttons stay hidden where the browser cannot do it.
if (!customElements.get('blko-ln-copy')) customElements.define('blko-ln-copy', class extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const { signal } = this.abort;
    this.querySelectorAll('[data-copy]').forEach(button => {
      if (!navigator.clipboard) return;
      button.hidden = false;
      const label = button.textContent;
      button.addEventListener('click', async () => {
        let done = true;
        try { await navigator.clipboard.writeText(button.dataset.copy || location.href.split(/[?#]/)[0]); } catch { done = false; }
        const says = done ? this.dataset.done : this.dataset.failed;
        button.textContent = says;
        const live = this.querySelector('[role="status"]');
        if (live) live.textContent = says;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => { button.textContent = label; if (live) live.textContent = ''; }, 2200);
      }, { signal });
    });
    this.querySelectorAll('[data-share]').forEach(button => {
      if (!navigator.share) return;
      button.hidden = false;
      button.addEventListener('click', () => navigator.share({ text: button.dataset.text || document.title, url: button.dataset.share || location.href }).catch(() => {}), { signal });
    });
  }

  disconnectedCallback() { this.abort?.abort(); this.abort = null; clearTimeout(this.timer); }
});
