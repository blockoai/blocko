if (!customElements.get('blko-vm-account-address')) {
  customElements.define('blko-vm-account-address', class extends HTMLElement {
    #listener;

    connectedCallback() {
      this.#listener?.abort();
      this.#listener = new AbortController();
      const country = this.querySelector('[data-country]');
      const field = this.querySelector('[data-province-field]');
      const original = field?.querySelector('input, select');
      if (!country || !original) return;
      if (this.querySelector('[role="alert"]')) this.closest('details')?.setAttribute('open', '');
      const originalValue = original.value;
      const province = document.createElement('select');
      province.className = original.className;
      province.autocomplete = original.autocomplete;
      province.name = original.name;
      original.replaceWith(province);

      const update = (value = '') => {
        const regions = JSON.parse(country.selectedOptions[0]?.dataset.provinces || '[]');
        province.replaceChildren(new Option('Select a state or province', ''));
        for (const [code, label] of regions) province.add(new Option(label, code));
        province.value = regions.some(([code]) => code === value) ? value : '';
        province.disabled = regions.length === 0;
        province.hidden = province.disabled;
        field.hidden = province.hidden;
      };

      if (country.dataset.current && [...country.options].some(option => option.value === country.dataset.current)) {
        country.value = country.dataset.current;
      }
      update(originalValue);
      country.addEventListener('change', () => update(), { signal: this.#listener.signal });
    }

    disconnectedCallback() { this.#listener?.abort(); }
  });
}
