# Shade finder 07 - Quiz

Quiz

- Id: `block:shade-finder-07`
- Preview: https://blocko.ai/ds/embed/shade-finder/07/?theme=velmae
- Page: https://blocko.ai/blocks/shade-finder-07/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Shade finder 07 - Quiz" (id block:shade-finder-07) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-shade-finder-07.css`
- `assets/blko-shade-finder-07.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-price.liquid`
- `snippets/blko-vm-variant-image.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-shade-finder-07.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `tint` | product | Skin tint |  |
| `concealer` | product_list | Concealer |  |
| `light_photo` | image_picker | Light depth photo |  |
| `medium_photo` | image_picker | Medium depth photo |  |
| `deep_photo` | image_picker | Deep depth photo |  |
| `depth_photo_1` | image_picker | Depth tile 1 |  |
| `depth_photo_2` | image_picker | Depth tile 2 |  |
| `depth_photo_3` | image_picker | Depth tile 3 |  |
| `depth_photo_4` | image_picker | Depth tile 4 |  |
| `depth_photo_5` | image_picker | Depth tile 5 |  |
| `depth_photo_6` | image_picker | Depth tile 6 |  |
| `depth_photo_7` | image_picker | Depth tile 7 |  |
| `depth_photo_8` | image_picker | Depth tile 8 |  |
| `depth_photo_9` | image_picker | Depth tile 9 |  |
| `guide_link` | url | Shade guide link |  |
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

### Sample kit (`sample`, max 1)

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Sample kit product |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
