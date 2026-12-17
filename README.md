# Baytak Commerce Group

Open index.html directly or serve the project root as a static site. There is no npm installation or build. Use the full archive for a fresh setup. For an existing Baytak 97-product site, merge the update archive into the folder containing index.html, including gallery/. Preserve assets/ and .git/.

## Shopping

The customer buys from Baytak. Buy Now opens checkout with just the selected item. Cart checkout includes the entire local cart. Cart and wishlist are stored in this browser. The cart page is index.html#cart and the checkout page is index.html#checkout. Checkout requires an item.

The order form validates delivery details, prepares an email and supports copying the order. The customer must send it. No order is recorded on a server and no payment is collected. Confirm availability, final costs and terms with the customer before manually arranging fulfillment. Never request payment credentials in email.

## Product photos

Open catalog.js in a text editor. Find a product by its unique id. Keep image as the main image and put up to four more paths in images. Empty entries are skipped. Example for a single product with five views

```json
"image": "assets/750-0.jpg",
"images": ["gallery/ff2-0.jpg", "gallery/ff2-1.jpg", "gallery/ff2-2.jpg", "gallery/ff2-3.jpg"]
```

Use your own HTTPS image links or copy matching files into gallery/ and use their paths. Match case exactly. To use only four photos, leave the last entry empty. Use unique filenames and square images. All 97 products have five views. For the 93 updated galleries, the additional files are in gallery/angles/ and are named by product ID and photo position. Keep the existing gallery files when merging this update. Additional angles are AI illustrations and should be checked against real supplier photos.

## Video

Set videoUrl near the top of catalog.js to a public HTTPS YouTube, Vimeo or direct MP4/WebM link. The delivery section shows videoPoster until configured. Video loads after a click. Check the provider allows embedding.

## Backend integration

Connect checkout in shop.js and the handoff in orders.js to your service. Calculate totals from trusted product IDs and quantities on the server, validate stock and shipping, return a confirmed order ID, and integrate hosted payments. Keep credentials out of the frontend. Update checkout copy to match actual processing. Revisit privacy, shipping, taxes and returns before launch.
