# Care Guide 05 - Where each part goes

Where each part goes

- Id: `block:care-guide-05`
- Preview: https://blocko.ai/ds/embed/care-guide/05/?theme=velmae
- Page: https://blocko.ai/blocks/care-guide-05/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Care Guide 05 - Where each part goes" (id block:care-guide-05) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-care-guide-05.css`
- `assets/blko-care-guide-05.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-variant-image.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-care-guide-05.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading, first line | Where each part goes |
| `heading_2` | text | Heading, second line |  |
| `text` | richtext | Introduction |  |
| `note` | text | Local rules note | Recycling rules differ by area. Check your local guidance. |
| `picker_label` | text | Picker label | Choose a product |
| `missing_text` | text | Missing product text |  |
| `missing_label` | text | Missing product link label |  |
| `missing_url` | url | Missing product link |  |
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

### Pack (`pack`)

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Product |  |
| `name` | text | Name override |  |
| `image` | image_picker | Pack photo |  |
| `summary` | text | Summary |  |
| `parts` | textarea | Parts |  |

Generated file: do not edit; open an issue instead.
