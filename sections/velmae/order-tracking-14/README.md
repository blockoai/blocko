# Order tracking 14 - Track your order

Track your order

- Id: `block:order-tracking-14`
- Preview: https://blocko.ai/ds/embed/order-tracking/14/?theme=velmae
- Page: https://blocko.ai/blocks/order-tracking-14/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Order tracking 14 - Track your order" (id block:order-tracking-14) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-order-tracking-14.css`
- `assets/blko-order-tracking-14.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-order-tracking-14.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Track your order |
| `intro` | textarea | Text | Find your parcel, from the shipping email to the carrier’s latest update. |
| `account_heading` | text | Account heading | Track from your account |
| `account_text` | textarea | Account text | See your order status and find the exact shade you bought. |
| `email_heading` | text | Email heading | Track from your email |
| `email_text` | textarea | Email text | If you checked out as a guest, open the tracking link in your shipping confirmat |
| `faq_heading` | text | Heading | Delivery questions |
| `contact_link` | url | Contact link |  |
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

### Question (`question`)

| id | type | label | default |
| --- | --- | --- | --- |
| `question` | text | Question |  |
| `answer` | richtext | Answer |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
