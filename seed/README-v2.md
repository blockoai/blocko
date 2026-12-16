# Blocko sample data

Sample catalogues and store structure (pages, menus, blog) so the merchant can preview every page of a theme. Two
modes: **full seed** for a new store with no products, **structure only** for a store that has products but lacks
the pages, menus or blog the theme needs.
Pick the file by the store's industry, not by theme. Claude Code plugin users: the `blocko-seed-store` skill runs
these steps.

<!-- seed-table: written by tools/seed-export.ts -->
| Industry | Data | Themes that use it | Pages |
|---|---|---|---|
| Beauty (makeup with shades) | https://raw.githubusercontent.com/blockoai/blocko/main/seed/beauty.json | Velmae | 23 |
| Bodycare (washes, creams, bars and refills) | https://raw.githubusercontent.com/blockoai/blocko/main/seed/bodycare.json | Lather | 24 |
| Fashion (apparel with sizes and colours) | https://raw.githubusercontent.com/blockoai/blocko/main/seed/fashion-linen.json | Linen | 26 |
| Skincare (face formulas, trial sizes, refills and sets) | https://raw.githubusercontent.com/blockoai/blocko/main/seed/skincare.json | Balm | 26 |
<!-- /seed-table -->

No file fits the store: ask the merchant which of these is closest, or add nothing.

## When: the three store states

Read these facts first (read only): `productsCount`; password page on (the storefront redirects to `/password`) or
off; which of the file's `pages`, `menus`, `blog` and `collections` handles already exist; the store's own collections.

| State | Facts | What to do |
|---|---|---|
| A. Full | has products, and has the pages and menus the theme needs; or the store is open (no password page) | Seed nothing. Use the store's data. List missing pages, menus or blog under "Needs my input". |
| B. New | 0 products, password page on | Ask once (B question). Yes: **full seed**. No: create nothing, the theme shows placeholders. |
| C. Partial | has products, password page on, some of the file's pages, menus or blog missing | Ask once (C question). Yes: **structure only**, missing items only. No: list them under "Needs my input". |

- An open store (no password page) is always A, whatever is missing: never create anything on a live store.
- 0 products with the store open: A; create nothing, the theme shows placeholders.
- B question: "Your store has no products yet. Add sample products, pages, menus and a blog for <industry> so you
  can preview every page? They're tagged blocko-demo or demo- and can be removed in one step."
- C question: "Add the missing pages, menus and blog for the theme? Tagged demo-, removable in one step."
- Never add sample products to a store that has products. Never write prices except on sample products (B).
- Ask at most once per state and write nothing without a yes.

## Modes

- **Full seed (B):** steps 1 to 11 below.
- **Structure only (C):** steps 1, 2 (article metafield definitions only), 3 (article images only), 7, 8, 9, 10
  and 11 (checks and report for what this mode made); no products, collections, swatches or prices. Create only the items that are missing. Then:
  - Menu links to a `collection:<handle>` the file would create point at the merchant's own collection with the
    closest title or the same tag instead; `product:<handle>` at the merchant's own product of the same type. No
    match: drop the link; drop a group left empty. `collection:all`, `page:`, `blog:` and `search` stay.
  - Articles: `custom.related_products` = up to 3 of the merchant's own products that fit the article (same type or
    tag), else leave it empty. Article images: as in step 3.
  - Pages, blog and menus are created exactly as in full seed (same handles, templates and `demo-` rules).
  - Removal is the same one step; it never touches the merchant's products or collections.

## Rules

- Tag every product and article `blocko-demo`. Handles start with `demo-`, except the ones a theme reads by name;
  those are listed under `cleanup` in the file, so removal still finds them.
- Create only what the file lists: products, their variants, media, files for image metafields, metafield
  definitions and values, collections, and (when listed) `pages`, `menus` and one `blog` with its articles.
- Never overwrite anything the merchant made: a page, menu or blog whose handle already exists is skipped (menus
  `main-menu` and `footer`: see step 9). Report what you skipped.
- Never create orders, draft orders, customers, reviews, ratings, discounts, selling plans or gift card codes (the
  sample gift card product, `gift_card: true`, is fine: it sells cards, it issues none).
  Metaobjects: only the colour entries for swatches (step 5) and the sample pages of `page_entries` (step 7). Never change payment, shipping, tax or store settings. Never send an email or notification.
- These titles, prices and texts are sample data, not invented claims, and the install prompt's demo-string checks do
  not apply to them. Still never add ratings or reviews: they belong to the merchant's review app.
- Never print access tokens or passwords.

## Prices and currency

Prices in the files are in `currency` (USD). Read the store's `shop.currencyCode` and convert every price and
compare-at price before you create anything:

| Store currency | Rate from USD | Round to |
|---|---|---|
| USD | 1 | whole dollar |
| EUR | 0.9 | whole euro |
| GBP | 0.8 | whole pound |
| CAD | 1.4 | whole dollar |
| AUD | 1.5 | whole dollar |
| JPY | 150 | 100 yen |
| INR | 85 | 10 rupees |
| VND | 25000 | 1,000 dong |
| Other | your own current rate | a clean local price |

Example: 38 USD on a VND store is 950,000₫, not 38₫. Keep compare-at above the price after rounding.

## Steps

1. **Check.** Work out the state (table above) and stop unless it is B (full seed) or C (structure only) and the
   merchant said yes. Read `shop.name` and `shop.currencyCode`. List existing pages, menus, blogs and collections
   whose handles the file uses: those are skipped, and removal never deletes them.
2. **Metafield definitions** (product, variant, collection or article, as listed under `metafields`): create the missing ones with the
   listed type. `file_reference` ones hold an image; set their validation to images only. Read the store's definitions
   first and leave out every one that exists (an earlier seed leaves them behind): creating it again fails with "key taken".
   Never create or enable `reviews.rating` and `reviews.rating_count`: Shopify adds both standard definitions on its own
   when the first product gets a rating value, so a separate one fails with "key already in use". Write only the values (step 4).
3. **Images.** When `images_ready` is `false`, the image files are not online yet: skip images and image metafields,
   create everything else, and say in the report that the sample images come later. Otherwise:
   - **In a single reviewed batch that cannot attach media to new products** (Sidekick's Store changes): leave product and
     variant media out, and create every photo as a file instead: each URL in `images` and each variant's `image`, once
     each, filename `blocko-demo-<image file name>`, exactly that. Themes that support it (Velmae) find the photos by name on
     products tagged `blocko-demo` and show them wherever the product has no media of its own. Checkout and admin show no
     picture until the photos are attached to the products. Every other agent attaches the media, next point.
   - Product media goes in WITH the product, straight from the raw URL, never through Files first: a file made in the
     same batch has no id yet, so it cannot be attached. One `productSet` per product, whose `files` lists every URL in
     `images`, then each variant's `image`, once each:
     `{"originalSource": "<URL>", "contentType": "IMAGE", "alt": "<title>"}` (a variant image: `<title>, <shade>`).
   - Variant image: the variant's `file` in that `productSet` is the identical entry (same `originalSource`, same alt),
     so Shopify reuses the media. Never upload it again.
     Without `productSet`: `productCreate` with `media` (same URLs), then variants with `mediaSrc` = the URL.
   - `theme_images` (when listed): lifestyle photos for the theme's wide slots (`use` names the slot and ratio). Create each
     as a file named exactly its `file` value (`blocko-demo-<image file name>`): themes point their settings at
     `shopify://shop_images/<file>`. They belong to no product.
   - Collection and article images: the URL in `image.src` / `image.url`, not a Files reference.
   - Image metafields (`file_reference`): create a file from the URL (`fileCreate`, content type IMAGE, filename
     `blocko-demo-<image file name>`, exactly that), wait until it is READY, then write the file's `MediaImage` id as the value.
     In a single reviewed batch the ids are not known: create ALL these files anyway with that exact filename and leave
     the image metafields out. Themes that support it find the files by name.
   - `list.file_reference` metafields (e.g. `custom.wash_photos`): the same, one file per URL, value = the list of ids in order.
4. **Products.** Handle = the title in lower case with hyphens (`Sheer skin tint` → `sheer-skin-tint`); other entries
   name products by that handle. For each product: title, description, product type, vendor = the store's `shop.name`, tags
   (`blocko-demo` plus the listed tags), options and variants, converted price and compare-at price per variant,
   product and variant metafields, and `category` when listed (`gid://shopify/TaxonomyCategory/<category>`: colour
   swatches only work on a category that has a Color attribute).
   - Variants come in one of two shapes:
     - `option` + `variants`: one option; each entry is one variant with its option value, and its own `price`,
       `image`, `hex`, `metafields` or `sold_out` when listed.
     - `options` (two names, e.g. Size and Colour): one variant for every combination, titled `<first> / <second>`
       (e.g. `M / Sand`), all at the product price. `sold_out` lists the variants that are sold out.
       `variant_images` gives the image for every variant with that second-option value.
     - Neither: one default variant.
   - `template` (when listed): the product's `templateSuffix` (e.g. `set` = `templates/product.set.json`). Leave it empty
     if the installed theme has no such template.
   - `gift_card: true`: a gift card product (`giftCard: true`, and `giftCardTemplateSuffix` = `template`); its variants are
     the card amounts. If the store refuses it, skip that product and say so in the report.
   - Product references (`product_reference`, `list.product_reference`: `pairs_with`, `set_items`, `pair_with`,
     `related_products`): the values are product handles from this file. A product can name one made after it, so write
     these values once every product exists (`metafieldsSet` with the product ids), or leave them out in a single batch.
   - Inventory: track quantity, 20 per variant; a sold-out variant gets 0 and "continue selling when out of stock"
     off.
   - Description: the listed text as a paragraph, then, when `custom.how_to_use` is listed,
     `<h3>How to use</h3><p>…</p>` with that text (a heading, so themes that show `custom.how_to_use` in its own tab
     can leave it out of the description).
   - Ratings: write `reviews.rating` as type `rating`, value `{"value":"4.7","scale_min":"1.0","scale_max":"5.0"}`
     (a plain 4.7 draws no stars), and `reviews.rating_count` as `number_integer`.
     `reviews.rating` and `reviews.rating_count` are sample ratings, written only on these sample products
     (they go when the products are removed). Never add or change a rating on a merchant's own product: real
     ratings come from their reviews app.
   - Status Active, published to the Online Store sales channel.
5. **Swatches.** The Admin API has no field for a swatch colour: a swatch comes from linking the option to the
   standard colour metafield, one colour entry per value. So, for each option with colours (`hex` on a variant,
   `swatches` for a second option):
   - The entries are ready in the file, `swatch_entries.entries` (handle, and fields with the taxonomy references that newer
     stores require): create each with `metaobjectCreate`, type `shopify--color-pattern`.
   - Enable the standard colour definitions once: `standardMetaobjectDefinitionEnable` (type
     `shopify--color-pattern`) and `standardMetafieldDefinitionEnable` (product `shopify.color-pattern`).
   - Read the colour entry's fields from that definition, then `metaobjectCreate` one entry per value
     from that list. Reuse an entry with that handle when it exists.
   - Create the option linked to that metafield (`productOptionsCreate` with `linkedMetafield`, each value with
     `linkedMetafieldValue` = the entry id), or link it on the existing option.
   - In a single reviewed batch the entry ids are not known: stage the definitions and the entries, give the option plain
     text values, and let the theme draw the dots from its own shade colour setting (`Shade name = #hex`, one per line).
   - Keep option name `Shade` and the shade names as listed: themes group the dots by the depth word in the name
     (Fair, Light, Medium, Tan, Deep) for the tone filters.
   - Check: query `options { optionValues { name swatch { color } } }`; every value must have the listed colour.
     If not, write the hex to the variant metafield listed with "only if option swatches cannot be set" (when the
     file lists one) and say in the report which products show text instead of dots.
6. **Collections.** Smart collections, rule "product tag is equal to" the listed tag, with the listed title and
   handle; collection image = the URL in `image` (a 16:9 banner); metafield `custom.mobile_image` = the 4:5 version
   (an image metafield, as in step 3); `templateSuffix` = `template` when listed and the theme has that collection
   template; publish to the Online Store. A collection with no `image` stays without one. These banners are made for the theme's wide
   slots (hero, campaign, collection header): the desktop one 16:9, the mobile one 4:5 (also right for square or
   portrait category tiles; never crop the desktop one into a tile, its products stand on the right).
7. **Pages** (`pages`). A handle the store already has as a page is skipped, and menus link to that page. Else:
   - `"entry": true`: a metaobject entry with its own web page, so it can be made in the same batch as the products
     and menus. Only if the installed theme (or the theme you are about to write) has
     `templates/metaobject/<page_entries.type>.json`; without it, make an ordinary page as below.
     1. Create the definition once, exactly as in `page_entries.definition` (`metaobjectDefinitionCreate`). The
        `onlineStore` and `renderable` capabilities must be on, or the entries have no URL. Skip it if it exists.
     2. One `metaobjectCreate` per page: type `page_entries.type`, the listed handle, fields `title`, `body` (rich
        text JSON: `{"type":"root","children":[{"type":"paragraph","children":[{"type":"text","value":"<body>"}]}]}`)
        and `template`; capabilities `publishable.status` = `ACTIVE` and `onlineStore.templateSuffix` = `template`
        (empty when the theme has no `templates/metaobject/<type>.<template>.json`).
     3. Its URL is `page_entries.url` with the handle, e.g. `/pages/blocko_page/demo-faq`.
   - Without `entry`: `pageCreate` with title, handle, body (as a paragraph), `templateSuffix` = `template` (only if
     the installed theme has `templates/page.<template>.json`, else leave it empty) and published.
   - The page texts are neutral sample text that shoppers can read. Write them as listed and never add a note to the
     merchant in a page. Put this in the final report under "Needs my input" instead: "The pages hold sample text.
     Before launch, write your own contact details, delivery and return terms, stockists, event dates, holiday dates and
     program terms (student, referral, rewards, refill, recycling), and delete each page you do not need."
8. **Blog** (`blog`): `blogCreate` with title and handle, then `articleCreate` per article: title, handle, body
   (blank line = new paragraph), tags + `blocko-demo`, author = the shop name, image from `image` (skip while
   `images_ready` is `false`), published, metafields (`custom.related_products` = the listed product handles turned
   into product ids; image metafields as in step 3).
9. **Menus** (`menus`). Links: `collection:all` = catalog, `collection:<handle>`, `page:<handle>`, `blog:<handle>`,
   `search`; nested `items` become sub-links (the theme shows them as groups). `page:<handle>` of a page entry = a
   link of type HTTP to its URL (step 7); of an ordinary page = that page.
   - `main-menu` and `footer` exist in every store. Replace their links (`menuUpdate`) only while they still hold
     Shopify's own default links (main menu: Home, Catalog; footer: Search, plus policy links). Otherwise leave them,
     create `demo-main-menu` / `demo-footer` instead and tell the merchant to pick those in the theme editor (header and
     footer menu settings).
   - Every other menu: `menuCreate` with the listed handle, unless that handle exists.
10. **Verify.** Every created product is ACTIVE and published on the Online Store; every product has its media
   (`mediaCount` = its `images` plus its variant images; in a single reviewed batch: every photo is in Files by its name) and every variant with an `image` shows it; every `demo-` collection has
   `productsCount` > 0; no product has the same media twice; prices are in the store currency; every page and article
   is published; every menu link opens a page that exists. Fix what fails.
11. **Report.** List what you created: products (title, handle, variants, sold-out variants, price in store
   currency), collections (title, handle, product count), pages (handle, template), blog and articles, menus (created,
   replaced or skipped), swatches set or not, images added or waiting. Then print the removal steps below.

## Remove all sample data

Removal is one step but always shows the list first and waits for a yes. It deletes exactly:

1. Products with tag `blocko-demo`.
2. Collections, pages, menus and blogs whose handle starts with `demo-` (deleting the blog deletes its articles),
   plus the handles listed under `cleanup` in the file (`collections`, `pages`, `menus`, `blogs`), only if they still
   match the file (same title, and for a page the same body, for a menu the same links). A changed or different one
   may be the merchant's: list it as "kept" and never delete it.
3. Menus under `cleanup.menus_reset_to_default` (`main-menu`, `footer`): only if the seed replaced their links; put
   back Shopify's default links (main menu: Home → `/`, Catalog → `/collections/all`; footer: Search → `/search`).
4. Files whose name starts with `cleanup.files_prefix` (`blocko-demo-`), and colour entries (`shopify--color-pattern`)
   whose handle starts with it.
5. Page entries (metaobjects of type `cleanup.page_entries`) with a handle and title from the file's `pages`, then that
   metaobject definition, only when no other entry is left (deleting a definition deletes its entries).
6. Optional: the metafield definitions this run created, if nothing else uses them.

Merchants without an agent: Products → filter tag `blocko-demo` → select all → Delete; then delete the same
collections, pages, menus and blog by hand (Online Store → Pages, Navigation, Blog posts; Content → Files, Content → Metaobjects → Color and Sample page).

Agents with Admin API: list everything above with ids, ask "Delete these?", then `productDelete`, `collectionDelete`,
`pageDelete`, `menuDelete` (or `menuUpdate` back to the defaults), `blogDelete`, `fileDelete`, `metaobjectDelete`
(colour and page entries only), `metaobjectDefinitionDelete` (the page entry one, once empty). Nothing else.
