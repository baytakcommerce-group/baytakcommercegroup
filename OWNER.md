# Baytak owner workspace

Use the existing owner key. The API accepts exactly one owner in BAYTAK_STAFF. A staff list or two owners will be refused. No secret belongs in files, screenshots, chat or links.

## Preview update from 88f4cf5
1. Use Neon baytak-testing only. Run ops/workspace.sql once before deploying. The migration creates bt_panel and bt_changes without altering the existing payment or stock tables. Do not reseed stock. Keep a restore point. The earlier Preview can run alongside these two tables.
2. Keep the same Preview branch and environment values. Review git status and git diff. Run npm test and node ops/build.cjs. Commit the changed files and push only baytak-payments-v1 when ready. Open PAY_ORIGIN/admin/index.html after Ready and hard refresh. Avoid the random deployment URL.
3. In Chrome check Dashboard, Products, Inventory and Orders. Update one test price, refresh the store in another tab, compare the quote and restore the price. New items start at zero. Archiving hides the listing and preserves its stock and order history. To bring it back use Archive. Existing static pages and the sitemap reflect the base catalog at build time. Runtime updates appear in the storefront after reload.
4. Optional after deployment, run ops/owner-shortcut.ps1 in Windows PowerShell. It creates a Chrome app-mode shortcut for the Preview domain only. It does not install a native client or store your login. Internet access required.
5. Rollback by returning to the previous Preview commit and testing its existing API. Keep new tables for recovery. Price changes are no longer read on the old commit. Never push directly to production.

## Scope
Neon and Vercel replace the Supabase-specific dispatcher. The supplied navigation, icons, styling and access policy were adapted. Stock, orders, refunds, analytics, content and prices use test records. Accounting is a sales summary before processor fees. Archive instead of permanently deleting records. Settings accept inclusive tax breakdowns only. USA and UK are independently priced. Blacklisted regions, quoted items and percentage coupons are supported.

The owner handles outbound communication and integrations. Email, WhatsApp, contacts, newsletter, add-ons and waitlist are manual records. The contact links still open the customer's own mail or WhatsApp app. No messages, push notifications, ERP or AI calls. Store checks use deterministic rules. Media uses image URLs, industry guides use plain text. No file hosting, video editor or native installer. Customer accounts and cloud backup verification remain outside this release. Earlier TEST-REPORT.md relates to the first Preview. Recheck sandbox payments and webhook delivery before live use.

