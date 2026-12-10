# Swatches 06 - Shade guide and services

Shade guide and services

- Id: `block:swatches-06`
- Preview: https://blocko.ai/ds/embed/swatches/06/?theme=velmae
- Page: https://blocko.ai/blocks/swatches-06/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Swatches 06 - Shade guide and services" (id block:swatches-06) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-swatches-06.css`
- `assets/blko-swatches-06.js`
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
- `sections/blko-swatches-06.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `tint` | product | Skin tint |  |
| `concealer` | product_list | Concealer |  |
| `tint_skin_image` | image_picker | Tint on skin |  |
| `concealer_skin_image` | image_picker | Concealer on skin |  |
| `wall_text` | textarea | Shade wall text | Named by depth, then undertone. Open a shade to see it on skin. |
| `formula_heading` | text | Formula heading | Choose your formula |
| `comparison_heading` | text | Comparison heading | Tint and concealer, depth by depth |
| `comparison_text` | textarea | Comparison text | Same depth group, two formulas. Start here if you already wear one of them. |
| `faq_heading` | text | Questions heading | Shade questions |
| `swatches` | textarea | Shade colours | 01 Fair Cool = #F1D9C9 02 Fair Neutral = #E9CBB3 03 Light Warm = #DDB898 04 Ligh |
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

### Shade conversion (`conversion`)

| id | type | label | default |
| --- | --- | --- | --- |
| `current` | text | Current shade |  |
| `match` | text | Suggested shade |  |
| `url` | url | Shade link |  |

### Service (`service`)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Title |  |
| `body` | richtext | Details |  |
| `url` | url | Policy link |  |

### Question (`faq`)

| id | type | label | default |
| --- | --- | --- | --- |
| `question` | text | Question |  |
| `answer` | richtext | Answer |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
