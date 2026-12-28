const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {PGlite}=require('@electric-sql/pglite')
const db=new PGlite(),tx=f=>db.transaction(f),pay=require('../api/_lib/payments'),ops=require('../api/_lib/operations'),store=require('../api/_lib/store')
const provider=require('../api/_lib/providers'),admin=require('../api/admin'),{refund,submit,cancel}=require('../api/_lib/refunds'),{quote}=require('../api/_lib/quote')
const get=async id=>(await db.query('SELECT * FROM baytak_orders WHERE id=$1',[id])).rows[0]
const available=async()=>(await db.query("SELECT available FROM bt_inventory WHERE sku='B100'")).rows[0].available
const req={headers:{'x-vercel-ip-country':'US','content-type':'application/json',origin:'https://example.com'},method:'POST'}
const sample=()=>({market:'US',destination:'US',state:'NY',postal:'10001',items:[{id:'B100',qty:1}],method:'card',cents:4900,attempt:crypto.randomUUID(),customer:{name:'QA',city:'NY',state:'NY',address:'12 Street',zip:'10001',email:'qa@example.com'}})
const create=(b=sample())=>tx(q=>pay.create(q,req,b,async o=>({external:o.id,url:'https://checkout.stripe.com/test'})))
const settle=async id=>tx(async q=>pay.settle(q,(await q.query('SELECT * FROM baytak_orders WHERE id=$1',[id])).rows[0],{id:'pi_'+id,currency:'USD',cents:4900}))
before(async()=>{
 Object.assign(process.env,{VERCEL:'1',PAY_MODE:'test',PAY_ORIGIN:'https://example.com',PAY_DATABASE_URL:'offline',US_PRICING:'inclusive',STRIPE_SECRET_KEY:'sk_test_sample',STRIPE_WEBHOOK_SECRET:'test',RULES_US:'{}'})
 for(const f of ['setup.sql','../ops/upgrade.sql','../ops/upgrade.sql','../ops/test-only.sql'])await db.exec(fs.readFileSync(__dirname+'/'+f,'utf8'))
 await db.query('UPDATE bt_inventory SET available=50')
})
after(()=>db.close())
test('Stock hold, lazy timeout release, repeated cleanup and late verified payment',async()=>{
 const n=await available(),{id}=await create()
 assert.equal(await available(),n-1)
 await db.query('UPDATE baytak_orders SET reserved_until=now() WHERE id=$1',[id])
 assert.equal(await tx(q=>ops.clean(q,'test')),1)
 assert.equal(await tx(q=>ops.clean(q,'test')),0)
 assert.equal(await available(),n)
 await settle(id);await settle(id);assert.equal(await available(),n-1)
 assert.equal((await db.query("select * from bt_events where order_id=$1 and kind='paid'",[id])).rows.length,1)
})
test('Partial, replay, full refund and restock, support limit',async()=>{
 const n=await available(),{id}=await create();await settle(id)
 let calls=0
 const send=async(o,r)=>({state:'completed',id:'rf'+(++calls)})
 const b={id,requestId:crypto.randomUUID(),cents:100}
 await refund(tx,b,'sam','support',send);await refund(tx,b,'sam','support',send)
 assert.equal(calls,1);assert.equal((await get(id)).refunded,100)
 const rest={...b,requestId:crypto.randomUUID(),cents:4800}
 await assert.rejects(refund(tx,rest,'sam','support',send))
 await refund(tx,rest,'boss','owner',send)
 assert.equal((await get(id)).stage,'cancelled');assert.equal(await available(),n)
})
test('Refund timeout blocks duplicate intents and reconciles original request',async()=>{
 const {id}=await create();await settle(id)
 const b={id,requestId:crypto.randomUUID(),cents:500}
 const run=(r,state)=>refund(tx,r,'owner','owner',async()=>{if(!state)throw Error('timeout');return {id:'refund2',state}})
 await assert.rejects(run(b));await assert.rejects(run({...b,requestId:crypto.randomUUID()},'completed'))
 await run(b,'pending');assert.equal((await get(id)).refunded,0)
 await run(b,'completed');assert.equal((await get(id)).refunded,500)
})
test('Fulfilment state machine and duplicate shipping prevention',async()=>{
 const {id}=await create()
 const move=async stage=>{const o=await get(id);return tx(q=>ops.transition(q,o,stage,'UPS 123','manager'))}
 await assert.rejects(move('shipped'));await settle(id);await assert.rejects(move('delivered'))
 await move('shipped');await assert.rejects(move('shipped'));await move('delivered');await move('returned')
 assert.equal((await get(id)).stage,'returned')
})
test('Role policy, correct key and customer redaction',async()=>{
 process.env.BAYTAK_STAFF=JSON.stringify([{name:'staff',role:'support',hash:store.hash('a'.repeat(64))}])
 assert.equal(admin.authenticate('Bearer '+'a'.repeat(64)),undefined)
 const owner={role:'owner',name:'owner',hash:store.hash('a'.repeat(64))}
 process.env.BAYTAK_STAFF=JSON.stringify([owner,owner])
 assert.equal(admin.authenticate('Bearer '+'a'.repeat(64)),undefined)
 process.env.BAYTAK_STAFF=JSON.stringify([owner])
 assert.equal(admin.authenticate('Bearer '+'a'.repeat(64)).role,'owner')
 assert.equal(admin.authenticate('Bearer '+'b'.repeat(64)),undefined)
 for(const key of ['advance','set','summary','cancel','staff'])assert.throws(()=>admin.authorize('support',key))
 assert.throws(()=>admin.authorize('accountant','refund'))
 const orders=await admin.run(db,{action:'orders'},{role:'support'})
 assert.ok(orders.length&&orders.every(o=>o.delivery===null))
})
test('Guest order checks require matching attempt and do not expose customer',async()=>{
 const b=sample(),{id}=await create(b),saved=store.db
 try{
 store.db=()=>db
 for(const [attempt,status] of [[undefined,404],[crypto.randomUUID(),404],[b.attempt,200]]){
  const res={setHeader(){},status(s){this.code=s;return this},json(data){this.data=data}}
  await require('../api/payment')({...req,body:{action:'status',id,attempt}},res)
  assert.equal(res.code,status);assert.ok(!res.data.customer)
 }
 }finally{store.db=saved}
})
test('Rate window separates checkout from staff login',async()=>{
 for(let i=0;i<18;i++)await store.rate(db,req)
 await assert.rejects(store.rate(db,req),e=>e.status===429);await store.rate(db,req,'staff')
})
test('Shipping minimum after discount, PO boxes, restricted SKU, inclusive tax rounding',()=>{
 const b=sample(),rules={shipping:300,freeAt:4900,includeTax:true,includedTaxBps:{NY:800},coupons:{SAVE:10}}
 const d=store.validate(req,b)
 assert.equal(quote(d,b,rules).shipping,0)
 const r=quote(d,{coupon:'SAVE'},rules);assert.equal(r.total,4710);assert.equal(r.includedTax,349)
 assert.throws(()=>quote(d,{coupons:['A','B']},rules))
 assert.throws(()=>quote(d,b,{quoteOnly:['B100']}))
 d.customer.address='P.O. Box 33';assert.throws(()=>quote(d,b,{noPOBox:true}))
})
test('Free checkout never contacts gateway',async()=>{
 process.env.RULES_US='{"coupons":{"FREE":100}}'
 const {id}=await tx(q=>pay.create(q,req,{...sample(),coupon:'FREE',total:0},()=>assert.fail()))
 const o=await get(id);assert.equal(o.cents,0);assert.equal(o.method,'free');assert.equal(o.status,'paid');await tx(q=>ops.transition(q,o,'shipped','TEST 001','manager'));assert.equal((await get(id)).stage,'shipped')
})
test('Provider adapter contracts and Stripe cancellation',async()=>{
 const saved=provider.stripe,pp=provider.paypal
 try{
 provider.stripe=()=>({refunds:{create:async b=>({...b,id:'r',status:'succeeded',currency:'usd'})},checkout:{sessions:{expire:async id=>({status:'expired',id})}}})
 const {id}=await create();const o=await get(id)
 await tx(q=>cancel(q,o,'owner'));assert.equal((await get(id)).stage,'cancelled')
 assert.equal((await submit({...o,payment_id:'pi'},{id:'test',cents:50})).state,'completed')
 Object.assign(process.env,{PAYPAL_CLIENT_ID:'mock',PAYPAL_CLIENT_SECRET:'mock',PAYPAL_WEBHOOK_ID:'mock'})
 provider.paypal=async()=>async(path,data)=>({id:'r2',status:'COMPLETED',amount:data.amount})
 assert.equal((await submit({...o,method:'paypal',payment_id:'cap'},{id:'test',cents:50})).state,'completed')
 }finally{provider.stripe=saved;provider.paypal=pp}
})

test('Two checkout requests for one unit leave one hold and no negative stock',async()=>{
 await db.query("UPDATE bt_inventory SET available=1 WHERE mode='test' AND sku='B100' AND market='US'")
 const results=await Promise.allSettled([create(),create()])
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
 assert.match(results.find(r=>r.status==='rejected').reason.message,/Out of stock/)
 assert.equal(await available(),0)
})
