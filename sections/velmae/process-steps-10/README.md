# Process steps 10 - How it works

How it works

- Id: `block:process-steps-10`
- Preview: https://blocko.ai/ds/embed/process-steps/10/?theme=velmae
- Page: https://blocko.ai/blocks/process-steps-10/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Process steps 10 - How it works" (id block:process-steps-10) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-process-steps-10.css`
- `assets/blko-process-steps-10.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-process-steps-10.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `anchor` | text | Section anchor | how-it-works |
| `heading` | text | Heading | How it works |
| `text` | text | Text |  |
| `interval` | range | Seconds per step | 7 |
| `show_images` | checkbox | Show step photos | true |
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
| `value` | text | Value |  |
| `label` | text | Label |  |

### Step (`step`, max 5)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Title |  |
| `text` | richtext | Text |  |
| `image` | image_picker | Image |  |

Generated file: do not edit; open an issue instead.
