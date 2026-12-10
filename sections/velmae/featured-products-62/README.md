# Featured products 62 - Tabs with skin toggle

Tabs with skin toggle

- Id: `block:featured-products-62`
- Preview: https://blocko.ai/ds/embed/featured-products/62/?theme=velmae
- Page: https://blocko.ai/blocks/featured-products-62/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Featured products 62 - Tabs with skin toggle" (id block:featured-products-62) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-featured-products-62.css`
- `assets/blko-featured-products-62.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-price.liquid`
- `snippets/blko-vm-product-card.liquid`
- `snippets/blko-vm-rating.liquid`
- `snippets/blko-vm-shade-chips.liquid`
- `snippets/blko-vm-variant-image.liquid`
- `snippets/blko-vm-wish-heart.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-featured-products-62.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Bestsellers |
| `reviews_app` | checkbox | Show ratings from your reviews app | true |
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

### Collection tab (`shelf`)

| id | type | label | default |
| --- | --- | --- | --- |
| `label` | text | Tab label | All |
| `collection` | collection | Collection |  |
| `handle` | text | Fallback collection handle |  |

### Shade kit panel (`offer`, max 1)

| id | type | label | default |
| --- | --- | --- | --- |
| `value` | text | Verified value |  |
| `heading` | text | Heading | Try three shades |
| `text` | text | Description |  |
| `image` | image_picker | Photo |  |
| `label` | text | Link label | See offer |
| `url` | url | Destination |  |
| `product` | product | Kit product |  |
| `panel_scheme` | select | Panel colour scheme | espresso |

Generated file: do not edit; open an issue instead.
