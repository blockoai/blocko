# Policy 11 - Accessibility

Accessibility

- Id: `block:policy-11`
- Preview: https://blocko.ai/ds/embed/policy/11/?theme=velmae
- Page: https://blocko.ai/blocks/policy-11/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Policy 11 - Accessibility" (id block:policy-11) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-policy-11.css`
- `assets/blko-policy-11.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-content-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-policy-11.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading |  |
| `page` | page | Page |  |
| `intro` | textarea | Introduction |  |
| `points_label` | text | Summary label for screen readers | At a glance |
| `legal_link` | url | Legal page |  |
| `report_heading` | text | Heading | Something hard to use? |
| `report_text` | text | Text | Tell us where you got stuck and we will help you finish your order another way. |
| `contact_link` | url | Contact page |  |
| `email` | text | Email address |  |
| `response` | text | Reply time |  |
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

### Summary point (`point`, max 4)

| id | type | label | default |
| --- | --- | --- | --- |
| `glyph` | select | Icon | eye |
| `title` | text | Title |  |
| `text` | text | Text |  |

Generated file: do not edit; open an issue instead.
