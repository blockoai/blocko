# Bundle 20 - Build a set

Build a set

- Id: `block:bundle-20`
- Preview: https://blocko.ai/ds/embed/bundle/20/?theme=velmae
- Page: https://blocko.ai/blocks/bundle-20/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Bundle 20 - Build a set" (id block:bundle-20) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-bundle-20.css`
- `assets/blko-bundle-20.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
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
- `sections/blko-bundle-20.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `title` | text | Title |  |
| `set_product` | product | Featured set |  |
| `set_types` | link_list | Set types menu |  |
| `heading` | text | Builder heading | Build your set |
| `contents` | richtext | What is included |  |
| `image` | image_picker | Set lifestyle image |  |
| `finder_url` | url | Shade finder |  |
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
