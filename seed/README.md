# Blocko sample products

Sample catalogues for a new Shopify store with no products yet, so the merchant can preview every page of a Blocko
theme. The install prompt links this guide and names the data file.

| Industry | Data | Theme |
|---|---|---|
| Beauty (makeup with shades) | https://raw.githubusercontent.com/blockoai/blocko/main/seed/beauty.json | Velmae |
| Bath and body | https://raw.githubusercontent.com/blockoai/blocko/main/seed/bath-body.json | Lather |

## When

- Only when the store has 0 products AND the storefront shows a password page (not launched yet).
- Only after the merchant said yes to the one question in the install prompt.
- Store already open with 0 products: create nothing. The theme shows placeholders; say so.

## Rules

- Tag every product `blocko-demo`. Every collection handle starts with `demo-`.
- Create only products, their variants, images, metafields and the collections below.
- Never create orders, draft orders, customers, reviews, discounts, selling plans, pages, menus or gift cards.
  Never change payment, shipping or tax settings. Never send an email or notification.
- These titles, prices and texts are sample data, not invented claims, and the install prompt's demo-string checks do
  not apply to them. Still never add ratings or reviews.

## Steps

1. **Check.** Count products (Admin `productsCount`) = 0 and the password page is on. Otherwise stop.
2. **Metafield definitions** (product or variant, as listed under Metafields): create the missing ones, type
   `single_line_text_field` or `multi_line_text_field` as listed. Skip any that exist.
3. **Products.** For each product: title, description, product type, vendor `Blocko sample`, tags (`blocko-demo` plus
   the listed tags), options and variants, price and compare-at price per variant, product metafields.
   - Inventory: track quantity, 20 per variant; the variant marked sold out gets 0 and "continue selling when out of
     stock" off.
   - Images: add each URL as product media (`originalSource` = the URL), alt text = the title. A variant with its own
     image URL uses that image.
   - Shade swatches: set each Shade option value's swatch colour to the listed hex; if you cannot, write the hex to
     the variant metafield `custom.shade_hex`.
   - Status Active, published to the Online Store sales channel.
4. **Collections.** Smart collections, rule "product tag is equal to" the listed tag, with the listed title and
   handle; publish to the Online Store.
5. **Report.** List what you created: products (title, handle, variants, sold-out variant), collections (title,
   handle). Then print the removal steps below.

## Remove all sample data

1. Products: filter by tag `blocko-demo`, select all, Delete products.
2. Collections: delete every collection whose handle starts with `demo-`.
3. Optional: delete the metafield definitions this run created if no other product uses them.

Agents with Admin API: `productDelete` for every product with tag `blocko-demo`, then `collectionDelete` for every
collection whose handle starts with `demo-`.
