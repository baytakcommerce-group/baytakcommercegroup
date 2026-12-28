module.exports=mode=>process.env.VERCEL_ENV==='production'
 ?mode==='live'&&!process.env.BAYTAK_TEST_COUNTRY&&process.env.BAYTAK_MANUAL_APPROVED==='yes'&&process.env.PAY_LIVE_CONFIRM==='PRICES_STOCK_AND_SHIPPING_VERIFIED'
 :mode==='test'
