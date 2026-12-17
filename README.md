# Baytak Commerce Group

Extract the archive and open index.html in a modern browser. To publish, serve the folder on an HTTPS static host. No build or server application is required. Page links use URL fragments.

## Before launching

The 20 original products retain their IDs. Their original GBP numbers have been reused as illustrative USD prices without exchange conversion. The 77 added entries have sample set to true. Verify all prices, supplier stock, shipping routes, return terms, product descriptions and images before taking orders. Five AVIF files came from the supplied project. The JPGs are generated illustrations. Replace them with approved supplier photographs. The contact email is accont.usa@baytakgroup.com as supplied.

## Change images and video

At the top of catalog.js, set videoUrl to a public HTTPS YouTube watch or share link, public Vimeo link or direct browser-playable MP4/WebM URL. Change videoTitle and videoPoster alongside it. When the URL is empty, the dropshipping section shows a packing photo. Set videoUrl to turn that photo into a play button. The player loads after a click. Test the video on your deployed domain because providers can restrict embedding or local playback.

Use a wide hero photo (about 2.5 to 1, with empty space on the left) and square category and product photos. The hero, category image, videoPoster and product image fields accept relative file paths or HTTPS URLs. For a simple swap, replace a file in assets with one of the same name and format. Keep unique alphanumeric IDs. The homepage collections use IDs and category order in shop.js. The home page automatically lists all products under their assigned category. Update those references when replacing products or rearranging categories.

## Order integration

orders.js formats a draft for the shopper's email app. Copying the draft is also supported. There is no order database, live inventory, payment collection, or automatic dispatch. The wishlist and cart use local browser storage where available.

For your later integration, load catalog data before the first route() call in shop.js. Connect prepare() to your checkout service and replace the email review step. Send product IDs, quantities, order type and destination. Validate availability, calculate prices, shipping and taxes on your server, then return a reference and checkout link. Keep supplier credentials and payment secrets on the server. Clear the cart only after confirmation. Update the site’s privacy and order text to match your actual services.

