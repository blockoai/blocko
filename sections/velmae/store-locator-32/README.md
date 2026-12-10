# Store locator 32 - Counters

Counters

- Id: `block:store-locator-32`
- Preview: https://blocko.ai/ds/embed/store-locator/32/?theme=velmae
- Page: https://blocko.ai/blocks/store-locator-32/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Store locator 32 - Counters" (id block:store-locator-32) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-store-locator-32.css`
- `assets/blko-store-locator-32.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-store-locator-32.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Find a counter |
| `intro` | textarea | Text | Try tint and concealer on your skin and compare shades in person. |
| `list_heading` | text | List heading | Counters and stockists |
| `tips_heading` | text | Tips heading | Before you try a shade |
| `tips_text` | textarea | Tips text | Bring the tint you wear now. Try two shades along your jaw, then check them in d |
| `finder_link` | url | Shade finder link |  |
| `contact_link` | url | Contact page |  |
| `intro_image` | image_picker | Intro image |  |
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

### Counter (`stockist`)

| id | type | label | default |
| --- | --- | --- | --- |
| `name` | text | Name |  |
| `city` | text | City or area |  |
| `address` | textarea | Address |  |
| `hours` | richtext | Hours |  |
| `directions` | url | Directions |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
