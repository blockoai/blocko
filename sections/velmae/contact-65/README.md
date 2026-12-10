# Contact 65 - Pro application

Pro application

- Id: `block:contact-65`
- Preview: https://blocko.ai/ds/embed/contact/65/?theme=velmae
- Page: https://blocko.ai/blocks/contact-65/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Contact 65 - Pro application" (id block:contact-65) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-contact-65.css`
- `assets/blko-contact-65.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-contact-65.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | espresso |
| `anchor` | text | Section anchor | apply |
| `heading` | text | Heading | Apply |
| `text` | richtext | Text |  |
| `requirements_heading` | text | Requirements heading | What we ask for |
| `questions_heading` | text | Questions heading | Questions |
| `form_heading` | text | Form heading | Your details |
| `form_name` | text | Form name in the message | Pro application |
| `role_label` | text | Role field label | Your work |
| `roles` | text | Role choices | Makeup artist, Esthetician, Salon or spa, Other |
| `message_label` | text | Message label | Tell us about your work |
| `consent` | text | Consent line |  |
| `submit_label` | text | Button label | Send application |
| `success` | text | Success message | Thanks. Your application has been sent. |
| `note` | text | Note under the button |  |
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

### Requirement (`requirement`)

| id | type | label | default |
| --- | --- | --- | --- |
| `text` | text | Text |  |

### Question (`question`)

| id | type | label | default |
| --- | --- | --- | --- |
| `question` | text | Question |  |
| `answer` | richtext | Answer |  |

### @app (`@app`)

_No settings._

Generated file: do not edit; open an issue instead.
