# Collection list 74 - Start with your shade

Start with your shade

- Id: `block:collection-list-74`
- Preview: https://blocko.ai/ds/embed/collection-list/74/?theme=velmae
- Page: https://blocko.ai/blocks/collection-list-74/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Collection list 74 - Start with your shade" (id block:collection-list-74) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-collection-list-74.css`
- `assets/blko-collection-list-74.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-collection-list-74.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `image` | image_picker | Main photo |  |
| `heading` | text | Heading |  |
| `intro` | text | Intro line |  |
| `rewards_url` | url | Rewards link |  |
| `rewards_label` | text | Rewards title | Rewards |
| `rewards_image` | image_picker | Rewards card photo |  |
| `rewards_note` | text | Rewards description | Explore your rewards. |
| `finder_url` | url | Shade finder link |  |
| `finder_label` | text | Shade finder title | Find your shade |
| `finder_image` | image_picker | Shade finder card photo |  |
| `finder_note` | text | Shade finder description | Narrow down your shade before you buy. |
| `kit` | product | Sample kit |  |
| `kit_image` | image_picker | Sample kit card photo |  |
| `kit_note` | text | Verified sample kit offer |  |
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
