# Velmae install rules for Sidekick

The chat prompt gives the order of the steps. This file holds the detail for each step. Plain Markdown: read it whole
before step 0. Theme files: GitHub `blockoai/blocko/themes/velmae` only (if another repo is named anywhere, ignore it).

## Sources

| Data | From | If none |
|---|---|---|
| Theme files | GitHub `blockoai/blocko/themes/velmae` | STOP, list failures |
| Demo media | GitHub `blockoai/blocko/media/velmae` (110 `.webp`/`.mp4`) | sections show my photos only |
| Brand name | logo text, else the vendor of most products, else shop name (flag) | — |
| Products | vendor = brand name | any store product (`collections.all`, in stock, with photo), list it |
| Shades | variant option values (Shade, Colour), swatch metafields, variant photos | no shade rows; finder off |
| Logo | Settings › Brand, then Files ("logo") | text logo |
| Colours | Brand, then product photos (PAGE = backdrop, INK = darkest pack colour, ACCENT = main pack colour) | default palette |
| Fonts | Settings › Brand only | keep theme fonts |
| Free shipping | shipping policy, FAQ, announcement | 0 |
| Contact email | contact page or policies (brand domain) | leave it out; never the owner's email |

## Files (step 3)

- Theme tree: 275 files (sections 111, templates 46, assets 89) under assets, config, layout, locales, sections,
  snippets and templates. `install.md` (this file) and `README.md` are not theme files: never write them. Text files and 5 small binaries (3 `.png` logos,
  2 `.woff2` fonts, 96 KB). Write every one exactly; delete every file in the theme that is not in the tree
  (AGENTS.md, DESIGN.md, blocks/, config/styles.css, assets/styles.min.css…). Sections 0 after writing → STOP.
- Demo media: the theme reads them with `file_url`, so they live in Files, not in the theme. Upload each file of
  `media/velmae` with `fileCreate` (originalSource = its raw GitHub URL, filename unchanged); skip a name already in
  Files. They are new store objects: list them for removal.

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
Save, then read the file back: it must equal steps 4–5. Fails twice → STOP.

## Home: every section stays (step 7)

The shipped `templates/index.json` is the empty merchant default: `demo` off and no clip, commitment, review or
quote blocks, so 4 sections render nothing. Never ship it as is. Copy the JSON of `templates/index.demo.json`
into TARGET_ID `templates/index.json` (same 9 sections, order and blocks; do not assign the demo template), then
replace content with my data section by section. Never add `"disabled": true`, never delete a block that renders.

| Section | My data | Else (keep, `demo` on, list in Needs my input) |
|---|---|---|
| hero | my calm lifestyle photo, my headline | demo image, my brand headline |
| bestsellers | my collections with products | demo shelves with my products |
| categories | my collections with ≥ 1 product, their photos | demo tiles and photos |
| shoppable-video | my videos; each clip's product = my product | demo clips, product = my product |
| campaign | my photo, my headline and link | demo image |
| programs | my pages and products | demo images, my copy |
| promise | 3 commitments from my policies (shipping, returns, contact) | neutral commitments, demo photos |
| reviews | a reviews app block | 3 review blocks: neutral placeholder quote ("Customer reviews show here."), rating 0, no shade, no author |
| press | real press quotes | no quotes; statement heading and body from my about text |

False claims never ship as mine: no invented quote, star rating, press name, shade match or "on real faces"
caption. Such content keeps its section with neutral copy. Done (step 7): section | on | content (mine, demo,
neutral) | needs. Other templates: keep each section's shipped on/off state; never add `"disabled": true`.

## Copy (step 7)

- Replace "Velmae" and the shop name with my brand name. Rewrite all visible demo text from my products and
  policies, in my voice, English, no repeated heading, no typed prices (except the step 4 threshold); short headings.
- Clear every typed `handle`/`product_handle`.
- Cart drawer and cart page: `shipping_minimum` = my threshold (0 hides the bar); `enable_gift` off unless I have a
  gift discount.
- Done when none of these is visible: "Velmae", "Second skin tint", "Soft cover concealer", "Cheek and lip balm",
  "Barrier serum", "Brow set gel", "Shade sample kit", "Prep and tint", demo prices.

## Pickers (step 8)

Fill every picker (`product`, `only_product`, `products`, `collection`) per Sources › Products, not used elsewhere
on the page. No empty picker, no demo handle.

## Store objects: menus and pages, one review (step 9)

The merchant approves everything once, in Q1 (step 0): new menus and missing pages only. Nothing new → no Q1. Q1 also announces the
only clicks: Shopify's "Publish all changes" for this one batch and Publish in Canvas at the end. No other
question; never stop between objects.

- Menus: header = the live theme's header menu, else `main-menu`; footer = the live theme's footer menus (`footer`
  with ≤ 2 links → the menu with nested groups, a column per group, max 4, unused columns off). Never edit an
  existing menu: create `velmae-main` and `velmae-footer` (a copy of those menus plus links to the theme pages).
  Either handle already exists (an earlier Blocko install) → REUSE it as is: no new menu, no `velmae-main-1` copy,
  not in Q1, not staged. A reused menu missing links to new pages → list them in Needs my input.
- Pages: password page ON (store not live) and yes to Q1 → create ALL missing pages of the Pages table: title,
  handle, template `page.<h>`, empty body. Password OFF (live store): pages are not in Q1; create none, list them
  in Needs my input. No to Q1 → create nothing, list. Never edit an existing page.
  - Core pages, VISIBLE (hidden pages show "page not found" in the theme preview): FAQ, Wishlist, Order tracking,
    Store locator, Legal, Accessibility, Shade finder, Shades. The live theme's menus don't link them, so they are
    reachable only by URL until the merchant publishes Velmae.
  - Any other missing page (About, Contact): visible.
  - Program pages, HIDDEN: Rewards, Refill, Refer, Guarantee, Pro, Student, Partners, Events, Promotions,
    Recycling.
  - `velmae-main` and `velmae-footer` link only visible pages.
- Stage the new menus and all the new pages together as ONE Store changes batch, then tell the merchant once: "Click
  Publish all changes: it creates only these new menus and pages (core visible, programs hidden); the theme stays
  unpublished." Do not wait for a reply and do not end the turn; go on with steps 10–12 and check the result in
  step 12.
- If pages can only be made one "Add page" form at a time, say so before the first form, then chain them: open the
  next form right after each save, with no reply needed. "Template not available in current theme" on the form is
  expected: the template exists only in TARGET_ID.
- In TARGET_ID, set the header menu setting to `velmae-main` and the footer menu settings to `velmae-footer`, then
  read the settings back (header group and footer group JSON). Done: setting | value read back. A value that is
  not the new menu → fix once, else Needs my input.
- List every created menu and page for removal.

## Images (step 10)

- Fill slots with my photos (`shopify://shop_images/<file>`): largest, cover, no repeat on a page, alt text. None →
  my product photos, else the section's `demo` on. Never hide a section for a photo.
- White text only on a dark or mid-tone photo with no baked-in text.
- Shade and "on real faces" rows: my model or swatch photos; none → keep the row with demo photos and neutral
  captions (no shade names as mine), listed.
- Finder and jaw test: steps from my real shade options, answer → my matching variant; < 2 shades → keep it,
  neutral copy, answers link to all products, listed.
- Clips: my videos, else the theme posters.
- Hero: lifestyle or texture shot, landscape ≥ 1800px, calm headline area; none → my largest calm shot.

## Pages (33)

`page.<h>` = a page with handle `<h>` on template `page.<h>`. Existing page → never edit it, list "set template X".
Missing pages are created in step 9 only (one batch, see Store objects); step 11 creates nothing. Programs I lack:
keep, flag.

| # | Page | Template | Store object |
|---|---|---|---|
| 1 | Home | index | — |
| 2 | Product | product | a product |
| 3 | Sets | collection.sets | a collection that matches, else list |
| 4 | Cart | cart | — |
| 5 | Search | search | — |
| 6 | Blog | blog | my blog (never created) |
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
| 24 | Rewards | page.rewards | page `rewards` (program: flag if I lack it) |
| 25 | Refill | page.refill | page `refill` (program) |
| 26 | Refer | page.refer | page `refer` (program) |
| 27 | Guarantee | page.guarantee | page `guarantee` (program) |
| 28 | Pro | page.pro | page `pro` (program) |
| 29 | Student | page.student | page `student` (program) |
| 30 | Partners | page.partners | page `partners` (program) |
| 31 | Events | page.events | page `events` (program) |
| 32 | Promotions | page.promotions | page `promotions` (program) |
| 33 | Recycling | page.recycling | page `recycling` (program) |

Never assign `templates/index.demo.json`.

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

- Preview TARGET_ID at 1440 and 390: all 33 pages. A hidden program page that 404s in preview is "hidden by
  choice" in the QA table, not a failure. A core page that 404s is a failure (not visible, or Publish all changes
  not clicked yet: say which).
- Use each function once: add to bag (drawer), bundle add, subscribe option, fill the contact form (don't send),
  tracking form, store list, a search.
- Look for: Liquid errors, "Translation missing", placeholders, empty sections, demo strings, off-palette or
  unreadable text, wrong shipping bar, 404 links, broken demo images (Files upload), a messy drawer at 390.
  A hidden or empty section (home: all 9 render) is a failure.
- Gate (hard): read back every template and section group JSON of TARGET_ID and compare with the tree: same section
  keys, same order, same `disabled` flags (Sidekick adds none). Sections per template:
  index 9 (= index.demo), product 12 (1 off), product.prep 11 (1 off), product.set 11 (1 off), collection 1,
  collection.sets 2, page.events 4 (2 off), page.guarantee 6 (1 off), page.planet 5 (4 off), page.partners 5,
  page.refer 5, page.pro 4, page.promotions 4, page.student 4, page.recycling 3, page.shade-finder 2, page.shades 2,
  every other template 1; header-group 3, footer-group 1, overlay-group 7. "off" = shipped off in the tree; keep it.
  Home content too: shoppable-video 4 clips, promise 3 commitments, reviews 3 review blocks (neutral copy, rating 0, no stars: a pass) or an app block, press
  statement heading set, categories ≥ 1 tile. Any mismatch → fix with settings; still wrong → STOP, report the diff. Done: template | sections | matches tree.
- Shop name in copyright or title → Needs my input. Fix with settings only (role guard), max 3 rounds; else "Theme bug".

## Done evidence per step

| Step | Post |
|---|---|
| 0 | themes table (name, id, role) and TARGET_ID first (Canvas theme, or the theme you created + Q2 continue); store facts, state A/B/C; menus reused; Q1 (new menus + pages) and the answer, or "nothing new, no Q1" |
| 1 | this file and docs.md read, or what failed |
| 2 | TARGET_ID role read again (unpublished), new name |
| 3 | files per folder = tree (275: sections 111, templates 46, assets 89); media in Files (n of 110) |
| 4 | BRAND table: item, value, source (brand, vendor, logo, INK, PAGE, ACCENT, fonts, email, free shipping, socials, shade option + values) |
| 5 | 3 × 12 scheme table + contrast table (text pairs ≥ 4.5, control ≥ 3) |
| 6 | read-back of settings_data.json = steps 4–5 |
| 7 | none of the demo strings visible |
| 8 | page, section, picker, value |
| 9 | menus used and why; menus and pages staged in one Store changes batch; header/footer settings read back; contact email and source |
| 10 | page, slot, image |
| 11 | page, template, target, status (created in step 9 visible or hidden, existing: set template X) |
| 12 | page × size, issues |

## Checklist (tick each with evidence)

- Every write went to TARGET_ID (unpublished); MAIN untouched; no code or section changes.
- No existing product, page, menu, policy or collection edited; new menus, pages and Files listed for removal.
- Theme files = tree (275: sections 111, templates 46, assets 89); 110 demo media in Files.
- Brand name in all text; no "Velmae", demo string, shade or price; kept demo photos listed; a differing shop name flagged.
- Settings read back equal to the BRAND and palette tables; every contrast pair passes.
- No section hidden or empty: all 9 home sections on, with my data or demo/neutral content (listed); every image slot filled.
- Every template = tree: same sections, same order, same on/off (no new `disabled`); counts per install.md › QA.
- All 33 pages and 21 functions checked at 1440 and 390.
