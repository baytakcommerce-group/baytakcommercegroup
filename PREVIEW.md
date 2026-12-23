# Baytak | Vercel Preview setup

Ye package Baytak storefront aur Neon ke liye hai. Iron Crest ki role policy aur CSS adapt ki gayi hain. Purana Supabase dispatcher, login, CMS aur bank transfer is mein shamil nahi hain. Naya admin /admin/index.html par hai.

## 1. Local copy
Full ZIP ko khaali folder mein extract karein. Agar D:\Baytak-97-Products ki existing Git copy update karni hai to sirf Patch ZIP use karein. CMD mein pehle ye check karein.

    cd /d D:\Baytak-97-Products
    git status --short
    git switch baytak-payments-v1
    git rev-parse --short HEAD

Agar local edits hon to pehle un ka backup rakhein. Patch ko repo root mein extract karein. Node 24 ke saath run karein.

    npm ci --ignore-scripts
    npm test
    node ops/build.cjs
    node ops/staff.cjs owner owner

Aakhri command ka private key password manager mein rakhein. Chat, screenshot, repo ya browser URL mein share na karein. Sirf hash wala poora JSON object square brackets mein rakh kar BAYTAK_STAFF banayein. Misal ki shape [{"name":"owner","role":"owner","hash":"GENERATED_HASH"}] hai. Har user ke liye naya key aur unique name rakhein. Kisi ko hatane ke liye us ka object hata kar redeploy karein. Purane deployments ka access bhi review karein.

## 2. Neon sirf test branch
Chrome mein https://console.neon.tech par baytakcommercegroup kholein. Branch baytak-testing confirm karein. Production ko na chhuen. Pehle test branch ka restore point ya child copy rakhein. SQL Editor mein existing baytak_orders aur baytak_limits hon to pehle ops/upgrade.sql ka poora text run karein, phir alag se ops/test-only.sql. Doosri file sirf test stock ke liye hai. Pehle se mojood quantities overwrite nahi karti. tests/setup.sql sirf disposable local test ke liye hai.

## 3. Vercel
Project settings mein sirf Preview aur baytak-payments-v1 branch select karein. BAYTAK_STAFF sensitive rakhein. PAY_MODE=test, PAY_DATABASE_URL Neon testing pooled URL, PAY_ORIGIN exact HTTPS branch domain bina trailing slash aur US_PRICING aur GB_PRICING inclusive check karein. STRIPE_SECRET_KEY test wali, STRIPE_WEBHOOK_SECRET, PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET aur PAYPAL_WEBHOOK_ID sandbox ke hon. Pakistan se test ke liye BAYTAK_TEST_COUNTRY US ya GB hai. Live approval variables set na karein.

Purane screenshot mein Vercel protection bypass secret nazar aaya tha. Naya secret banayein, affected Preview webhooks update karein aur purana revoke karein. Webhook routes /api/payment-hook?method=stripe aur /api/payment-hook?method=paypal hain. Stripe mein checkout.session.completed aur checkout.session.expired, PayPal mein CHECKOUT.ORDER.APPROVED aur PAYMENT.CAPTURE.COMPLETED rakhein. Webhook signing checks hamesha enabled rakhein.

## 4. Preview upload
Patch aur diff review ke baad CMD mein

    git status --short
    git diff --stat
    git add .gitignore admin api ops tests index.html shop.js payment.html payment.js payment.css package.json vercel.json PREVIEW.md TEST-REPORT.md
    git diff --cached --stat
    git commit -m "Integrate Baytak operations and inventory with Neon preview"
    git push origin baytak-payments-v1

Vercel Ready ke baad Chrome mein PAY_ORIGIN ke end par /admin/index.html kholein. Owner key se login karein. Random deployment URL ke bajaye branch domain use karein. Pehle stock aur purane test orders check karein. Naye order ka popup usi tab mein dekhein. Purane receipts ya nayi tab mein session key na ho to status nahi milega. Aisi surat mein admin se verify karein, dobara pay na karein.

## 5. Aap ka data
Stock Inventory mein har SKU aur market ke liye available units hai. Pending holds ko is mein dobara na ginein. Nayi live inventory auto-create nahi hoti. Live import alag se chahiye.
RULES_US aur RULES_GB optional JSON hain. shipping aur freeAt cents/pence mein, coupons code se integer percentage, includedTaxBps state code ya GB se basis points, exclude region list, noPOBox boolean aur quoteOnly SKU list hain. Example sirf test ke liye

    {"shipping":300,"freeAt":5000,"coupons":{"TEST10":10},"includedTaxBps":{},"exclude":[],"noPOBox":true,"quoteOnly":[]}

Bina rules ke koi extra delivery fee, coupon ya tax breakdown nahi. Included tax pehle se price mein shamil hissa dikhata hai. Yeh address-level tax engine nahi hai. Manual follow-up aap ki team ke liye list hai. Is se koi email, shipment ya external sync khud nahi jata.

