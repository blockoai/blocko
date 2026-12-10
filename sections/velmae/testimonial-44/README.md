# Testimonial 44 - Shade worn reviews

Shade worn reviews

- Id: `block:testimonial-44`
- Preview: https://blocko.ai/ds/embed/testimonial/44/?theme=velmae
- Page: https://blocko.ai/blocks/testimonial-44/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Testimonial 44 - Shade worn reviews" (id block:testimonial-44) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-testimonial-44.css`
- `assets/blko-testimonial-44.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-account-swatch.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-testimonial-44.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading |  |
| `intro` | text | Intro |  |
| `image` | image_picker | Photo |  |
| `image_alt` | text | Photo description |  |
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

### Review (`review`)

| id | type | label | default |
| --- | --- | --- | --- |
| `quote` | textarea | Quote |  |
| `author` | text | Customer name or initials |  |
| `product` | product | Product |  |
| `product_handle` | text | Fallback product handle |  |
| `product_label` | text | Short product name for the link |  |
| `shade` | text | Shade they wear |  |
| `skin_note` | text | Skin note |  |
| `rating` | range | Stars | 5 |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
