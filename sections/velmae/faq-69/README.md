# FAQ 69 - Shade finder questions

Shade finder questions

- Id: `block:faq-69`
- Preview: https://blocko.ai/ds/embed/faq/69/?theme=velmae
- Page: https://blocko.ai/blocks/faq-69/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "FAQ 69 - Shade finder questions" (id block:faq-69) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-faq-69.css`
- `assets/blko-faq-69.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-price.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-faq-69.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `routes_heading` | text | Heading | Other ways to choose |
| `guide_link` | url | Shade guide link |  |
| `guide_title` | text | Shade guide title | See every shade side by side |
| `guide_text` | text | Shade guide text | All tint and concealer shades, sorted by depth. |
| `sample` | product | Sample kit |  |
| `sample_text` | text | Sample kit text | Try shades at home before a full size. |
| `test_heading` | text | Heading | Try it in daylight |
| `step_title_1` | text | Step 1 title | Start at your jaw. |
| `step_text_1` | text | Step 1 text | Place a small stripe of each shade where your face meets your neck. |
| `step_title_2` | text | Step 2 title | Blend the edges. |
| `step_text_2` | text | Step 2 text | Leave a little colour in the middle so you can compare undertones. |
| `step_title_3` | text | Step 3 title | Check near a window. |
| `step_text_3` | text | Step 3 text | Start with the shade whose edge is hardest to see. |
| `faq_heading` | text | Heading | Before you pick |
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

### Question (`faq`)

| id | type | label | default |
| --- | --- | --- | --- |
| `question` | text | Question |  |
| `answer` | richtext | Answer |  |

Generated file: do not edit; open an issue instead.
