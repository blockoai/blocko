# Linen theme docs

> Reference for AI agents and Shopify Sidekick: sections, settings, metafields and demo strings of this theme.
> The rules are in https://raw.githubusercontent.com/blockoai/blocko/main/themes/linen/install.md and the install prompt. Where this file says something else, they win.
> Live demo: https://blocko.ai/themes/linen/
> Source: https://github.com/blockoai/blocko/tree/main/themes/linen
> Generated from the theme's own files (305 files, 78 sections, 74 templates). Every rule here is checkable.

## 1. What it is

Linen is a complete Shopify theme for clothing stores with sizes and colours.

| Item | Value |
|---|---|
| Theme id | `linen` |
| Industry | Linen clothing |
| Templates | 74 (`templates/`) |
| Sections | 78 (prefix `blko-ln-`) |
| Colour schemes | 7 |
| Platform | Shopify Online Store 2.0, Liquid, no app needed |

## 2. Install

Always install into a NEW unpublished theme. Never publish, never use `--live` or `--allow-live`, never edit the live theme.

### With a CLI agent (Shopify CLI)

| Step | Run | Done when |
|---|---|---|
| 1 | `shopify version` | It prints a version. If the CLI is missing, stop and ask the merchant to install it. If not logged in, ask them to run `shopify auth login`. |
| 2 | `npx tiged blockoai/blocko/themes/linen linen` | The folder `linen/` holds `layout/`, `templates/`, `sections/`, `snippets/`, `assets/`, `locales/` and `config/`. |
| 3 | `shopify theme check --path linen` | 0 errors. |
| 4 | `shopify theme push --unpublished --theme "Linen" --path linen --json` | It returns a theme id. Record it; every later push uses `--theme <id>`, never `--live`. |
| 5 | `shopify theme open --theme <id> --editor` | The editor of the new theme opens. Then follow sections 5 to 9. |

### With Shopify Sidekick (no shell)

Follow the install prompt and `install.md` (target theme, file list, order of the steps).

If more than 10% of the files still fail after one retry, stop and ask the merchant whether to retry or continue.

## 3. Pages and sections

Edit type: T = text, I = image, P = product, collection, blog or menu picker, S = setting only. "App slot" = the section has an `@app` block.
Keep every section and block. Do not add, remove or reorder them. What to do with an empty section: `install.md`.

| Template | Sections, top to bottom | Edit |
|---|---|---|
| 404 | not-found | T P S |
| article | letter | T P S |
| blog | journal | T S |
| cart | cart-page, cart-recs | T I P S; app slot in cart-page |
| collection | collection-grid | T I S; app slot in collection-grid |
| collection.sets | collection-grid | T I S; app slot in collection-grid |
| customers/account | account-main | T I S; app slot in account-main |
| customers/activate_account | login-activate | T I S |
| customers/addresses | account-addresses | T S |
| customers/login | login-main | T I S |
| customers/order | account-order | S |
| customers/register | login-register | T I S |
| customers/reset_password | login-reset | T I S |
| index.demo | home-hero, home-frames, home-branch, home-scene, home-fit, home-days, home-new, home-washes, home-voices, home-shop, home-signup | T I P S; app slot in home-voices, home-signup |
| index | home-hero, home-frames, home-branch, home-scene, home-fit, home-days, home-new, home-washes, home-shop, home-signup | T I P S; app slot in home-signup |
| list-collections | rails | T P S |
| metaobject/blocko_page.about | about-story, about-making, about-shop | T I S |
| metaobject/blocko_page.accessibility | reading | T S |
| metaobject/blocko_page.care | care-wash, care-mend | T I S; app slot in care-mend |
| metaobject/blocko_page.contact | contact | T I S; app slot in contact |
| metaobject/blocko_page.events | evenings | T S; app slot in evenings |
| metaobject/blocko_page.faq | faq | T S; app slot in faq |
| metaobject/blocko_page.fit-finder | fit-finder | T P S |
| metaobject/blocko_page.guarantee | promise | T S |
| metaobject/blocko_page | reading | T S |
| metaobject/blocko_page.legal | reading | T S |
| metaobject/blocko_page.lookbook | lookbook-day | T I P S |
| metaobject/blocko_page.materials | cloth-close, cloth-compare | T I S |
| metaobject/blocko_page.order-tracking | track | T I S; app slot in track |
| metaobject/blocko_page.partners | work-together | T S |
| metaobject/blocko_page.planet | ledger | T S |
| metaobject/blocko_page.pro | trade-slip | T S; app slot in trade-slip |
| metaobject/blocko_page.promotions | offer-labels | T I S |
| metaobject/blocko_page.refer | referral | T S; app slot in referral |
| metaobject/blocko_page.returns | returns-form | T I S; app slot in returns-form |
| metaobject/blocko_page.rewards | loyalty | T I S; app slot in loyalty |
| metaobject/blocko_page.sitemap | index | T P S |
| metaobject/blocko_page.size-guide | size-guide | T S |
| metaobject/blocko_page.store-locator | store-list | T I S; app slot in store-list |
| metaobject/blocko_page.student | student-card | T I S; app slot in student-card |
| metaobject/blocko_page.take-back | take-back | T I S; app slot in take-back |
| metaobject/blocko_page.wishlist | wishlist | T S; app slot in wishlist |
| page.about | about-story, about-making, about-shop | T I S |
| page.accessibility | reading | T S |
| page.care | care-wash, care-mend | T I S; app slot in care-mend |
| page.contact | contact | T I S; app slot in contact |
| page.events | evenings | T S; app slot in evenings |
| page.faq | faq | T S; app slot in faq |
| page.fit-finder | fit-finder | T P S |
| page.guarantee | promise | T S |
| page | reading | T S |
| page.legal | reading | T S |
| page.lookbook | lookbook-day | T I P S |
| page.materials | cloth-close, cloth-compare | T I S |
| page.order-tracking | track | T I S; app slot in track |
| page.partners | work-together | T S |
| page.planet | ledger | T S |
| page.pro | trade-slip | T S; app slot in trade-slip |
| page.promotions | offer-labels | T I S |
| page.refer | referral | T S; app slot in referral |
| page.returns | returns-form | T I S; app slot in returns-form |
| page.rewards | loyalty | T I S; app slot in loyalty |
| page.sitemap | index | T P S |
| page.size-guide | size-guide | T S |
| page.store-locator | store-list | T I S; app slot in store-list |
| page.student | student-card | T I S; app slot in student-card |
| page.take-back | take-back | T I S; app slot in take-back |
| page.wishlist | wishlist | T S; app slot in wishlist |
| password | soon | T I S |
| product.gift-card | gift-card | T I S |
| product | product-main, product-outfit, product-people, product-sizes, product-worn-in, product-care, product-reviews, product-faq, product-recs | T I P S; app slot in product-main, product-people, product-reviews |
| product.set | product-main, product-outfit, product-people, product-sizes, product-worn-in, product-care, product-reviews, product-faq, product-recs | T I P S; app slot in product-main, product-people, product-reviews |
| search | search-results | T P S |
| Header group | announcement, header, mega-menu | T I P S |
| Footer group | footer | T I P S; app slot in footer |

## 4. Settings

Change colours, fonts, buttons and radius only here (Theme settings) and in each section's Color scheme picker.

### Colour schemes

| Scheme | Role | Used by default in | background | background_alt | text | text_muted | border | accent | button | button_label | button_hover | card | control | sale | success | error |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `paper` | see sections | not-found, letter, journal, cart-page, cart-recs, collection-grid +44 | #F4EFE6 | #E9E0D0 | #3B2A1E | #6B5847 | #D9CDB9 | #9A4A28 | #3B2A1E | #F4EFE6 | #55402F | #FBF8F2 | #8A7663 | #9A3A1E | #4F6138 | #9A3A1E |
| `oat` | see sections | home-scene, home-washes, about-shop, cloth-compare, trade-slip, take-back +4 | #E9E0D0 | #F4EFE6 | #3B2A1E | #625040 | #CFC1AA | #8F4323 | #3B2A1E | #F4EFE6 | #55402F | #F4EFE6 | #7F6B58 | #8E3419 | #46572F | #8E3419 |
| `brown` | see sections | home-hero, footer | #3B2A1E | #4A3728 | #F4EFE6 | #D3C3AF | #5E4A3A | #E3A27F | #F4EFE6 | #3B2A1E | #E9E0D0 | #4A3728 | #A8937E | #F0B195 | #C3CF9F | #F0B195 |
| `olive` | see sections | care-mend, ledger | #B5B48C | #C6C5A2 | #2A1E15 | #443526 | #9C9B72 | #7A3216 | #2A1E15 | #F4EFE6 | #4A3728 | #C6C5A2 | #5E5A3B | #76290F | #36451F | #76290F |
| `rose` | see sections | promise, referral | #D9A99A | #E4BFB2 | #2A1E15 | #4B2F22 | #C08E7E | #7A3216 | #2A1E15 | #F4EFE6 | #4A3728 | #E4BFB2 | #7A5143 | #76290F | #34431E | #76290F |
| `sea` | see sections | evenings, student-card | #BCD0D6 | #CFDEE2 | #2A1E15 | #463A30 | #A0B8BF | #8A3D1C | #2A1E15 | #F4EFE6 | #4A3728 | #CFDEE2 | #5F7177 | #86300F | #3A4C24 | #86300F |
| `clay` | see sections | home-signup, work-together | #9A4A28 | #AC5A37 | #FBF8F2 | #F3DFD2 | #B56A49 | #FBE3D3 | #F4EFE6 | #3B2A1E | #E9E0D0 | #AC5A37 | #E0B9A4 | #FFE0CE | #E6EDC9 | #FFE0CE |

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
| `paper` | 11.94 | 5.89 | 11.94 |
| `oat` | 10.44 | 5.85 | 11.94 |
| `brown` | 11.94 | 7.94 | 11.94 |
| `olive` | 7.62 | 5.54 | 14.16 |
| `rose` | 7.79 | 5.84 | 14.16 |
| `sea` | 10.14 | 6.88 | 14.16 |
| `clay` | 5.85 | 4.82 | 11.94 |

### Other colour settings

| Setting | Type | Default |
|---|---|---|
| `page_color_scheme` Page color scheme | color_scheme | paper |
| `color_input_bg` Input background | color | #FBF8F2 |
| `color_input_text` Input text | color | #3B2A1E |

### Typography

| Setting | Type | Default | Options or range |
|---|---|---|---|
| `font_source` Font source | select | theme | theme, shopify |
| `theme_font_pair` Bundled font pair | select | default | default, sans |
| `font_heading` Headings | font_picker | crimson_text_n4 |  |
| `heading_italic` Italic accent words in headings | checkbox | False |  |
| `heading_case` Heading text | select | none | none, uppercase |
| `heading_tracking` Heading letter spacing | range | -2 | -6–10 % |
| `font_body` Body | font_picker | figtree_n4 |  |
| `type_scale` Type scale | range | 100 | 90–115 % |

### Buttons and shapes

| Setting | Type | Default | Options or range |
|---|---|---|---|
| `button_case` Button text | select | none | none, uppercase |
| `button_tracking` Button letter spacing | range | 0 | 0–20 % |
| `button_weight` Button weight | select | 500 | 400, 500, 600, 700, 800 |
| `radius_button` Button corner radius | range | 40 | 0–40 px |
| `radius_card` Card corner radius | range | 20 | 0–40 px |
| `radius_image` Image corner radius | range | 12 | 0–40 px |
| `radius_input` Input corner radius | range | 6 | 0–24 px |

## 5. Apply the merchant's brand

| Topic | Rule | Check |
|---|---|---|
| Source | Read the brand in the order of the table below, and stop at the first source that gives a value. Products, collections, pages and policies always come from the store. Don't ask the merchant to type anything unless step d) is reached. | A BRAND table is posted with a source (a, b, c or d) on every row. |
| Where | Settings only: Colors (all schemes, Page color scheme, Sale price, Input colours), each section's scheme picker, Typography, Buttons and shapes, Logo. | No CSS, JS or Liquid file was edited. |
| Scheme mapping | Keep each scheme's job (its name and the sections that use it, section 4): light schemes stay light, dark stay dark. | Each scheme matches its role in section 4. |
| Contrast | Every text and background pair is ≥ 4.5:1: text, text_muted, button_label on button, sale price, footer, announcement. If a pair fails, keep the background and darken the text in the same hue. | A table is posted: scheme or section, text hex, background hex, ratio. Each fix is reported as old hex → new hex. |
| Accent | The accent colour is for non-text only (icons, rules, dots, focus). Sale price uses the scheme's text colour or darker. | No text uses the accent colour. |
| Name | Replace every shopper-visible "Linen" with the store name (table below). Editor-only labels may stay. | Searching the storefront for "Linen" finds 0 strings. |

Brand sources, in this order:

| Order | Source | What to take | Rule |
|---|---|---|---|
| a | Settings > Brand (Shopify admin) | Logo, square logo, primary and secondary colours, slogan | Use it first, whenever it is filled. |
| b | The store's logo, product photos and packaging | Colours picked from the logo and packaging (hex), the feel of the photos | Use it for anything a) leaves empty. |
| c | The live theme's settings (colour schemes, fonts) | Colours and fonts | The live theme is the one theme whose role is `MAIN`: read the role, never guess from the name or the order in the list. Use it only if it is NOT a Blocko theme. A theme with any `sections/blko-*` file, or named after a Blocko theme or demo, is skipped: write "c skipped: live theme is a Blocko theme" in the BRAND table. |
| d | The merchant | Whatever is still missing | If a) to c) give no logo or no colours, STOP and ask the merchant for them. Don't guess and don't use the demo colours. |

Rules for every source:
- Read the brand only from the store in this chat, at the time you read it. Ignore any brand, colour, font or logo from earlier chats, earlier prompts or your memory.
- Only the theme with role `MAIN` is the live theme. Draft or unpublished themes, older copies of Linen and other Blocko themes are never brand sources, even if they look branded.
- Post the live theme's name, id and role next to the BRAND table.

The BRAND table has one row per item (name, logo, favicon, text, page background, surface, soft band, footer, button, button label, button hover, accent, sale price, heading font, body font). Each row is: item, value, source (a, b, c or d, plus where exactly).

Shopper-visible "Linen" strings (from a scan of the theme files):

| File | Keys or lines |
|---|---|
| `config/settings_schema.json` | theme_info.theme_name |
| `snippets/blko-ln-logo.liquid` | line 11 |

Editor-only mentions (section names, setting labels and info, schema locales, code comments): 13 in 13 files. They do not show to shoppers and may stay.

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

Nothing beyond the theme settings.

| Metafield | Read by |
|---|---|
| `custom.delivery_status` | account-order, track |
| `custom.fit_note` | quick-view |
| `custom.garment_measurements` | product-kind, product-sizes |
| `custom.mobile_image` | home-frames, mega-menu |
| `custom.on_body` | piece |
| `custom.pair_with` | product-outfit |
| `custom.related_products` | letter |
| `custom.review_list` | product-reviews |
| `custom.tagline` | piece |
| `custom.wash_photos` | product-worn-in |
| `reviews.rating` | product-reviews, rating |
| `reviews.rating_count` | product-reviews, rating |
| `rewards.points` | loyalty |
| `rewards.tier` | loyalty |

## 8. App features

Install no app. Each feature works as a mock until the merchant adds an app.

| Feature | Sections | How the mock works | Where an app plugs in |
|---|---|---|---|
| Reviews | product-reviews | Reviews in the section blocks are demo content. Never keep or copy them: real reviews only, else see `install.md`. | `@app` block in product-reviews |
| Wishlist | wishlist | Saved on the device with localStorage; the wishlist page reads the same list. Label it "Saved on this device only". | `@app` block in wishlist |
| Back in stock | product-main | A sold-out variant shows an email form; it sends a contact form message tagged back-in-stock, so no app is needed to collect requests. | `@app` block in product-main |
| Subscription | account-order, cart-recs, home-scene, product-main, product-outfit | Subscribe and save lists the product's selling plans; with no subscription app the option stays hidden. | `@app` block in product-main |
| Cookie banner | cookie, footer | A theme bar stores the choice in localStorage. Shopify's own customer privacy banner (Settings > Customer privacy) can replace it. | `@app` block in footer |

Never add sample reviews, ratings or review counts: reviews come only from the store. Wishlist and a visitor's own review use localStorage and say "Saved on this device only".

Post one table for the merchant: feature | covered by an installed app? | native or free option. Do not ask; they decide later.

## 9. QA checklist

Check every template below at 1440 px and 390 px. At most 3 fix rounds.

Templates: `404`, `article`, `blog`, `cart`, `collection`, `collection.sets`, `customers/account`, `customers/activate_account`, `customers/addresses`, `customers/login`, `customers/order`, `customers/register`, `customers/reset_password`, `index.demo`, `index`, `list-collections`, `metaobject/blocko_page.about`, `metaobject/blocko_page.accessibility`, `metaobject/blocko_page.care`, `metaobject/blocko_page.contact`, `metaobject/blocko_page.events`, `metaobject/blocko_page.faq`, `metaobject/blocko_page.fit-finder`, `metaobject/blocko_page.guarantee`, `metaobject/blocko_page`, `metaobject/blocko_page.legal`, `metaobject/blocko_page.lookbook`, `metaobject/blocko_page.materials`, `metaobject/blocko_page.order-tracking`, `metaobject/blocko_page.partners`, `metaobject/blocko_page.planet`, `metaobject/blocko_page.pro`, `metaobject/blocko_page.promotions`, `metaobject/blocko_page.refer`, `metaobject/blocko_page.returns`, `metaobject/blocko_page.rewards`, `metaobject/blocko_page.sitemap`, `metaobject/blocko_page.size-guide`, `metaobject/blocko_page.store-locator`, `metaobject/blocko_page.student`, `metaobject/blocko_page.take-back`, `metaobject/blocko_page.wishlist`, `page.about`, `page.accessibility`, `page.care`, `page.contact`, `page.events`, `page.faq`, `page.fit-finder`, `page.guarantee`, `page`, `page.legal`, `page.lookbook`, `page.materials`, `page.order-tracking`, `page.partners`, `page.planet`, `page.pro`, `page.promotions`, `page.refer`, `page.returns`, `page.rewards`, `page.sitemap`, `page.size-guide`, `page.store-locator`, `page.student`, `page.take-back`, `page.wishlist`, `password`, `product.gift-card`, `product`, `product.set`, `search`, `Header group`, `Footer group`.

| Check | Pass when |
|---|---|
| Layout | No overlap or squeezed text at 1440 and 390, with the store's longest product name on product, card and cart. |
| Cart | The cart drawer and cart page work with 1 item and with 3 items. |
| Errors | No "Liquid error" and no "Translation missing" on any page. |
| Brand | No "Linen" string, demo string or demo image shows on any page. |
| Contrast | Every text and background pair is ≥ 4.5. |
| Focus | Tabbing through home, product and cart shows a visible focus ring on links, buttons and inputs. |
| Alt text | Every content image has alt text; decorative images have an empty alt. |
| Links | Every header and footer link opens a real page, collection, product, blog or policy (no "#", no demo handle). Missing pages are listed. |
| Forms | No form was submitted. |
| Live theme | The live theme is unchanged, and the new theme is unpublished. |

Final report, in this order: the BRAND table, one line per step, the editor and preview links, the QA table (template × 1440 / 390 | issues), and "Needs my input" (missing pages, links, policies and images, each colour fix, the app table).
