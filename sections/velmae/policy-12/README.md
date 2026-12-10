# Policy 12 - Sitemap

Sitemap

- Id: `block:policy-12`
- Preview: https://blocko.ai/ds/embed/policy/12/?theme=velmae
- Page: https://blocko.ai/blocks/policy-12/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Policy 12 - Sitemap" (id block:policy-12) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-policy-12.css`
- `assets/blko-policy-12.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-policy-12.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Sitemap |
| `text` | richtext | Introduction | <p>Every part of the store in one list.</p> |
| `show_collections` | checkbox | List collections | true |
| `show_products` | checkbox | List products | true |
| `product_limit` | range | Products listed | 50 |
| `page_handles` | text | Pages to list | about,contact,faq,shade-finder,shades,whats-in-it,rewards,refer,refill,planet,re |
| `blog` | blog | Blog |  |
| `help_text` | text | Help text |  |
| `help_label` | text | First button label |  |
| `help_url` | url | First button link |  |
| `help_label_2` | text | Second button label |  |
| `help_url_2` | url | Second button link |  |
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

### Menu (`menu`)

| id | type | label | default |
| --- | --- | --- | --- |
| `menu` | link_list | Menu |  |
| `title` | text | Title override |  |

Generated file: do not edit; open an issue instead.
