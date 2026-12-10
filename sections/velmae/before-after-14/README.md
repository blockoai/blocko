# Before / After 14 - Product slider

Product slider

- Id: `block:before-after-14`
- Preview: https://blocko.ai/ds/embed/before-after/14/?theme=velmae
- Page: https://blocko.ai/blocks/before-after-14/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Before / After 14 - Product slider" (id block:before-after-14) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-before-after-14.css`
- `assets/blko-before-after-14.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-before-after-14.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `product` | product | Product |  |
| `heading` | text | Heading | See the difference |
| `before_image` | image_picker | Before photo |  |
| `after_image` | image_picker | After photo |  |
| `every_product` | checkbox | Use section photos on every product | false |
| `only_product` | product | Or only on this product |  |
| `before_label` | text | Before label | Before |
| `after_label` | text | After label | After |
| `finder_url` | url | Shade finder link |  |
| `finder_label` | text | Shade finder link text | Not sure of your shade? Find your match |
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

_No blocks._

Generated file: do not edit; open an issue instead.
