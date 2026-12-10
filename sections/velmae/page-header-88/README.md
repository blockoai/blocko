# Page Header 88 - Student pricing

Student pricing

- Id: `block:page-header-88`
- Preview: https://blocko.ai/ds/embed/page-header/88/?theme=velmae
- Page: https://blocko.ai/blocks/page-header-88/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Page Header 88 - Student pricing" (id block:page-header-88) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-page-header-88.css`
- `assets/blko-page-header-88.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-page-header-88.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading_accent` | text | Heading first line |  |
| `heading` | text | Heading | Student pricing |
| `intro` | text | Intro |  |
| `offer` | text | Offer figure |  |
| `offer_text` | text | Offer line |  |
| `verify_label` | text | Verify button label | Verify student status |
| `verify_url` | url | Verification link |  |
| `register_label` | text | Button label without verification | Create an account |
| `account_label` | text | Button label for signed-in customers | Go to my account |
| `verify_note` | text | Note under the button |  |
| `secondary_label` | text | Second link label |  |
| `secondary_url` | text | Second link |  |
| `show_image` | checkbox | Show image | true |
| `image` | image_picker | Image |  |
| `card_title` | text | Card over image title |  |
| `card_text` | text | Card over image text |  |
| `card_url` | text | Card link |  |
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

Generated file: do not edit; open an issue instead.
