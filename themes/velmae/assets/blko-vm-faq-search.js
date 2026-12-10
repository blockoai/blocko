// Velmae content pages: help search, in-page index with active section, copy link.
const mobile = () => matchMedia('(max-width: 759px)').matches;

function spy(links, targets, signal) {
  if (!('IntersectionObserver' in window) || !targets.length) return;
  const visible = new Map();
  const mark = () => {
    const current = [...visible.entries()].filter(([, on]) => on).map(([el]) => el)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
    if (!current) return;
    for (const link of links) link.setAttribute('aria-current', String(link.dataset.target === current.id));
  };
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) visible.set(entry.target, entry.isIntersecting);
    mark();
  }, { rootMargin: '-110px 0px -55% 0px' });
  targets.forEach(target => io.observe(target));
  signal.addEventListener('abort', () => io.disconnect());
}

class BlkoVmFaq extends HTMLElement {
  connectedCallback() {
    this.abort?.abort();
    this.abort = new AbortController();
    const { signal } = this.abort;
    const scope = this.closest('section') || this;
    const control = scope.querySelector('[data-faq-control]');
    const input = control?.querySelector('[data-faq-input]');
    const status = control?.querySelector('[data-faq-status]');
    const empty = this.querySelector('[data-faq-empty]');
    const topics = [...this.querySelectorAll('[data-faq-topic]')];
    const groups = [...this.querySelectorAll('[data-faq-group]')].map(group => ({
      group,
      heading: group.querySelector('h2').textContent,
      items: [...group.querySelectorAll('[data-faq-item]')],
      topic: topics.find(link => link.getAttribute('href') === '#' + group.id)
    }));
    for (const topic of topics) topic.dataset.target = topic.getAttribute('href').slice(1);
    spy(topics, groups.map(({ group }) => group), signal);
    if (!input) return;
    const update = () => {
      const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let total = 0;
      for (const { group, heading, items, topic } of groups) {
        let matches = 0;
        for (const item of items) {
          const text = (heading + ' ' + item.textContent).toLowerCase();
          const hit = terms.every(term => text.includes(term));
          item.hidden = !hit;
          if (hit) matches++;
          if (terms.length && hit && matches === 1) item.open = true;
        }
        group.hidden = matches === 0;
        if (topic) topic.parentElement.hidden = matches === 0;
        total += matches;
      }
      if (empty) empty.hidden = !(terms.length && total === 0);
      status.textContent = terms.length
        ? (total === 0 ? 'No matching questions.' : `${total} matching ${total === 1 ? 'question' : 'questions'}.`)
        : '';
    };
    input.addEventListener('input', update, { signal });
    control.hidden = !groups.some(({ items }) => items.length);
    const query = new URLSearchParams(location.search).get('q');
    if (query) input.value = query;
    update();
  }

  disconnectedCallback() {
    this.abort?.abort();
  }
}

class BlkoVmContents extends HTMLElement {
  connectedCallback() {
    this.abort?.abort();
    this.abort = new AbortController();
    const nav = this.querySelector('[data-reading-nav]');
    if (!nav) return;
    const list = nav.querySelector('ol, ul');
    const details = nav.querySelector('details');
    const headings = [...this.querySelectorAll('[data-reading-body] h2')].filter(heading => heading.textContent.trim());
    list.replaceChildren();
    const links = headings.map((heading, index) => {
      heading.id ||= `${this.dataset.prefix}-${index + 1}`;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + encodeURIComponent(heading.id);
      link.dataset.target = heading.id;
      link.textContent = heading.textContent.trim();
      link.addEventListener('click', () => { if (details && mobile()) details.open = false; }, { signal: this.abort.signal });
      item.append(link);
      list.append(item);
      return link;
    });
    nav.hidden = headings.length < 2;
    if (details && mobile()) details.open = false;
    spy(links, headings, this.abort.signal);
    const current = headings.find(heading => '#' + encodeURIComponent(heading.id) === location.hash);
    current?.scrollIntoView();
  }

  disconnectedCallback() {
    this.abort?.abort();
  }
}

class BlkoVmCopyLink extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector('button');
    const status = this.querySelector('[role="status"]');
    if (!button || !navigator.clipboard) return;
    this.hidden = false;
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(this.dataset.url ? new URL(this.dataset.url, location.href).href : location.href);
        status.textContent = 'Link copied';
      } catch {
        status.textContent = 'Copy the address from your browser bar';
      }
      clearTimeout(this.timer);
      this.timer = setTimeout(() => { status.textContent = ''; }, 2400);
    };
  }
}

if (!customElements.get('blko-vm-faq')) customElements.define('blko-vm-faq', BlkoVmFaq);
if (!customElements.get('blko-vm-contents')) customElements.define('blko-vm-contents', BlkoVmContents);
if (!customElements.get('blko-vm-copy-link')) customElements.define('blko-vm-copy-link', BlkoVmCopyLink);
