# Product story 63 - Counter story

Counter story

- Id: `block:product-story-63`
- Preview: https://blocko.ai/ds/embed/product-story/63/?theme=velmae
- Page: https://blocko.ai/blocks/product-story-63/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Product story 63 - Counter story" (id block:product-story-63) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-product-story-63.css`
- `assets/blko-product-story-63.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-product-story-63.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | A better match starts at the counter |
| `intro` | text | Introduction | At the counter, the right shade often takes two bottles. The useful part is seei |
| `promise` | richtext | Sample information | <p>Try a little along your jaw before you commit to a full bottle.</p> |
| `counter_heading` | text | Tips heading | At the counter |
| `try_heading` | text | Sample heading | Make room to try |
| `sample_label` | text | Sample kit label | See the sample kit |
| `sample_link` | url | Sample kit |  |
| `swap_link` | url | Return policy link |  |
| `swap_label` | text | Return policy label | Read the return policy |
| `studio_image` | image_picker | Studio image |  |
| `lab_image` | image_picker | Lab image |  |
| `daylight_title` | text | Daylight tip title | Start by the window |
| `daylight` | text | Daylight tip |  |
| `undertone_title` | text | Undertone tip title | Compare undertones |
| `undertone` | text | Undertone tip |  |
| `finish_title` | text | Finish tip title | See the finish |
| `finish` | text | Finish tip |  |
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
