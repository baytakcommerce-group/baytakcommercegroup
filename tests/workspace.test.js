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
