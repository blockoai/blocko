# Cart page 38 - Bag with rewards

Bag with rewards

- Id: `block:cart-page-38`
- Preview: https://blocko.ai/ds/embed/cart-page/38/?theme=velmae
- Page: https://blocko.ai/blocks/cart-page-38/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Cart page 38 - Bag with rewards" (id block:cart-page-38) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-cart-page-38.css`
- `assets/blko-cart-page-38.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-bag-offers.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-price.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-cart-page-38.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `shipping_minimum` | number | Free shipping minimum | 0 |
| `gift_product` | product | Gift product |  |
| `gift_minimum` | number | Gift minimum | 45 |
| `enable_gift` | checkbox | Show gift milestone | false |
| `pairing` | product_list | Sample kit or shade pairing |  |
| `recommendations` | product_list | Recommended products |  |
| `bestsellers` | collection | Empty bag collection |  |
| `finder_link` | url | Shade finder link |  |
| `order_note` | checkbox | Allow an order note | false |
| `swap_note` | text | Shade swap terms near checkout |  |
| `tokens` | select | Colors, fonts, corners | theme |
| `color_scheme` | text | Color scheme id | scheme-1 |
| `theme_values` | checkbox | Use the fonts and corners below | false |
| `heading_font` | font_picker | Heading font | assistant_n4 |
| `body_font` | font_picker | Body font | assistant_n4 |
| `radius_button` | range | Button corners | 8 |
| `radius_card` | range | Card and image corners | 8 |
| `padding_top` | range | Top padding | 0 |
| `padding_bottom` | range | Bottom padding | 0 |

## Blocks

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
