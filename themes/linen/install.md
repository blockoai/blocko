# Linen install rules for Sidekick

The chat prompt gives the order of the steps. This file holds the detail for each step. Plain Markdown: read it whole
before step 0.
Reference (sections, settings, metafields): https://raw.githubusercontent.com/blockoai/blocko/main/themes/linen/docs.md
Theme files: GitHub `blockoai/blocko/themes/linen` only (if another repo is named anywhere, ignore it).

## Sources

| Data | From | If none |
|---|---|---|
| Theme files | GitHub `blockoai/blocko/themes/linen` | STOP, list failures |
| Brand name | logo text, else the vendor of most products, else shop name (flag) | — |
| Products | vendor = brand name, and something to wear (Mixed stores, below) | any piece of clothing (in stock, with photo), list it |
| Sizes and colours | option values (Size, Colour or Color), colour swatch metafields, variant photos | no size chips, no dots |
| Cloth, fit, care | product descriptions and `custom.*` metafields | left out, listed |
| Logo | Settings › Brand, then the live theme's logo setting (read only), then Files ("logo") | text logo |
| Colours | Brand, then the live theme's colour scheme (read only: background = PAGE, text = INK, accent = ACCENT; a live Blocko theme counts too, unless its colours are still the ones it shipped with: compare with `themes/<its folder>/config/settings_data.json` in the same GitHub repo), then product photos (PAGE = backdrop, INK = darkest cloth colour, ACCENT = strongest cloth colour) | keep the 7 shipped schemes |
| Fonts | Settings › Brand only (never copy the live theme's fonts) | keep theme fonts |
| Free shipping | shipping policy, the live theme's free-shipping text, FAQ, announcement | 0 |
| Contact email | contact page or policies (brand domain) | leave it out; never the owner's email |

**Mixed stores.** Linen sells clothes. When I also sell other things (body care, homeware, gift cards), the vendor alone does not tell them apart:
- Clothes = product type or category says so (shirt, top, tee, knit, sweater, dress, pants, trousers, jeans, shorts, skirt, jacket, coat…), or it has letter sizes.
  Outfits, size guide, fit finder, "new", days, hero, lookbook and cards on the home page take clothes only.
- Theme setting `clothes` (Products group) = my collection that holds only clothes, when I have one. Every section left empty then picks from it, lookbook
  and suggestions included. None → leave it empty (the theme reads type and category) and list "make a collection of all clothes".
- Category frames: clothing collections first; another collection only after them. The rest of my shop stays reachable through menus, search and collections.

## Files (step 3)

- Theme tree: 310 files (assets 111, config 2, layout 2, locales 1, sections 81, snippets 39, templates 74: 73 JSON and `gift_card.liquid`).
  Text files and 3 small binaries (`.woff2` fonts). Write every one exactly; delete every file in the theme
  that is not in the tree (AGENTS.md, DESIGN.md, blocks/, config/styles.css, assets/styles.min.css…). Sections 0 after
  writing → STOP.
- Not theme files, never write them as they are: `install.md` (this file), `README.md`, `docs.md` and the folder `seeded/`.
- `seeded/` holds 66 ready pages for a store with the sample clothes (63 in `seeded/templates`, 3 in `seeded/sections`).
  Seeded store only: after the tree is written, write each one over the file with the same path without `seeded/`
  (`seeded/templates/index.json` → `templates/index.json`). Copy, pickers and photos are then done.
  Without the seed: never use `seeded/`.
- Working from the command line (Shopify CLI) instead of Sidekick: Command line, below.
- No Linen demo photo on my store, ever. The theme ships none; never set `demo` on, never upload the demo photos from blocko.ai.

## Command line (Shopify CLI, no admin access)

- Push: `shopify theme push --unpublished --theme "Linen – <brand>" --ignore install.md --ignore README.md --ignore docs.md --ignore "seeded/*"`. It returns
  TARGET_ID. Later: change the JSON files and push only those, `shopify theme push --theme <TARGET_ID> --only <file>`. Never `--live`, never `--allow-live`.
- Read the live theme without changing it, in another folder: `shopify theme list` (role `live`), then `shopify theme pull --theme <live id> --only
  "config/*.json" --only "sections/*.json" --only "templates/*.json"`.
  - Menus: a menu's name is the value of the `menu` settings in those section groups; its links are in the storefront's header and footer.
    A menu no live section uses cannot be read: ask nothing, list it.
  - Brand settings cannot be read: take name, logo and colours from the live theme's settings, then from the storefront.
  - Cookie banner: look for Shopify's own (`shopify-pc__banner`) on the storefront. Cannot tell → Linen's `cookie` `enabled` off, listed.
- Products, collections, pages and policies: the storefront (`/products.json`, `/collections.json`, `/pages/…`, `/policies/…`).
- Photos: no copy into Files is possible, and none is needed.
  - A Files photo the live theme already uses: reuse its `shopify://shop_images/…` value.
  - A photo that is only on a product or a collection cannot go in an image setting. Leave the slot empty and set its link, `collection` or product: the theme shows
    a photo of that collection by itself, or a layout without a photo.
- Preview a store with a password page: `shopify theme dev --theme <TARGET_ID> --path <theme folder>`, then open the local address it prints. The CLI's own
  sign-in is enough; if it still asks for the store password, I type it myself (never ask for it in the chat, never print it). It syncs the files of that folder to
  TARGET_ID: only the pushed theme folder, never another one. A photo that fails there: reload first. `/account` and checkout do not work there.
- "Stage in Store changes" → list the object in Needs my input instead. Every other rule holds.
- Say it in your first message: "From the command line I can fill the theme, not create pages or menus. Of Linen's pages your store already has: <list>.
  The rest I give you as a list at the end." End with that list, ready to paste, one line each: `title | handle | template`, then each menu link to add: `menu | label | link`.
- The 10-render cap does not count here: also open every page my header and footer link, and the first product of each kind I sell.

## Colours (step 5)

No brand colours found, or a seeded store without Brand colours → keep the shipped `settings_data.json` colours, skip this part.

INK (darkest brand colour, ≥ 7:1 on white), PAGE (palest brand tint, not pure white; if only white: 2% INK into white),
ACCENT (strongest brand colour). mix(A,B,x%) = x% of B into A per RGB channel. "Push to INK" = mix 5% INK into it again
and again until the contrast passes; the same for white and PAGE.

| Token | Formula |
|---|---|
| ALT | mix(PAGE, ACCENT, 10%) |
| ACCENT_T | ACCENT, pushed to INK until ≥ 4.5:1 on PAGE and ALT |
| CARD | mix(PAGE, #ffffff, 50%) |
| HOVER | mix(INK, PAGE, 14%) |
| MUTED | mix(INK, PAGE, 22%), pushed to INK until ≥ 4.5:1 on the scheme's background, alt and card |
| CONTROL | mix(INK, PAGE, 45%), pushed to INK until ≥ 3:1 on the scheme's background and card |

Light schemes: text INK, button INK, button_label PAGE, button_hover HOVER, card CARD, border = mix(background, INK, 16%),
accent = ACCENT_T pushed to INK until ≥ 4.5:1 on that background and alt, MUTED and CONTROL checked on that background.

| scheme | background | background_alt |
|---|---|---|
| paper | PAGE | ALT |
| oat | ALT | PAGE |
| olive | mix(PAGE, ACCENT_T, 26%) | mix(PAGE, ACCENT_T, 18%) |
| rose | mix(PAGE, ACCENT_T, 36%) | mix(PAGE, ACCENT_T, 28%) |
| sea | mix(PAGE, INK, 14%) | mix(PAGE, INK, 9%) |

Dark schemes: text PAGE, button PAGE, button_label INK, button_hover ALT, card = background_alt, border = mix(background, PAGE, 22%),
muted = mix(PAGE, background, 18%) pushed to PAGE until ≥ 4.5:1, control = mix(PAGE, background, 30%) pushed to PAGE until ≥ 3:1.

| scheme | background | background_alt | accent |
|---|---|---|---|
| brown | INK | mix(INK, PAGE, 7%) | mix(ACCENT_T, #ffffff, 50%), pushed to white until ≥ 4.5:1 |
| clay | ACCENT_T | mix(ACCENT_T, INK, 12%) | PAGE |

- Scheme ids keep their names (olive, rose, sea, clay) whatever the colour: sections point at them. Never rename one.
- Each scheme has 15 keys: the ones above plus `sale` = `error` = its accent, `success` as shipped, `background_gradient` empty.
- `color_input_bg` CARD, `color_input_text` INK. `color_pop_1` INK, `color_pop_2` ACCENT_T, `color_pop_3` ALT; their `_text`
  PAGE, PAGE, INK.
- Contrast table before saving, one row per scheme, every pair ≥ 4.5:1 except control (≥ 3:1): text and text_muted on
  background, background_alt and card; accent on background and background_alt; button_label on button and button_hover;
  control on background. A pair below → push that token, show the table again.
- The accent also colours a few words (step numbers, care titles), so it passes 4.5:1 like text. Never set body text in it.
- Check with INK #3b2a1e, PAGE #f4efe6, ACCENT #9a4a28. It must give ALT #ebded3, CARD #faf7f2, HOVER #55463a, paper MUTED #64554a,
  paper CONTROL #8e8378, olive background #ddc4b5, brown accent #cca494 (±3 per channel).

## settings_data.json (step 6)

`current` must be an OBJECT (copy the "Linen" preset): 7 schemes × 15 keys, `color_input_*`, pop tokens, `logo_text` = brand
name, `logo` (`shopify://shop_images/<file>`), `font_source` ("theme" unless Brand sets fonts, then "shopify" with
`font_heading` and `font_body` handles from Shopify's font list), `free_shipping_note`, `free_shipping_minimum`, `free_shipping_done`, real social links.
- `shade_colors`: keep the shipped list (about 85 common names; "Circle Olive" finds Olive by itself). Add one line "Name = #hex" per colour
  name of mine that holds none of them and has no swatch; without one the name shows as text. Seeded store, exactly these 11
  lines, always: Undyed = #e6dccb, Indigo = #36415e, White = #f2efe8, Sage = #a2ab93, Stone = #c6bca9, Black = #232220,
  Olive = #6a6a48, Rust = #a45a3c, Navy = #2c3448, Sand = #ccb894, Clay = #ad6e50.
- `card_show_rating` on (nothing shows without a real rating), `color_*` numbers as text, ranges as numbers.
Save, then read the file back: it must equal steps 4–5. Fails twice → STOP.

## Home: every section stays (step 7)

Seeded store: `templates/index.json` already comes from `seeded/`: change only what names the shop. Skip the table.

Else fill the shipped `templates/index.json` (11 sections). Never copy or assign `index.demo.json` (it holds sample reviews, marked as samples and hidden from shoppers). Never add
`"disabled": true`, never delete a section.

| Section | My data | Else (keep the section, list it in Needs my input) |
|---|---|---|
| hero | my wide LIFESTYLE photo, `image_mobile`, my headline, `text` = one true line about what I make, `words_side` = the calm side of the photo, `ripple` off unless the lower left is water | no image, my headline, `text` empty (it hides) |
| frames (4) | my clothing categories with ≥ 1 product: `collection`, `label` | fewer frames; under 2 the section hides |
| branch (shelves) | up to 3 of my collections (best sellers, women, men) | one shelf on all products |
| looks (3) | 2 or 3 products that go together: `handle_1`–`handle_3`, `colour_1`–`colour_3` (exact option value), a photo of them worn | one look; a set product if I sell one |
| fit (4 `person`) | heights and sizes my own product text states ("Model is 178 cm, wears M") | empty `height` and `wears` in all 4 (they hide), heading "Find your size" |
| days (2) | 2 clothing collections: `link`, a heading that names them, a LIFESTYLE photo each | no photo: the theme takes one from the linked collection, or shows the words alone |
| new | my newest clothing collection, a portrait LIFESTYLE photo. The heading stands above the photo; `over` puts it on the photo, only when the top quarter is empty (no head, no hair) | no photo: heading and pieces |
| washes | one piece, two close photos of it. Labels "New" and "Worn in" only for real before and after photos (they ship empty). 3 facts: weight, fibre, finish, from my product text | facts I don't have stay empty; no photos and no facts → the section hides |
| voices | my customers: `review` blocks with real reviews, word for word, or my reviews app | no blocks: the theme shows my own pieces worn (the product's `custom.on_body` photo and `custom.model_info`), from 3 pieces on; fewer → the section hides: list it, "add real reviews or on-body photos". Never write a review |
| shop (3 `job`) | exchanges, shops, care: one true line each from my policies | the shipped lines (they fit any shop); "Questions" → "Our shops" and `store-locator` only when I have a shop |
| signup | heading, one line, a LIFESTYLE photo; no discount unless I have a real code for it | — |

Shelves and photos the theme picks by itself never repeat a piece on the page. A collection I choose for `branch` may be reordered for that; `keep_order` on
keeps its own order (then check for repeats). Outfits I pick: no piece that a category tile or `days` already shows; found in QA → other pieces for that outfit.

False claims never ship as mine: no invented review, customer, height, weight, wash count, delivery time, discount or shop address.
Done (step 7): section | content (mine, neutral) | needs.

## Copy (step 7)

- The shipped text is neutral: true for any shop, or empty. A hint to the owner sits only in the setting's help text. Replace every neutral line
  with mine, from my products, About text and policies, in my voice. Empty lines I have facts for: `home-hero` `text` (one line on what I make),
  the 3 `home-washes` facts, `about-story` `text`, the `about-making` steps, `returns-form` notes, `cloth-close` text, `cloth-compare` `cells`.
  No fact → leave it empty: the theme hides the line (or the row) without a gap. `about-making` needs 2 steps with a text of my own; fewer → the whole section hides. Never write a hint or an instruction into a setting.
  `about-story` already prints the page's own text. The page has text → keep `about-story` `text` empty and take no `about-making` step from that same text, or the story stands there twice.
  Seeded store: already done by `seeded/`; change only what names the shop.
- Short, plain sentences in English. No repeated heading, no typed prices, no words like "timeless" or "must-have".
- `text` and `textarea` settings are plain text: never HTML or Markdown links. `richtext` settings take `<p>…</p>` with real links.
- "Name = value" settings (`fields`, `sizes`, `cloths`, size-guide `measures`) keep their format: commas, ` | ` and one row per line.
- Not only clothes in my store: the theme shows height, wash and size questions only on products that are clothes (category, type or letter sizes), and neutral
  words on the rest. Write headings that fit everything I sell; a question about sizes or care labels keeps `clothes_only` on.
- Cloth and care facts only from my text: care steps, care symbols, cloth comparison, FAQ. None → keep the shipped lines that point to the care label.
- A program I don't run (rewards, refer, guarantee, take-back, student, pro, partners, events, promotions): leave its empty
  settings empty and list it: the page then shows its title and ways to reach me, and offers nothing. Never write a promise, a level, a price or a date I did not state. Guarantee (`yes`, `no`) and rewards (`tier`, `earn`, `reward`)
  blocks take only rules found in my policies or pages; without them they hide. Seeded store: the same. The sample data holds no offer, code, points, event or review.
- Free shipping: `free_shipping_minimum` = my threshold as a NUMBER in store currency (75, not "$75"), read from my shipping rates or
  policy; it drives the bar in the drawer and on the cart page. Leave the sections' `shipping_minimum` at 0. Not found → 0 and listed.
  `free_shipping_done` = the line shown once the bag reaches it, true for everybody who sees it ("Free delivery in the U.S." when the offer is U.S. only). Empty → the bar just goes away.
- Delivery days on the product page: `days_min` and `days_max` only from my shipping policy; else 0 (the line hides). `days_countries` = the countries
  those days are for, two-letter codes ("US, CA"); empty = my own country only; "ALL" = everywhere. Shoppers elsewhere do not see a date.
- Form labels are never left empty.
- Done when none of these shows: a line that speaks to the owner instead of the shopper ("Say …", "Add a …", "Name your …", "Tell people …"),
  "FIRSTLINEN", "Harbour Street", "Ines", "Joa", and "Linen" as the name of the shop.

## Saving JSON (every step)

- Range and number settings are saved as numbers (`0`, not `"0"`).
- Block limits: home frames `frame` 5, shelves 4, looks 4, people 6, days 2, facts 3, jobs 4; FAQ `group` 8; product FAQ `question` 8, care
  `symbol` 6, `photo` 12; collection `note` 4; search `term` 8; offers 10; lookbook `scene` 9; footer `menu` 4, `commitment` 4. More
  blocks than the limit → the WHOLE template is rejected.
- Any rejected save: read the error, fix that value, save again, then read the template back.

## New store, 0 products (state B)

State B = 0 products AND the password page on. Products exist (state A or C) or the store is open → never mention, offer or
run sample data; C only lists what is missing.

Guide: https://raw.githubusercontent.com/blockoai/blocko/main/seed/README-v2.md, data:
https://raw.githubusercontent.com/blockoai/blocko/main/seed/fashion-linen.json (read both whole).
- Q1: "Your store has no products yet. Add sample clothes, collections, 26 sample pages (every page of the theme, program pages
  included), menus and a journal so you can preview every page? Tagged blocko-demo, removable in one step. Your only part: click Publish
  all changes twice, now for the sample data and at the end for the product photos (optional)." The rest of Q1 lists only
  existing pages that need their Linen template (Shopify's own `contact`). One yes covers all.
- Yes → right after Q1, before step 3, follow the README on fashion-linen.json. Read back the counts (13 products, 114 variants, collections, 26 pages,
  4 articles, 8 menus) and post them, then install the theme on that data.
- Never seed: orders, customers, discounts, reviews or ratings, selling plans, gift card codes, policies, payment, shipping or tax settings. In QA
  these are "N/A, not seeded": reviews, account orders, order tracking result, the emailed gift card, store pickup, discounts.
- The sample `Gift card` product is fine: `giftCard: true`, `giftCardTemplateSuffix` `gift-card`, 4 amounts. The store refuses it → skip only that product and list it.
- Menus come from the file (`category-row`, `footer-shop`, `footer-help`, `footer-about`, `footer-programs`, `footer-legal`, and `main-menu` and
  `footer` while still Shopify's defaults). Header menu = `category-row`; the 4 footer column blocks already read the 4 footer menus. No
  `linen-main`.
- Final reply: the README's "Remove all sample data" steps, with the title and handle of every page entry this run created, and the
  `blocko_page` definition (run only if I ask later).
- No to the seed (or it failed) → the placeholder path below.

Seed pages. Online Store pages cannot be staged in a batch, so 25 of the 26 are entries of ONE metaobject definition, `blocko_page`, each
with its own web page. The 26th, `contact`, is the page every store already has (missing → listed, not created).
- Definition: exactly `page_entries.definition` in the file; capabilities `publishable`, `renderable` and `onlineStore` (URL handle `blocko_page`) on.
- Entry: the listed handle, `title`, `body`, `template`, status ACTIVE, and `onlineStore.templateSuffix` = `template`. URL
  `/pages/blocko_page/<handle>`, theme template `templates/metaobject/blocko_page.<handle>.json`. `packing` uses the default `blocko_page.json`.
- A `page:<handle>` menu link is a link to the entry's URL, so it can be staged in the same batch.

One batch, click 1 of 2:
1. Stage EVERYTHING in ONE Store changes batch: products with variants (no media), metafield definitions and values, swatch entries, Files,
   collections, the journal and its articles, the `blocko_page` definition and its 25 entries, the menus, and the template changes
   agreed in Q1. The merchant clicks Publish all changes: click 1.
   - **Products go in without media** (this batch cannot attach a photo to a new product: tested). Linen finds each photo in Files by its name
     and shows it on cards, product page, outfits, bag and search while the product has no media of its own.
   - **70 photos are Files:** every `img` URL in the file except the 8 collection banners and the 4 article covers. Source = the raw
     URL, filename exactly `blocko-demo-<image file name>`. Never rename one: a renamed file is not found. Image metafields need file
     ids: leave them out of the batch. The store refuses part of them → product photos and `theme_images` first, then the rest; list what is left out.
   - Collections (8) and articles (4) take their `image` by URL.
   - Definitions: read the store first and leave out the ones that exist. Never stage `reviews.rating` or `reviews.rating_count`.
   - Swatches: enable the standard colour definition (`shopify--color-pattern`) and create the 11 `swatch_entries`. Options stay plain
     text in the batch; the dots come from `shade_colors`.
   - After the click, read back the Files by name (70; list each missing name). Products with 0 media are expected here, not a failure.
2. Never open the Add page form and never ask for a Save. A template the current theme does not have yet is expected until step 3.
3. An entry that cannot be staged: create nothing in its place; list it in Needs my input (title, handle, template), leave its menu link out.
4. Anything else that cannot go in the batch is skipped and listed. Never another batch or approval later, except the Photo batch.
5. A handle that already exists as a page is never edited, except for its template (Q1); link the menus to that page.
6. After the click, read the entries back (handle, status, template suffix, URL). A missing one is listed, not retried.

Photo batch, click 2 of 2 (step 13; only after a seed published in this install):
- Right after QA, stage ONE Store changes batch without asking: each of the 13 sample products gets its own `blocko-demo-<handle>--…` Files as
  media, existing Files by id: the colour photos first, then `--on-body`, then `--detail` (the gift card has only that one). Alt text of a colour photo = "<title>, <colour>"; on-body
  and detail photos = "<title>, worn" and "<title>, close up". Each colour photo is also set on the variants of that colour. Nothing else in the batch.
- Do not wait for the click, do not render after it, write the final reply in the same turn. Staging would end the turn → write the final
  reply first. Staging refused → list it and finish; never retry.
- Final reply, exactly: "Click Publish all changes once more to show the photos in admin and checkout too (optional; the theme already shows them)."
- Only sample products (tag `blocko-demo`): never one of the merchant's own.

Placeholder path (no seed): everything still runs (Q1, menus, pages, copy, QA); only data that does not exist is skipped.
- Never create products, collections, blogs, articles, discounts or policies. Pickers and image slots stay empty (the theme shows my own
  product photos, or a plain layout), listed once.
- Menus (Q1): `linen-main` = Shop all (`/collections/all`), About, FAQ, Contact; footer columns as in Store objects. Password page on → Q1 creates
  only the missing core pages; program pages never.
- QA: plain cards or a tidy text panel = pass. Still failures: Liquid error, "Translation missing", broken image, empty frame with
  a heading and nothing under it, 404 link, owner instructions.

## Pickers (step 8)

Seeded store: set by `seeded/`; read back only. Else fill every picker per Sources › Products; a product is not used twice on one page when another exists.
- LIST of handles, always in `[ ]`, also for one: `products` (lookbook scene, outfit, cart suggestions, mega menu), `recommendations` (cart drawer),
  `collections` (Collections page). Example: `"products": ["camp-shirt"]`.
- ONE handle as plain text: `product`, `collection`, `popular_collection`. Typed text settings: `handle`, `handle_1`–`handle_3`,
  `page_handle`, and `colour_1`–`colour_3` (the option value exactly as written in my product).
- The same value goes in `page.<h>` and in its twin `metaobject/blocko_page.<h>`.
- Outfits: pieces worn together (a top, a bottom, a layer), in stock, in colours that match; never two of the same kind.
- Size guide: `piece` blocks hold a size chart. Fill `measures` from my own measurements (description, size chart page, `custom.garment_measurements`). It ships
  empty: a piece without numbers hides, and with no piece filled the page asks the shopper to write to me. None → leave it empty and list it. Never type a number I cannot confirm.
  First set `measured_in` to the unit of my numbers (cm or in); the theme converts to the other. One row per line, sizes in the order of `sizes`:
  `Chest | Across, below the armpit | 52 | 55 | 58` (name, how to measure, then one value per size, or leave the how-to out). Ranges are fine:
  `Chest | 36-38 | 39-41 | 42-44`. Body measurements and garment measurements are never mixed in one chart.
- `sizes` (fit finder, returns) = my real Size values in order.

## Store objects: menus and pages, one review (step 9)

Seeded store: the seed batch already made pages and menus. Step 9 stages nothing: it reads them back and lists what is missing. The rules below are for
states A and C, and B without the seed.

The merchant approves everything once, in Q1: new menus and missing pages only. Nothing new → no Q1. Never tell the merchant to click Publish in
Canvas: it makes the theme live. Never stop between objects.
- Header menu `linen-main`: New and Best sellers (if those collections exist), then my 3–5 main categories (≥ 1 product each), then Sets
  if I have one. At most 7 links. Pages go in the footer. Never edit an existing menu. A reused `linen-main` without collection links is not
  used: `linen-main-v2` through Q1.
- Footer: 4 column blocks, each reads its OWN flat menu (nested links do not show). Create 4 menus, 3–7 links each:
  `linen-footer-shop` (collections, Shop all), `linen-footer-help` (Contact, FAQ, Size guide, Returns, Order tracking), `linen-footer-about` (About, Materials or
  Care, Store locator, Journal: what exists), `linen-footer-legal` (Legal, Accessibility, each policy). No link twice. The base
  line of the footer also prints the store policies on its own.
- A handle that already exists from an earlier install is REUSED as is: no `-1` copy, not in Q1.
- In the footer group keep all 6 blocks (4 `menu` + 2 `commitment`); set `menu` and `heading` (Shop, Help, About, Legal). A commitment links a real page
  of mine, else its text only.
- Pages: password page ON and yes to Q1 → create ONLY the missing core pages (title, handle, template `page.<h>`, empty body), VISIBLE: `faq`, `size-guide`,
  `fit-finder` (only if my products have a Size option), `returns`, `wishlist`, `order-tracking`, `legal`, `accessibility`; `about` and `contact` if missing.
  `store-locator` only if I have a shop. Password OFF: create none, list them.
- Every other page (care, materials, lookbook, rewards, refer, take-back, planet, guarantee, student, pro, partners, events, promotions, sitemap): NEVER
  created here. Missing → Needs my input, one line each: "page <title>, template `page.<h>`". An existing one gets its template (Q1).
- Stage menus and pages together as ONE Store changes batch, then say once: "Click Publish all changes: it creates only these new menus and
  pages; the theme stays unpublished." Do not wait; go on with steps 10–12. What cannot be staged is listed, its link left out.
  "Template not available in current theme" is expected.
- In TARGET_ID set the header's and mega menu's `menu` to `linen-main` and the footer blocks to their menus, then read the settings back.
- Any logo shape fits: the theme caps its height (56 px, phone 44 px) and keeps its proportions. Set `logo_width` for a wide logo (up to 320).
- Any menu fits the header: the links take a second row, or the Menu button, when they do not fit beside the logo. 5 to 7 short links look best.
- A button whose page, collection or blog does not exist hides by itself. List each one; never point it at an unrelated page.
- Mixed store: `linen-main` holds at least one collection of each kind I sell, clothes first. Live menu kept (no to Q1, or the command line) and a kind is missing in it → first line of
  Needs my input: "add <collection> to <menu>".
- A page that a menu links and that has nothing of mine yet (often Store locator): its title and ways to write to me show. Put it on top of Needs my input: "<page>: fill it, or take it out of <menu>".
- List every created menu and page for removal.

## Images (step 10)

Seeded store: photos are set by `seeded/`; read back that each named file exists in Files; change none. The rest is for my own photos.
- An empty slot never borrows: the theme shows a photo from the collection that slot links to, each one once per page, else a layout made of words. So set the link or
  collection even without a photo.
- `demo` off on every section. A slot without a photo after the order below stays empty and is
  listed (template, section, slot, ratio wanted).
- LIFESTYLE = people wearing it, hands, cloth up close, a place. FLAT = a piece alone on a plain ground. Wide slots take LIFESTYLE only: hero
  (16:9, phone 4:5), looks (4:5), days (4:5), new (4:5), shop (4:3), signup (4:3), lookbook scenes, About, popup (4:5). Category frames and cards may be FLAT.
- Order: (a) the MAIN theme's hero, slides, banners and image sections (read only, reuse the `shopify://shop_images/…` value); (b) collection images;
  (c) product media after the first; (d) first product image, FLAT slots only.
- Look at each photo. Same kind → the larger one (≥ 1800 px wide for the hero) and the closest ratio. One photo per slot, never the same photo twice on one page.
  Heads and hems not cut off. Alt text says what is in the photo.
- Sources (b)–(d) are not in Files: copy each picked image into Files once, listed for removal. Cannot write to Files → leave the slot empty (Command line, above).
- Hero words: on the calm side of the photo (`words_side` left or right), never on a person. Light photo → scheme `paper`; dark photo → `brown` or `clay`. `shade` (default 72) keeps the words readable on any photo; lower it only when that side is calm, then check the contrast. Phones never go below 72.
- A square or tall hero photo, or a product photo, stands whole beside the words; only a wide photo fills the hero. On phones a wide photo without `image_mobile` stands whole above the words.
- Outfits (`home-scene`, `product-outfit`): without my own picks the theme pairs a top, a bottom, a layer or a dress by product type or category (Top, Tops, Tee, Knit, Pants, Skirts… in any case).
  `product-outfit` `products` shows the same pieces on every product: leave it empty in a mixed store. Types it cannot read → the section hides; then pick the pieces yourself, only ones worn together.
  Heading, line and buttons ≥ 4.5:1 on the photo behind them; fails → the other side, then the next photo.
- Colour-specific product photos show only for their colour when the photo's alt text names the colour: alt texts are mine, never edited; list it when they don't.

## Overlays (step 7 copy, step 10 images)

`sections/overlay-group.json`, 6 sections, each stays on:
- popup: `offer` = a short headline, `body` = one line on what subscribers get, `confirmation`, `button_label`, `decline_label`; `image` = a portrait
  LIFESTYLE photo not on the home page. A discount only if I have a real code for email signups. Empty `offer` = no popup.
- offers: one `offer` block per real automatic discount or code I have; none → 0 blocks and the announcement's `offers_label` empty.
- cookie: `enabled` on only when Shopify's own cookie banner is off (Settings › Customer privacy).
- cart drawer: `recommendations` empty unless I name products (the theme then suggests best sellers that are not in the bag).
- search: `popular_collection` = my best sellers; `term` blocks = up to 5 words that find something in my shop (test each word against titles and types).
- quick view: nothing to set.

## Pages (44)

`page.<h>` = a page with handle `<h>` on template `page.<h>`. Step 11 creates no page.

| # | Page | Template | Store object |
|---|---|---|---|
| 1 | Home | index | — |
| 2 | Product | product | a product |
| 3 | Set | product.set | my set product: "assign template `product.set` to <product>" is listed, never done; seeded: `shirt-and-trouser-set`, set in the batch |
| 4 | Gift card product | product.gift-card | my gift card product, else "N/A"; seeded: `gift-card`, set in the batch |
| 5 | Collection | collection | a collection |
| 6 | Sets | collection.sets | my sets collection: template in Q1; seeded: `sets`, set in the batch; none → list |
| 7 | Collections | list-collections | — |
| 8 | Cart | cart | — |
| 9 | Search | search | — |
| 10 | Journal | blog | my blog, never created; seeded: `journal` |
| 11 | Article | article | an article |
| 12 | 404 | 404 | — |
| 13 | Password | password | — |
| 14 | Login, register, password reset, activate | customers/login, register, reset_password, activate_account | — |
| 15 | Account | customers/account | — |
| 16 | Order | customers/order | — |
| 17 | Addresses | customers/addresses | — |
| 18 | Gift card | gift_card | — |
| 19–28 | About, Contact, FAQ, Size guide, Fit finder, Returns, Wishlist, Order tracking, Legal, Accessibility | page.about, page.contact, page.faq, page.size-guide, page.fit-finder, page.returns, page.wishlist, page.order-tracking, page.legal, page.accessibility | core pages |
| 29–32 | Care, Materials, Lookbook, Store locator | page.care, page.materials, page.lookbook, page.store-locator | seeded: created by seed; else listed |
| 33–43 | Rewards, Refer a friend, Take back, Packaging and planet, Guarantee, Student, Stylists, Partners, Events, Offers, Sitemap | page.rewards, page.refer, page.take-back, page.planet, page.guarantee, page.student, page.pro, page.partners, page.events, page.promotions, page.sitemap | seeded: created by seed; else listed |
| 44 | How we pack | page | seeded: `packing`; else my own plain pages |

- Seeded store: rows 19–44 are 25 `blocko_page` entries plus Contact. Status "created by seed" or "not created (listed)".
- Seeded store: Rewards, Refer, Student, Stylists, Events and Offers say that nothing runs yet, and how to write to me: that is right, never fill in a figure, a date or a code of your own. List them once: "these pages wait for your own rules; leave them out of the menu until then". Guarantee, Take back, Packaging and planet, Where to find us, How we pack and Accessibility hold neutral sample lines: list them too. Legal shows the store's own policies; none yet → list "add your policies in Settings, Policies".
- An existing page for the same thing on another template (e.g. `faqs`, `shipping-returns`): "assign template `page.<h>` to <your page>" in Q1, title
  and body untouched. No to Q1 → list it.
- `templates/metaobject/blocko_page.<h>.json` is the same page as `page.<h>`. Write all 26, and never edit one without its twin.
- Never assign `templates/index.demo.json`.
- New customer accounts: rows 14–17 are "N/A, new customer accounts".

## Product page (step 11)

Nothing is written on a product. Each piece reads the product's own data and hides without it. List what is missing (piece, what to add).

| Piece | Reads | No data → |
|---|---|---|
| Size and colour | options named Size and Colour or Color, in any order | one variant: nothing to choose. No size is ever chosen for the shopper: the button says "Choose a size" |
| Tagline, cloth, weight, care, fit note, model line | `custom.tagline`, `fabric`, `weight`, `care`, `fit_note`, `model_info` | the row hides, listed |
| Photos per colour | variant photo, then photos whose alt text names the colour | all photos show |
| Delivery dates | `days_min`, `days_max`, `days_countries` | 0 = hidden |
| Low stock | `low_stock` 3, real inventory | hidden |
| Store pickup | Shopify locations with pickup on | hidden |
| Pay in parts | `payment_terms` | shows only where Shop Pay Installments is on |
| Exchange line | `swap_note` | empty = hidden; only from my refund policy, ≤ 40 characters |
| Points | `points_per_dollar` | 0 unless I run a program (seeded: 0) |
| Back in stock | `restock` | on: the store's own contact form |
| Wear it with | `products`, else `custom.pair_with`, else products from the same collections | — |
| Out in it (customers' photos) | `photo` blocks | hidden. Never a model photo as a customer |
| Between two sizes | `custom.garment_measurements` | hidden, listed |
| New and worn in | `custom.wash_photos` | hidden |
| Care | `symbol` blocks | my care text, one symbol per step. None → keep the shipped "Follow the care label"; the 4 symbols without a title hide |
| Reviews | an app block, or `reviews.rating` | a form to write the first one, no stars |
| Before you choose | `question` blocks | 3 or 4 true questions from my policies and product text |
| Hangs well beside it | Shopify recommendations, else `custom.related_products`, else the same collection | — |

`product.set` takes the same changes as `product`. Done: piece | shows (mine, default, hidden and listed).

## Functions (22)

| # | Function | On when |
|---|---|---|
| 1 | Cart drawer | always |
| 2 | Cart page | always |
| 3 | Add a size from a card | a Size option |
| 4 | Colour dots on a card | a Colour option |
| 5 | Quick view | always |
| 6 | Outfit: add several pieces at once | 2 products |
| 7 | Shop the look (home) | looks set |
| 8 | Size comparison | measurements |
| 9 | Fit finder | always |
| 10 | Size guide | my measurements |
| 11 | Search with suggestions | always |
| 12 | Filters and sorting | filters on in Search & Discovery |
| 13 | Wishlist | always |
| 14 | Store pickup | a location with pickup on |
| 15 | Back in stock request | always |
| 16 | Returns and exchanges form | always |
| 17 | Order tracking | always |
| 18 | Contact form | always |
| 19 | Mend request | always |
| 20 | Newsletter and popup | `offer` filled |
| 21 | Reviews | a reviews app; else the form |
| 22 | Rewards, refer a friend | an app block; else the page explains and links to contact |

Forms send through Shopify's own contact form to the store's email. Install no app, turn on no app embed.

## QA (step 12)

One turn, no pause, no "continue", then the final reply. Your QA is a short check; Blocko runs the full render QA afterwards.
- **Hard cap: 10 renders, each page once.** At 1440: home, product, collection, cart, search, about, contact, faq. At 390: home, product. Seeded store: about and faq at
  `/pages/blocko_page/about` and `/pages/blocko_page/faq`. A core page that does not exist is not rendered: "not created (listed)".
- **Everything else is read back, in batched reads:** every other page, its template suffix, that it is published, and that the template file exists in
  TARGET_ID. An unpublished page is listed, never published.
- Functions: settings read back plus presence in the 10 renders. Never claim a click was tested.
- No commentary per page. Budget short → stop rendering, do the gate, mark the rest "not rendered, Blocko checks", write the final reply.
- In the renders look for: Liquid errors, "Translation missing", empty sections, owner instructions, off-palette or unreadable text, words on a
  person in the hero or on the photo of `new`, something that is not clothing in a home section, a flat photo in a wide slot while a LIFESTYLE one is unused, the same photo twice, 404 links, a size already chosen, a footer that is
  not 4 columns.
- Gate (hard): read back every template and section group of TARGET_ID and compare with the tree (seeded store: with `seeded/` for its 66
  files): same sections, same order, no `disabled`. Sections per template: index 11, product 9, product.set 9, page.about 3, cart 2, page.care 2,
  page.materials 2, every other template 1; metaobject/blocko_page.<h> = its page.<h>; header-group 3, footer-group 1, overlay-group 6. A mismatch → one fix, read
  back once; still wrong → "Not ready" in the final reply. One line: "gate: N of 73 JSON templates + 3 groups match", then only the mismatches. A file you did not
  read back is "not read".
- Fix with settings only (role guard), one round. Cannot be fixed by a setting → "Theme bug", listed.

## Missing policies (final reply)

Never write, stage or edit a policy. For each one the store does not have, put the text in Needs my input as "sample text to paste in Settings ›
Policies, replace every [ ] first", and say that "Create from template" there is the quickest start.
- Refund: "You can send a piece back within [X] days of delivery, unworn and with its label. Email [contact email] with your order number. We swap it for
  another size or refund the original payment method within [X] days of receiving it. Return postage is paid by [you / us]."
- Shipping: "We ship to [countries]. Orders leave us within [X] working days and arrive in [X–X] working days. Shipping costs are
  shown at checkout before you pay. You get a tracking link by email when your order ships."
- Terms: "This store is run by [legal business name], [address]. Prices are in [currency] and [include / exclude] tax. An order is accepted when we
  confirm it by email. These terms follow the law of [country]. Questions: [contact email]."

## Done evidence per step

| Step | Post |
|---|---|
| 0 | themes table and TARGET_ID first; store facts, state A/B/C; Q1 and the answer, or "nothing new, no Q1"; after a seed: counts read back, Files by name (70), definitions skipped, the 25 page entries plus Contact (handle, template, URL) |
| 1 | this file and docs.md read, or what failed |
| 2 | TARGET_ID role read again (unpublished), new name |
| 3 | files per folder = tree (310); seeded store: 66 files written over from `seeded/` |
| 4 | BRAND table: item, value, source |
| 5 | 7-scheme table + contrast table, or "shipped colours kept" |
| 6 | read-back of settings_data.json = steps 4–5 |
| 7 | none of the owner instructions or demo strings visible |
| 8 | page, section, picker, value |
| 9 | menus and pages staged in one batch (seeded: read back); header and footer settings read back |
| 10 | image table: slot, image chosen, source, ratio, why; side of the hero words and contrast; empty slots listed |
| 11 | page, template, status; product page table |
| 12 | in the final reply only: page table, gate line, function table |
| 13 | seeded store: photo batch staged (13 products), or why not; else "N/A, no seed" |

## Checklist (tick each with evidence)

- Every write went to TARGET_ID (unpublished); MAIN untouched; no code or section changes.
- No existing product, page, menu, policy or collection edited; new menus, pages and Files listed for removal.
- Theme files = tree (310); seeded store: the 66 `seeded/` files on top; `demo` off everywhere.
- Brand name in all text; no owner instruction, no demo string; a differing shop name flagged.
- Settings read back equal to the BRAND and palette tables; every contrast pair passes.
- No section hidden or empty; no invented review, customer, measurement, discount or delivery time.
- Every template = tree: same sections, same order, nothing disabled.
- 8 core pages rendered at 1440, home and product also at 390; every other page and function by read-back; clicks left to my checklist.
