# Ingredients 11 - What's in it

What's in it

- Id: `block:ingredients-11`
- Preview: https://blocko.ai/ds/embed/ingredients/11/?theme=velmae
- Page: https://blocko.ai/blocks/ingredients-11/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Ingredients 11 - What's in it" (id block:ingredients-11) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ingredients-11.css`
- `assets/blko-ingredients-11.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `snippets/blko-vm-variant-image.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-ingredients-11.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | What’s in it |
| `intro` | textarea | Text | Look up ingredients by product and see what each one does in the formula. |
| `show_image` | checkbox | Show image | true |
| `image` | image_picker | Formula texture photo |  |
| `lookup_heading` | text | Product list heading | Look up a product |
| `products` | product_list | Products |  |
| `commitment_title_1` | text | Commitment 1 title | A job for your skin |
| `commitment_1` | text | Commitment 1 description | See what each base is designed to do for your skin. |
| `commitment_title_2` | text | Commitment 2 title | Finish in plain words |
| `commitment_2` | text | Commitment 2 description | See how each base is meant to look and feel when you wear it. |
| `commitment_title_3` | text | Commitment 3 title | Why it’s in the formula |
| `commitment_3` | text | Commitment 3 description | Featured ingredients come with a short explanation of what they do. |
| `commitment_title_4` | text | Commitment 4 title | The complete list |
| `commitment_4` | text | Commitment 4 description | Check the product packaging for the full ingredient list. |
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

### Product ingredients (`formula`)

| id | type | label | default |
| --- | --- | --- | --- |
| `product` | product | Product |  |
| `full_list` | richtext | Verified full ingredient list |  |
| `ingredient_1` | text | Ingredient 1 |  |
| `role_1` | text | What ingredient 1 does |  |
| `ingredient_2` | text | Ingredient 2 |  |
| `role_2` | text | What ingredient 2 does |  |
| `ingredient_3` | text | Ingredient 3 |  |
| `role_3` | text | What ingredient 3 does |  |

Generated file: do not edit; open an issue instead.
