# Referral 07 - Invite

Invite

- Id: `block:referral-07`
- Preview: https://blocko.ai/ds/embed/referral/07/?theme=velmae
- Page: https://blocko.ai/blocks/referral-07/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Referral 07 - Invite" (id block:referral-07) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-referral-07.css`
- `assets/blko-referral-07.js`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-button.liquid`
- `snippets/blko-vm-icon.liquid`
- `snippets/blko-vm-media-fallback.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-referral-07.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Share what works |
| `heading_2` | text | Heading, second line |  |
| `intro` | textarea | Intro | Invite a friend to try the shade that suits them. |
| `friend_label` | text | Friend label | Your friend gets |
| `friend_value` | text | Friend value |  |
| `friend_text` | text | Friend detail |  |
| `you_label` | text | Your label | You get |
| `you_value` | text | Your value |  |
| `you_text` | text | Your detail |  |
| `signed_out_heading` | text | Signed-out heading | Get your invite link |
| `signed_out_text` | text | Signed-out text | Sign in or create an account to start inviting. |
| `signed_in_heading` | text | Signed-in heading | Share the store |
| `link_label` | text | Link label | Store link |
| `share_url` | url | Link to share |  |
| `email_subject` | text | Email subject | A shade worth trying |
| `fine_print` | text | Fine print |  |
| `image` | image_picker | Main image |  |
| `image_2` | image_picker | Small image |  |
| `inset_caption` | text | Small image caption |  |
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
