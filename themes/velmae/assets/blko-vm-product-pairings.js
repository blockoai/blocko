function hideClear(card) {
  const picker = card.querySelector('blko-vm-shades');
  const clear = picker?.querySelector('[data-shade][data-name="Clear" i]');
  const alternate = picker?.querySelector('[data-shade]:not([data-name="Clear" i])');
  if (!clear || !alternate) return;
  clear.remove();
  if (!picker.querySelector('[data-shade][tabindex="0"]:not([hidden])')) alternate.tabIndex = 0;
}

for (const shelf of document.querySelectorAll('.blko-vm-product-shelf')) {
  const prepare = () => shelf.querySelectorAll('blko-vm-product-card').forEach(hideClear);
  prepare();
  if (shelf.matches('blko-vm-product-recent')) {
    const grid = shelf.querySelector('.blko-vm-product-shelf-grid');
    new MutationObserver(prepare).observe(grid, { childList: true });
  }
}

