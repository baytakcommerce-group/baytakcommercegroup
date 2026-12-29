const {test,before,after}=require('node:test'),assert=require('node:assert/strict')
const fs=require('fs'),{PGlite}=require('@electric-sql/pglite')
const db=new PGlite(),panel=require('../api/_lib/panel'),store=require('../api/_lib/store')
const owner={name:'main',role:'owner'}
const run=(section,op,args={},user=owner)=>db.transaction(q=>panel.run(q,{section,op,...args},user,'test'))
const save=(section,data,key,revision=-1)=>run(section,'save',{key,revision,data})
before(async()=>{
 Object.assign(process.env,{PAY_MODE:'test',VERCEL:'1',RULES_US:'{}',RULES_GB:'{}'})
 for(const f of ['tests/setup.sql','ops/upgrade.sql','ops/test-only.sql','ops/workspace.sql','ops/workspace.sql'])await db.exec(fs.readFileSync(f,'utf8'))
})
after(()=>db.close())
test('Existing catalogue loads with editable product metadata',async()=>{
 const list=await run('products','list')
 assert.equal(list.length,97)
 for(const r of list)panel.validate('products',r.data)
 const stats=await run(null,'overview')
 assert.equal(stats.names.length,97)
 assert.equal(stats.stock.length,2)
})
test('Price and stock overlay, stale changes and archival',async()=>{
 const data={name:'Desk',category:'Electronics',usd:'39.99',image:'mark.svg'}
 await save('products',data,'QA400')
 assert.equal((await db.query("select available from bt_inventory where sku='QA400'")).rows[0].available,0)
 await assert.rejects(save('products',data,'QA400'))
 const r=await panel.snapshot(db,'test')
 assert.equal(r.prices.US.QA400,39.99);assert.equal(r.prices.GB.QA400,undefined)
 assert.equal((await panel.snapshot(db,'live')).prices.US.QA400,undefined)
 await run('products','remove',{key:'QA400',revision:1})
 assert.equal((await panel.snapshot(db,'test')).prices.US.QA400,undefined)
 await run('products','restore',{key:'QA400',revision:2})
 assert.equal((await panel.snapshot(db,'test')).prices.US.QA400,39.99)
})
test('Admin price change reaches market, quote and checkout',async()=>{
 const r=(await run('products','list')).find(x=>x.id==='B100')
 await save('products',{...r.data,usd:'55.50'},r.id,r.revision)
 await save('coupons',{name:'DEMO10',market:'US',percent:'10',enabled:true})
 await save('settings',{market:'US',shipping:'2.00',freeAt:'50',enabled:true})
 const headers={'x-vercel-ip-country':'US','content-type':'application/json'}
 const body={market:'US',destination:'US',state:'NY',postal:'10001',items:[{id:'B100',qty:1}],method:'card',cents:5550,total:5195,coupon:'DEMO10',attempt:crypto.randomUUID(),customer:{name:'Test',city:'NY',state:'NY',address:'1 Test',zip:'10001',email:'qa@example.com'}}
 const pricing=await db.transaction(q=>panel.snapshot(q,'test',true,true))
 const req={headers,pricing}
 assert.throws(()=>store.validate(req,{...body,cents:4900}))
 assert.equal(require('../api/_lib/quote').calculate(req,body).cents,5195)
 Object.assign(process.env,{PAY_DATABASE_URL:'offline',US_PRICING:'inclusive',PAY_ORIGIN:'https://example.com',STRIPE_SECRET_KEY:'sk_test_dummy',STRIPE_WEBHOOK_SECRET:'whsec_dummy'})
 const {id}=await db.transaction(q=>require('../api/_lib/payments').create(q,req,body,async o=>({external:o.id,url:'https://checkout.stripe.com/test'})))
 assert.equal((await db.query('select cents from baytak_orders where id=$1',[id])).rows[0].cents,5195)
})
test('Single owner and public filtering',async()=>{
 const user={role:'support',name:'helper'}
 await assert.rejects(run('settings','list',{},user))
 await assert.rejects(run('products','save',{},user))
 await assert.rejects(run('staff','list'))
 await save('faq',{name:'Private draft',description:'unpublished',published:false})
 await save('pages',{name:'Returns',description:'Sample page',published:true})
 await save('contact',{name:'QA',email:'secret@example.com',message:'Test',status:'Open'})
 const snap=JSON.stringify(await panel.snapshot(db,'test'))
 assert.doesNotMatch(snap,/DEMO10|secret@example|unpublished|helper/)
 assert.match(snap,/Sample page/)
})


test('Country listing controls catalog and checkout without erasing prices or inventory',async()=>{
 const list=()=>run('products','list')
 const legacy=await list()
 assert.equal(legacy.find(x=>x.id==='B100').data.listing,'US')
 assert.equal(legacy.find(x=>x.id==='B108').data.listing,'GB')
 const data={name:'Bag',category:'Electronics',usd:'22',gbp:'15',image:'mark.svg',listing:'both'}
 await assert.rejects(save('products',{...data,gbp:''},'QA500'))
 await assert.rejects(save('products',{...data,listing:'XX'},'QA500'))
 await assert.rejects(save('products',{...data,category:'Missing category'},'QA500'))
 await save('products',data,'QA500')
 await db.query("UPDATE bt_inventory SET available=3 WHERE sku='QA500' AND market='US'")
 for(const [n,listing] of ['both','GB','US','both'].entries()){
  if(n)await save('products',{...data,listing},'QA500',n)
  const item=(await list()).find(x=>x.id==='QA500')
  assert.equal(item.data.listing,listing)
  assert.equal(item.data.usd,'22')
  assert.equal(item.data.gbp,'15')
  for(const checkout of [true,false]){
   const {prices}=await panel.snapshot(db,'test',checkout)
   assert.equal(prices.US.QA500,listing==='GB'?undefined:22)
   assert.equal(prices.GB.QA500,listing==='US'?undefined:15)
  }
 }
 assert.deepEqual((await db.query("SELECT available FROM bt_inventory WHERE sku='QA500' ORDER BY market")).rows,[{available:0},{available:3}])
})
test('Owner trash requires confirmation, restores base SKU and preserves stock',async()=>{
 const key='B101'
 const args={key,revision:0}
 const stock=async()=> (await db.query("select available from bt_inventory where sku='B101'")).rows
 const before=await stock()
 await assert.rejects(run('products','trash',args))
 await run('products','trash',{...args,confirmed:true})
 assert.equal((await panel.snapshot(db,'test',true)).prices.US[key],undefined)
 const archived=(await run(null,'archive')).find(r=>r.id===key)
 assert.equal(archived.trashed,'true')
 await run('products','restore',{key,revision:archived.revision})
 assert.ok((await panel.snapshot(db,'test')).prices.US[key])
 assert.deepEqual(await stock(),before)
 assert.equal((await run(null,'history'))[0].operation,'restore')
})
test('Live listings require an enabled market and explicit publication',async()=>{
 const write=(section,key,data,revision=-1)=>db.transaction(q=>panel.run(q,{op:'save',section,key,data,revision},owner,'live'))
 await write('settings','US',{market:'US',shipping:'0',enabled:true})
 assert.equal((await panel.snapshot(db,'live')).items.length,0)
 const data={category:'Electronics',name:'Live sample',usd:'12.49',image:'mark.svg',featured:true,visible:false}
 await write('products','QA678',data)
 assert.deepEqual((await panel.snapshot(db,'live',true)).prices.US,{})
 await write('products','QA678',{...data,visible:true},1)
 assert.deepEqual((await panel.snapshot(db,'live',true)).prices.US,{QA678:12.49})
 assert.equal((await panel.snapshot(db,'live')).items[0].featured,true)
})
test('Customer submissions are opt-in, deduplicated and moderated',async()=>{
 const send=b=>db.transaction(q=>require('../api/inbox').submit(q,'test',b))
 const b={market:'GB',inbox:'newsletter',email:'test@example.org',consent:true}
 await assert.rejects(send(b))
 const existing=(await run('settings','list')).find(x=>x.id==='GB')
 await save('settings',{market:'GB',shipping:'0',enabled:true,subscribe:true,feedback:true},'GB',existing?.revision??-1)
 await assert.rejects(send({...b,consent:false}))
 await send(b);await send(b)
 assert.equal((await run('newsletter','list')).filter(x=>x.data.email===b.email).length,1)
 await send({...b,inbox:'reviews',sku:'B108',name:'Buyer',rating:'5',message:'Nice',published:true})
 const review=(await run('reviews','list')).find(x=>x.data.message==='Nice')
 assert.equal(review.data.published,false)
 assert.equal(review.data.market,'GB')
 assert.equal(review.productName,'Midnight Smartwatch')
 await assert.rejects(save('reviews',{...review.data,rating:'1',published:true},review.id,review.revision))
 await assert.rejects(send({...b,inbox:'reviews',sku:'B108',name:'Buyer',rating:'6',message:'Invalid'}))
 const s=JSON.stringify(await panel.snapshot(db,'test'))
 assert.ok(!s.includes(b.email)&&!s.includes('"Nice"'))
})
test('Production refuses test mode and missing launch approval',()=>{
 const allowed=require('../api/_lib/public-mode')
 const original=process.env
 try{
  process.env={VERCEL_ENV:'production'}
  assert.equal(allowed('test'),false);assert.equal(allowed('live'),false)
  Object.assign(process.env,{BAYTAK_MANUAL_APPROVED:'yes',PAY_LIVE_CONFIRM:'PRICES_STOCK_AND_SHIPPING_VERIFIED'})
  assert.equal(allowed('live'),true)
  process.env.BAYTAK_TEST_COUNTRY='US';assert.equal(allowed('live'),false)
 }finally{process.env=original}
})



test('Product page and sitemap reflect current published items only',async()=>{
 const old=store.db,origin=process.env.PAY_ORIGIN
 try{
  store.db=()=>db;process.env.PAY_ORIGIN='https://example.org'
  const get=async sku=>{
   const res={setHeader(){},status(s){this.code=s;return this},end(body){this.body=body}}
   await require('../api/seo')({method:'GET',query:{sku}},res)
   return res
  }
  assert.equal((await get('QA400')).code,200)
  assert.match((await get()).body,/QA400.html/)
  await run('products','trash',{key:'QA400',revision:3,confirmed:true})
  assert.equal((await get('QA400')).code,404)
  assert.doesNotMatch((await get()).body,/QA400.html/)
 }finally{store.db=old;if(origin)process.env.PAY_ORIGIN=origin;else delete process.env.PAY_ORIGIN}
})

test('Market POST preserves Node headers, including for the US delivery handoff',async()=>{
 const handler=require('../api/market'),old=store.db
 const request=new (require('node:http').IncomingMessage)(null)
 const res={setHeader(){},status(n){this.code=n;return this},json(data){this.data=data}}
 try{
  store.db=()=>db
  request.headers={'x-vercel-ip-country':'US','content-type':'application/json'}
  request.method='GET'
  await handler(request,res)
  assert.equal(res.data.country,'US')
  request.method='POST'
  request.body={market:'US',destination:'US',postal:'10001',state:'NY',items:[{id:'B101',qty:1}],cents:3900}
  await handler(request,res)
  assert.equal(res.code,200)
  assert.equal(res.data.country,'US')
  assert.equal(res.data.cents,3900)
  request.body.cents=1
  await handler(request,res)
  assert.equal(res.code,409)
  request.headers['x-vercel-ip-country']='GB'
  await handler(request,res)
  assert.equal(res.code,403)
  assert.equal(res.data.error,'location')
 }finally{store.db=old;request.destroy()}
})
