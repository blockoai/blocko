# Page Header 92 - Less to throw away

Less to throw away

- Id: `block:page-header-92`
- Preview: https://blocko.ai/ds/embed/page-header/92/?theme=velmae
- Page: https://blocko.ai/blocks/page-header-92/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Page Header 92 - Less to throw away" (id block:page-header-92) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-page-header-92.css`
- `assets/blko-page-header-92.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-page-header-92.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading, first line | How we pack |
| `heading_2` | text | Heading, second line |  |
| `text` | richtext | Introduction |  |
| `button_label` | text | Button label |  |
| `button_link` | url | Button link |  |
| `link_label` | text | Second link label |  |
| `link_url` | url | Second link |  |
| `image` | image_picker | Image |  |
| `caption` | text | Image caption |  |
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

### Fact (`fact`)

| id | type | label | default |
| --- | --- | --- | --- |
| `figure` | text | Figure |  |
| `label` | text | What it counts |  |

Generated file: do not edit; open an issue instead.
