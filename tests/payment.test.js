const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {PGlite}=require('@electric-sql/pglite')
const p=require('../api/_lib/providers'),store=require('../api/_lib/store'),pay=require('../api/_lib/payments')
const db=new PGlite(),tx=fn=>db.transaction(fn)
const c=()=>p.config('US')
const req=m=>({headers:{'x-vercel-ip-country':m,'content-type':'application/json'}})
const sample=(market='US',method='card')=>{
 const us=market==='US',state=us?'NY':'',postal=us?'10001':'SW1A 1AA'
 return {market,destination:market,method,state,postal,items:[{id:us?'B100':'B104',qty:1}],cents:us?4900:1199,attempt:crypto.randomUUID(),customer:{name:'Test User',email:'buyer@example.org',address:'10 Test Street',city:us?'New York':'London',state,zip:postal}}
}
const open=async o=>({external:'sample'+o.id,url:o.method==='paypal'?'https://www.sandbox.paypal.com/test':'https://checkout.stripe.com/test'})
const create=b=>tx(q=>pay.create(q,req(b.market),b,open))
const get=async id=>(await db.query('SELECT * FROM baytak_orders WHERE id=$1',[id])).rows[0]
test.before(async()=>{
 Object.assign(process.env,{PAY_MODE:'test',PAY_ORIGIN:'https://test.example',US_PRICING:'inclusive',GB_PRICING:'inclusive',PAY_DATABASE_URL:'postgresql://unused',STRIPE_SECRET_KEY:'sk_test_example',STRIPE_WEBHOOK_SECRET:'whsec_test',PAYPAL_CLIENT_ID:'test',PAYPAL_CLIENT_SECRET:'test',PAYPAL_WEBHOOK_ID:'test',VERCEL:'1',PAY_LIVE_CONFIRM:''})
 for(const f of ['setup.sql','../ops/upgrade.sql','../ops/test-only.sql'])await db.exec(fs.readFileSync(__dirname+'/'+f,'utf8'))
})
test.after(()=>db.close())
test('Live charging blocked without explicit confirmation and quote-only market disabled',()=>{
 assert(c().methods.card&&c().methods.stripe&&p.config('GB').methods.paypal)
 process.env.PAY_MODE='live';assert(!c().methods.card&&!c().methods.paypal);process.env.PAY_MODE='test'
 process.env.US_PRICING='quote';assert(!c().methods.stripe&&!c().methods.paypal);process.env.US_PRICING='inclusive'
})
test('Market, price, cross-border item and address validation',()=>{
 for(const b of [{cents:1},{items:[{id:'B104',qty:1}]},{destination:'GB'},{postal:'00000'},{state:'AA'}])assert.throws(()=>store.validate(req('US'),{...sample(),...b}))
 assert.throws(()=>store.validate(req('GB'),sample()))
 assert.equal(store.validate(req('GB'),sample('GB')).currency,'GBP')
})
test('Same checkout retry cannot create a second payment or switch provider',async()=>{
 const b=sample(),a=await create(b)
 assert.equal((await create(b)).id,a.id)
 await assert.rejects(create({...b,method:'paypal'}))
 assert.throws(()=>p.safeRedirect('card','https://example.com/'))
})
test('Stripe signature, total, currency, duplicate event and payment status',async()=>{
 const a=await create(sample('GB','stripe'))
 const stripe=require('stripe')('sk_test_example')
 const body=JSON.stringify({type:'checkout.session.completed',livemode:false,data:{object:{id:'sample'+a.id,payment_status:'paid',amount_total:1199,currency:'gbp',payment_intent:'pi_test',client_reference_id:a.id,metadata:{method:'stripe',market:'GB'}}}})
 const signature=stripe.webhooks.generateTestHeaderString({payload:body,secret:c().stripeHook})
 const event=s=>p.event(c(),'stripe',new Request('https://test.example',{method:'POST',body,headers:{'stripe-signature':s}}))
 await assert.rejects(event('bad'))
 const e=await event(signature)
 const deliver=v=>tx(q=>pay.receive(q,c(),'stripe',v))
 for(const change of [{currency:'USD'},{cents:5}])await assert.rejects(deliver({...e,payment:{...e.payment,...change}}))
 assert.equal((await get(a.id)).status,'pending')
 await deliver(e);await deliver(e)
 assert.equal((await get(a.id)).status,'paid')
})
test('PayPal approval is not a payment, capture verified once',async()=>{
 const a=await create(sample('US','paypal')),external='sample'+a.id
 let calls=0
 const pp=async(path,data)=>{
 if(data){calls++;return {}}
 const amount={value:'49.00',currency_code:'USD'}
 return {id:external,status:calls?'COMPLETED':'APPROVED',purchase_units:[{reference_id:a.id,amount,payments:{captures:[{status:'COMPLETED',id:'capture1',amount}]}}]}
 }
 assert.equal((await get(a.id)).status,'pending')
 for(let i=0;i<2;i++)await tx(q=>pay.receive(q,c(),'paypal',{external,pp}))
 assert.equal(calls,1);assert.equal((await get(a.id)).payment_id,'capture1')
})
test('Failure starting provider checkout rolls back',async()=>{
 const b=sample()
 await assert.rejects(tx(q=>pay.create(q,req('US'),b,()=>{throw Error('unavailable')})))
 assert.equal((await db.query('SELECT id FROM baytak_orders WHERE attempt=$1',[store.hash(b.attempt)])).rows.length,0)
})

test('PayPal Sandbox uses the correct currency and return URL, verification rejects bad signatures',async()=>{
 const real=global.fetch
 try{
  global.fetch=async(url,init)=>{
   assert(url.startsWith('https://api-m.sandbox.paypal.com'))
   if(url.endsWith('/token'))return Response.json({access_token:'fake'})
   if(url.endsWith('/verify-webhook-signature'))return Response.json({verification_status:'FAILURE'})
   const data=JSON.parse(init.body)
   assert.equal(data.purchase_units[0].amount.currency_code,'GBP')
   assert.equal(data.payment_source.paypal.experience_context.return_url,'https://test.example/payment.html?order=BT-example')
   return Response.json({id:'PAYPAL_TEST',links:[{rel:'payer-action',href:'https://www.sandbox.paypal.com/checkoutnow?token=PAYPAL_TEST'}]})
  }
  const b=sample('GB','paypal'),validated=store.validate(req('GB'),b)
  assert.equal((await p.start({...validated,method:'paypal',id:'BT-example'},p.config('GB'))).external,'PAYPAL_TEST')
  await assert.rejects(p.event(c(),'paypal',new Request('https://test.example',{method:'POST',body:'{}',headers:Object.fromEntries(['auth-algo','cert-url','transmission-id','transmission-sig','transmission-time'].map(k=>['paypal-'+k,'mock']))})),/Invalid signature/)
 }finally{global.fetch=real}
})
test('Payment options and return page expose neither secrets nor buyer details',async()=>{
 const handler=require('../api/payment')
 const saved=store.db
 store.db=()=>db
 try{
 const b=sample(),{id}=await create(b)
 const res={setHeader(){},status(s){this.code=s;return this},json(b){this.data=b}}
 for(const action of ['options','status']){
 await handler({method:'POST',headers:{origin:process.env.PAY_ORIGIN,'content-type':'application/json'},body:{action,id,market:'US',attempt:b.attempt}},res)
 assert.equal(res.code,200)
 assert.doesNotMatch(JSON.stringify(res.data),/sk_test|whsec|customer|buyer|secret/i)
 }
 assert.equal(res.data.status,'pending')
 }finally{store.db=saved}
})
