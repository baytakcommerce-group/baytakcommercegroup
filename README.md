# Baytak Commerce Group • USA and UK

## Install the update

Extract the contents of the update ZIP into D:\Baytak-97-Products next to index.html. Merge the api folder and replace the matching files. Keep the current assets, gallery, catalog.js, mark.svg and .git folder. Use the full ZIP for a fresh installation.

Open index.html to preview both stores. Actual availability checks require Vercel. A file opened locally deliberately blocks checkout. Deploy the entire root with the api folder and no build command. This is a static storefront with a single Node.js Vercel Function. No npm libraries, database or admin panel are needed. Keep Vercel system environment variables enabled. The function expects VERCEL=1 and the platform's x-vercel-ip-country header. A missing value disables ordering.

## Edit the stores

1. Edit markets.js. The US section uses dollars. GB is the ISO country code for the UK and uses pounds. Phone numbers, emails, currencies and local prices are in this file.
2. Each prices section lists product IDs with decimal prices. Edit a number without typing a currency symbol. Move the entire ID entry, including a suitable local price, to change market. Keep commas between entries. Remove an ID from both lists to hide it. Only explicitly priced products are offered. Keep products unique to one market.
3. Use catalog.js for product names, descriptions, images and specifications. Add new products there with unique IDs and add each ID to the correct prices list in markets.js. The old catalog.js price field does not set the regional selling price. Check curated product sets in shop.js when changing IDs.
4. Keep the main product picture in image and up to four additional paths in images. The optional videoUrl supports hosted YouTube, Vimeo and direct HTTPS video links. Set videoTitle and videoPoster alongside it.
5. Commit all changed files and redeploy together. The browser and the Vercel Function use the same markets.js.

## Ordering and limitations

The selector remembers the chosen store on this browser. Customers can change country from the top bar or footer. Carts and wishlists are stored separately. Old unassigned carts and wishlists are not imported. Pages are publicly browsable. Market selection does not prove physical location.

GET /api/market returns US, GB, other or null. POST /api/market rechecks IP country, selected market, delivery country, postal format, US state, product IDs, quantities and subtotal before preparing email details. It receives no name, street address, email or phone. Postal format is not proof of a valid or serviceable address. The USA list is limited to the 50 states and DC. Crown dependency postcodes are excluded.

This is a request by email. Shoppers must send it in their email app. IP geolocation can be wrong and can be affected by VPNs and proxies. An email can be edited or sent independently. Verify delivery address, prices and availability manually before accepting any order. No order is stored, fulfilled or charged automatically. Apply equivalent checks at the final order and payment endpoints when you integrate your backend.

Vercel reference https://vercel.com/docs/headers/request-headers#x-vercel-ip-country
