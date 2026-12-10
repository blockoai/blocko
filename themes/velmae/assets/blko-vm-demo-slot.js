// Velmae demo media slots (P7 HOWTO 07/12). Used only when a section's "demo" switch is on.
// A slot names theme asset files that may not exist yet. Nothing shows until they load, so files can be
// added later (for example blko-vm-ba-<product>-bare.webp) without a code change.
//   <blko-vm-demo-slot data-min="2"><template>…[data-slot-file="url"]…</template></blko-vm-demo-slot>
//     Items whose file fails are removed; the content is inserted once at least data-min files load.
//   <blko-vm-demo-slot data-mode="swap" data-min="2">…live markup…</blko-vm-demo-slot>
//     The content is already on screen. When every [data-slot-file] loads, each one gets that file as src,
//     [data-slot-text] replaces text, [data-slot-label] replaces aria-label, [data-slot-hide] hides and [data-slot-show] shows.
const probe = url => new Promise(resolve => {
  const image = new Image();
  image.onload = () => resolve(image.naturalWidth > 0);
  image.onerror = () => resolve(false);
  image.src = url;
});

class VelmaeDemoSlot extends HTMLElement {
  #done = false;

  connectedCallback() {
    if (this.#done) return;
    this.#done = true;
    this.#fill();
  }

  async #fill() {
    const min = Number(this.dataset.min || 1);
    if (this.dataset.mode === 'swap') {
      const items = [...this.querySelectorAll('[data-slot-file]')];
      const ok = await Promise.all(items.map(item => probe(item.dataset.slotFile)));
      if (!items.length || ok.includes(false) || items.length < min) return;
      items.forEach(item => { item.src = item.dataset.slotFile; item.removeAttribute('srcset'); });
      this.querySelectorAll('[data-slot-text]').forEach(node => { node.textContent = node.dataset.slotText; });
      this.querySelectorAll('[data-slot-label]').forEach(node => node.setAttribute('aria-label', node.dataset.slotLabel));
      this.querySelectorAll('[data-slot-alt]').forEach(node => node.setAttribute('alt', node.dataset.slotAlt));
      this.querySelectorAll('[data-slot-hide]').forEach(node => { node.hidden = true; });
      this.querySelectorAll('[data-slot-show]').forEach(node => { node.hidden = false; });
      this.querySelectorAll('input[type="range"]').forEach(input => input.dispatchEvent(new Event('input')));
      return;
    }
    const template = this.querySelector(':scope > template');
    if (!template) return;
    const content = template.content.cloneNode(true);
    const items = [...content.querySelectorAll('[data-slot-file]')];
    const ok = await Promise.all(items.map(item => probe(item.dataset.slotFile)));
    let loaded = 0;
    items.forEach((item, index) => {
      if (ok[index]) {
        loaded++;
        item.src = item.dataset.slotFile;
      } else {
        (item.closest('[data-slot-item]') || item).remove();
      }
    });
    if (loaded < min) return;
    template.replaceWith(content);
    // Late content joins the theme's reveal motion; without it, it shows at once.
    if (window.blkoVmMotion?.scan) window.blkoVmMotion.scan(this);
    else this.querySelectorAll('[data-vm-reveal]').forEach(node => node.classList.add('vm-in'));
  }
}

if (!customElements.get('blko-vm-demo-slot')) customElements.define('blko-vm-demo-slot', VelmaeDemoSlot);
