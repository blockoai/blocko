# Lather install rules for Sidekick

The chat prompt gives the order of the steps. This file holds the detail. Plain Markdown: read it whole before step 0.
Reference (sections, settings, metafields): https://raw.githubusercontent.com/blockoai/blocko/main/themes/lather-4/docs.md
Theme files: GitHub `blockoai/blocko/themes/lather-4` only.

## Sources

| Data | From | If none |
|---|---|---|
| Theme files | GitHub `blockoai/blocko/themes/lather-4` | STOP, list failures |
| Brand name | logo text, else the vendor of most products, else the shop name (flag it) | — |
| Products | vendor = brand name | any product in stock with a photo, listed |
| Sizes or refills | variants of one option (Size, Format, Volume) | one size: no size rows |
| Logo | Settings › Brand, then the live theme's logo setting (read only), then Files ("logo") | text logo |
| Colours | Brand, then the live theme's colour scheme (read only), then product photos | default palette |
| Fonts | Settings › Brand only | keep the theme fonts |
| Free shipping | shipping settings, shipping policy, the live theme's text | leave empty |
| Contact email | contact page or policies (brand domain) | leave it out; never the owner's email |

## Files (step 3)

- Theme tree: 344 files (assets 137, config 2, layout 2, locales 1, sections 104, snippets 25, templates 73). `install.md`, `docs.md` and
  `README.md` are not theme files: never write them. 3 files are binary (`.woff2` fonts). Write every file exactly; delete every
  file in the theme that is not in the tree (AGENTS.md, DESIGN.md, blocks/, config/styles.css …). Sections 0 after writing → STOP.
- Never upload Lather demo media (`media/lather`: photos, clips) to Files and never point a setting at one. An image slot takes
  my own image or stays empty: every section has a layout without a photo.

## Colours (step 5)

INK = darkest brand colour (≥ 7:1 on white). PAGE = palest brand tint, not pure white (only white found: 6% INK into white).
ACCENT = strongest brand colour. DEEP = the dark brand colour for one band and the footer: ACCENT darkened until PAGE on it is
≥ 7:1. mix(A,B,x%) = x% of B into A per RGB channel.

| Token | Formula |
|---|---|
| ALT | mix(PAGE, #ffffff, 50%) |
| SOFT | mix(PAGE, ACCENT, 12%) |
| SAND | mix(PAGE, INK, 12%) |
| BORDER | mix(PAGE, INK, 14%) |
| MUTED | mix(INK, PAGE, 28%) |
| CONTROL | mix(INK, PAGE, 42%), ≥ 3:1 on every light ground |
| DEEP_ALT | mix(DEEP, PAGE, 8%) |
| DEEP_LINE | mix(DEEP, PAGE, 16%) |
| DEEP_MUTED | mix(PAGE, DEEP, 30%) |

| scheme | background | background_alt | text | text_muted | border | control | accent | button | button_label | button_hover |
|---|---|---|---|---|---|---|---|---|---|---|
| oat | PAGE | ALT | INK | MUTED | BORDER | CONTROL | ACCENT | DEEP | PAGE | INK |
| cream | ALT | PAGE | INK | MUTED | BORDER | CONTROL | ACCENT | DEEP | PAGE | INK |
| sage | SOFT | ALT | INK | MUTED | BORDER | CONTROL | ACCENT | DEEP | PAGE | INK |
| stone | SAND | ALT | INK | MUTED | BORDER | CONTROL | ACCENT | DEEP | PAGE | INK |
| moss | DEEP | DEEP_ALT | PAGE | DEEP_MUTED | DEEP_LINE | DEEP_MUTED | DEEP_MUTED | PAGE | INK | ALT |

- Keep each scheme's `sale`, `success` and `error` values unless they fail 4.5:1 on that scheme's ground; then darken (moss: lighten).
  `background_gradient` stays empty. `color_input_bg` = ALT, `color_input_text` = INK. `color_chamomile`, `color_leaf`: keep.
- ACCENT and MUTED must reach 4.5:1 on oat, cream, sage and stone (darken the same hue until they do). Show one contrast row per scheme
  before saving: text, text_muted and accent on background and background_alt; button_label on button; control on background (≥ 3:1).

## settings_data.json (step 6)

`current` must be an OBJECT: 5 schemes × 14 keys, `page_color_scheme` `oat`, `color_input_*`, `logo_text` = brand name, `logo`
(`shopify://shop_images/<file>`) when found, `use_lather_logo` false, `font_source` (`theme` unless Brand sets fonts),
`free_shipping` (number in store currency, e.g. 40, only when read from my store; else leave it out), real social links.
`gift_1`, `gift_1_at`, `gift_2`, `gift_2_at`: only when I run that free gift as an automatic discount; else leave them out.
Save, read the file back; it must equal steps 4–5. Fails twice → STOP.

## Home (step 7)

The shipped `templates/index.json` has 8 sections; `index.demo.json` has all 13 with Lather's copy. Copy the JSON of `index.demo.json` into
TARGET_ID `templates/index.json` (same 13 sections, order and blocks), then replace ALL content with mine, section by section. Never
assign `index.demo.json`. Never add `"disabled": true`.

| Section | Put in | If I have no data |
|---|---|---|
| hero (`pack` × 1–4) | 3–4 of my best products, each with its photo, `label`, one line of `text` | fewer packs; never 0 |
| facts (`fact` × 2–4) | short facts from my policies (shipping, returns, contact) with a link | 0 blocks: the row hides |
| row (`tab` × 1–3) | my collections with ≥ 3 products | 1 tab on my best products |
| line | one sentence about what we make, my image, link to About | keep the text only |
| doors (`door` × 3) | 3 collections with products, their photos | my next collections |
| voice | start from 0 blocks: never copy the 3 quotes of `index.demo.json` (signed "Sample review", invented examples) or their photos. Then real quotes I have, or a reviews app block | 0 blocks: hides. Never invent a quote |
| pour (`choice` × 1–2) | a product with 2–3 variants of one option; `note_1`, `note_2` only from its data | 0 products fit: hides |
| pair | two products that are used together | my best two |
| bowls (`item` × 4–10) | ingredients, materials or parts of my main product, name + job, from its description; my flat-lay image | 0 blocks: hides |
| films (`clip` × 2–4) | my own videos with the product in them | 0 blocks: hides |
| why | my About text, 2–4 sentences, my image | my shop description |
| back (`reason` × 2–3) | reasons to return that are real (subscription, points app, refills) | 0 blocks: hides |
| ask (`question` × 3–5) | answers from my policies and FAQ | shipping, returns, contact |

A section with no data hides itself: that is a pass, not a failure. List it in Needs my input ("Home › voice: add real reviews").

## Copy (step 7)

- Replace every visible Lather line in every template and section group: no "Lather", no demo product name, no soap, oat, skin or
  refill words unless I sell them. Plain English (or my store language), sentence case, short.
- Headings: at most one word in `<em>` (the display face), and never two headings on a page with it side by side. `text` settings marked
  as plain text take no HTML and no Markdown links.
- No prices, percentages, dates, delivery times or promises that I did not read in THIS chat from my store. The shipped program pages use
  neutral lines: keep them neutral ("Tell us about your practice") until I give real terms.
- Codes and gifts (`welcome` code, `offers-drawer` and `offers-now` blocks, `free_shipping`): only a discount that exists in my store. A
  code shown on the page must work at checkout. None → 0 offer blocks and an empty `welcome` heading (the pop-up is then off).
- Rewards (`points` on the product page, `line` blocks on Rewards): only with a points app or my own written rates. Else `points` 0.

## Links

Every link in the theme checks itself: a link to a page that does not exist is not shown, and a link to a missing collection
opens all products. So a missing page never makes a dead link, but the entry is gone: list it. Link with `shopify://pages/<handle>`,
`shopify://collections/<handle>` or `shopify://products/<handle>`.

## Saving JSON (every step)

Numbers as numbers, checkboxes as true/false. Block limits: pack 6, fact 4, tab 4, door 4, quote 8, choice 6, item 14, clip 6 (product page 8),
reason 4, question 10, promise 6, review 16, offer 8 (Offers page 12). Over the limit → the whole file is rejected. A rejected
save: read the error, fix that value, save again, read it back.
A `video` setting may only hold a video that is already in my Files: any other value makes Shopify reject the whole file. No video → leave
the key out. Every section in a template is also in its `order`.

## Pickers (step 8)

- LIST of handles, always in `[ ]`: `products`, `pairs`. ONE handle as text: `product`, `product_a`, `product_b`, `companion`, `start`,
  `gift_1`, `gift_2`, every `collection`, `washes`, `creams`, `shop`, `blog`, every `menu`.
- Finder (`page.finder`): `washes` = my main collection, `creams` = the one that goes with it. The finder reads product tags `dry`, `itchy`,
  `very-dry`, `reactive`, `little-ones`, `scented`, `fragrance-free`. If my products do not carry them, leave the page unlinked (not in the menu)
  and list it: "Finder needs tags".
- Set builder (`collection.sets`): 3 `step` blocks, each on one collection. `two_off` and `three_off` only when an automatic discount gives
  the same saving; else 0.
- Product page: the description shows by itself (short: in full; long: under "Details"). Never copy it into a setting. `companion` = the product most often used with the others; `low_stock` 5; `ship_note` ≤ 40 characters from my shipping policy.

## Product page (step 11)

Everything reads the product's own data (`custom.*` metafields) and hides without it. Never edit a product or a metafield.

| Piece | Reads | No data → |
|---|---|---|
| One line under the name | `custom.tagline` | hidden |
| Good for, not for | `custom.good_for`, `custom.not_for` | hidden |
| Under each size | variant `custom.lasts`, unit price | hidden |
| What is in it | `custom.ingredients`, `custom.texture`, `custom.scent`, `custom.allergens`, `custom.ph` | hidden |
| How to use it | `custom.how_to_use`, else `line` blocks | hidden; fill `line` blocks only for a rule true of every product |
| Goes with it | `custom.pairs_with`, else `companion` | hidden |
| Set contents | `custom.set_items`, else `products` | hidden |
| Subscribe | selling plans | hidden |
| Video or photo clips | `clip` blocks | hidden; never Lather's people |
| Reviews | a reviews app block, or `review` blocks with real reviews | hidden; stars only from `reviews.rating` |
| Questions | `question` blocks | 3 from my shipping, returns and contact text |
| Back in stock | native contact form | always on |

## Images (step 10)

- Read my images from: the MAIN theme's sections (read only: hero, banners, image with text), collection images, product media after the first,
  then the first product photo. LIFESTYLE = a scene, hands, a room, the product in use. PACKSHOT = product on a plain ground.
- Wide slots (line, pour, pair, bowls, why, back, ask, page heroes, welcome): LIFESTYLE only, each photo once per page, no photo on two
  neighbouring pages. None left → leave the slot empty and list it. Hero packs and product slots: packshots are right.
- Alt text from the subject. Text sits on its own ground in every section, so no photo needs a scrim.
- Seeded store: photos are Files named `blocko-demo-<product handle>--packshot.webp`, `--detail.webp`, `--refill.webp`, and
  `blocko-demo-lifestyle--hero.webp`, `blocko-demo-lifestyle--campaign.webp`, `blocko-demo-journal--….webp`, `blocko-demo-collection--….webp`. Product
  cards and product pages find the product photos by name on their own. Set on the home page: `line` = `lifestyle--hero`, `pour` =
  `journal--why-we-sell-refills`, `pair` = `lifestyle--campaign`, `why` = `journal--scented-or-fragrance-free`, `back` = `collection--refills`,
  `ask` = `journal--bath-time-for-little-ones`; `welcome` = `rich-body-cream--detail`. The page entries already have theirs.

## Overlays (step 10)

- `bag-drawer`: `start` = a good first product; `pairs` = 2–4 products people add; `show_code` on.
- `offers-drawer`: one `offer` per real discount. `page` = my Offers page if I have one.
- `welcome`: `code` only when it exists as a discount; heading, text and button then say what it gives. No code → an empty `heading`: the
  pop-up is off. List it.
- `cookies`: `enabled` on only when Shopify's own cookie banner is off (Settings › Customer privacy), so there are never two.
- `phone-bar`: `shop` = my main collection; `finder` only with a working finder.
- `find-overlay`: 3–5 `word` blocks linking to my collections.

## Store objects: menus and pages (step 9)

- Header menu: 4–6 links, from my collections with products; a top link can hold 2–6 sub-links (they open as a panel).
- With no footer menus the footer shows my `main-menu` and `footer` menus by itself, so it is never empty.
- Footer: 4 `menu` blocks, each with its own flat menu: Shop, Help, Programs (or My account), About. New handles `lather-main`, `lather-footer-shop`,
  `lather-footer-help`, `lather-footer-about`, `lather-footer-more`. A handle that exists from an earlier install is reused as it is, never copied as "-1".
  Never edit an existing menu.
- Missing core pages, created only after my yes in Q1 and only while the password page is on: About, Contact, FAQ, Order tracking, Wishlist, Legal,
  Accessibility. Title, handle, template `page.<handle>`, empty body, visible. Program pages are never created without the seed: list them.
- The live `page.<h>` templates ship WITHOUT promises: no care advice, patch test, refund or delivery promise, program terms, points, packaging facts
  or bottle numbers. Those blocks start at 0 and the section hides or shows only the title, my page text and the form. Add a block only with a
  fact from my own pages, policies, products or my answer; else leave it out and list it. `bottle-count`.`weeks` stays 0 without my number.
  Never copy the sample text of a `blocko_page.<h>` twin into a live page.
- An existing page with the same job (`faqs`, `about-us`, `contact`) gets the Lather template only after my yes; title and body stay.
- All of it in ONE Store changes batch. I click Publish all changes once. Never an Add page form.

## New store, 0 products (state B)

State B = 0 products AND the password page on. Otherwise never offer sample data.

Sample data guide: https://raw.githubusercontent.com/blockoai/blocko/main/seed/README-v2.md, data:
https://raw.githubusercontent.com/blockoai/blocko/main/seed/bodycare.json (read both whole). Tag `blocko-demo`, currency as the README says.
- Q1 opens with: "Your store has no products yet. Add sample body care products, 11 collections, 24 sample pages, menus and a journal so you can
  preview every page? Tagged blocko-demo, removable in one step. Your only part: click Publish all changes twice, now for the sample data
  and at the end for the product photos (optional)."
- Yes → right after Q1, before step 3: stage EVERYTHING in ONE batch as the README says: 13 products with variants (no media), metafield definitions and
  values, Files with their exact names, collections (`sets` on template `collection.sets`, `scent` on `collection.scent`), journal and articles, menus, and
  ONE metaobject definition `blocko_page` with 23 entries (handle, title, body, template suffix, status active). Contact is the store's own page.
- Templates `templates/metaobject/blocko_page.<handle>.json` ship complete for the seed: photos, products and neutral copy are set. Write them with the
  tree and change only the brand name. Their URL is `/pages/blocko_page/<handle>`.
- Never seed orders, customers, discounts, reviews, ratings, selling plans, policies, payment, shipping or tax settings.
- Read back counts: products 13, collections 11, entries 23, articles 4, menus, Files by name. A missing one is listed, not retried.
- Header menu = `main-menu`, footer blocks = `footer-shop`, `footer-help`, `footer-programs`, `footer-about`.
- Photo batch (step 13, last): one batch that attaches each sample product's own Files as media, `--packshot` first. Optional click 2. Do not wait.
- No to the seed → the theme's own empty states: placeholder cards, text-only sections. Create nothing. List "add products, then pick them".

Remove all sample data: products tagged `blocko-demo`; the 11 collections; the journal blog; the `blocko_page` entries and definition; menus `category-row`
and `footer-*`; Files starting `blocko-demo-`. Print each handle this run created.

## Pages

`page.<h>` = a page with handle `<h>` on that template.

| Group | Template |
|---|---|
| Shop | index, product, product.set, product.gift-card, collection, collection.sets, collection.scent, list-collections, cart, search |
| Content | page.about, page.ingredients, page.concerns, page.routine, page.finder, blog, article |
| Help | page.contact, page.faq, page.order-tracking, page.wishlist, page.legal, page.accessibility, page.sitemap |
| Programs | page.subscribe, page.rewards, page.refer, page.promotions, page.store-locator, page.guarantee, page.planet, page.recycling, page.student, page.pro, page.partners, page.events |
| System | 404, password, gift_card, page (default), customers/* (login, register, account, order, addresses, reset and activate) |

- `product.set` goes on my set or kit products and `collection.sets` on my sets collection only after my yes (Q1).
- Forms (contact, refund request, student, professional, partner, refill day) send a normal Shopify contact email to the store.
- New customer accounts: `customers/*` is "N/A, new customer accounts", not a failure.

## Functions (final reply: on/off, why, needs)

| Function | On when |
|---|---|
| Bag drawer, quick view, search panel, phone bar | always |
| Free shipping bar | `free_shipping` is set |
| Free gifts in the bag | `gift_1`, `gift_1_at` set and the automatic discount exists |
| Discount code field | `show_code` on |
| Offers drawer, Offers page | at least 1 `offer` block |
| Welcome pop-up | `heading` filled; `code` real |
| Cookie choices | `enabled` on, Shopify's own banner off |
| Wishlist | always (saved on the shopper's device); the header heart needs `saved_page` |
| Filters, sort | Search & Discovery filters on my store |
| Subscribe | selling plans from a subscription app |
| Back in stock | always, on a sold-out size (contact email) |
| Reviews, stars | app block, or `reviews.rating` data |
| Finder | product tags (see Pickers) |
| Set builder | 3 collections with products |
| Skin guide, steps after a reaction, offer rules, student terms, recycling parts, refill steps | at least 1 block with my own facts |
| Rewards, referral | an app block; else a plain page |
| Order tracking | the customer's order link or a tracking app block |
| Forms | always (Shopify contact email) |

## QA (step 12)

- HARD CAP 10 renders, each page once. At 1440: home, product, collection, cart, search, about, contact, faq. At 390: home, product.
- Everything else by read-back in batched reads: template exists in TARGET_ID, same sections, order and on/off as the tree, settings present, page published.
- Look for: "Liquid error", "Translation missing", a broken image, a Lather word or photo, a demo product name, an invented number, a heading with
  nothing under it, text under 4.5:1, two cookie banners, a code that does not exist.
- One round of fixes with settings, checked by read-back. The rest is listed. No commentary per page. Never claim a click was tested.

## Missing policies (final reply)

Policies are store objects: never write one. For each missing one print sample text to paste in Settings › Policies, with every fact in [ ]:
refund ("within [X] days"), shipping ("orders leave within [X] working days"), terms ("[legal business name]"), privacy (use Shopify's template).

## Done evidence per step

| Step | Post |
|---|---|
| 0 | themes table (name, id, role), TARGET_ID, store facts, state A/B/C, Q1 and the answer |
| 2 | TARGET_ID read again: unpublished, new name |
| 3 | files per folder = tree (344) |
| 4 | brand table: item, value, source |
| 5 | 5 × 10 scheme table and contrast table |
| 6 | settings_data.json read back |
| 7 | home: 13 sections, section, content (mine or hidden), needs |
| 8 | page, section, picker, value |
| 9 | menus and pages in the batch, or "nothing new" |
| 10 | image table: slot, image, source, ratio; empty slots |
| 11 | product page table: piece, shows or hidden |
| 12 | page table: template, rendered or read back, issue |
| 13 | seeded store: photo batch staged; else N/A |

## Checklist

- Every write went to TARGET_ID (unpublished). MAIN untouched. No code or section changes.
- No existing product, page, menu, policy or collection edited. Every new object listed for removal.
- "Sample review" appears in 0 files of `templates/` except `index.demo.json`, and on 0 pages.
- Brand name everywhere; no "Lather", demo product, demo price or demo photo left.
- Every contrast pair passes. Settings read back equal to the tables.
- No invented review, rating, price, code, date or claim.
- Every template has the tree's sections in the tree's order.
