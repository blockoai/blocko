# Returns 08 - Swap request

Swap request

- Id: `block:returns-08`
- Preview: https://blocko.ai/ds/embed/returns/08/?theme=velmae
- Page: https://blocko.ai/blocks/returns-08/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Returns 08 - Swap request" (id block:returns-08) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-returns-08.css`
- `assets/blko-returns-08.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-returns-08.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Start a request |
| `text` | textarea | Text |  |
| `collection` | collection | Products with shades |  |
| `reasons_label` | text | Look question | How does it look? |
| `reasons` | text | Look options | Too light, Too dark, Too pink, Too yellow, Too grey, Something else |
| `submit_label` | text | Submit label | Send request |
| `form_note` | text | Note under the button |  |
| `success_heading` | text | Sent heading | Request sent |
| `success_text` | text | Sent text | We'll reply by email. |
| `side_heading` | text | Heading |  |
| `side_text` | textarea | Text |  |
| `side_link` | url | Link |  |
| `side_link_label` | text | Link label |  |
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
