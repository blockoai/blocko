# Events 06 - Upcoming dates

Upcoming dates

- Id: `block:events-06`
- Preview: https://blocko.ai/ds/embed/events/06/?theme=velmae
- Page: https://blocko.ai/blocks/events-06/

## Paste this into your coding agent

```text
Use the Blocko MCP (https://blocko.ai/mcp) to install the block "Events 06 - Upcoming dates" (id block:events-06) into my Shopify theme. Call get_item_source with that id for the files. It is one Shopify section: copy its files into the same folders of the theme, merge locales/en.default.json keys (never replace the file), then add the section in the Theme Editor. Before changing anything, ask me which theme, template and position; never edit the live theme. Keep the blko- class prefix and CSS tokens, keep custom elements idempotent and run shopify theme check.
```

## Install

Copy every file into the same folder of your theme (`sections/`, `snippets/`, `assets/`). Merge `locales/en.default.blko.json` into your `locales/en.default.json` (add keys, never replace the file). Then add the section in the Theme Editor (Add section).
Never overwrite an existing file with the same name without comparing it first. Run `shopify theme check` afterwards.

## Files

- `assets/blko-events-06.css`
- `assets/blko-events-06.js`
- `assets/blko-f-libre-caslon-display.woff2`
- `assets/blko-f-rethink-sans.woff2`
- `assets/blko-ui-core.css`
- `assets/blko-ui-motion.js`
- `snippets/blko-fonts-velmae.liquid`
- `snippets/blko-vm-icon.liquid`
- `locales/en.default.json` (merge)
- `sections/blko-events-06.liquid`

## Section settings

| id | type | label | default |
| --- | --- | --- | --- |
| `scheme` | select | Colour scheme | porcelain |
| `heading` | text | Heading | Upcoming |
| `book_label` | text | Book button | Book a spot |
| `waitlist_label` | text | Full event button | Join the waitlist |
| `empty_heading` | text | No events heading | No dates right now |
| `empty_text` | textarea | No events text | New dates go to our email list first. |
| `empty_city_text` | text | No events in a city | Nothing in this city yet. |
| `notify_label` | text | Notify link label | Get an email |
| `notify_link` | url | Notify link |  |
| `show_form` | checkbox | Show booking form | true |
| `form_heading` | text | Heading | Book a spot |
| `form_text` | textarea | Text |  |
| `submit_label` | text | Submit label | Send request |
| `form_note` | text | Note under the button |  |
| `success_text` | text | Sent message | Sent. We'll confirm by email. |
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

### Event (`event`)

| id | type | label | default |
| --- | --- | --- | --- |
| `title` | text | Title | Event |
| `date` | text | Date |  |
| `time` | text | Time |  |
| `kind` | select | Type | session |
| `venue` | text | Venue |  |
| `city` | text | City |  |
| `text` | textarea | Description |  |
| `status` | select | Spots | open |
| `link` | url | Booking link |  |
| `image` | image_picker | Image |  |

Generated file: do not edit; open an issue instead.
