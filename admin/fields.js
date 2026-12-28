'use strict'
// Fields are shared by the form builder and the server-side allowlist.
const workspaceFields={
 products:'name category listing? usd? gbp? image description? supplier? gallery? featured visible',
 categories:'name image?',suppliers:'name email? phone? notes?',collections:'name skus description? published',
 media:'name image alt?',coupons:'name market percent enabled',reviews:'name sku rating message published',
 waitlist:'name email sku notes? status?',newsletter:'email consent notes?',contact:'name email message status',
 whatsapp:'name phone message status',emails:'name email subject message status',
 industries:'name description published',blog:'name description published',pages:'name description published',
 faq:'name description published',redirects:'source target enabled',
 settings:'market announcement? headline? subtitle? banner? delivery? returns? inquiries subscribe restock feedback shipping freeAt? taxRates? exclude? noPOBox quoteOnly? accent? enabled',
 addons:'name notes? status',profile:'name email?',
}
if(typeof module!=='undefined')module.exports=workspaceFields
