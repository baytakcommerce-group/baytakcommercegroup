# Regional storefront checks

- First visit shows a USA and UK choice. Change the store using the header or footer. Reload to check the remembered choice.
- US has 49 products in USD. Contact account.usa@baytakcommercegroup.com and +1 (202) 828-1898.
- UK has 48 products in GBP. Contact account.uk@baytakcommercegroup.com and 07470 207585.
- Both stores have 14 departments. Prices and market assignments are editable examples. UK figures are illustrative local prices and do not use a live exchange rate. Confirm prices, shipping, tax treatment, availability, return terms, generated images, email inboxes and phone numbers before selling.
- On Vercel, open /api/market on the store domain to check the reported country. Test both matching and nonmatching markets on real connections. The country codes are US and GB. Unknown locations can browse only.
- Verify an eligible order opens review, a different market blocks ordering and the receipt draft uses the right local recipient. No checkout is complete until you receive and approve the email.
- Verify the store selector, galleries, cart, saved items and checkout on phone and desktop. Confirm that switching stores keeps each list separate.
- On local file previews, checkout is disabled by design. Do not add an unverified country fallback to the production function.
