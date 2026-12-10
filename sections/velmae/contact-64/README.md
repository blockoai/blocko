# Contact 64 - Shade help

Shade help

- Id: `block:contact-64`
- Preview: https://blocko.ai/ds/embed/contact/64/?theme=velmae
- Page: https://blocko.ai/blocks/contact-64/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Contact 64 - Shade help" (id block:contact-64) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-contact-64.css`
- `assets/blko-contact-64.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-content-icon.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-contact-64.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Contact us |
| `intro` | textarea | Introduction | Ask about an order, a return or which shade to try. |
| `form_heading` | text | Form heading | Write to us |
| `form_text` | text | Form text | Share your order number if you have one. |
| `show_image` | checkbox | Show image | true |
| `image` | image_picker | Image |  |
| `email` | text | Email address |  |
| `hours` | richtext | Hours |  |
| `response` | text | Reply time |  |
| `finder_link` | url | Shade finder |  |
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

### Help route (`route`, max 4)

| id | type | label | default |
| --- | --- | --- | --- |
| `symbol` | select | Icon | drop |
| `title` | text | Title |  |
| `text` | text | Text |  |
| `link_label` | text | Link label | Open |
| `url` | url | Link |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
