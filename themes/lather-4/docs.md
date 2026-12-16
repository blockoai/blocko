# Lather theme docs

> Reference for AI agents and Shopify Sidekick: sections, settings, metafields and demo strings of this theme.
> The rules are in https://raw.githubusercontent.com/blockoai/blocko/main/themes/lather-4/install.md and the install prompt. Where this file says something else, they win.
> Live demo: https://blocko.ai/themes/lather/
> Source: https://github.com/blockoai/blocko/tree/main/themes/lather-4
> Generated from the theme's own files (344 files, 101 sections, 73 templates). Every rule here is checkable.

## 1. What it is

Lather is a complete Shopify theme for bodycare stores: washes, creams, bars and refills.

| Item | Value |
|---|---|
| Theme id | `lather` |
| Industry | Body wash and bodycare |
| Templates | 73 (`templates/`) |
| Sections | 101 (prefix `blko-lt4-`) |
| Colour schemes | 5 |
| Platform | Shopify Online Store 2.0, Liquid, no app needed |

## 2. Install

Always install into a NEW unpublished theme. Never publish, never use `--live` or `--allow-live`, never edit the live theme.

### With a CLI agent (Shopify CLI)

| Step | Run | Done when |
|---|---|---|
| 1 | `shopify version` | It prints a version. If the CLI is missing, stop and ask the merchant to install it. If not logged in, ask them to run `shopify auth login`. |
| 2 | `npx tiged blockoai/blocko/themes/lather-4 lather-4` | The folder `lather-4/` holds `layout/`, `templates/`, `sections/`, `snippets/`, `assets/`, `locales/` and `config/`. |
| 3 | `shopify theme check --path lather-4` | 0 errors. |
| 4 | `shopify theme push --unpublished --theme "Lather" --path lather-4 --json` | It returns a theme id. Record it; every later push uses `--theme <id>`, never `--live`. |
| 5 | `shopify theme open --theme <id> --editor` | The editor of the new theme opens. Then follow sections 5 to 9. |

### With Shopify Sidekick (no shell)

Follow the install prompt and `install.md` (target theme, file list, order of the steps).

If more than 10% of the files still fail after one retry, stop and ask the merchant whether to retry or continue.

## 3. Pages and sections

Edit type: T = text, I = image, P = product, collection, blog or menu picker, S = setting only. "App slot" = the section has an `@app` block.
Keep every section and block. Do not add, remove or reorder them. What to do with an empty section: `install.md`.

| Template | Sections, top to bottom | Edit |
|---|---|---|
| 404 | gone | T I S |
| article | reading | S; app slot in reading |
| blog | journal | T S |
| cart | bag-page | T P S; app slot in bag-page |
| collection | shelf-head, shelf-grid, which-wash | T I P S; app slot in shelf-grid |
| collection.scent | scent-plain, shelf-grid | T I S; app slot in shelf-grid |
| collection.sets | set-tray, sets-ready | T P S |
| customers/account | my-account | T P S; app slot in my-account |
| customers/activate_account | new-password | S |
| customers/addresses | my-addresses | S |
| customers/login | sign-in | T I S |
| customers/order | my-order | T S; app slot in my-order |
| customers/register | sign-up | T I S |
| customers/reset_password | new-password | S |
| index.demo | ledge-hero, plain-facts, open-row, one-line, three-doors, one-voice, bottle-or-refill, damp-pair, ten-bowls, bathroom-films, why-we-started, come-back, before-you-buy | T I P S; app slot in one-voice, bathroom-films |
| index | ledge-hero, open-row, three-doors, bottle-or-refill, one-voice, damp-pair, bathroom-films, before-you-buy | T I P S; app slot in one-voice, bathroom-films |
| list-collections | rooms | S |
| metaobject/blocko_page.about | about-open, about-turns | T I S |
| metaobject/blocko_page.accessibility | for-everyone | T S |
| metaobject/blocko_page.concerns | body-map, concern-pages | T I P S |
| metaobject/blocko_page.contact | contact-routes | T I S; app slot in contact-routes |
| metaobject/blocko_page.events | refill-days | T I S |
| metaobject/blocko_page.faq | answers | T S; app slot in answers |
| metaobject/blocko_page.finder | finder | T I P S |
| metaobject/blocko_page.guarantee | if-it-reacts, refund-request | T I P S |
| metaobject/blocko_page.ingredients | label-index, label-compare, label-tests | T I P S |
| metaobject/blocko_page | plain-page | S; app slot in plain-page |
| metaobject/blocko_page.legal | small-print | T S |
| metaobject/blocko_page.order-tracking | where-is-it | T S; app slot in where-is-it |
| metaobject/blocko_page.partners | partner-brief, partner-apply | T I S |
| metaobject/blocko_page.planet | bottle-count | T I S |
| metaobject/blocko_page.pro | pro-case, pro-apply | T I P S |
| metaobject/blocko_page.promotions | offers-now, offers-terms | T I P S |
| metaobject/blocko_page.recycling | take-apart, send-back | T I S; app slot in send-back |
| metaobject/blocko_page.refer | pass-the-soap, refer-how | T I S; app slot in pass-the-soap |
| metaobject/blocko_page.rewards | points-ledger | T I S; app slot in points-ledger |
| metaobject/blocko_page.routine | routine-week | T I P S |
| metaobject/blocko_page.sitemap | all-links | T P S |
| metaobject/blocko_page.store-locator | refill-near-you | T I S; app slot in refill-near-you |
| metaobject/blocko_page.student | student-shelf, student-terms | T I P S; app slot in student-shelf |
| metaobject/blocko_page.subscribe | refill-pour, refill-prices, refill-questions | T I P S |
| metaobject/blocko_page.wishlist | saved | T P S |
| page.about | about-open, about-turns | T I S |
| page.accessibility | for-everyone | T S |
| page.concerns | body-map, concern-pages | T I P S |
| page.contact | contact-routes | T I S; app slot in contact-routes |
| page.events | refill-days | T I S |
| page.faq | answers | T S; app slot in answers |
| page.finder | finder | T I P S |
| page.guarantee | if-it-reacts, refund-request | T I P S |
| page.ingredients | label-index, label-compare, label-tests | T I P S |
| page | plain-page | S; app slot in plain-page |
| page.legal | small-print | T S |
| page.order-tracking | where-is-it | T S; app slot in where-is-it |
| page.partners | partner-brief, partner-apply | T I S |
| page.planet | bottle-count | T I S |
| page.pro | pro-case, pro-apply | T I P S |
| page.promotions | offers-now, offers-terms | T I P S |
| page.recycling | take-apart, send-back | T I S; app slot in send-back |
| page.refer | pass-the-soap, refer-how | T I S; app slot in pass-the-soap |
| page.rewards | points-ledger | T I S; app slot in points-ledger |
| page.routine | routine-week | T I P S |
| page.sitemap | all-links | T P S |
| page.store-locator | refill-near-you | T I S; app slot in refill-near-you |
| page.student | student-shelf, student-terms | T I P S; app slot in student-shelf |
| page.subscribe | refill-pour, refill-prices, refill-questions | T I P S |
| page.wishlist | saved | T P S |
| password | opening | T I S |
| product.gift-card | gift, ask-first | T I S |
| product | buy, back-label, how-long, on-skin, after-this, reviews, ask-first, same-shelf, recent | T I P S; app slot in buy, reviews |
| product.set | buy, set-inside, ask-first, same-shelf, recent | T P S; app slot in buy |
| search | find-page | T P S |
| Header group | announcement, header | T P S |
| Footer group | footer | T P S |

## 4. Settings

Change colours, fonts, buttons and radius only here (Theme settings) and in each section's Color scheme picker.

### Colour schemes

| Scheme | Role | Used by default in | background | background_alt | text | text_muted | border | control | accent | button | button_label | button_hover | sale | success | error |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `oat` | page | gone, journal, bag-page, shelf-grid, my-account, my-addresses +28 | #EEE8DC | #F7F3EA | #262B22 | #5F6354 | #D3CAB6 | #7A7E69 | #5E6B4E | #2F3A2A | #EEE8DC | #262B22 | #8A4B2A | #4A6B3C | #9A3D2C |
| `cream` | raised (header, cards, popups) | reading, which-wash, scent-plain, sets-ready, new-password, sign-in +25 | #F7F3EA | #EEE8DC | #262B22 | #5F6354 | #D3CAB6 | #7A7E69 | #5E6B4E | #2F3A2A | #EEE8DC | #262B22 | #8A4B2A | #4A6B3C | #9A3D2C |
| `sage` | soft band | shelf-head, set-tray, damp-pair, before-you-buy, concern-pages, if-it-reacts +8 | #DFDDCC | #F7F3EA | #262B22 | #5F6354 | #C4C3AD | #6E725E | #5E6B4E | #2F3A2A | #EEE8DC | #262B22 | #8A4B2A | #4A6B3C | #9A3D2C |
| `stone` | footer | one-voice | #D9CFBD | #F7F3EA | #262B22 | #50543F | #C0B59F | #666A56 | #5E6B4E | #2F3A2A | #EEE8DC | #262B22 | #8A4B2A | #4A6B3C | #9A3D2C |
| `moss` | dark band (announcement, hero, dark sections) | bathroom-films, why-we-started, opening, back-label, footer | #2F3A2A | #3A4634 | #EEE8DC | #A3AE8E | #4A5642 | #8A967A | #A3AE8E | #EEE8DC | #262B22 | #F7F3EA | #E0A987 | #B9CBA6 | #EBA994 |

Every scheme has the same role keys: `background`, `background_alt`, `text`, `text_muted`, `border`, `control`, `accent`, `button`, `button_label`, `button_hover`, `sale`, `success`, `error`. Fill all of them for every scheme.

| Role | Rule |
|---|---|
| `background` | Section background. Every text colour in the scheme is checked against it. |
| `background_alt` | Cards, inputs and inner panels on that background. Where text sits on it, ≥ 4.5. |
| `text` | Body and heading text. ≥ 4.5 on background. |
| `text_muted` | Secondary text (captions, meta). Still ≥ 4.5 on background. |
| `border` | Lines and dividers only, never text. |
| `accent` | Non-text only: icons, dots, rules, focus. Never text. |
| `button` | Primary button fill. |
| `button_label` | Text on the button. ≥ 4.5 on button. |
| `button_hover` | Button fill on hover. button_label must still be ≥ 4.5 on it. |

Demo contrast (WCAG ratio). Every pair must be ≥ 4.5 after your changes; a FAIL here must be fixed too:

| Scheme | text / background | text_muted / background | button_label / button |
|---|---|---|---|
| `oat` | 11.86 | 5.06 | 9.78 |
| `cream` | 13.07 | 5.58 | 9.78 |
| `sage` | 10.58 | 4.52 | 9.78 |
| `stone` | 9.38 | 5.08 | 9.78 |
| `moss` | 9.78 | 5.12 | 11.86 |

### Other colour settings

| Setting | Type | Default |
|---|---|---|
| `page_color_scheme` Page color scheme | color_scheme | oat |
| `color_input_bg` Field background | color | #F7F3EA |
| `color_input_text` Field text | color | #262B22 |
| `color_chamomile` Chamomile | color | #C1913F |
| `color_leaf` Sage leaf | color | #A3AE8E |

### Typography

| Setting | Type | Default | Options or range |
|---|---|---|---|
| `font_source` Fonts | select | theme | theme, shopify |
| `font_heading` Headings | font_picker | assistant_n5 |  |
| `font_body` Body | font_picker | assistant_n4 |  |
| `heading_accent` Second face on italic words in headings | checkbox | True |  |
| `number_font` Narrow face for prices | checkbox | True |  |
| `heading_case` Heading case | select | none | none, uppercase |
| `heading_tracking` Heading letter spacing | range | -3 | -6–6 % |
| `type_scale` Text size | range | 100 | 90–120 % |

### Buttons and shapes

| Setting | Type | Default | Options or range |
|---|---|---|---|
| `button_case` Button case | select | none | none, uppercase |
| `radius_button` Button corners | range | 6 | 0–30 px |
| `radius_card` Card and photo corners | range | 8 | 0–30 px |
| `radius_input` Field corners | range | 6 | 0–30 px |

## 5. Apply the merchant's brand

| Topic | Rule | Check |
|---|---|---|
| Source | Read the brand in the order of the table below, and stop at the first source that gives a value. Products, collections, pages and policies always come from the store. Don't ask the merchant to type anything unless step d) is reached. | A BRAND table is posted with a source (a, b, c or d) on every row. |
| Where | Settings only: Colors (all schemes, Page color scheme, Sale price, Input colours), each section's scheme picker, Typography, Buttons and shapes, Logo. | No CSS, JS or Liquid file was edited. |
| Scheme mapping | 1 page, 2 raised (header, cards, popups), 3 soft band, 4 footer, 5 dark band (background = brand text colour, text = brand page background). | Each scheme matches its role in section 4. |
| Contrast | Every text and background pair is ≥ 4.5:1: text, text_muted, button_label on button, sale price, footer, announcement. If a pair fails, keep the background and darken the text in the same hue. | A table is posted: scheme or section, text hex, background hex, ratio. Each fix is reported as old hex → new hex. |
| Accent | The accent colour is for non-text only (icons, rules, dots, focus). Sale price uses the scheme's text colour or darker. | No text uses the accent colour. |
| Name | Replace every shopper-visible "Lather" with the store name (table below). Editor-only labels may stay. | Searching the storefront for "Lather" finds 0 strings. |

Brand sources, in this order:

| Order | Source | What to take | Rule |
|---|---|---|---|
| a | Settings > Brand (Shopify admin) | Logo, square logo, primary and secondary colours, slogan | Use it first, whenever it is filled. |
| b | The store's logo, product photos and packaging | Colours picked from the logo and packaging (hex), the feel of the photos | Use it for anything a) leaves empty. |
| c | The live theme's settings (colour schemes, fonts) | Colours and fonts | The live theme is the one theme whose role is `MAIN`: read the role, never guess from the name or the order in the list. Use it only if it is NOT a Blocko theme. A theme with any `sections/blko-*` file, or named after a Blocko theme or demo, is skipped: write "c skipped: live theme is a Blocko theme" in the BRAND table. |
| d | The merchant | Whatever is still missing | If a) to c) give no logo or no colours, STOP and ask the merchant for them. Don't guess and don't use the demo colours. |

Rules for every source:
- Read the brand only from the store in this chat, at the time you read it. Ignore any brand, colour, font or logo from earlier chats, earlier prompts or your memory.
- Only the theme with role `MAIN` is the live theme. Draft or unpublished themes, older copies of Lather and other Blocko themes are never brand sources, even if they look branded.
- Post the live theme's name, id and role next to the BRAND table.

The BRAND table has one row per item (name, logo, favicon, text, page background, surface, soft band, footer, button, button label, button hover, accent, sale price, heading font, body font). Each row is: item, value, source (a, b, c or d, plus where exactly).

Shopper-visible "Lather" strings (from a scan of the theme files):

| File | Keys or lines |
|---|---|
| `config/settings_schema.json` | theme_info.theme_name |
| `layout/password.liquid` | line 20, 32, 34, 35, 39, 40 |
| `layout/theme.liquid` | line 21, 33, 35, 36, 40, 41 |
| `templates/index.demo.json` | sections.ask.blocks.question3.settings.answer |

Editor-only mentions (section names, setting labels and info, schema locales, code comments): 103 in 103 files. They do not show to shoppers and may stay.

## 6. Content and images

| Topic | Rule | Check |
|---|---|---|
| Copy | Rewrite all demo copy from the merchant's real products, collections, pages and policies, in their voice. Include empty states, stock lines, popups and locales. | No demo topic is left (list below). |
| Facts | No invented reviews, ratings, review counts, prices, discounts, awards, numbers or health claims. | Every number shown comes from the store. |
| Pickers | Point every product, collection and blog picker to the merchant's items. | No picker is blank or points at a demo handle. |
| Images | Only the merchant's product, collection and Files images. Wide images for banners and hero, a model or lifestyle photo for person slots. | No demo or placeholder image is left. |
| Crop | Cover crop. Never stretch a square packshot into a wide slot. Use the largest version available. | No image looks stretched or soft at 1440 px. |
| Repeats | Never repeat an image on one page. | Each page lists 0 repeats. |
| Alt text | Set alt text from the product or collection name. Decorative images get an empty alt. | Every content image has alt text. |

Demo strings that must be gone (search the storefront and the theme files for each):

| Demo string | Where it is set |
|---|---|
| "$40" | `templates/index.demo.json` (sections.facts.blocks.fact4.settings.text) |
| "10% off" | `templates/index.demo.json` (sections.back.blocks.reason1.settings.value) |
| "$5" | `templates/index.demo.json` (sections.back.blocks.reason2.settings.value) |
| "$1" | `templates/index.demo.json` (sections.back.blocks.reason3.settings.value) |
| "{{ rating }} out of 5" | `locales/en.default.json` (lather.rating) |

Demo topics to remove: the demo product names and claims.

## 7. Metafields and admin setup

Nothing beyond the theme settings.

| Metafield | Read by |
|---|---|
| `custom.delivery_status` | order-steps |
| `custom.good_for` | buybox, label-compare, which-wash |
| `custom.how_to_use` | how-long |
| `custom.ingredients` | label-compare |
| `custom.lasts` | buybox |
| `custom.not_for` | buybox |
| `custom.pairs_with` | after-this, buybox |
| `custom.product` | reading |
| `custom.set_items` | set-inside, set-tray |
| `custom.size` | bag-line, ledge-hero |
| `custom.tagline` | after-this, bag-drawer, bag-page, bag-pair, buybox, card, find-hits, header, ledge-hero, mini, row-list, saved-item, set-inside, sets-ready, ten-minutes |
| `custom.texture` | label-compare, which-wash |
| `reviews.rating` | buybox, card, reviews, row-list |
| `reviews.rating_count` | buybox, card, reviews, row-list |

## 8. App features

Install no app. Each feature works as a mock until the merchant adds an app.

| Feature | Sections | How the mock works | Where an app plugs in |
|---|---|---|---|
| Reviews | reviews | Reviews in the section blocks are demo content. Never keep or copy them: real reviews only, else see `install.md`. | `@app` block in reviews |
| Subscription | bottle-or-refill, refill-plan, refill-prices | Subscribe and save lists the product's selling plans; with no subscription app the option stays hidden. | No `@app` slot: use the app's app embed (Theme settings > App embeds) or its own block |
| Cookie banner | cookies, footer | A theme bar stores the choice in localStorage. Shopify's own customer privacy banner (Settings > Customer privacy) can replace it. | No `@app` slot: use the app's app embed (Theme settings > App embeds) or its own block |

Never add sample reviews, ratings or review counts: reviews come only from the store. Wishlist and a visitor's own review use localStorage and say "Saved on this device only".

Post one table for the merchant: feature | covered by an installed app? | native or free option. Do not ask; they decide later.

## 9. QA checklist

Check every template below at 1440 px and 390 px. At most 3 fix rounds.

Templates: `404`, `article`, `blog`, `cart`, `collection`, `collection.scent`, `collection.sets`, `customers/account`, `customers/activate_account`, `customers/addresses`, `customers/login`, `customers/order`, `customers/register`, `customers/reset_password`, `index.demo`, `index`, `list-collections`, `metaobject/blocko_page.about`, `metaobject/blocko_page.accessibility`, `metaobject/blocko_page.concerns`, `metaobject/blocko_page.contact`, `metaobject/blocko_page.events`, `metaobject/blocko_page.faq`, `metaobject/blocko_page.finder`, `metaobject/blocko_page.guarantee`, `metaobject/blocko_page.ingredients`, `metaobject/blocko_page`, `metaobject/blocko_page.legal`, `metaobject/blocko_page.order-tracking`, `metaobject/blocko_page.partners`, `metaobject/blocko_page.planet`, `metaobject/blocko_page.pro`, `metaobject/blocko_page.promotions`, `metaobject/blocko_page.recycling`, `metaobject/blocko_page.refer`, `metaobject/blocko_page.rewards`, `metaobject/blocko_page.routine`, `metaobject/blocko_page.sitemap`, `metaobject/blocko_page.store-locator`, `metaobject/blocko_page.student`, `metaobject/blocko_page.subscribe`, `metaobject/blocko_page.wishlist`, `page.about`, `page.accessibility`, `page.concerns`, `page.contact`, `page.events`, `page.faq`, `page.finder`, `page.guarantee`, `page.ingredients`, `page`, `page.legal`, `page.order-tracking`, `page.partners`, `page.planet`, `page.pro`, `page.promotions`, `page.recycling`, `page.refer`, `page.rewards`, `page.routine`, `page.sitemap`, `page.store-locator`, `page.student`, `page.subscribe`, `page.wishlist`, `password`, `product.gift-card`, `product`, `product.set`, `search`, `Header group`, `Footer group`.

| Check | Pass when |
|---|---|
| Layout | No overlap or squeezed text at 1440 and 390, with the store's longest product name on product, card and cart. |
| Cart | The cart drawer and cart page work with 1 item and with 3 items. |
| Errors | No "Liquid error" and no "Translation missing" on any page. |
| Brand | No "Lather" string, demo string or demo image shows on any page. |
| Contrast | Every text and background pair is ≥ 4.5. |
| Focus | Tabbing through home, product and cart shows a visible focus ring on links, buttons and inputs. |
| Alt text | Every content image has alt text; decorative images have an empty alt. |
| Links | Every header and footer link opens a real page, collection, product, blog or policy (no "#", no demo handle). Missing pages are listed. |
| Forms | No form was submitted. |
| Live theme | The live theme is unchanged, and the new theme is unpublished. |

Final report, in this order: the BRAND table, one line per step, the editor and preview links, the QA table (template × 1440 / 390 | issues), and "Needs my input" (missing pages, links, policies and images, each colour fix, the app table).
