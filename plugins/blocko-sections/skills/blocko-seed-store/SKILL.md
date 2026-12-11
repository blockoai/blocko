---
name: blocko-seed-store
description: Add a sample store for the store's industry (products, variants, images, metafields, collections, pages, menus, a blog; all tagged blocko-demo or demo- handles) to a new Shopify store with 0 products that is not open yet, or only the missing pages, menus and blog (structure only) to a not-yet-open store that has products, so every theme page can be previewed; or remove it again. Use when the user says "seed my store", "add sample products", "add the missing pages", "set up menus and blog", "demo data for fashion", "sample products for beauty", "my store is empty", "store trống", "remove the sample products".
---

# blocko-seed-store

## What it does
Reads the store's state and follows `seed/README.md` in https://github.com/blockoai/blocko:
- **A. Full or open store** (has products and the theme's pages and menus, or no password page): creates nothing,
  lists what is missing.
- **B. New store** (0 products, password page on): full seed, the Blocko sample catalogue for its industry plus
  pages, menus and blog.
- **C. Partial store** (has products, password page on, pages, menus or blog missing): structure only, the missing
  pages, menus and blog, linked to the merchant's own collections and products. Never sample products.
 Everything it creates is tagged `blocko-demo` (products,
articles), has a `demo-` handle, or is a handle the theme reads by name listed under `cleanup` in the data file, so one
step removes it. `remove` mode deletes only that.

Sources (read them, do not copy their content into the chat):
- Guide: `seed/README.md` (local clone of blockoai/blocko, else https://raw.githubusercontent.com/blockoai/blocko/main/seed/README.md).
  Its table lists each industry, its data file and the Blocko themes that use it.
- Data: `seed/<industry>.json` from the same place.

## Steps
1. **Store.** Ask for the store domain (`<store>.myshopify.com`) if not given. Check the Shopify CLI (`shopify version`)
   and sign in with `shopify store auth` (scopes `read_products,write_products,read_publications,write_publications,read_inventory,write_inventory,read_locations,read_metaobjects,write_metaobjects,read_metaobject_definitions,write_metaobject_definitions,read_files,write_files,read_content,write_content,read_online_store_pages,write_online_store_pages,read_online_store_navigation,write_online_store_navigation`;
   the user approves in the browser). Reason: every write goes through `shopify store execute` on that one store.
2. **Industry.** In this order: the user's words ("for fashion", "beauty"); else the installed Blocko theme
   (`{ themes(first: 20) { nodes { name role } } }`, match a theme name against the README table's themes column);
   else ask once with the list of industries in the table. No file fits: say so and stop. Reason: the catalogue must
   match what the store sells, not the theme.
3. **State.** Read only: `{ productsCount { count } }`; the password page (`curl -sI https://<store>.myshopify.com/`
   redirects to `/password`); which of the file's page, menu, blog and collection handles exist
   (`pages(first: 250) { nodes { handle } }`, `menus(first: 50) { nodes { handle items { title } } }`,
   `blogs(first: 50) { nodes { handle } }`, `collections(first: 250) { nodes { id handle title } }`). Decide A, B or C
   with the README table. A: report what is missing and stop. Reason: sample data or new pages on a live store reach
   real customers, and sample products never mix with real ones.
4. **Ask once**, the README's question for that state (B: sample products, pages, menus and blog; C: "Add the missing
   pages, menus and blog for the theme? Tagged demo-, removable in one step."). Write nothing without a yes. No: list
   what is missing and stop.
5. **Seed** with `shopify store execute -s <store> --allow-mutations -q '<GraphQL>' --variable-file <vars.json>`,
   following the README steps. State C (structure only): skip store-currency prices, products, images other than
   article images, swatches and collections; do only pages, blog and menus below, and only the missing ones. Menu
   links to the file's collections or products point at the merchant's own closest collection or product (same tag or
   title) or are dropped; `custom.related_products` = up to 3 of the merchant's products that fit, else empty.
   - Store facts: `{ shop { name currencyCode } }`. Convert every price and compare-at price from the file's `currency`
     with the README table (e.g. 38 USD on a VND store = 950,000). Vendor = `shop.name`.
   - Online Store publication id: `{ publications(first: 20) { nodes { id name } } }`; first location: `{ locations(first: 1) { nodes { id } } }`.
   - Metafield definitions: `metafieldDefinitionCreate` (ownerType `PRODUCT` or `PRODUCTVARIANT`, type as listed;
     `file_reference` with validation `file_type_options: ["Image"]`); skip "taken".
   - Images (skip all of this while the file says `images_ready: false`): each product's `images` plus its variant
     `image`s go once into `productSet` `files` (`originalSource`, `contentType: IMAGE`, `alt`). Then read
     `media { nodes { id alt } }` and link each variant to its media with `productVariantsBulkUpdate`
     (`mediaId`), or give the variant `file` the identical entry in `productSet`. Image metafields: `fileCreate` from the URL, poll `fileStatus` until READY, write the file id.
   - Products: `productSet(synchronous: true, identifier: { handle }, input)` with `productOptions`, `variants`
     (`optionValues`, `price`, `compareAtPrice`, `inventoryItem: { tracked: true }`, `inventoryPolicy: DENY`,
     `inventoryQuantities: [{ locationId, name: "available", quantity }]`: 20, or 0 for a sold-out variant,
     variant `metafields`), `descriptionHtml` (description, then "How to use" from `custom.how_to_use`),
     `metafields`, `vendor`, `status: ACTIVE`, `tags` = listed tags + `blocko-demo`.
   - Swatches (README step 5): there is no swatch colour input. `standardMetaobjectDefinitionEnable(type:
     "shopify--color-pattern")` and `standardMetafieldDefinitionEnable` (product `shopify.color-pattern`); read the
     entry's field keys; `metaobjectCreate` one entry per value with its `hex` (handle `blocko-demo-<value>`, reused if it exists); `productOptionsCreate` with
     `linkedMetafield` and each value's `linkedMetafieldValue`. Then query
     `options { optionValues { name swatch { color } } }` and compare. If it fails, use the README fallback and list
     the products that show text instead of dots.
   - Collections: `collectionCreate(collection: { title, handle, image: { src: <image URL>, altText: <title> }, metafields: [custom.mobile_image], sources: [{ source: { title, targetType: PRODUCTS, inclusion: { matchType: ALL, conditions: [{ productTag: { relation: TAGGED_WITH, values: [<tag>], matchType: ANY } }] } } }] })` (Admin API 2026-10; the old `input`/`ruleSet` form is deprecated). The mobile image is a file, as for other image metafields.
   - Publish every product and collection: `publishablePublish(id, input: [{ publicationId }])`.
   - Pages: `pageCreate(page: { title, handle, body, templateSuffix, isPublished: true })`; `templateSuffix` only if the
     theme has that page template (`theme.files(filenames: ["templates/page.<t>.json"])`). Skip a handle that exists.
   - Blog: `blogCreate(blog: { title, handle })`, then `articleCreate(article: { blogId, title, handle, body, tags,
     author: { name: <shop name> }, image: { url, altText }, isPublished: true, metafields })`;
     `custom.related_products` = the product ids of the listed handles (JSON list of gids).
   - Menus: links map to `CATALOG` (`collection:all`), `COLLECTION`/`PAGE`/`BLOG` with `resourceId`, `SEARCH`; nested
     `items` as sub-items. `main-menu`/`footer`: `menuUpdate` only if they still hold Shopify's default links, else
     `menuCreate` `demo-main-menu`/`demo-footer` and tell the user to pick them in the theme editor. Others:
     `menuCreate`, skip a handle that exists.
   - Verify (README step 10): every product ACTIVE and published, every `demo-` collection `productsCount` > 0, no
     duplicate media, prices in the store currency, pages and articles published, every menu link resolves.
   Stop on the first `userErrors` and report it. Reason: a half catalogue is worse than none; the user can re-run
   (`productSet` by handle is safe to repeat).
6. **Report** counts (products, variants, sold-out variants, collections, pages, articles, menus created, replaced or
   skipped), the store currency, swatches set or not, images added or still waiting, and the one-step removal.
   Keep a note of what already existed at the check, so remove mode never deletes it.

## Remove mode
1. Same store sign-in. Read the industry's data file for its `cleanup` block. List, with ids:
   products `products(first: 250, query: "tag:blocko-demo")` (keep only those whose tags include `blocko-demo`);
   collections, pages, menus and blogs whose handle starts with `demo-`, or is named in `cleanup` and still matches the
   file (title, page body, menu links; anything else may be the merchant's: list it as kept); files whose name
   starts with `cleanup.files_prefix`; colour entries (`shopify--color-pattern`) whose handle starts with it; and
   `main-menu`/`footer` if their links are the seeded ones.
2. Dry list first: show it with counts and ask "Delete these?". Drop anything the user says they made themselves.
3. On yes: `productDelete`, `collectionDelete`, `pageDelete`, `blogDelete` (its articles go with it), `menuDelete`,
   `menuUpdate` back to Shopify's default links for `main-menu`/`footer`, `fileDelete`, `metaobjectDelete` (those colour
   entries only). Nothing else. Report counts
   before and after. Metafield definitions stay unless the user asks.

## Shopify Sidekick (no CLI)
Sidekick cannot run this skill. Give the user one line to paste: "Follow https://raw.githubusercontent.com/blockoai/blocko/main/seed/README.md
with seed/<industry>.json." The README holds the same check, question, rules and removal.

## Output format
Store, industry and why it was chosen, the check result (count, password page, handles that already existed), the
user's answer, counts created (or deleted), sold-out variants, collections, pages and menus with handles, the removal
steps.

## Always
- Read the state (products, password page, existing handles) before any write; ask once and wait for a yes.
- Tag every product and article `blocko-demo`; every other handle starts with `demo-` unless the file's `cleanup`
  names it.
- In remove mode, list first and ask before deleting; delete only what the README's removal lists.

## Never
- Never write to an open store (no password page), and never add sample products to a store that has products.
- Never write prices except on sample products in a full seed.
- Never create orders, draft orders, customers, reviews, ratings, discounts, selling plans, gift cards, metaobjects
  other than the swatch colour entries,
  or change settings, payments, shipping, taxes or emails.
- Never overwrite a page, menu or blog the merchant made (only untouched default `main-menu`/`footer`).
- Never print, echo or save access tokens or passwords; the CLI handles sign-in.
- Never publish or change a theme.

## Examples
Good: "my-shop.myshopify.com: 0 products, password page on. Industry fashion (you said so). You said yes. Prices in
EUR. Created 11 products, 110 variants (1 sold out: Heavy cotton tee XS / Olive), 8 collections (demo-tops ... demo-sale). To remove:
filter products by tag blocko-demo and delete; delete collections whose handle starts with demo-."
Good (C): "my-shop.myshopify.com: 42 products, password page on, missing 6 pages, 5 menus and the blog. You said yes.
Created pages shade-finder, shades, ... (templates set), demo-journal with 4 articles, menus category-row, footer-shop,
... linked to your collections Face and Lips; about and contact already existed, kept."
Bad: sample products on a store that already has 3 products, pages created on an open store, USD prices on a VND
store, or deleting every collection (or the merchant's own about page) in remove mode.

## When unsure
If the store, the industry or the user's yes is unclear, ask. If any check fails, stop and explain; never work around it.
