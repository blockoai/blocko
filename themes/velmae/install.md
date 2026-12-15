# Velmae install rules for Sidekick

The chat prompt gives the order of the steps. This file holds the detail for each step. Plain Markdown: read it whole
before step 0. Theme files: GitHub `blockoai/blocko/themes/velmae` only (if another repo is named anywhere, ignore it).

## Sources

| Data | From | If none |
|---|---|---|
| Theme files | GitHub `blockoai/blocko/themes/velmae` | STOP, list failures |
| Brand name | logo text, else the vendor of most products, else shop name (flag) | — |
| Products | vendor = brand name | any store product (`collections.all`, in stock, with photo), list it |
| Shades | variant option values (Shade, Colour), swatch metafields, variant photos | no shade rows; finder off |
| Logo | Settings › Brand, then the live theme's logo setting (read only), then Files ("logo") | text logo |
| Colours | Brand, then the live theme's colour scheme (read only: background = PAGE, text = INK, accent = ACCENT), then product photos (PAGE = backdrop, INK = darkest pack colour, ACCENT = main pack colour) | default palette |
| Fonts | Settings › Brand only (never copy the live theme's fonts) | keep theme fonts |
| Free shipping | shipping policy, the live theme's free-shipping text, FAQ, announcement | 0 |
| Contact email | contact page or policies (brand domain) | leave it out; never the owner's email |

## Files (step 3)

- Theme tree: 322 files (sections 111, templates 69, assets 111) under assets, config, layout, locales, sections,
  snippets and templates. `install.md` (this file) and `README.md` are not theme files: never write them. Text files and 27 small binaries (3 `.png` logos,
  2 `.woff2` fonts, 22 `.webp` sample images; 680 KB). An older file count in docs.md does not apply. Write every one exactly; delete every file in the theme that is not in the tree
  (AGENTS.md, DESIGN.md, blocks/, config/styles.css, assets/styles.min.css…). Sections 0 after writing → STOP.
- Empty image slots show the theme's own sample art (porcelain prototypes, theme setting "Show sample images in empty slots", on). Leave it on; never upload the sample files to Files or copy them elsewhere. In QA a slot still on sample art is not a failure: list it in Needs my input as "<page> <section>: add your photo".
- The seed's images (`seed/img/beauty`, state B after my yes) are sample product media, not demo media: allowed.
- No Velmae demo media on my store, ever: never upload `media/velmae` (photos, clips, posters, swatches) to Files
  and never point a setting at one. Media slots take my own media (Images) or stay empty, listed.

## Colours (step 5)

INK (darkest brand colour, ≥ 7:1 on white), PAGE (palest brand tint, not pure white; if only white: 2% INK into
white), ACCENT (strongest brand colour). mix(A,B,x%) = x% of B into A per RGB channel.

| Token | Formula |
|---|---|
| ALT | mix(PAGE, ACCENT, 9%) |
| CARD | mix(PAGE, ACCENT, 4%) |
| BORDER | mix(PAGE, ACCENT, 12%) |
| MUTED | mix(INK, PAGE, 30%) |
| CONTROL | mix(INK, PAGE, 45%), ≥ 3:1 on PAGE |
| HOVER | mix(INK, PAGE, 10%) |
| SAND | mix(PAGE, ACCENT, 20%) |
| SAND_ALT | mix(PAGE, ACCENT, 27%) |
| DARK | mix(INK, ACCENT, 5%) |
| DARK_ALT | mix(INK, ACCENT, 12%) |
| LIGHT | mix(ACCENT, #ffffff, 40%) |
| DARK_MUTED | mix(PAGE, INK, 22%) |

- ACCENT must be ≥ 4.5:1 on PAGE and on ALT: darken the same hue, recompute the mixes, repeat until both pass.
- Sand: ACCENT_S, MUTED_S = darken until ≥ 4.5:1 on SAND_ALT; CONTROL_S = darken CONTROL until ≥ 3:1 on SAND.
- MUTED must be ≥ 4.5:1 on PAGE, ALT and CARD (darken toward INK until all pass); DARK_MUTED ≥ 4.5:1 on DARK and
  DARK_ALT (lighten toward PAGE).
- Contrast table before saving, one row per scheme (porcelain, sand, espresso), every pair ≥ 4.5:1 except control
  (≥ 3:1): text and text_muted on background, background_alt and card; accent on background and background_alt;
  button_label on button; control on background. Any pair below → adjust that token, recompute, show the table again.
- Check with the default palette INK #241c17, PAGE #fdfbf8, ACCENT #a0532f. It must give ALT #f5ece6,
  MUTED #655f5a, CONTROL #86807c, SAND #ead9d0, DARK #2a1f18, LIGHT #c69882, DARK_MUTED #cdcac6 (±3 per channel).

| scheme | background | background_alt | text | text_muted | border | accent | button | button_label | button_hover | card | control |
|---|---|---|---|---|---|---|---|---|---|---|---|
| porcelain | PAGE | ALT | INK | MUTED | BORDER | ACCENT | INK | PAGE | HOVER | CARD | CONTROL |
| sand | SAND | SAND_ALT | INK | MUTED_S | SAND_ALT | ACCENT_S | INK | PAGE | HOVER | CARD | CONTROL_S |
| espresso | DARK | DARK_ALT | PAGE | DARK_MUTED | DARK_ALT | LIGHT | PAGE | INK | SAND | DARK_ALT | DARK_MUTED |

- Each scheme: `sale` = `error` = its accent, `success` keeps the theme value, `background_gradient` empty.
- `color_input_bg` #ffffff, `color_input_text` INK.
- Tokens: `color_pop_1` DARK, `color_pop_2` ACCENT, `color_pop_3` SAND; their `_text` PAGE, PAGE, INK.
- Accent is never body text.

## settings_data.json (step 6)

`current` must be an OBJECT (copy the "Default" preset): 3 schemes × 15 keys, `color_input_*`, pop tokens,
`logo_text` = brand name, `logo` (`shopify://shop_images/<file>`), `font_source` ("theme" unless Brand sets fonts),
font handles, `free_shipping_note`, real social links. `shade_colors`: "NN Name = #hex" per real shade, else empty.
  Seeded store: one line per shade name in seed/beauty.json with its `hex` (26 names; a name used twice takes the first), always, even
  when the swatch entries exist: the dots then show without linked options.
Save, then read the file back: it must equal steps 4–5. Fails twice → STOP.

## Home: every section stays (step 7)

The shipped `templates/index.json` is the empty merchant default: `demo` off and no clip, commitment, review or
quote blocks, so 4 sections render nothing. Never ship it as is. Copy the JSON of `templates/index.demo.json`
into TARGET_ID `templates/index.json` (same 9 sections, order and blocks; do not assign the demo template), then
replace content with my data section by section. Never add `"disabled": true`, never delete a block that renders.

| Section | My data | Else (keep, `demo` off, list in Needs my input) |
|---|---|---|
| hero | my image (install.md › Images order), my headline | no image, my brand headline |
| bestsellers | my collections with products | demo shelves with my products |
| categories | my collections with ≥ 1 product, their photos | my product photos |
| shoppable-video | my videos; each clip's product = my product | product-only cards: 4 of my products, each card shows its own photo (no demo clip or poster); listed "add your clips" |
| campaign | my image (Images order), my headline and link | no image, listed |
| programs | my pages and products; fill `image` (large photo) and all 3 tile photos; seeded: the 4 files in Images, `rewards_note` "Points on every order, spent on your next tint." | my images (Images order), my copy |
| promise | 3 commitments from my policies (shipping, returns, contact) | neutral commitments, my images (Images order) |
| reviews | a reviews app block, or real reviews I have | retitle to a brand promise ("Why <brand>"); 3 review blocks with 3 DIFFERENT true lines taken from my own product or About text (product = that product), no author, rating 0, no shade; never a line about reviews |
| press | real press quotes | no quotes; statement heading and body from my about text |

False claims never ship as mine: no invented quote, star rating, press name, shade match or "on real faces"
caption. Such content keeps its section with neutral copy. Neutral copy is never one line repeated and never
"... show here" filler: each line differs and is true, taken from my own product, policy or About text. Done (step 7): section | on | content (mine, demo,
neutral) | needs. Other templates: keep each section's shipped on/off state; never add `"disabled": true`.

## Copy (step 7)

- Replace "Velmae" and the shop name with my brand name. Rewrite all visible demo text from my products and
  policies, in my voice, English, no repeated heading, no typed prices (except the step 4 threshold); short headings.
- `text` and `textarea` settings are plain text: never HTML tags or Markdown links (they show as raw code); a link
  goes in the section's url or label setting, or in a `richtext` setting as a real link.
- Program pages (rewards, refer, …): with no real program, keep the program copy neutral and leave join/sign-in
  labels as shipped (the theme hides them while the program has no rate, rules, rewards or app block).
- Form field labels (name, email, city, choose …) are rewritten, never left empty (an empty label removes it).
- Typed handle fields: a demo product handle → my product's handle (Pickers); a collection handle (shelf tabs,
  category tiles) → my real collection with ≥ 1 product. No demo handle stays; none empty where a slot shows.
- Visible demo text also comes from section defaults that are not in the template JSON. Open each page in the
  preview and save an explicit value for every demo line you see, in this order: home, product, collection, cart
  and drawer, core pages, program pages. Text written in the theme code (no setting) → "Theme bug", listed.
- Do it without asking: every settings-editable text in every template and section group, program pages included
  (hidden or not): no makeup words (shade, tint, concealer, skin tone,
  swatch, undertone) unless I sell makeup; rewrite to my niche from my own text. A program I don't run (rewards,
  refill, refer, guarantee, pro, student, partners, events, promotions, recycling): describe it without numbers,
  rates, prices, dates or promises ("Tell us if you'd like ..."), and list it. Seeded store: the sample program pages exist, so keep the theme's own program lines, never "Tell us if". Never "details to come" filler.
- Free shipping bar: theme setting `free_shipping_minimum` = my threshold as a NUMBER in store currency (50, not
  "$50", not cents), read from my shipping rates or shipping policy; it drives the bar in both the drawer and the cart
  page. Leave the sections' `shipping_minimum` at 0. No threshold found → 0 and listed. QA: read the number back.
- Gift milestone: `enable_gift` on only when my store has a real free-gift offer (an automatic discount that makes a
  gift product free); then `gift_product` and `gift_minimum` match it. Else off and listed.
- Drawer and cart recommendations: leave `recommendations` empty unless I name products; the theme then shows "You
  may also like" from my bestsellers collection (`bestsellers`) or all products, never items already in the bag.
- Done when none of these is visible: "Velmae", "Second skin tint", "Soft cover concealer", "Cheek and lip balm",
  "Barrier serum", "Brow set gel", "Shade sample kit", "Prep and tint", demo prices.

## Saving JSON (every step)

- Range and number settings are saved as numbers (`0`, not `"0"`).
- Block limits per section: `claim` 8, `result` 8, `ingredient` 18, story `step` 12, recycle `step` 5. More
  blocks than the limit → the WHOLE template is rejected.
- Any rejected save: read the error, fix that value, save again, then read the template back. Never move on with a
  template that did not save.

## New store, 0 products (state B)

State B = 0 products AND the password page on. Products exist (state A or C) or the store is open → never mention,
offer or run sample data; C only lists what is missing.

Sample data (seed). Guide: https://raw.githubusercontent.com/blockoai/blocko/main/seed/README.md, data:
https://raw.githubusercontent.com/blockoai/blocko/main/seed/beauty.json (read both whole).
- Q1 starts with the README's B question (beauty): "Your store has no products yet. Add sample beauty products,
  collections, 23 sample pages (every page of the theme, program pages included), menus and a blog so you can preview
  every page? Tagged blocko-demo / demo-, removable in one step. Your only
  part: click Publish all changes twice, now for the sample data and at the end for the product photos (optional)." The seed makes every page and menu this theme needs (Contact is Shopify's own page), so the rest of Q1 lists only existing pages that need
  their Velmae template (e.g. Shopify's own `contact`). One yes covers all.
- Yes → right after Q1, before step 3: follow the README in full on beauty.json (Rules, Prices and currency, Steps
  1–11: metafield definitions, images and files, products with variants, inventory and prices, swatches, smart
  collections, pages, blog and articles, menus, verify, report). Pages and menus: Seed pages (below). Page templates: the README sets the template
  suffix for templates in the Velmae tree (Pages table), even before step 3 writes them. Read back the counts (products,
  variants, collections, pages, articles, menus) and post them, then install the theme on that data as state A:
  pickers, shades, collections and articles from the seeded data; shade-finder and shades pages are fine; makeup
  copy is fine.
- Never seed: orders, draft orders, customers, discounts, reviews or ratings, selling plans, gift cards, policies,
  payment, shipping or tax settings. In QA these rows are "N/A, not seeded": reviews and ratings, rewards points,
  account orders and order tracking, subscribe-and-save, gift card, discounts and offers.
- No duplicates: the seed makes the pages below; menus `category-row`,
  `footer-shop`, `footer-help`, `footer-about`, `footer-programs` (+ `main-menu`/`footer` while still Shopify's
  defaults, else `demo-main-menu`/`demo-footer`); collections `demo-*`, `bestsellers`, `demo-new`. Then point the
  header menu at `category-row` and the footer column blocks at `footer-shop`, `footer-help`, `footer-about`,
  `footer-programs` (heading Programs for the 4th): no `velmae-main` or `velmae-footer-*`.
- Final reply: the README's "Remove all sample data" steps, printed with the title and handle of every page entry this
  run created, and the `blocko_page` definition (run only if I ask later).
- No to the seed (or seed failed) → the placeholder path below.

Seed pages (state B, after the yes). Seeded store: make every page in seed/beauty.json, program pages included. They
are sample content and go with the sample data. Online Store pages cannot be staged in a batch, so 22 of the 23 are
entries of ONE metaobject definition, `blocko_page`, each with its own web page. The 23rd, `contact`, is the page every
store already has (missing → listed, not created).
- Definition: exactly `page_entries.definition` in the file: fields `title`, `body` (rich text), `template`; access
  storefront public; capabilities `publishable`, `renderable` and `onlineStore` (URL handle `blocko_page`) on. Without
  `onlineStore` the entries have no URL.
- Entry: the listed handle, the three fields, status ACTIVE, and the capability `onlineStore.templateSuffix` = `template`.
  URL `/pages/blocko_page/<handle>`, theme template `templates/metaobject/blocko_page.<h>.json`.
- Same name, handle = `<h>`: `about`, `shade-finder`, `shades`, `whats-in-it`, `wishlist`, `rewards`.
- `demo-<h>` → `<h>`: `demo-faq`, `demo-store-locator`, `demo-accessibility`, `demo-legal`, `demo-order-tracking`,
  `demo-guarantee`, `demo-refill`, `demo-refer`, `demo-promotions`, `demo-planet`, `demo-recycling`, `demo-pro`,
  `demo-partners`, `demo-events`, `demo-student`, `demo-sitemap`.
- Menus: a `page:<handle>` link of an entry is a link to its URL, so it can be staged in the same batch.

One batch, click 1 of 2 (click 2: Photo batch, below):
1. Stage EVERYTHING the seed makes in ONE Store changes batch: products with variants (no media), metafield definitions
   and values, swatch entries, Files, collections (`demo-sets` on template `collection.sets`), the blog and its
   articles, the `blocko_page` definition and the page entries above (title, handle, body and template from the file), the menus, and the template
   changes agreed in Q1. The merchant clicks Publish all changes: click 1.
   - **Products go in without media.** This batch cannot attach a photo to a new product (tested: not by URL, not by file),
     so do not try here: they are attached at the end (Photo batch). Velmae finds each photo in Files by its name and shows it on cards,
     product page, bag, search and recommendations while the product has no media of its own.
   - **All photos are Files: 140.** Every `img` URL in the file except the 7 collection banners and the 4 article covers:
     51 product and variant photos (`images`, variant `image`), 75 image metafield photos (on-skin, arm, texture, before, after,
     claims, application), 7 collection phone images (`--mobile`), 3 article listing images, 4 `theme_images`. Source = the raw URL,
     filename exactly `blocko-demo-<image file name>`, once each, all shades of every product. Never rename one: a renamed
     file is not found and its product shows a plain tile with its name. Image metafields need file ids: leave them out of the batch.
     The store refuses part of the files → stage the 51 product photos and `theme_images` first, then the rest; list what is left out.
   - Collections (7) and articles (4) take their `image` by URL.
   - **Definitions:** never stage `reviews.rating` or `reviews.rating_count`, in any way: Shopify creates both on its own the
     moment the first product gets a rating value, so a staged one always fails ("key already in use"). Write only the values, with
     their type (`rating`, `number_integer`). Every other definition: read the store first and leave out the ones that exist.
   - **Swatches:** enable the standard colour definition (`shopify--color-pattern`) and create every entry in
     `swatch_entries` of the file (handle and fields as given, taxonomy references included). Options stay plain text in
     the batch (an entry made in it has no id yet); the dots come from `shade_colors` (settings_data.json, above).
   - After the click, read back the Files by name (140; list each missing name) and the swatch entries. Products with 0 media are
     expected here, not a failure. Go on without another click until the Photo batch.
2. The page entries go in that batch. Never open the Add page form and never ask for a Save, not even for one page.
   A template that the current theme does not have yet is expected until step 3.
3. If the definition or an entry cannot be staged: create none in its place (no Online Store page) and open no form. List every missing page in
   Needs my input (title | handle | template). In the batch, leave menu items for missing pages out (no dead links). QA reads their
   templates back; status "not created (listed)", not a failure.
4. Anything else that cannot go in the batch is skipped and listed the same way. Never another batch, a follow-up
   save or another approval in any later step. The one exception is the Photo batch.
5. A handle that already exists as a page is never edited, except for its template (Q1): make no entry for it, and link the
   menus to that page.
6. After the click, read the entries back (handle, status active, template suffix, URL), before step 3. A missing one is
   listed, not retried. An entry without its suffix opens as a plain text page: say so in Needs my input.

Photo batch, click 2 of 2 (step 13; only after a seed published in this install):
- Right after QA, stage ONE Store changes batch without asking: each of the 12 sample products gets its own `blocko-demo-<handle>--…` Files as
  media, existing Files by id, not uploaded again: `--packshot` first, then `--detail`, then the shades (51 in all). Each shade's photo is
  also set on its variant. One change per product; nothing else in the batch.
- Do not wait for the click, do not render or read back after it, and write the final reply in the same turn. If staging would end
  the turn, write the final reply first and stage last. Staging refused → list it in Needs my input and finish; never retry.
- Final reply, exactly: "Click Publish all changes once more to show the photos in admin and checkout too (optional; the theme already
  shows them)."
- Only sample products (tag `blocko-demo`): never one of the merchant's own.

Placeholder path (no seed). Everything still runs (Q1, menus, pages, copy, QA); only data that does not exist is
skipped.
- Never create products, collections, blogs, articles, discounts or policies.
- Pickers stay empty (the theme shows Shopify placeholder cards); listed as one line "add products, then pick them",
  not a failure. Image slots stay empty (text-only panels); one line in Needs my input, not per slot.
- Copy: brand from Settings › Brand or the shop name; rewrite every visible line in neutral store voice with no
  product claim (nothing to read yet); never keep makeup copy.
- `velmae-main` (Q1): Shop all (`/collections/all`), About, FAQ, Contact. Footer column menus (Q1): Shop = Shop all,
  Search (`/search`); Help = Contact, FAQ, Order tracking; About = About, Store locator, Accessibility; Legal = the
  Legal page plus each policy that exists (none → Legal page only). Columns with fewer than 3 links are fine.
- Pages: password page on → Q1 creates only the missing linked core pages (visible); program pages never on this path; never
  `shade-finder` or `shades` (no shades).
- QA in state B: a section showing placeholder cards or a tidy text-only panel = pass; product, collection with
  products, article, blog and sets rows = "N/A, no products / no blog" (the product and collection renders show
  the empty state: text, no error = pass). Still failures: Liquid error, "Translation missing", broken image,
  grey box, empty frame with a heading and nothing under it, 404 link, demo string, makeup copy.

## Pickers (step 8)

Fill every picker per Sources › Products, not used elsewhere on the page. No empty picker, no demo handle.
- **Format, by setting id** (a wrong one is rejected or saved empty):
  - LIST of handles, always in `[ ]`, also for one product: `concealer` (Shade finder quiz AND Shades), `products`, `pairing`,
    `recommendations`, `companion`, `gallery_products`. Example: `"concealer": ["creamy-concealer"]`.
  - ONE handle as plain text: `tint`, `product`, `only_product`, `kit`, `bundle`, `set_product`, `gift_product`, `sample`, and every
    collection or blog picker. Example: `"tint": "sheer-skin-tint"`.
  - The same value and format goes in `page.<h>` and in its twin `metaobject/blocko_page.<h>`: Shades and Shade finder are 4 files.
- **Demo handles in the tree → sample products** (seeded store), in every template and twin (article, 404, pro, partners, recycling,
  refer, refill, student): `second-skin-tint` → `sheer-skin-tint`, `soft-cover-concealer` → `creamy-concealer`, `barrier-serum` →
  `hydrating-serum`, `daily-moisturiser` → `everyday-moisturiser`, `melting-cleansing-balm` → `cleansing-balm`, `cheek-lip-balm` →
  `cheek-and-lip-tint`, `brow-set-gel` → `brow-gel`, `lip-treatment-oil` → `glossy-lip-oil`, `shade-sample-kit` → `shade-samples`,
  `complexion-brush` → `base-brush`, `prep-and-tint-set` → `serum-and-tint-set`. `travel-prep-kit` has no match: drop it from a list,
  remove its recycling `pack` block. Read back: none of the 12 old handles is left in any file.
- Shade pickers (`tint`, `concealer` on the Shades page, the Shade finder quiz and every section with them): `tint` =
  my product with the MOST Shade values whose names carry depth words (fair, light, medium, tan, deep), e.g. a skin
  tint; `concealer` = the next one. Never a brow, lip or gel product while a complexion product with more shades
  exists. Read back: the Shade finder renders its quiz (questions), not only the fallback link.

## Store objects: menus and pages, one review (step 9)

Seeded store (state B, yes to the sample data): the seed batch already made the pages and menus (New store › Seed
pages). Step 9 stages nothing: it reads them back, lists what is missing, and sets the header and footer menu settings
of TARGET_ID to the seed menus. The rules below on which menus and pages to create are for states A and C, and for
state B without the seed.

The merchant approves everything once, in Q1 (step 0): new menus and missing pages only. Nothing new → no Q1. Q1 also announces the
only click: Shopify's "Publish all changes" for this one batch. Never tell the merchant to click Publish in Canvas:
it makes the theme live (it is not a draft save; edits are already saved). No other question; never stop between objects.

- Header menu `velmae-main` is a CATEGORY nav like the demo: Shop all, Bestsellers and New (if those collections
  exist), then my 3–5 main product collections (≥ 1 product each), then Sets (if a set or kit collection exists).
  Pages go in the footer columns, not here. Never edit an existing menu. A reused `velmae-main` that is generic (no
  collection links, e.g. Home, Catalog, About, FAQ, Contact) is not used: create `velmae-main-v2` in that pattern
  through Q1 (no to Q1 → the generic menu stays, listed).
- Footer: the theme's footer has 4 column blocks (Shop, Help, About, 4th column) plus 2 commitment blocks; each
  column reads its OWN flat menu and nested links do not render, so ONE footer menu gives one long column. Create 4
  flat menus, 3–7 links each, from the live footer menus, the visible theme pages and my policies:
  `velmae-footer-shop`, `velmae-footer-help`, `velmae-footer-about`, `velmae-footer-legal`
  (Shop: collections and Shop all; Help: contact, FAQ, order tracking, shipping and returns; About: about, store
  locator, accessibility, sustainability or similar; Legal: privacy, terms, refund, legal). No link twice.
- Reuse: a handle that already exists (an earlier Blocko install) is REUSED as is: no new menu, no `-1` copy, not in
  Q1. An old flat `velmae-footer` is not used (never edited): the 4 column menus are created through Q1 instead.
- In the footer group of TARGET_ID keep all 6 blocks of the tree (4 `menu` + 2 `commitment`), none removed, added or
  disabled; set each menu block's `menu` to its column menu and `heading` to Shop, Help, About, Legal.
- Pages: password page ON (store not live) and yes to Q1 → create ONLY the missing core pages the header or footer
  links (the minimum, usually a handful): title, handle, template `page.<h>`, empty body. Password OFF (live store): pages are not in Q1; create none, list them
  in Needs my input. No to Q1 → create nothing, list. Never edit an existing page.
  - Core pages, VISIBLE (hidden pages show "page not found" in the theme preview): FAQ, Wishlist, Order tracking,
    Store locator, Legal, Accessibility; Shade finder and Shades ONLY if my products have ≥ 2 shades (a Shade or
    Colour option). The live theme's menus don't link them, so they are reachable only by URL while the theme is unpublished.
  - No shades: never create `shade-finder` or `shades` (the cart and search show a "Find your shade" link
    whenever a `shade-finder` page exists; the header shows links from the menu only). An existing one → list it in Needs my input.
  - Any other missing page (About, Contact): visible.
  - Program pages (Rewards, Refill, Refer, Guarantee, Pro, Student, Partners, Events, Promotions, Recycling, Planet), states A and C and B without the seed: NEVER created, not in Q1. Missing →
    Needs my input, one line each: "page <title>, template `page.<h>`". An existing one gets its template (Q1).
  - `velmae-main` and the footer column menus link only visible pages, and EVERY visible theme page is linked
    once (header or one footer column). A reused footer column menu must link this install's core pages (FAQ,
    Contact, Order tracking, Legal, …); one that links older pages (e.g. `faqs`, `contact-us`) or misses a core
    page is not used: create `<menu>-v2` with the right links through Q1 (no to Q1 → the old menu stays, listed).
- Stage the new menus and all the new pages together as ONE Store changes batch, then tell the merchant once: "Click
  Publish all changes: it creates only these new menus and pages; the theme stays
  unpublished." Do not wait for a reply and do not end the turn; go on with steps 10–12 and check the result in
  step 12.
- Pages go in that batch, never through the Add page form. If pages cannot be staged, create none and open no form:
  list each missing page (title, handle, template) in Needs my input, leave its link out of the new menus, and read
  its template back in QA. Never more than one merchant click. "Template not available in current theme" is
  expected: the template exists only in TARGET_ID.
- In TARGET_ID, set the header menu setting to `velmae-main` and the 4 footer menu blocks to their column menus, then
  read the settings back (header group and footer group JSON). Done: setting | value read back. A value that is
  not the new menu → fix once, else Needs my input.
- List every created menu and page for removal.

## Images (step 10)

- Velmae demo media (photos, clips, posters, swatch rows, PDP demo images) are for the blocko.ai demo only and never
  appear on my store: set `demo` off on every
  section of TARGET_ID that has it. A slot still without an image after the order below stays empty (the section
  keeps its text) and is listed in Needs my input (template | section | slot | ratio wanted).
- Slot kinds. Product and card slots (shelves, product cards, category tiles, bundle tiles, clip product thumbs):
  packshots are fine. Wide and lifestyle slots: hero (desktop 16:9, `image_mobile` 4:5), campaign (16:9, mobile
  4:5), programs (4:3), promise (4:5), reviews (4:5), clip posters (9:16), newsletter and editorial photos.
- Kinds of my images (judge each by looking at it): LIFESTYLE = a scene, hands, skin, texture, product in use or a
  room; PACKSHOT = a product alone on a plain background, a cut-out, a group of packs, a pack back or an ingredient
  list. Read them from: (a) the MAIN theme's sections, read only: every hero, slideshow slide, banner, image with
  text, collage, video poster / cover image, and the preview image of every video in a video setting (`video`,
  `video_url` poster) - these are lifestyle in most stores, reuse each `shopify://shop_images/...` value as it is;
  (b) my collection images; (c) my product media after the first image of each product (alt images are often
  lifestyle); (d) the first image of each product (usually a packshot).
- Wide slots (hero, campaign, programs, promise, reviews, newsletter, popup, editorial): LIFESTYLE only, in this
  order: (a) the MAIN theme's hero slide 1 goes to my hero, its next slides and banners to campaign and promise,
  then (b), then (c). A PACKSHOT never goes in a hero or wide slot while any LIFESTYLE image of mine is unused on that
  page; with no LIFESTYLE image left, the slot stays empty (text-only panel) and is listed, never a packshot.
- Seeded store (state B, seed run): the seed's photos are my images; never list a slot as "needs a photo" while one is
  unused. LIFESTYLE = product media and Files (`blocko-demo-*`) whose file or alt has `on-skin`, `arm`, `texture` or `detail`, and the Journal
  article images. Hero = `blocko-demo-lifestyle--hero.webp`, campaign = `blocko-demo-lifestyle--campaign.webp` (phone image =
  the same name with `--mobile`),
  with the campaign's `text_tone` `light` and `text_position` `left`. Programs, exactly (never an on-skin or application photo:
  the wide tiles crop it to bare skin): `image` (the large photo; empty = the tiles stretch full width) `blocko-demo-creamy-concealer--claims.webp`,
  `finder_image` `blocko-demo-sheer-skin-tint--arm-swatches.webp`, `kit_image` `blocko-demo-shade-samples--packshot.webp`,
  `rewards_image` `blocko-demo-cheek-and-lip-tint--texture.webp`. Then fill, each with a different photo: promise,
  reviews, popup, contact, FAQ, About, newsletter and editorial slots. Only when those run out: the seed's
  collection banners (16:9 collection image; mobile 4:5 = the collection's `custom.mobile_image`), each once per
  page; collection headers take their own collection's banner; category tiles its phone image (4:5,
  `blocko-demo-collection--<handle>--mobile.webp`), never the 16:9 banner. Product cards always show the product itself.
- Within the same kind, prefer the larger image (≥ 1800 px wide for hero and campaign) and the closest ratio.
- Only square (1:1) or portrait images: a square LIFESTYLE image still beats any packshot in a wide slot (the slot
  crops it; keep the subject in the frame, use its focal point if set), and list "add a 16:9 hero and a 4:5 mobile
  image" per wide slot in Needs my input. Sources (b)–(d) are not in Files: copy each picked image into Files once
  (from its CDN URL, listed as created in step 9's removal list) and pick that file. Seeded store: pick the files the seed
  batch already added; copy nothing (no second approval).
- Ratio is a ranking, not a cutoff: for each slot, the closest ratio (|photo w/h ÷ slot w/h − 1|) wins within the
  best source available.
- One image per slot, never the same image twice on one page. Alt text from the subject. Never hide a section for
  a photo.
- White text only on a dark or mid-tone photo with no baked-in text; hero text side kept calm (subject away from it).
- Hero text placement (settings `text_position`, `text_colour`, `scrim`, `button_style`): look at the picked photo
  and put the text in its calmest corner, never over the product or a face (`top-left`, `bottom-left`, `top-right`,
  `bottom-right`). Dark area there → `text_colour` light + `scrim` medium (busy photo: strong); light area →
  `text_colour` dark + `scrim` light. `button_style` solid. Check at 1440: heading and button readable, button text
  ≥ 4.5:1 on its fill, the text ≥ 4.5:1 on the photo area behind it; fails → next corner, then a stronger scrim,
  then the next LIFESTYLE image.
- Popup and newsletter: a portrait LIFESTYLE image (4:5), not one used on the home hero.
- Shade and "on real faces" rows: my model or swatch photos; none → empty, listed (no shade names as mine).
- Finder and jaw test: steps from my real shade options, answer → my matching variant; < 2 shades → keep it,
  neutral copy, answers link to all products, listed.

## Overlays (step 7 copy, step 10 images)

`sections/overlay-group.json` holds the overlays; each stays on and is filled, never left on its empty default.

- popup (`blko-vm-popup`, email signup; shows after `delay` s, kept at 12): `offer` = a short headline in my brand
  voice; `body` = one line on what subscribers get; `button_label` (e.g. "Sign me up"), `decline_label` "No thanks";
  `confirmation` = one short line; `image` = a portrait LIFESTYLE image (Images). A discount figure (10%, $5) only
  if a real discount code or automatic discount for email signups was read in THIS chat; else a neutral offer
  ("New launches and restocks by email"), never an invented percentage. `demo` off.
- offers (`blko-vm-offers`, cart offer blocks): one `offer` block per real automatic discount or code I have (its
  title, minimum and code as read) and the announcement's `offers_label` "View offers"; none → 0 blocks, `offers_label`
  empty (no button, nothing shows), listed.
- notify (`blko-vm-notify`, back-in-stock on sold-out products): `email_bridge` on (the native contact form sends
  the request to me); an `@app` block only if a back-in-stock app is already installed. Listed for me to check.
- cookie (`blko-vm-cookie`): `enabled` on only when Shopify's own cookie banner is off (Settings › Customer privacy);
  else off so there are never 2 banners. `app_selector` empty unless a consent app is installed.
- cart drawer gift and shipping bar: see Copy › Free shipping and Gift milestone.
- search overlay and quick view: copy only (Copy rules).

## Pages (33)

`page.<h>` = a page with handle `<h>` on template `page.<h>`. Step 11 creates no page.
- Seeded store: rows 14–33 plus What's in it, Planet and Sitemap (23 pages) are created by the seed, program pages
  included, as `blocko_page` entries (Contact: the store's own page) at `/pages/blocko_page/<handle>` (New store › Seed pages). Status in the table: "created by seed",
  or "not created (listed)" when Shopify could not stage them.
- States A and C, and B without the seed: only the missing core pages the header or footer links are created, in
  step 9, in one batch (Store objects). Program pages (rows 24–33 and `page.planet`) are NEVER created: their
  templates ship with the theme; list each missing one in Needs my input as "page <title>, template `page.<h>`"; QA
  reads the templates back, no render.

An existing page with handle `<h>` (or my own page for the same thing, e.g. `faqs`, `shipping-returns`) on another
template shows as a plain page in the preview. Put "assign template `page.<h>` to <your page>" in Q1 and stage it in
the step 9 batch (title and body untouched; the live theme has no such template, so the live store shows the page
as before). No to Q1 → list "set template X". Step 12 opens every page by its URL in the preview: plain page,
404 of a core page or a page with an empty section = failure.

| # | Page | Template | Store object |
|---|---|---|---|
| 1 | Home | index | — |
| 2 | Product | product | a product |
| 3 | Sets | collection.sets | my sets/bundles/kits collection: "assign template `collection.sets` to <collection>" in Q1, staged in step 9; seeded store: `demo-sets`, set in the seed batch; none → list |
| 4 | Cart | cart | — |
| 5 | Search | search | — |
| 6 | Blog | blog | my blog (seeded store: `demo-journal`; else never created) |
| 7 | Article | article | an article |
| 8 | 404 | 404 | — |
| 9 | Password | password | — |
| 10 | Login | customers/login | — |
| 11 | Register | customers/register | — |
| 12 | Account | customers/account | — |
| 13 | Gift card | gift_card | — |
| 14 | About | page.about | page `about` |
| 15 | Contact | page.contact | page `contact` |
| 16 | FAQ | page.faq | page `faq` |
| 17 | Wishlist | page.wishlist | page `wishlist` |
| 18 | Order tracking | page.order-tracking | page `order-tracking` |
| 19 | Store locator | page.store-locator | page `store-locator` |
| 20 | Legal | page.legal | page `legal` |
| 21 | Accessibility | page.accessibility | page `accessibility` |
| 22 | Shade finder | page.shade-finder | page `shade-finder` |
| 23 | Shades | page.shades | page `shades` |
| 24 | Rewards | page.rewards | seeded store: created by seed; else never created, existing → template |
| 25 | Refill | page.refill | seeded store: created by seed; else never created, existing → template |
| 26 | Refer | page.refer | seeded store: created by seed; else never created, existing → template |
| 27 | Guarantee | page.guarantee | seeded store: created by seed; else never created, existing → template |
| 28 | Pro | page.pro | seeded store: created by seed; else never created, existing → template |
| 29 | Student | page.student | seeded store: created by seed; else never created, existing → template |
| 30 | Partners | page.partners | seeded store: created by seed; else never created, existing → template |
| 31 | Events | page.events | seeded store: created by seed; else never created, existing → template |
| 32 | Promotions | page.promotions | seeded store: created by seed; else never created, existing → template |
| 33 | Recycling | page.recycling | seeded store: created by seed; else never created, existing → template |

`templates/metaobject/blocko_page.<h>.json` is the same page as `page.<h>`, for seed entries; `blocko_page.json` is the
default one. They belong to the tree: write all 23, and never edit one without its `page.<h>` twin: copy, pickers
and images set on `page.<h>` go into the twin too, or the seeded page shows the shipped text.

Never assign `templates/index.demo.json`.

Extra templates (not in the 33 rows; written with the tree, never assigned unless I ask, except that the seed makes
pages on planet, whats-in-it and sitemap). Sidekick's QA only reads them back; the URLs are for me or Blocko:

| Template | What | How to open it in the preview |
|---|---|---|
| product.prep, product.set | product variants of the product page | `/products/<a product>?view=prep`, `?view=set` |
| product.gift-card | gift card product page | `/products/<my gift card product>?view=gift-card`; none → "no gift card product" |
| page.planet | sustainability program page (4 sections off) | `/pages/<any page>?view=planet` |
| page.whats-in-it | ingredients page | `/pages/<any page>?view=whats-in-it` |
| page.sitemap | sitemap page | `/pages/<any page>?view=sitemap` |
| page | default page (my own pages) | each existing page by its URL |

Never rendered by URL in the preview, so "editor-only" in the QA table with this exact way to check:
password → theme editor `/admin/themes/<TARGET_ID>/editor?template=password`; gift card →
`/admin/themes/<TARGET_ID>/editor?template=gift_card`; login, register, account with new customer accounts →
"N/A, new customer accounts" (classic accounts: `/account/login` and `/account/register` in the preview).

## Product page (step 11)

The product templates ship with no blocks and `demo` off: every piece reads the product's own data (variants,
`custom.*` metafields) and renders nothing without it. Never edit a product or its metafields (store objects). For
each piece: my data, else the setting-only default below, else keep it on and list it in Needs my input
(template | piece | what to add). Never silently empty.

| Piece | Reads | No data → |
|---|---|---|
| Variant / shade picker | ≥ 2 variants | one variant: none needed, not a failure; a `Shade` option shows round swatches (linked colour metafield, else theme `shade_colors`) and All/Light/Medium/Deep chips when shade names carry depth words (fair, light, medium, tan, deep): after the seed, read back both on the skin tint; no swatches → the seed's swatch step needs the product category (with a Color attribute) and colour entries with `color_taxonomy_reference` + `pattern_taxonomy_reference` (seed README step 5) |
| Claims (benefit rows) | `custom.claims`, `custom.results`, else `claim` / `result` blocks | per product (`only_product`, my top products first): 3 `claim` blocks taken from that product's description, within the 8-block limit (2 products × 3 + 2 `every_product` lines from my brand text); more products → list "add claims metafields"; no result without a source |
| Ingredients, how to use (story) | `custom.ingredients`, `ingredient_jobs`, how-to steps, else `ingredient` / `step` blocks | per product (`only_product`): `ingredient` blocks for the key ingredients and `step` blocks for the how-to that its description names; none → listed |
| Swatched and blended (compare) | before/after metafields or section images | shade products only; else listed, no made-up pair |
| Bundle | section `bundle` product | my set or bundle product (my sets collection); never the demo handle |
| Points | `points_per_dollar`, `points_note` | only if I run a loyalty program (an app or a rewards page with real rates); after the seed (state B): on, `points_per_dollar` 1 and `points_note` "with sample rewards" so the bar previews with the sample `rewards` page (the removal steps turn it off); else empty, listed |
| Info rows under stock | `dispatch_note` (dispatch time), theme `free_shipping_note` (threshold, ≤ 40 characters), `swap_note` (returns window, links to my refund policy) | each a short summary of my shipping policy, shipping settings or refund policy, ≤ 40 characters ("Free U.S. shipping over $50", "30-day returns", "Ships in 1–3 days"); the full text stays on the policy page; no source → left empty (row off), listed |
| Payment terms | `payment_terms` | on only if I offer instalments |
| Back in stock | `restock_requests` | on (native contact form) |
| FAQ | `custom.faq`, else `faq` blocks | 3–5 `faq` blocks (every product) from my shipping, returns and contact policies |
| Recycle steps | `step` blocks | from my sustainability text; else listed |
| On real people (worn, UGC) | photo or app blocks | listed; never Velmae demo people as my customers |
| Reviews | an app | the theme's "No reviews yet" box is the safe default; stars on cards and the PDP read `reviews.rating` (type `rating`) and `reviews.rating_count`: after the seed, read back that the sample products have both values |

Done (step 11): product template | piece | shows (mine, default, listed).

## Functions (21)

| # | Function | On when | Else |
|---|---|---|---|
| 1 | cart-drawer-14 | always | — |
| 2 | cart-page-38 | always | — |
| 3 | bundle-20 | always; saving shown only with an automatic discount | no saving line |
| 4 | bundle-21 | same as bundle-20 | no saving line |
| 5 | subscription-10 (refill) | products have selling plans | hidden |
| 6 | reviews-57 | an app writes `reviews.rating` | on, neutral placeholder, no stars; listed |
| 7 | recommendations-75 | always | — |
| 8 | recommendations-76 | always | — |
| 9 | live-chat-01 | not in this theme | off; suggest Shopify Inbox |
| 10 | order-tracking-14 | always | — |
| 11 | contact-64 | native contact form | — |
| 12 | contact-65 | native contact form | — |
| 13 | contact-66 | native contact form | — |
| 14 | store-locator-32 | I have locations | on, my contact address only; listed |
| 15 | collection-grid-52 | always | — |
| 16 | search-results-32 | always | — |
| 17 | footer-32 | my policies | — |
| 18 | policy-10 | my policies | — |
| 19 | policy-11 | my policies | — |
| 20 | policy-13 | my policies | — |
| 21 | returns-08 | my policies | — |

Reviews and ratings: no app → sections stay on with neutral placeholder copy and no stars, listed. Install no
app, turn on no app embed.

## QA (step 12)

One turn, no pause, no "continue", then the final reply. Never skipped, never offered as a question. Your QA is a short
check; Blocko runs the full 33-page render QA at both widths afterwards.

- **Hard cap: 10 renders in all, each page once.** At 1440: home, product, collection, cart, search, about, contact, faq. At
  390: home, product. Seeded store: about and faq at `/pages/blocko_page/about` and `/pages/blocko_page/demo-faq`. A core
  page that does not exist or is not published is not rendered: "not created (listed)" or "not published (listed)".
  Never a second render of a page, never `?view=`, never a render of any other page.
- **Everything else is read back, in batched reads** (many files or objects per read, never one turn per page): the other 25
  of the 33 pages, the extra templates, the 22 seed entries, and my existing pages. For each: the page or entry exists and
  is published, its template suffix, the template file exists in TARGET_ID with its sections and settings. A page that is
  not published opens as a 404 for shoppers: list it "page <title> is not published", never publish it.
- Functions (21) and components (20): settings read back, plus presence in the 10 renders (drawer and cart markup, bundle
  tiles, variant picker, contact form, search results, wishlist heart). No render of their own. Never claim a click was
  tested. Live chat is an app: "app slot, listed", not a failure.
- **No commentary.** Work through 1 renders, 2 read-backs and gate, 3 fixes without a message per page. Report once, in the final
  reply: one table row per page (page | template | rendered 1440, rendered 390 or read back | ok or the issue).
- **Budget.** Never end a turn inside QA and never write a "paused" line. Budget short → stop rendering, do the gate, mark the rest
  "not rendered, Blocko checks" and write the final reply. "Rendered" only for a page you really rendered.
- New customer accounts (`/account` opens Shopify's account page): login, register and account are "N/A, new customer
  accounts", not failures.
- The header shows my `velmae-main` links, not the theme's fallback list of collections; otherwise list it. Check header and
  footer links by reading the rendered link texts and hrefs, never from a full-page shot (too small to read).
- In the final reply the page table has all 33 rows ("created by seed", created in step 9, existing, system template, not
  created: listed), plus What's in it, Planet and Sitemap on a seeded store. It ends with the fixed merchant click
  checklist of the prompt, never with a question.
- In the renders look for: Liquid errors, "Translation missing", placeholders, empty sections, demo strings, off-palette or
  unreadable text, wrong shipping bar, 404 links, any Velmae demo media, a broken image or grey box in an empty slot, a messy drawer at 390,
  a packshot in the hero or any wide slot while a lifestyle image is unused, hero text over the product or unreadable,
  an outline button on a photo, the email popup never showing (empty offer), one line repeated in a section,
  "... show here" filler, a footer that is not 4 columns.
  A hidden or empty section (home: all 9 render) is a failure.
- Gate (hard): in batched reads, read back every template and section group JSON of TARGET_ID and compare with the tree: same section
  keys, same order, same `disabled` flags (Sidekick adds none). Sections per template:
  index 9 (= index.demo), product 12 (1 off), product.prep 11 (1 off), product.set 11 (1 off), collection 1,
  collection.sets 2, page.events 4 (2 off), page.guarantee 6 (1 off), page.planet 5 (4 off), page.partners 5,
  page.refer 5, page.pro 4, page.promotions 4, page.student 4, page.recycling 3, page.shade-finder 2, page.shades 2,
  every other template 1; metaobject/blocko_page.<h> = its page.<h>; header-group 3, footer-group 1, overlay-group 7. "off" = shipped off in the tree; keep it.
  Product page: every row of install.md › Product page shows or is listed (claims and FAQ blocks present).
  Home content too: shoppable-video 4 product cards (no demo clip), promise 3 commitments, reviews 3 review blocks with 3 different true lines (rating 0, no stars: a pass) or an app block, press
  statement heading and body set, footer group 6 blocks with 4 column menus, categories ≥ 1 tile. Any mismatch → fix with settings, read it back once; still wrong → list the diff in the final reply under "Not ready" and go on. Done: one line, "gate: N of 69 templates + 3 groups match", and only the mismatches. A file you did not read back is "not read", never "matches".
- Shop name in copyright or title → Needs my input. Fix with settings only (role guard), one round, checked by read-back (no new render); else "Theme bug".

## Missing policies (final reply)

Policies are store objects: never write, stage or edit one. For each of these that the store does not have, put the
text in Needs my input as "sample text to paste in Settings › Policies, replace every [ ] first", and say that Shopify's own
"Create from template" there is the quickest start. A policy that exists is not listed. No link may point to a missing policy: `terms_link` on
Refer (and its twin) keeps `/policies/terms-of-service`; the theme opens the Legal page until the policy exists.
- Refund: "You can ask for a return within [X] days of delivery. Items must be unused and in their original packaging.
  Email [contact email] with your order number and we will tell you where to send it. We refund the original payment
  method within [X] days of receiving the return. Return postage is paid by [you / us]."
- Shipping: "We ship to [countries]. Orders leave us within [X] working days and arrive in [X–X] working days.
  Shipping costs are shown at checkout before you pay. You get a tracking link by email when your order ships."
- Terms: "This store is run by [legal business name], [address]. Prices are in [currency] and [include / exclude] tax.
  An order is accepted when we confirm it by email. These terms follow the law of [country]. Questions: [contact email]."

## Done evidence per step

| Step | Post |
|---|---|
| 0 | themes table (name, id, role) and TARGET_ID first (Canvas theme, or the theme you created + Q2 continue); store facts, state A/B/C; menus reused; Q1 (new menus + pages) and the answer, or "nothing new, no Q1"; after a seed: counts read back, Files by name (140), definitions skipped because they exist, swatch entries, and the 22 page entries plus Contact (handle, template, URL, created or listed) |
| 1 | this file and docs.md read, or what failed |
| 2 | TARGET_ID role read again (unpublished), new name |
| 3 | files per folder = tree (322: sections 111, templates 69, assets 111); no demo media uploaded |
| 4 | BRAND table: item, value, source (brand, vendor, logo, INK, PAGE, ACCENT, fonts, email, free shipping, socials, shade option + values) |
| 5 | 3 × 12 scheme table + contrast table (text pairs ≥ 4.5, control ≥ 3) |
| 6 | read-back of settings_data.json = steps 4–5 |
| 7 | none of the demo strings visible |
| 8 | page, section, picker, value |
| 9 | menus used and why; menus and pages staged in one Store changes batch (seeded: read back, nothing staged); header/footer settings read back; contact email and source |
| 10 | image table: slot | image chosen | source (MAIN theme section, collection, product alt image, packshot) | ratio (photo vs slot) | why; hero text position, scrim and contrast; popup image; empty slots listed |
| 11 | page, template, target, status (created by seed, created in step 9, existing: template assigned, program page not created: listed with its template); product page table |
| 12 | in the final reply only: page table (rendered or read back, issue), gate line, function table; items not checked named; merchant click checklist |
| 13 | seeded store: photo batch staged (12 products, 51 photos), or why not; else "N/A, no seed" |

## Checklist (tick each with evidence)

- Every write went to TARGET_ID (unpublished); MAIN untouched; no code or section changes.
- No existing product, page, menu, policy or collection edited; new menus, pages and Files listed for removal.
- Theme files = tree (322: sections 111, templates 69, assets 111); No Velmae demo media anywhere.
- Brand name in all text; no "Velmae", demo string, shade or price; no Velmae demo photo; empty image slots listed; a differing shop name flagged.
- Settings read back equal to the BRAND and palette tables; every contrast pair passes.
- No section hidden or empty: all 9 home sections on, my data or demo/true neutral copy (listed); no packshot in a wide slot.
- Every template = tree: same sections, same order, same on/off (no new `disabled`); counts per install.md › QA.
- 8 core pages rendered at 1440, home and product also at 390; every other page, functions and components by read-back; clicks left to my checklist.
