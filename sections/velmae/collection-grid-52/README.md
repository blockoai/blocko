# Collection grid 52 - Shade cards

Shade cards

- Id: `block:collection-grid-52`
- Preview: https://blocko.ai/ds/embed/collection-grid/52/?theme=velmae
- Page: https://blocko.ai/blocks/collection-grid-52/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Collection grid 52 - Shade cards" (id block:collection-grid-52) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-collection-grid-52.css`
- `assets/blko-collection-grid-52.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-price.liquid`
- `snippets/blko-vm-product-card.liquid`
- `snippets/blko-vm-rating.liquid`
- `snippets/blko-vm-shade-chips.liquid`
- `snippets/blko-vm-variant-image.liquid`
- `snippets/blko-vm-wish-heart.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-collection-grid-52.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `banner_image` | image_picker | Editorial photo beside the title |  |
| `banner_line` | text | Line under the title |  |
| `show_title` | checkbox | Show collection title | true |
| `grid_title` | text | Grid heading when collection title is hidden | Shop the sets |
| `per_page` | range | Products per page | 24 |
| `reviews_app` | checkbox | Show ratings from your reviews app | true |
| `finder_url` | url | Shade guide link |  |
| `finder_image` | image_picker | Shade guide image |  |
| `finder_title` | text | Shade guide heading | See your shade in daylight |
| `finder_label` | text | Shade guide link label | Open the shade guide |
| `offer_title` | text | Current offer title |  |
| `offer_url` | url | Current offer link |  |
| `offer_image` | image_picker | Current offer image |  |
| `offer_link` | text | Offer link label | See the offer |
| `rail_collection` | collection | Collection |  |
| `rail_title` | text | Heading |  |
| `seo_title` | text | Heading |  |
| `seo_text` | richtext | Text |  |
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

### Editorial photo (`editorial`, max 4)

| id | type | label | default |
| --- | --- | --- | --- |
| `image` | image_picker | Photo |  |
| `after` | range | Show after product | 6 |
| `side` | select | Side on desktop | right |
| `title` | text | Heading |  |
| `text` | text | Text |  |
| `link` | url | Link |  |
| `link_label` | text | Link label |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
