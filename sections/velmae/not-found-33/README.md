# 404 33 - Recovery

Recovery

- Id: `block:not-found-33`
- Preview: https://blocko.ai/ds/embed/not-found/33/?theme=velmae
- Page: https://blocko.ai/blocks/not-found-33/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "404 33 - Recovery" (id block:not-found-33) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-not-found-33.css`
- `assets/blko-not-found-33.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `snippets/blko-vm-price.liquid`
- `snippets/blko-vm-product-card.liquid`
- `snippets/blko-vm-rating.liquid`
- `snippets/blko-vm-shade-chips.liquid`
- `snippets/blko-vm-variant-image.liquid`
- `snippets/blko-vm-wish-heart.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-not-found-33.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `label` | text | Label | Page not found |
| `heading` | text | Heading | This page has moved on |
| `text` | textarea | Text | The link may be old or mistyped. Search the shop, or start from one of these. |
| `show_image` | checkbox | Show image | true |
| `image` | image_picker | Image |  |
| `tint_link` | url | First link |  |
| `tint_label` | text | First link label | Skin tint |
| `concealer_link` | url | Second link |  |
| `concealer_label` | text | Second link label | Concealer |
| `finder_link` | url | Shade finder |  |
| `show_products` | checkbox | Show products | true |
| `products_heading` | text | Heading | Popular right now |
| `products_text` | text | Text |  |
| `collection` | collection | Collection |  |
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

### Product (`product`, max 4)

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Product |  |

Generated file: do not edit; open an issue instead.
