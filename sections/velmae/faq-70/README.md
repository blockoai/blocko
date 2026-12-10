# FAQ 70 - Terms and questions

Terms and questions

- Id: `block:faq-70`
- Preview: https://blocko.ai/ds/embed/faq/70/?theme=velmae
- Page: https://blocko.ai/blocks/faq-70/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "FAQ 70 - Terms and questions" (id block:faq-70) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-faq-70.css`
- `assets/blko-faq-70.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-faq-70.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `terms_heading` | text | Terms heading | The details |
| `terms_link` | url | Full terms link |  |
| `terms_link_label` | text | Full terms label | Read the full terms |
| `heading` | text | Questions heading | Questions |
| `open_first` | checkbox | Open the first question | true |
| `related_heading` | text | Related links heading | Related |
| `help_text` | text | Help line | Still wondering? |
| `help_link` | url | Help link |  |
| `help_link_label` | text | Help link label | Ask us |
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

### Term row (`term`)

| id | type | label | default |
| --- | --- | --- | --- |
| `label` | text | Label | Term |
| `value` | text | Value | Detail |

### Question (`faq`)

| id | type | label | default |
| --- | --- | --- | --- |
| `question` | text | Question | Question |
| `answer` | richtext | Answer | <p>Answer</p> |

### Related link (`link`, max 6)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Title | Link |
| `text` | text | Detail |  |
| `link` | url | Link |  |

Generated file: do not edit; open an issue instead.
