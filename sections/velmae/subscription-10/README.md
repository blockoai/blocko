# Subscription 10 - Refill

Refill

- Id: `block:subscription-10`
- Preview: https://blocko.ai/ds/embed/subscription/10/?theme=velmae
- Page: https://blocko.ai/blocks/subscription-10/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Subscription 10 - Refill" (id block:subscription-10) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-subscription-10.css`
- `assets/blko-subscription-10.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-subscription-10.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Restock your skin prep |
| `intro` | textarea | Text | Replace the serum or moisturiser you reach for before tint. |
| `button_label` | text | Button label | Browse skin prep |
| `show_image` | checkbox | Show image | true |
| `hero_image` | image_picker | Hero image |  |
| `products_heading` | text | Products heading | Choose what to replenish |
| `faq_heading` | text | Questions heading | Plan your next restock |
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

### @app (`@app`)

_No settings._

### Product (`product`)

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Product |  |
| `description` | text | Short description |  |

### Question (`question`)

| id | type | label | default |
| --- | --- | --- | --- |
| `question` | text | Question |  |
| `answer` | richtext | Answer |  |

Generated file: do not edit; open an issue instead.
