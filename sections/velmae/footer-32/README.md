# Footer 32 - Shade advice

Shade advice

- Id: `block:footer-32`
- Preview: https://blocko.ai/ds/embed/footer/32/?theme=velmae
- Page: https://blocko.ai/blocks/footer-32/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Footer 32 - Shade advice" (id block:footer-32) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-footer-32.css`
- `assets/blko-footer-32.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-footer-fallback-links.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-logo.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-footer-32.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | sand |
| `logo` | image_picker | Logo |  |
| `logo_width` | range | Logo width | 140 |
| `line` | text | Store line under the logo |  |
| `newsletter` | checkbox | Show newsletter signup | true |
| `newsletter_heading` | text | Newsletter heading | Join our emails |
| `newsletter_offer` | text | Verified signup offer |  |
| `newsletter_image` | image_picker | Newsletter image |  |
| `rewards_app_link` | checkbox | Show rewards link when the rewards app is active | false |
| `commitments_heading` | text | Promises label (for screen readers) | Our promises |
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

### Menu column (`menu`, max 4)

| id | type | label | default |
| --- | --- | --- | --- |
| `heading` | text | Heading |  |
| `menu` | link_list | Menu |  |

### Promise (`commitment`, max 4)

| id | type | label | default |
| --- | --- | --- | --- |
| `label` | text | Promise |  |
| `link` | url | Link |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
