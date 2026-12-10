# Product detail 43 - Shade-first

Shade-first

- Id: `block:product-detail-43`
- Preview: https://blocko.ai/ds/embed/product-detail/43/?theme=velmae
- Page: https://blocko.ai/blocks/product-detail-43/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Product detail 43 - Shade-first" (id block:product-detail-43) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-product-detail-43.css`
- `assets/blko-product-detail-43.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-price.liquid`
- `snippets/blko-vm-rating.liquid`
- `snippets/blko-vm-shade-chips.liquid`
- `snippets/blko-vm-variant-image.liquid`
- `snippets/blko-vm-wish-heart.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-product-detail-43.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `product` | product | Product |  |
| `bundle` | product | Related set |  |
| `sample_note` | text | Sample kit note |  |
| `swap_note` | text | Shade swap terms |  |
| `match_url` | url | Shade finder link |  |
| `guide_url` | url | Shade guide link |  |
| `restock_requests` | checkbox | Accept manual restock requests | true |
| `notify_url` | url | Restock contact link |  |
| `companion` | product_list | Pairs with product |  |
| `gallery_products` | product_list | Set contents gallery |  |
| `shipping_note` | text | Shipping note |  |
| `dispatch_note` | text | Dispatch estimate |  |
| `payment_terms` | checkbox | Show Shop Pay installments when eligible | true |
| `bundle_note` | text | Related set line |  |
| `points_per_dollar` | number | Points per 1 unit of currency |  |
| `points_note` | text | Points line |  |
| `ugc_heading` | text | Heading | Looks good on you |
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

### Customer photo (`ugc`, max 8)

| id | type | label | default |
| --- | --- | --- | --- |
| `image` | image_picker | Photo |  |
| `alt` | text | Alt text |  |
| `product` | product | Only on this product |  |

Generated file: do not edit; open an issue instead.
