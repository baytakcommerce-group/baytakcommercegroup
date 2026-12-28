# Baytak owner release

## Preview mein ek dafa check karein

1. Isi project ki baytak-payments-v1 branch, Vercel Preview aur Neon baytak-testing use karein. Admin par TEST · Owner check karein. Is update ko nayi SQL migration ki zaroorat nahi agar pehle se owner dashboard chal raha hai.
2. Products mein + New se alag SKU banayein. Category, country aur us market ki price set karein. Upload from computer se photo select karein. Publish unchecked ho to product draft rahega.
3. Inventory mein sirf naye SKU ka test stock set karein. Products mein Publish aur Top picks select karke save karein. Storefront refresh karein aur selected market mein price, image aur Top picks dekhein.
4. Sirf isi naye SKU par Delete aur phir Archive & trash > Restore check karein. Open order ki surat mein Delete block ho sakta hai. Stock aur purane orders preserve hote hain. Media Library ka Delete permanent hai aur linked photo par block hota hai.
5. Store settings mein har market ke liye aik record use karein. Agar pehle se hai to Edit karein. Delivery, returns aur homepage ka text check karein. Feedback, enquiries, newsletter aur restock requests optional hain. Requests admin mein save hoti hain. Reviews approve karne ke baad show hote hain. Email aur WhatsApp drafts manually send karne hain.
6. Store checks mein stock aur provider configuration dekhein. Sandbox mein aik payment karein. Automatic confirmation, order amount aur stock ka result match karein. Confirmation late ho to dobara payment karne se pehle usi order ka status check karein.

## Production se pehle

- Existing Vercel project mein production database aur preview database alag rakhein. Production schema aur backup restore verify karein. ops/test-only.sql production par na chalayein.
- Production owner se asal prices, inventory aur shipping rules enter karein. Included tax breakdown ke liye approved rates chahiye. Shipping aur tax inclusive pricing hi supported hai. Yeh automatic tax service nahi hai. Product Publish aur market Enabled check karein. Test inventory, orders aur test uploads automatically transfer nahi hote. Base products admin mein drafts ke taur par milte hain.
- Production environment mein PAY_MODE=live, sahi HTTPS PAY_ORIGIN, PAY_DATABASE_URL, owner access aur verified live Stripe / PayPal credentials aur webhook endpoints chahiye. BAYTAK_TEST_COUNTRY hata dein. US_PRICING aur GB_PRICING sirf approved inclusive pricing ke liye inclusive rakhein. BAYTAK_MANUAL_APPROVED=yes aur PAY_LIVE_CONFIRM=PRICES_STOCK_AND_SHIPPING_VERIFIED sirf review ke baad set karein.
- Purana exposed Vercel automation bypass rotate karke affected preview webhook URLs update karein. Secrets chat, Git ya screenshots mein share na karein.
- Hosted checkout, OTP, provider callbacks, refund reconciliation, email delivery, third-party sync, real database concurrency, backups aur hosting plan ko alag verify karein. Local tests in sab ki guarantee nahi dete.

## Local checks

Node 24 par npm.cmd test aur node ops/build.cjs chalayein. UI integration ke liye jsdom 31.3.0 available ho to node tests/ui.cjs chalayein. Tests temporary PGlite data aur simulated provider responses use karte hain. Build folder store-build hai. Product pages aur sitemap /api/seo se serve hote hain.
