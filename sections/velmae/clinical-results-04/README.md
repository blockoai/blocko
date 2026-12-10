# Clinical results 04 - Plain claims

Plain claims

- Id: `block:clinical-results-04`
- Preview: https://blocko.ai/ds/embed/clinical-results/04/?theme=velmae
- Page: https://blocko.ai/blocks/clinical-results-04/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Clinical results 04 - Plain claims" (id block:clinical-results-04) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-clinical-results-04.css`
- `assets/blko-clinical-results-04.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-in-scope.liquid`
- `snippets/blko-vm-shade-colour.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-clinical-results-04.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Product |  |
| `label` | text | Heading for screen readers |  |
| `show_shades` | checkbox | Show shade swatches under the photo | true |
| `shades_label` | text | Shade range label for screen readers | Shades |
| `image` | image_picker | Photo |  |
| `results_source` | text | Results source line |  |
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

### Claim (`claim`, max 8)

| id | type | label | default |
| --- | --- | --- | --- |
| `text` | text | Claim |  |
| `every_product` | checkbox | Show on every product | false |
| `only_product` | product | Or only on this product |  |

### Result (`result`, max 8)

| id | type | label | default |
| --- | --- | --- | --- |
| `value` | text | Figure |  |
| `text` | text | What it measured |  |
| `every_product` | checkbox | Show on every product | false |
| `only_product` | product | Or only on this product |  |

Generated file: do not edit; open an issue instead.
