# Image with Text 46 - Mail-back

Mail-back

- Id: `block:image-with-text-46`
- Preview: https://blocko.ai/ds/embed/image-with-text/46/?theme=velmae
- Page: https://blocko.ai/blocks/image-with-text-46/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Image with Text 46 - Mail-back" (id block:image-with-text-46) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-image-with-text-46.css`
- `assets/blko-image-with-text-46.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-image-with-text-46.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Send your empties back |
| `text` | richtext | Text |  |
| `credit` | text | Credit or reward line |  |
| `form_heading` | text | Form heading | Ask for a return label |
| `count_options` | text | Empties options | 1 to 5, 6 to 10, More than 10 |
| `button_label` | text | Button label | Send request |
| `success` | text | Success message | Sent. We will reply by email. |
| `error` | text | Error message | Please check the highlighted fields and send again. |
| `privacy` | text | Privacy note |  |
| `request_tag` | text | Request type sent with the message | Empties return label |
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

### Step (`step`)

| id | type | label | default |
| --- | --- | --- | --- |
| `text` | text | Step | Step |

Generated file: do not edit; open an issue instead.
