# Loyalty 18 - Rewards

Rewards

- Id: `block:loyalty-18`
- Preview: https://blocko.ai/ds/embed/loyalty/18/?theme=velmae
- Page: https://blocko.ai/blocks/loyalty-18/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Loyalty 18 - Rewards" (id block:loyalty-18) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-loyalty-18.css`
- `assets/blko-loyalty-18.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-loyalty-18.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Hero heading | Beauty rewards |
| `intro` | text | Hero description |  |
| `rate` | text | Earning rate (optional) |  |
| `show_photos` | checkbox | Show photo tiles | true |
| `hero_image` | image_picker | Hero image |  |
| `earn_note` | text | Ways to earn note (optional) |  |
| `catalogue_note` | text | Rewards catalogue note (optional) |  |
| `referral_image` | image_picker | Referral image |  |
| `referral_url` | url | Referral link |  |
| `hero_tile_2` | image_picker | Hero tile 2 |  |
| `hero_tile_3` | image_picker | Hero tile 3 |  |
| `hero_tile_4` | image_picker | Hero tile 4 |  |
| `show_steps_image` | checkbox | Show steps image | true |
| `steps_image` | image_picker | How it works photo |  |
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

### How it works step (`step`, max 3)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Heading |  |
| `text` | richtext | Details |  |
| `symbol` | select | Icon | account |

### Earning option (`earn`)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Heading |  |
| `text` | richtext | Details |  |
| `value` | text | Points (optional) |  |
| `symbol` | select | Icon | bag |
| `url` | url | Optional link |  |

### Member perks (`perk`, max 1)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Heading |  |
| `text` | richtext | Details |  |

### Member tier (`tier`)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Heading |  |
| `threshold` | text | Threshold (optional) |  |
| `text` | richtext | Perks |  |
| `featured` | checkbox | Highlight this tier | false |
| `multiplier` | text | Points per dollar |  |
| `birthday` | checkbox | Birthday points | false |
| `shipping` | checkbox | Standard shipping perk | false |
| `early_access` | checkbox | Early shade access | false |
| `gift` | checkbox | Full-size gift | false |

### Reward (`reward`)

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Product |  |
| `image` | image_picker | Image (optional) |  |
| `title` | text | Heading (optional) |  |
| `note` | text | Details (optional) |  |
| `cost` | text | Points needed (optional) |  |

### Referral band (`referral`, max 1)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Heading |  |
| `text` | richtext | Details |  |
| `give` | text | Friend's offer (optional) |  |
| `get` | text | Your offer (optional) |  |

### FAQ (`faq`)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Heading |  |
| `text` | richtext | Details |  |
| `topic` | select | Question topic | Membership |

### Final account invitation (`join`, max 1)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Heading |  |
| `text` | richtext | Details |  |

Generated file: do not edit; open an issue instead.
