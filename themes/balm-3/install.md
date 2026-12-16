# Balm install rules for Sidekick and CLI agents

The chat prompt gives the order of the steps. This file holds the detail. No Canvas? Read "Command line agent" too. Plain Markdown: read it whole before step 0.
Theme files: GitHub `blockoai/blocko/themes/balm-3` only.
Reference (sections, settings, metafields): https://raw.githubusercontent.com/blockoai/blocko/main/themes/balm-3/docs.md

## Sources

| Data | From | If none |
|---|---|---|
| Theme files | GitHub `blockoai/blocko/themes/balm-3` | STOP, list failures |
| Brand name | logo text, else the vendor of most products, else the shop name (flag it) | — |
| Products | the kind this theme is for (see Mixed store), in stock, with a photo | any product in stock with a photo, listed |
| Sizes, trials, refills | variants of one option (Size, Volume, Format) | one size: no size rows |
| Logo | Settings › Brand, then the live theme's logo setting (read only), then Files ("logo") | text logo |
| Colours | Brand, then the live theme's colour scheme (read only), then product photos | keep the shipped palette |
| Fonts | Settings › Brand only | keep the theme fonts |
| Free shipping | shipping settings, shipping policy, the live theme's text | leave empty |
| Contact email | contact page or policies (brand domain) | leave it out; never the owner's email |

### Mixed store (more than one kind of product)

Group products by `type` and collection, never by vendor. The kind for this theme is face, body or bath care; none → the kind with most products.
- That kind fills: best sellers, `cart_next_collection`, recipe, routine, refill, finder, feel, origin, sets.
- Every kind keeps its collections in the header, the four Home tiles and search. Never hide a kind.
- Copy names no kind where a page shows several. Post one line: kinds found, counts, the kind chosen.

### Command line agent (no Canvas, perhaps no write access to store data)

- Target: `shopify theme push --unpublished --theme "Balm – <brand>" --json` makes it; then always `--theme <TARGET_ID>`. Q2 "Open Canvas" does not
  apply. Leave out what is not theme files: `--ignore install.md --ignore docs.md --ignore README.md --ignore "seeded/*"`.
- Reading: `shopify theme list --json` for roles; `shopify theme pull --theme <live id>` into a separate folder for the live colours, logo, menu names,
  contact text and image names (read only). Products and collections: the Admin connection if there is one, else the storefront's `/products.json` and `/collections.json`.
- What you cannot read (Brand settings, cookie banner, discounts) is "not known": leave it off and list it.
- No write access to store data: no seed, menus, pages or Files. Ask no Q1; use the live menus, list what is missing.
- Images without Files access: use only `shopify://shop_images/<file>` names the live theme already uses. None fits → leave the slot empty: the theme shows my own
  collection and product photos, each once. Product photos are not in Files: never point a setting at one.

## Files (step 3)

- Theme tree: 197 files (assets 10, config 2, layout 2, locales 1, sections 88, snippets 22, templates 72). 3 files are binary
  (`.woff2` fonts). Write every file exactly; delete every file in the theme that is not in the tree (AGENTS.md, DESIGN.md,
  blocks/, config/styles.css …). Sections 0 after writing → STOP.
- Not theme files, never write them as they are: `install.md`, `docs.md`, `README.md` and the folder `seeded/`.
- `seeded/` holds 49 ready files for a store with the sample products (47 in `seeded/templates`, 2 in `seeded/sections`). Seeded store
  only: after the tree is written, write each one over the file with the same path without `seeded/` (`seeded/templates/index.json` →
  `templates/index.json`). Copy, pickers and photos are then done. Without the seed: never use `seeded/`.
- Never upload Balm demo media to Files and never point a setting at one. An image slot takes my own image or stays empty:
  every section has a layout without a photo.

## Colours (step 5)

No brand colours found, or a seeded store without Brand colours → keep the shipped colours and skip this part.

INK = darkest brand colour (≥ 7:1 on PAGE). PAGE = palest brand tint, not pure white (only white found: 6% INK into white). TONE = a soft
mid tint of the brand (default: mix(PAGE, ACCENT, 25%)). ACCENT = strongest brand colour. DEEP = the dark ground for one band: INK, or a dark
brand colour on which PAGE is ≥ 7:1. mix(A,B,x%) = x% of B into A per RGB channel. CARD = mix(PAGE, #ffffff, 50%).

| scheme | background | background_alt | card |
|---|---|---|---|
| paper | PAGE | mix(PAGE,TONE,30%) | CARD |
| cream | mix(PAGE,TONE,30%) | mix(PAGE,TONE,55%) | PAGE |
| oat | mix(PAGE,TONE,55%) | TONE | mix(PAGE,TONE,20%) |
| linen | TONE | mix(TONE,INK,8%) | mix(PAGE,TONE,55%) |
| cocoa | DEEP | mix(DEEP,PAGE,8%) | mix(DEEP,PAGE,8%) |

| Key | paper, cream, oat, linen (BG = the scheme's background) | cocoa |
|---|---|---|
| text | INK | PAGE |
| text_muted | mix(INK, BG, x%): paper 33, cream 31, oat 26, linen 22 | mix(PAGE, DEEP, 22%) |
| border | mix(BG, INK, 12%) | mix(DEEP, PAGE, 16%) |
| control | mix(INK, BG, 44%) | mix(DEEP, PAGE, 52%) |
| accent | ACCENT | ACCENT, lightened |
| button / button_label / button_hover | INK / PAGE / mix(INK, PAGE, 11%) | PAGE / INK / TONE |

- Keep each scheme's `sale`, `success` and `error` unless they fail 4.5:1 on that ground; then darken (cocoa: lighten).
  `background_gradient` stays empty. `color_input_bg` = CARD, `color_input_text` = INK. `color_photo_text`, `color_photo_shade`: keep.
- text and text_muted ≥ 4.5:1 on background AND background_alt; accent ≥ 4.5:1 on background; button_label on button ≥ 4.5:1; control on
  background ≥ 3:1. Short of it → darken the same hue (cocoa: lighten). Show one contrast row per scheme before saving.

## settings_data.json (step 6)

`current` must be an OBJECT: 5 schemes × 15 keys, `page_color_scheme` `paper`, `color_input_*`, `logo_text` = brand name, `logo`
(`shopify://shop_images/<file>`) when found, `font_source` `theme` (`shopify` only when Brand sets fonts, with `font_heading` and `font_body`),
real social links, `cart_next_collection` = the SAME best sellers collection as `picks` on Home (the theme uses it so no photo shows twice), `cart_sets_collection` = my sets collection, `cart_trial_collection` = my trial sizes.
- Only what my store really runs, else leave the shipped 0: `free_shipping_minimum` (number in store currency) with `free_shipping_note`;
  `cart_trial_minimum` (needs an automatic discount that makes the trial free); `points_per_dollar` (needs a rewards app).
- Seeded store: shipped values are right (`trial-sizes`, `sets`, `bestsellers`); change only `logo_text`, logo and colours.
Save, read the file back; it must equal steps 4–5. Fails twice → STOP.

## Home (step 7)

`templates/index.json` has 7 sections. Keep all 7, in order. Seeded store: it already comes from `seeded/`; change nothing but a shop name.

| Section | Put in | If I have no data |
|---|---|---|
| hero | heading 3–6 words, one sentence, button, my wide image with calm space on the left, `image_mobile` with calm space at the top | leave it empty: one of my photos stands beside the words |
| picks | `collection` = my best sellers (≥ 4 products) | leave: it shows all products |
| skin (`photo` × 4) | 4 collections or needs, each with an image of use, a `title` and a `product` | leave the blocks empty: my collections show by themselves |
| recipe | a product whose `custom.recipe` is filled, not one of the first 4 best sellers | leave: it takes a product not shown yet |
| plant | an invitation (finder, contact or best sellers) and my image | keep the text |
| routine (`half` × 2) | 2 sets or kits | blocks without a product hide |
| trials (`way` × 3) | a small set or trial, plus 3 links that are true for my store | keep 3 plain links |

A section with no data hides itself: that is a pass, not a failure. List it in Needs my input. Reviews are not on the shipped home: the section
"Customer voices" can be added later with a reviews app block.

## Copy (step 7)

- Replace every visible line that does not fit my store in every template and section group. No "Balm" unless it is my product, no demo product name, no skin,
  plant or refill words unless I sell them. My store language, sentence case, short: headings 3–6 words, sentences under 16 words.
- Headings: at most one word between asterisks (`Start *here*` shows it in italic). Plain `text` settings take no HTML and no Markdown links;
  `richtext` settings take `<p>…</p>`.
- No prices, percentages, dates, delivery times or promises that I did not read in THIS chat from my store. Student, trade,
  partner and event pages offer nothing until filled: leave `text` (events: `none`) EMPTY unless I really run that program. Empty shows the page title and a shop link.
- No health claims: never heals, cures, clinically proven, dermatologist, anti-aging.
- `announcement` `message`: only a true line (shipping, returns). None → leave it empty: the bar hides. It shows on the home page only.
- Offers (`offer` blocks in the `offers` overlay and on Offers): only a discount that exists in my store. None → 0 blocks: the tray hides.

## Links

Page links check themselves: an entry whose page does not exist is not shown. Link with `shopify://pages/<handle>`,
`shopify://collections/<handle>` or `shopify://products/<handle>`. A page picker stores the plain handle (`"page": "contact"`). Blocks also have
`page_handle`: the same handle as text; keep it in step with the picker. On a seeded store the pages are entries (`/pages/blocko_page/<handle>`): the
theme finds them by `page_handle` and by the picker's default name, so leave the pickers as they are.

## Saving JSON (every step)

Numbers as numbers, checkboxes as true/false. Block limits: job 6, photo 4, half 2, way 4, menu 5, term 8, offer 6 (Offers page 8), chapter 6 (Origin 8),
rule 6, topic 8, question 12 (Help 50, other pages 8), step 4 (Routine 14, Refill 3), formula 6, match 30, plant 16, thing 10, part 6 (Accessibility 4),
event 12, shop 50. Over the limit → the whole file is rejected. A rejected save: read the error, fix that value, save again, read it back.
- A `video` setting may only hold a video that is already in my Files; none → leave the key out.
- Every section in a template is also in its `order`.
- A template `page.<h>.json` has a twin `metaobject/blocko_page.<h>.json` with the same content. Seeded store: make every change in both.

## Pickers (step 8)

- ONE handle as text: `product`, `set`, `other`, every `collection`, every `page`, every `menu`, `blog`. LIST in `[ ]`: only `products` on Student.
- Header: one `job` block for each of 3–6 main collections (they fill the Shop panel); `saved_page` = `wishlist`.
- Search: `collection` = best sellers, 3–5 `term` blocks people would type.
- Finder (`page.skin-finder`): one `match` block for each product: `product`, `why` (one line from its description), `step` ("1" cleanse, "2" calm or
  prepare, "3" treat, "4" moisturize, "5" seal), `time` (`morning`, `evening`, `both`), `area` (`any`, `cheeks`, `lips`, `eyes`), `for` (`any`, `tight`, `sting`,
  `dull`, `fine`), and the allergy boxes `grain`, `daisy`, `bees`, `nuts` only from the ingredient list. Fewer than 4 skincare products, or I sell
  something else → leave it empty, do not link it, and list it.
- Empty on purpose, because only I can say them: About (`statement`, `chapter`, `rule`), Planet and Recycling (`part`), Routine order (`text`), Refill and Rewards
  questions, reward levels, reply times, and the line under the subscribe choice (`plan_note`). Fill each from my store's own pages and policies; not there → leave it empty
  (the section stays hidden or closes up) and list it in Needs my input.
- Routine: `step` blocks with `time`, `product` and `other` (a swap). Refill: `formula` blocks for products with a refill size; `amount` and `dose`
  only when the product has no `custom.amount` and `custom.dose_ml`.
- Set builder (`collection.sets`): `collection` = `all`. `three` and `five` = the percent off for 3 and 5 products, only when automatic discounts give the
  same saving; else 0.
- Feel: 3 `answer` blocks, each a situation and one product. Origin: `product` = the one the story is about.

## Product page (step 11)

Everything reads the product's own data (`custom.*` metafields) and hides without it. Never edit a product or a metafield.

| Piece | Reads | No data → |
|---|---|---|
| One line on cards | `custom.tagline` | hidden |
| Good for, Skip it if | `custom.good_for`, `custom.skip_if` | hidden |
| "Lasts about…" under a size | variant `custom.amount`, product `custom.dose_ml`, `custom.uses_per_day` | hidden |
| The whole recipe | `custom.recipe`, `custom.organic_share`, `custom.inci` | hidden |
| How it feels | `custom.slip`, `finish`, `scent`, `absorbs`, `richness`, `texture_image` | hidden |
| How to use it | `custom.how_to`, else `step` blocks | fill `step` blocks only with a rule true of every product |
| What's inside (sets) | `custom.set_items` | hidden |
| Subscribe | selling plans | hidden |
| Delivery | `days_min`, `days_max`, `arrival_text` | 0 and empty: hidden. Only from my shipping policy |
| Returns | `returns_text` (≤ 40 characters) | hidden. Only from my refund policy |
| Points | `points_per_dollar`, `points_link` | hidden |
| What people noticed, On real skin | `result`, `person` blocks | hidden. Never invented |
| Reviews | a reviews app block; stars from `reviews.rating` | hidden |
| Questions | `question` blocks | 3 from my shipping, returns and contact text |
| Back in stock | native contact form on a sold-out size | always on |

## Images (step 10)

- Read my images from: the MAIN theme's sections (read only), collection images, product media after the first, then the first product photo.
  LIFESTYLE = a scene, hands, a room, the product in use. PACKSHOT = the product on a plain ground.
- Wide slots (hero, plant, page heroes, letter): LIFESTYLE only, each photo once per page, no photo on two neighbouring pages. Text sits on
  the photo in hero, plant, About, Origin, Guarantee, Rewards, 404 and the collection header: pick one with calm, plain space on the left or at
  the top. None left → leave the slot empty and list it.
- The same photo never twice on a page: before saving, compare every slot you fill with the product cards and tiles of that page.
- An automatic photo belongs to the collection or product its link opens. Change the link, not the photo.
- A step (how to use, refill, gift) without a text is hidden: write a true one or leave it empty.
- Alt text from the subject.
- Seeded store: photos are set by `seeded/`; read back that each named file exists in Files; change none.

## Overlays (step 10)

- Bag drawer: nothing to fill. `search`: step 8. `letter` (newsletter pop-up): keep, the text says only what I really send; `enabled` off if an app
  already shows one. `consent`: `enabled` on only when Shopify's own cookie banner is off (Settings › Customer privacy), so there are never two.
- `offers`: one `offer` per real discount; `page` = my Offers page if I have one.

## Store objects: menus and pages (step 9)

- Header menu: 3–6 links, from my collections with products; a top link can hold sub-links (they open as a panel).
- Footer: 4 `menu` blocks (Shop, Help, About, Programs or My account), each with its own flat menu, and `legal_menu`. New handles `balm-main`,
  `balm-footer-shop`, `balm-footer-help`, `balm-footer-about`, `balm-footer-more`, `balm-footer-legal`. A handle that exists from an earlier install is reused as
  it is, never copied as "-1". Never edit an existing menu. Without footer menus the footer shows my `footer` menu by itself.
- Missing core pages, created only after my yes in Q1 and only while the password page is on: About, Contact, FAQ, Order tracking, Wishlist, Legal,
  Accessibility, Guarantee (returns). Title, handle (`about`, `contact`, `faq`, `order-tracking`, `wishlist`, `legal`, `accessibility`, `guarantee`),
  template `page.<handle>`, empty body, visible. Program pages are never created without the seed: list them.
- An existing page with the same job (`faqs`, `about-us`) gets the Balm template only after my yes; title and body stay.
- All of it in ONE Store changes batch. I click Publish all changes once. Never an Add page form.

## New store, 0 products (state B)

State B = 0 products AND the password page on. Otherwise never mention, offer or run sample data.

Sample data guide: https://raw.githubusercontent.com/blockoai/blocko/main/seed/README-v2.md, data:
https://raw.githubusercontent.com/blockoai/blocko/main/seed/skincare.json (read both whole). Tag `blocko-demo`, prices converted as the README says.
- Q1 opens with: "Your store has no products yet. Add sample skincare products, 10 collections, 25 sample pages (every page of the theme, program
  pages included), menus and a journal so you can preview every page? Tagged blocko-demo, removable in one step. Your only part: click Publish all
  changes twice, now for the sample data and at the end for the product photos and set contents." One yes covers all.

### One batch, click 1 of 2

Right after Q1, before step 3, stage EVERYTHING in ONE Store changes batch:
- 17 products (12 formulas, 4 sets on template `set`, 1 gift card on template `gift-card`) with variants, prices and metafields, WITHOUT media: this batch cannot attach a
  photo to a new product. The store refuses the gift card → skip it and say so.
- Photos: all 86 image URLs in the file become Files, once each, collection banners and journal covers included, filename exactly
  `blocko-demo-<image file name>`. Never rename one: the theme finds each by name, and `seeded/` points at them. The store refuses part of them → the
  54 product photos first, then `theme_images`, `collection--`, `journal--`; list what is left out.
- Metafield definitions (read the store first, leave out the ones that exist) and values. Values that need an id stay out of this batch: `set_items`, `texture_image`,
  `use_image`, `mobile_image`, `products`, `listing_image`.
- Collections (10; `sets` on template `collection.sets`) and the journal with 4 articles: their image by URL.
- ONE metaobject definition `blocko_page`, exactly `page_entries.definition` in the file (without `onlineStore` the entries have no URL), and 24 entries: the pages marked
  `"entry": true`. Each: handle, title, body, template, status ACTIVE, `onlineStore.templateSuffix` = `template`. URL `/pages/blocko_page/<handle>`.
  Contact is the store's own page. Skip `holiday-hours` (an ordinary page no menu links to).
- Menus: `main-menu` and `footer` only while they hold Shopify's defaults (else `demo-main-menu`, `demo-footer`), `footer-shop`, `footer-help`, `footer-about`,
  `footer-programs`, `footer-legal`. A `page:<handle>` link of an entry is a link to its URL. Leave out a policy link whose policy does not exist.
- A template the theme does not have yet is expected until step 3. Something that cannot be staged: no page form, no second batch; list it.
- After the click read back counts: products 17, collections 10, entries 24 (status, suffix, URL), articles 4, menus, Files by name (86). Products with 0 media are
  expected. A missing one is listed, not retried.
- Never seed orders, customers, discounts, reviews, ratings, selling plans, policies, payment, shipping or tax settings.

### Photo batch, click 2 of 2 (step 13)

Right after QA, without asking, ONE last Store changes batch, only for products tagged `blocko-demo`:
- each product gets its own `blocko-demo-<handle>--…` Files as media, existing Files by id, `--packshot` first, then `--detail`, `--trial`, `--refill`; the trial and
  refill photos also go on their variants; the gift card gets `blocko-demo-gift-card--card.webp`;
- the metafields that needed ids: `set_items` (the 4 sets), `texture_image`, `use_image`.
Do not wait for the click and do not render after it; write the final reply in the same turn. Staging refused → list it and finish.
Final reply, exactly: "Click Publish all changes once more to show the photos in admin and checkout, and what is inside each set."

### No to the seed

The theme's own empty states: placeholder cards, text-only sections. Create no product, collection or journal. List "add products, then pick them".

### Remove all sample data (final reply)

Products tagged `blocko-demo`; the 10 collections; the journal blog; the `blocko_page` entries and definition; menus `footer-shop`, `footer-help`, `footer-about`,
`footer-programs`, `footer-legal`; `main-menu` and `footer` back to Shopify's default links; Files starting `blocko-demo-`. Print each handle this run created.

## Pages

`page.<h>` = a page with handle `<h>` on that template.

| Group | Template |
|---|---|
| Shop | index, product, product.set, product.gift-card, collection, collection.sets, cart, search |
| Content | page.about, page.ingredients, page.origin, page.routine, page.feel, page.skin-finder, blog, article |
| Help | page.contact, page.faq, page.order-tracking, page.wishlist, page.legal, page.accessibility, page.sitemap, page.guarantee |
| Programs | page.rewards, page.refill, page.promotions, page.refer, page.planet, page.recycling, page.store-locator, page.student, page.pro, page.partners, page.events |
| System | 404, password, gift_card, page (default), customers/* (login, register, account, order, addresses, reset and activate) |

- `product.set` goes on my set or kit products and `collection.sets` on my sets collection only after my yes (Q1).
- Forms (contact, return, student, trade, partner, recycling, event seat, accessibility) send a normal Shopify contact email to the store.
- New customer accounts: `customers/*` is "N/A, new customer accounts", not a failure.

## Functions (final reply: on/off, why, needs)

| Function | On when |
|---|---|
| Bag drawer, quick look, search panel, phone menu, sticky add to bag | always |
| Free shipping bar | `free_shipping_minimum` > 0 |
| Free trial in the bag | `cart_trial_minimum` > 0, trial collection, matching automatic discount |
| Set savings in the bag and builder | `three`, `five` > 0 and the automatic discounts exist |
| Offers tray, Offers page | at least 1 `offer` block |
| Newsletter pop-up | `letter` enabled |
| Cookie choices | `consent` enabled, Shopify's own banner off |
| Wishlist | always (saved on the shopper's device) |
| Filters, sort | Search & Discovery filters on my store |
| Subscribe, refill reminders | selling plans from a subscription app |
| Back in stock | always, on a sold-out size (contact email; or an app block in `notify`) |
| Reviews, stars | app block, or `reviews.rating` data |
| Skin finder | `match` blocks (see Pickers) |
| How long a pack lasts | `custom.amount`, `custom.dose_ml` |
| Ingredient look-up, texture compare | `custom.recipe`; `custom.texture_image` or photos |
| Gift card to someone else | a Shopify gift card product |
| Rewards, referral | an app block; else a plain page |
| Order tracking | signed-in orders with a tracking link, or a tracking app block |

## QA (step 12)

- HARD CAP 10 renders, each page once. At 1440: home, product, collection, cart, search, about, contact, faq. At 390: home, product.
- Everything else by read-back in batched reads: template exists in TARGET_ID, same sections, order and on/off as the tree, settings present, page published.
- Look for: "Liquid error", "Translation missing", a broken image, the same photo twice, a service I do not run, a Balm word that is not mine, a demo product name, an invented number, a heading with
  nothing under it, text under 4.5:1, two cookie banners. Seeded store: sample product names are right; reviews, orders, discounts, subscriptions,
  shops, events and offers are "N/A, not seeded".
- One round of fixes with settings, checked by read-back. The rest is listed. No commentary per page. Never claim a click was tested.

## Missing policies (final reply)

Policies are store objects: never write one. For each missing one print sample text to paste in Settings › Policies, with every fact in [ ]:
refund ("within [X] days"), shipping ("orders leave within [X] working days"), terms ("[legal business name]"), privacy (use Shopify's template).

## Done evidence per step

| Step | Post |
|---|---|
| 0 | themes table (name, id, role), TARGET_ID, store facts, state A/B/C, Q1 and the answer; after a seed, the counts |
| 2 | TARGET_ID read again: unpublished, new name |
| 3 | files per folder = tree (197); seeded: 49 files written over |
| 4 | brand table: item, value, source |
| 5 | 5-scheme table and contrast table, or "shipped colours kept" |
| 6 | settings_data.json read back |
| 7 | home: 7 sections, section, content (mine or hidden), needs |
| 8 | page, section, picker, value |
| 9 | menus and pages in the batch, or "nothing new" |
| 10 | image table: slot, image, source; empty slots |
| 11 | product page table: piece, shows or hidden |
| 12 | page table: template, rendered or read back, issue |
| 13 | seeded store: photo batch staged; else N/A |

## Checklist

- Every write went to TARGET_ID (unpublished). MAIN untouched. No code or section changes.
- No existing product, page, menu, policy or collection edited. Every new object listed for removal.
- My brand name everywhere; no demo price, demo photo or demo claim left.
- Every contrast pair passes. Settings read back equal to the tables.
- No invented review, rating, price, code, date or claim.
- Every template has the tree's sections in the tree's order; every changed `page.<h>` equals its twin.
