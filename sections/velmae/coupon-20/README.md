# Coupon 20 - Offers on now

Offers on now

- Id: `block:coupon-20`
- Preview: https://blocko.ai/ds/embed/coupon/20/?theme=velmae
- Page: https://blocko.ai/blocks/coupon-20/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Coupon 20 - Offers on now" (id block:coupon-20) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-coupon-20.css`
- `assets/blko-coupon-20.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-coupon-20.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `anchor` | text | Section anchor | offers |
| `heading` | text | Heading | On now |
| `text` | text | Text |  |
| `empty_text` | text | Message | There are no offers running right now. |
| `empty_label` | text | Link label | Shop all |
| `empty_url` | url | Link |  |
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

### Product offer (`feature`)

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Product |  |
| `anchor` | text | Anchor |  |
| `title` | text | Title |  |
| `text` | richtext | Text |  |
| `badge` | text | Badge |  |
| `image` | image_picker | Image |  |
| `button_label` | text | Button label for products with choices | Choose options |

### Discount code (`code`)

| id | type | label | default |
| --- | --- | --- | --- |
| `anchor` | text | Anchor |  |
| `title` | text | Title | Code |
| `text` | richtext | Text |  |
| `code` | text | Code |  |
| `terms` | text | Terms line |  |

### Spend threshold (`threshold`)

| id | type | label | default |
| --- | --- | --- | --- |
| `anchor` | text | Anchor |  |
| `title` | text | Title | Spend threshold |
| `text` | richtext | Text |  |
| `amount` | number | Threshold in store currency |  |
| `link_label` | text | Link label |  |
| `url` | text | Link |  |

### Standing offer (`promise`)

| id | type | label | default |
| --- | --- | --- | --- |
| `anchor` | text | Anchor |  |
| `symbol` | select | Icon | swap |
| `title` | text | Title | Standing offer |
| `text` | richtext | Text |  |
| `link_label` | text | Link label |  |
| `url` | text | Link |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
