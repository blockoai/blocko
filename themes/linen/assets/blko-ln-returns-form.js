// A signed-in shopper sees only the pieces of the order they chose.
const root = () => document.querySelectorAll('.blko-ln-send form');
const follow = form => {
  const order = form.querySelector('[name="contact[order]"]:checked');
  form.querySelectorAll('[data-of]').forEach(set => {
    const on = set.dataset.of === order?.value;
    set.hidden = !on;
    if (!on) set.querySelectorAll('input').forEach(input => { input.checked = false; });
  });
};
const start = () => root().forEach(form => { if (!form.querySelector('[data-of]') || form.dataset.follows) return; form.dataset.follows = ''; form.addEventListener('change', () => follow(form)); follow(form); });
start();
document.addEventListener('shopify:section:load', start);
