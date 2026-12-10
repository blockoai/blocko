# Page Header 86 - Shade swap

Shade swap

- Id: `block:page-header-86`
- Preview: https://blocko.ai/ds/embed/page-header/86/?theme=velmae
- Page: https://blocko.ai/blocks/page-header-86/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Page Header 86 - Shade swap" (id block:page-header-86) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-page-header-86.css`
- `assets/blko-page-header-86.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-page-header-86.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Our promise |
| `heading_2` | text | Heading, second line |  |
| `intro` | textarea | Intro | What we cover, and how to ask. |
| `button_label` | text | Button label | Start a request |
| `button_link` | url | Button link |  |
| `link_label` | text | Link label |  |
| `link` | url | Link |  |
| `image_from` | image_picker | First product image |  |
| `label_from` | text | First label |  |
| `image_to` | image_picker | Second product image |  |
| `label_to` | text | Second label |  |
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

### Fact (`fact`, max 4)

| id | type | label | default |
| --- | --- | --- | --- |
| `value` | text | Value | Fact |
| `text` | text | Detail |  |

Generated file: do not edit; open an issue instead.
