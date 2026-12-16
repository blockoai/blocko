# Balm theme docs

> Reference for AI agents and Shopify Sidekick: sections, settings, metafields and demo strings of this theme.
> The rules are in https://raw.githubusercontent.com/blockoai/blocko/main/themes/balm-3/install.md and the install prompt. Where this file says something else, they win.
> Live demo: https://blocko.ai/themes/balm/
> Source: https://github.com/blockoai/blocko/tree/main/themes/balm-3
> Generated from the theme's own files (197 files, 85 sections, 72 templates). Every rule here is checkable.

## 1. What it is

Face care on warm paper: Bodoni Moda headlines over Karla, amber glass in morning light, and every ingredient listed with its percentage.

| Item | Value |
|---|---|
| Theme id | `balm` |
| Industry | Skincare |
| Templates | 72 (`templates/`) |
| Sections | 85 (prefix `blko-bm-`) |
| Colour schemes | 5 |
| Platform | Shopify Online Store 2.0, Liquid, no app needed |

**Pages.** Home, product (with a set and a gift card version), collection, all collections, set builder, bag, search, journal, customer accounts and 25 page templates: about, ingredients, origin, routine, texture compare, skin finder, help, contact, returns, order tracking, saved items, legal, accessibility, site map, rewards, refill, offers, refer, packs, recycling, shops, students, trade, partners and events.

**Features.** Recipe table with percentages, "lasts about" for each size, texture compare, five-question skin finder, morning and evening routine, set builder, refill calculator, free shipping and free trial bar, quick look, saved items, back in stock, order tracking.

## 2. Install

Always install into a NEW unpublished theme. Never publish, never use `--live` or `--allow-live`, never edit the live theme.

### With a CLI agent (Shopify CLI)

Follow the install prompt and `install.md` > Command line agent. Leave `install.md`, `docs.md` and `seeded/` out of the folder you push.

### With Shopify Sidekick (no shell)

Follow the install prompt and `install.md` (target theme, file list, order of the steps).

If more than 10% of the files still fail after one retry, stop and ask the merchant whether to retry or continue.

## 3. Pages and sections

Edit type: T = text, I = image, P = product, collection, blog or menu picker, S = setting only. "App slot" = the section has an `@app` block.
Keep every section and block. Do not add, remove or reorder them. What to do with an empty section: `install.md`.

| Template | Sections, top to bottom | Edit |
|---|---|---|
| 404 | 404, product-recs | T I P S |
| article | article | S |
| blog | journal | T S |
| cart | cart-page | T I S; app slot in cart-page |
| collection | collection | T I P S |
| collection.sets | collection, build | T I P S |
| customers/account | account | T P S; app slot in account |
| customers/activate_account | access | T I S |
| customers/addresses | addresses | S |
| customers/login | access | T I S |
| customers/order | order | P S |
| customers/register | access | T I S |
| customers/reset_password | access | T I S |
| index | home-hero, home-picks, home-skin, home-recipe, home-plant, home-routine, home-trials | T I P S |
| list-collections | collections | T S |
| metaobject/blocko_page.about | about-open, about-story, about-rules, about-range | T I P S |
| metaobject/blocko_page.accessibility | a11y | T S |
| metaobject/blocko_page.events | events | T I S |
| metaobject/blocko_page.faq | help | T P S |
| metaobject/blocko_page.feel | feel, feel-first | T I P S |
| metaobject/blocko_page.guarantee | promise, questions | T I P S |
| metaobject/blocko_page.ingredients | rule, glossary, leave-out | T I P S |
| metaobject/blocko_page | page | S |
| metaobject/blocko_page.legal | legal | T P S |
| metaobject/blocko_page.order-tracking | track | T I P S; app slot in track |
| metaobject/blocko_page.origin | origin, origin-in | T I P S |
| metaobject/blocko_page.partners | partners | T I S; app slot in partners |
| metaobject/blocko_page.planet | planet, planet-less | T I P S |
| metaobject/blocko_page.pro | pro, questions | T I P S |
| metaobject/blocko_page.promotions | offers | T I S |
| metaobject/blocko_page.recycling | recycle | T I S |
| metaobject/blocko_page.refer | refer, refer-try | T I P S; app slot in refer |
| metaobject/blocko_page.refill | refill, refill-how, questions | T I P S |
| metaobject/blocko_page.rewards | rewards, rewards-shelf, questions | T I P S; app slot in rewards |
| metaobject/blocko_page.routine | day, day-order | T I P S |
| metaobject/blocko_page.sitemap | sitemap | T P S |
| metaobject/blocko_page.skin-finder | finder | T I P S |
| metaobject/blocko_page.store-locator | shops | T I S; app slot in shops |
| metaobject/blocko_page.student | student | T I P S; app slot in student |
| metaobject/blocko_page.wishlist | saved | T I P S |
| page.about | about-open, about-story, about-rules, about-range | T I P S |
| page.accessibility | a11y | T S |
| page.contact | contact | T I P S |
| page.events | events | T I S |
| page.faq | help | T P S |
| page.feel | feel, feel-first | T I P S |
| page.guarantee | promise, questions | T I P S |
| page.ingredients | rule, glossary, leave-out | T I P S |
| page | page | S |
| page.legal | legal | T P S |
| page.order-tracking | track | T I P S; app slot in track |
| page.origin | origin, origin-in | T I P S |
| page.partners | partners | T I S; app slot in partners |
| page.planet | planet, planet-less | T I P S |
| page.pro | pro, questions | T I P S |
| page.promotions | offers | T I S |
| page.recycling | recycle | T I S |
| page.refer | refer, refer-try | T I P S; app slot in refer |
| page.refill | refill, refill-how, questions | T I P S |
| page.rewards | rewards, rewards-shelf, questions | T I P S; app slot in rewards |
| page.routine | day, day-order | T I P S |
| page.sitemap | sitemap | T P S |
| page.skin-finder | finder | T I P S |
| page.store-locator | shops | T I S; app slot in shops |
| page.student | student | T I P S; app slot in student |
| page.wishlist | saved | T I P S |
| password | opening | T I S |
| product.gift-card | product-main, gift-how | T I P S; app slot in product-main |
| product | product-main, product-subnav, product-recipe, product-feel, product-use, product-worn, product-reviews, product-faq, product-recs, product-recent | T I P S; app slot in product-main, product-reviews |
| product.set | product-main, set-inside, product-faq, product-recs, product-recent | T P S; app slot in product-main |
| search | search-page | T P S |
| Header group | announcement, header | T P S |
| Footer group | footer | T P S |

## 4. Settings

Change colours, fonts, buttons and radius only here (Theme settings) and in each section's Color scheme picker.

### Colour schemes

| Scheme | Role | Used by default in | background | background_alt | text | text_muted | border | accent | button | button_label | button_hover | card | control | sale | success | error |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `paper` | page | article, journal, cart-page, collection, account, access +42 | #F4EFE6 | #ECE5D8 | #24211C | #6C655B | #DCD3C3 | #A8611C | #24211C | #F4EFE6 | #3A352D | #FAF7F1 | #857C6D | #9A3412 | #4C5B3C | #9A3412 |
| `cream` | raised (header, cards, popups) | product-recs, build, home-recipe, about-rules, questions, glossary +12 | #ECE5D8 | #E6D9C3 | #24211C | #645D53 | #D3C8B5 | #A8611C | #24211C | #F4EFE6 | #3A352D | #F4EFE6 | #7D7465 | #9A3412 | #46553A | #93310F |
| `oat` | soft band | 404, home-hero, announcement | #E6D9C3 | #D9C9AD | #24211C | #5C5448 | #CBBB9F | #8A4D14 | #24211C | #F4EFE6 | #3A352D | #F0E7D6 | #756A58 | #8A2E0F | #3F4D34 | #8A2E0F |
| `linen` | footer | pickers only | #D9C9AD | #CDBB9A | #24211C | #51493D | #BFAD8C | #7A4210 | #24211C | #F4EFE6 | #3A352D | #E6D9C3 | #6A5F4C | #7E290C | #38462D | #7E290C |
| `cocoa` | dark band (announcement, hero, dark sections) | about-open, feel-first, origin-in, planet-less, product-feel | #2B231D | #3A3028 | #F4EFE6 | #C9BBA6 | #4C4036 | #D69A56 | #F4EFE6 | #24211C | #E6D9C3 | #3A3028 | #93836E | #E3A66A | #B7C7A2 | #F0B196 |

Every scheme has the same role keys: `background`, `background_alt`, `text`, `text_muted`, `border`, `accent`, `button`, `button_label`, `button_hover`, `card`, `control`, `sale`, `success`, `error`. Fill all of them for every scheme.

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
| `paper` | 14.00 | 5.02 | 14.00 |
| `cream` | 12.80 | 5.19 | 14.00 |
| `oat` | 11.52 | 5.35 | 14.00 |
| `linen` | 9.86 | 5.45 | 14.00 |
| `cocoa` | 13.47 | 8.19 | 14.00 |

### Other colour settings

| Setting | Type | Default |
|---|---|---|
| `page_color_scheme` Page color scheme | color_scheme | paper |
| `color_input_bg` Input background | color | #FAF7F1 |
| `color_input_text` Input text | color | #24211C |
| `color_photo_text` Text on photos | color | #F4EFE6 |
| `color_photo_shade` Shade on photos | color | #24180E |

### Typography

| Setting | Type | Default | Options or range |
|---|---|---|---|
| `font_source` Font source | select | theme | theme, shopify |
| `font_heading` Headings | font_picker | bodoni_moda_n4 |  |
| `font_body` Body | font_picker | karla_n4 |  |
| `type_scale` Type scale | range | 100 | 90–115 % |

### Buttons and shapes

| Setting | Type | Default | Options or range |
|---|---|---|---|
| `button_case` Button text | select | none | none, uppercase |
| `button_tracking` Button letter spacing | range | 2 | 0–20 % |
| `button_weight` Button weight | select | 500 | 400, 500, 600, 700, 800 |
| `radius_button` Button corner radius | range | 0 | 0–40 px |
| `radius_card` Card corner radius | range | 0 | 0–40 px |
| `radius_image` Image corner radius | range | 0 | 0–40 px |
| `radius_input` Input corner radius | range | 0 | 0–24 px |

## 5. Apply the merchant's brand

| Topic | Rule | Check |
|---|---|---|
| Source | Read the brand in the order of the table below, and stop at the first source that gives a value. Products, collections, pages and policies always come from the store. Never ask the merchant to type a brand value. | A BRAND table is posted with a source (a, b, c or d) on every row. |
| Where | Settings only: Colors (all schemes, Page color scheme, Sale price, Input colours), each section's scheme picker, Typography, Buttons and shapes, Logo. | No CSS, JS or Liquid file was edited. |
| Scheme mapping | 1 page, 2 raised (header, cards, popups), 3 soft band, 4 footer, 5 dark band (background = brand text colour, text = brand page background). | Each scheme matches its role in section 4. |
| Contrast | Every text and background pair is ≥ 4.5:1: text, text_muted, button_label on button, sale price, footer, announcement. If a pair fails, keep the background and darken the text in the same hue. | A table is posted: scheme or section, text hex, background hex, ratio. Each fix is reported as old hex → new hex. |
| Accent | The accent colour is for non-text only (icons, rules, dots, focus). Sale price uses the scheme's text colour or darker. | No text uses the accent colour. |
| Name | Replace every shopper-visible "Balm" with the store name (table below). Editor-only labels may stay. | Searching the storefront for "Balm" finds 0 strings. |

Brand sources, in this order:

| Order | Source | What to take | Rule |
|---|---|---|---|
| a | Settings > Brand (Shopify admin) | Logo, square logo, primary and secondary colours, slogan | Use it first, whenever it is filled. |
| b | The store's logo, product photos and packaging | Colours picked from the logo and packaging (hex), the feel of the photos | Use it for anything a) leaves empty. |
| c | The live theme's settings (colour schemes, fonts) | Colours; fonts only to describe the brand | The live theme is the one theme whose role is `MAIN`: read the role, never guess from the name. Use its colours even when it is a Blocko theme. Skip them only when they are still that theme's default palette, and write "c skipped: default palette". Read only. |
| d | None of these | Nothing | Keep the Balm default palette and the text logo, and list "add your logo and colours" in Needs my input. Never STOP and never ask the merchant for a colour. |

Rules for every source:
- Read the brand only from the store in this chat, at the time you read it. Ignore any brand, colour, font or logo from earlier chats, earlier prompts or your memory.
- Only the theme with role `MAIN` is the live theme. Draft or unpublished themes, older copies of Balm: never brand sources, even if they look branded.
- Post the live theme's name, id and role next to the BRAND table.

The BRAND table has one row per item (name, logo, favicon, text, page background, surface, soft band, footer, button, button label, button hover, accent, sale price, heading font, body font). Each row is: item, value, source (a, b, c or d, plus where exactly).

Shopper-visible "Balm" strings (from a scan of the theme files):

| File | Keys or lines |
|---|---|
| `config/settings_schema.json` | theme_info.theme_name |
| `sections/blko-bm-header.liquid` | line 13 |
| `snippets/blko-bm-tokens.liquid` | line 2, 3, 15, 16, 17 |

Editor-only mentions (section names, setting labels and info, schema locales, code comments): 1 in 1 files. They do not show to shoppers and may stay.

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
| none found |  |

Demo topics to remove: the demo product names and claims.

## 7. Metafields and admin setup

| What | Where | Needed for |
|---|---|---|
| Product metafields `custom.*` (table below) | Settings > Custom data | Recipe, feel, how to use, good for, what is inside a set |
| Template `product.set` on sets, `collection.sets` on the sets collection | Product and collection pages | What's inside, set builder |
| Automatic discounts for 3 and 5 products | Discounts | Set builder savings (`three`, `five`) |
| Automatic discount that makes a trial size free | Discounts | Free trial (`cart_trial_minimum`) |
| Selling plans | A subscription app | Subscribe, refill schedule |
| Pages on the `page.<handle>` templates | Online Store > Pages | Every content, help and program page |

Without these the related rows stay hidden. `seeded/` holds ready templates for a store that takes the sample products; it is not part of the theme.

| Metafield | Read by |
|---|---|
| `custom.amount` | account, product-main, refill |
| `custom.delivery_status` | track |
| `custom.goes_after` | bag |
| `custom.inci` | product-recipe |
| `custom.organic_share` | product-recipe |
| `custom.plant` | bag, product-use |
| `custom.points` | rewards, rewards-shelf |
| `custom.products` | article |
| `custom.recipe` | glossary, home-recipe, origin-in, product-recipe |
| `custom.referral_link` | refer |
| `custom.set_items` | bag, build, home-routine, product-main, set-inside |
| `custom.set_trial` | bag, product-main, set-inside |
| `custom.step` | bag, product-recs, product-use |
| `custom.tagline` | bag, finder, home-routine, product-use, refer-try, search-overlay, set-inside |
| `custom.texture_image` | set-inside |
| `reviews.rating` | card, product-main, product-reviews |
| `reviews.rating_count` | card, product-main, product-reviews |

## 8. App features

Install no app. Each feature works as a mock until the merchant adds an app.

| Feature | Sections | How the mock works | Where an app plugs in |
|---|---|---|---|
| Reviews | home-reviews, product-reviews | Reviews in the section blocks are demo content. Never keep or copy them: real reviews only, else see `install.md`. | `@app` block in home-reviews, product-reviews |
| Subscription | build, origin-in, product-main, quick-item, refill | Subscribe and save lists the product's selling plans; with no subscription app the option stays hidden. | `@app` block in product-main |
| Cookie banner | consent, footer | A theme bar stores the choice in localStorage. Shopify's own customer privacy banner (Settings > Customer privacy) can replace it. | No `@app` slot: use the app's app embed (Theme settings > App embeds) or its own block |

Never add sample reviews, ratings or review counts: reviews come only from the store. Wishlist and a visitor's own review use localStorage and say "Saved on this device only".

Post one table for the merchant: feature | covered by an installed app? | native or free option. Do not ask; they decide later.

## 9. QA checklist

Check every template below at 1440 px and 390 px. At most 3 fix rounds.

Templates: `404`, `article`, `blog`, `cart`, `collection`, `collection.sets`, `customers/account`, `customers/activate_account`, `customers/addresses`, `customers/login`, `customers/order`, `customers/register`, `customers/reset_password`, `index`, `list-collections`, `metaobject/blocko_page.about`, `metaobject/blocko_page.accessibility`, `metaobject/blocko_page.events`, `metaobject/blocko_page.faq`, `metaobject/blocko_page.feel`, `metaobject/blocko_page.guarantee`, `metaobject/blocko_page.ingredients`, `metaobject/blocko_page`, `metaobject/blocko_page.legal`, `metaobject/blocko_page.order-tracking`, `metaobject/blocko_page.origin`, `metaobject/blocko_page.partners`, `metaobject/blocko_page.planet`, `metaobject/blocko_page.pro`, `metaobject/blocko_page.promotions`, `metaobject/blocko_page.recycling`, `metaobject/blocko_page.refer`, `metaobject/blocko_page.refill`, `metaobject/blocko_page.rewards`, `metaobject/blocko_page.routine`, `metaobject/blocko_page.sitemap`, `metaobject/blocko_page.skin-finder`, `metaobject/blocko_page.store-locator`, `metaobject/blocko_page.student`, `metaobject/blocko_page.wishlist`, `page.about`, `page.accessibility`, `page.contact`, `page.events`, `page.faq`, `page.feel`, `page.guarantee`, `page.ingredients`, `page`, `page.legal`, `page.order-tracking`, `page.origin`, `page.partners`, `page.planet`, `page.pro`, `page.promotions`, `page.recycling`, `page.refer`, `page.refill`, `page.rewards`, `page.routine`, `page.sitemap`, `page.skin-finder`, `page.store-locator`, `page.student`, `page.wishlist`, `password`, `product.gift-card`, `product`, `product.set`, `search`, `Header group`, `Footer group`.

| Check | Pass when |
|---|---|
| Layout | No overlap or squeezed text at 1440 and 390, with the store's longest product name on product, card and cart. |
| Cart | The cart drawer and cart page work with 1 item and with 3 items. |
| Errors | No "Liquid error" and no "Translation missing" on any page. |
| Brand | No "Balm" string, demo string or demo image shows on any page. |
| Contrast | Every text and background pair is ≥ 4.5. |
| Focus | Tabbing through home, product and cart shows a visible focus ring on links, buttons and inputs. |
| Alt text | Every content image has alt text; decorative images have an empty alt. |
| Links | Every header and footer link opens a real page, collection, product, blog or policy (no "#", no demo handle). Missing pages are listed. |
| Forms | No form was submitted. |
| Live theme | The live theme is unchanged, and the new theme is unpublished. |

Final report, in this order: the BRAND table, one line per step, the editor and preview links, the QA table (template × 1440 / 390 | issues), and "Needs my input" (missing pages, links, policies and images, each colour fix, the app table).
