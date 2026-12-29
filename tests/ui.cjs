// Offline integration test. jsdom is optional and runs outside the Vercel build.
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict')
const {PGlite}=require('@electric-sql/pglite'),db=new PGlite()
const store=require('../api/_lib/store')
const read=f=>fs.readFileSync('store-build/'+f,'utf8')
const id='BT-'+'a'.repeat(28),url='https://example.org',token='a'.repeat(64)
Object.assign(process.env,{PAY_MODE:'test',PAY_ORIGIN:url,BAYTAK_STAFF:JSON.stringify([{role:'owner',name:'owner',hash:store.hash(token)}]),VERCEL:'1'})
store.db=()=>db; store.transaction=f=>db.transaction(f)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const until=async cond=>{for(let i=0;i<160;i++){if(cond())return;await sleep(25)}throw Error('UI timeout: '+cond)}
let handoff
async function test(file,hash=''){
 const {window:w}=new JSDOM(read(file),{url:url+'/'+file+hash,runScripts:'outside-only',pretendToBeVisual:true})
 try{
 const d=w.document
 let poll
 const interval=w.setInterval.bind(w)
 w.setInterval=(fn,ms,...args)=>ms===20000?(poll=fn):interval(fn,ms,...args)
 let calls=0,cookie=''
 if(file==='payment.html'&&!hash)w.sessionStorage.setItem('bt-checkout',handoff)
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 w.HTMLDialogElement.prototype.close=function(){this.open=false}
 w.ResizeObserver=class{observe(){}};w.matchMedia=()=>({matches:false,addEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.localStorage.setItem('baytak-market','US')
 w.sessionStorage.setItem('bt-access-'+id,'sample')
 w.fetch=async(path,options={})=>{
  calls++
  if(path==='/api/payment'&&hash)return {ok:true,json:async()=>({market:'US',mode:'test',method:'card',currency:'USD',cents:4900,status:calls===1?'pending':'paid'})}
  const u=new URL(path,url),api=require('..'+u.pathname)
  const res={code:200,setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},status(n){this.code=n;return this},json(data){this.data=data}}
  await api({method:options.method||'GET',headers:{cookie,origin:url,'content-type':'application/json',authorization:options.headers?.Authorization,'x-vercel-ip-country':'US'},body:JSON.parse(options.body||'{}'),query:Object.fromEntries(u.searchParams)},res)
  return {ok:res.code===200,status:res.code,json:async()=>res.data}
 }
 w.eval([...d.querySelectorAll('script[src]')].map(s=>read(new URL(s.src).pathname.slice(1))).join('\n;'))
 if(file==='admin/index.html'){
  d.querySelector('#token').value=token
  d.querySelector('#login').dispatchEvent(new w.Event('submit',{cancelable:true}))
  const ready=()=>d.querySelector('#msg').textContent!=='Working…'
  await until(ready)
  assert.match(d.body.textContent,/245 units/)
  assert.doesNotMatch(d.body.textContent,/\b(test|preview|sandbox)\b/i)
  const buttons=()=>[...d.querySelectorAll('nav button')]
  const labels=buttons().map(b=>b.textContent)
  assert.equal(labels.length,30);assert.equal(labels.some(b=>b.includes('Staff')),false)
  for(const text of labels){
   buttons().find(b=>b.textContent===text).click();await until(ready)
   assert.equal(d.querySelector('#msg').textContent,'',text)
   assert.equal(d.querySelector('#title').textContent,text)
  }
  buttons().find(b=>b.textContent==='Products').click();await until(ready)
  assert.equal(d.querySelectorAll('tbody tr').length,97)
  const trash=d.querySelector('tbody .delete-media')
  assert.equal(trash.textContent,'Delete')
  w.confirm=()=>false;trash.click()
  assert.equal(d.querySelectorAll('tbody tr').length,97)
  w.confirm=()=>true;trash.click();await until(ready)
  assert.equal(d.querySelectorAll('tbody tr').length,96)
  buttons().find(b=>b.textContent==='Archive & trash').click();await until(ready)
  assert.match(d.querySelector('tbody').textContent,/Trash/)
  d.querySelector('tbody button').click();await until(ready)
  buttons().find(b=>b.textContent==='Products').click();await until(ready)
  assert.equal(d.querySelectorAll('tbody tr').length,97)
  d.querySelector('#controls .active').click()
  const combo=k=>d.querySelector('#editor select[name="'+k+'"]')
  assert.equal(combo('category').value,'')
  assert.equal(combo('listing').value,'')
  assert.ok(combo('listing').required)
  d.querySelector('#editor').close()
  const tr=[...d.querySelectorAll('tbody tr')].find(x=>x.textContent.includes('B100'))
  tr.querySelector('button').click()
  assert.equal(combo('category').value,'Electronics')
  assert.equal(combo('listing').value,'US')
  const usd=d.querySelector('input[name=usd]'),gbp=d.querySelector('input[name=gbp]')
  assert.ok(usd.required&&gbp.disabled)
  for(const v of ['GB','both','US']){
   combo('listing').value=v
   combo('listing').dispatchEvent(new w.Event('change'))
   assert.equal(usd.required,v!=='GB')
   assert.equal(gbp.required,v!=='US')
   assert.equal(usd.parentElement.hidden,v==='GB')
   assert.equal(gbp.parentElement.hidden,v==='US')
  }
  assert.equal(usd.value,'49')
  const inputs=d.querySelectorAll('dialog input')
  inputs[1].value='QA headphones'
  const preview=d.querySelector('.media-strip img')
  assert.ok(preview.src.endsWith('/assets/750-0.jpg'))
  const file=d.querySelector('dialog input[type=file]')
  Object.defineProperty(file,'files',{value:[new w.File([fs.readFileSync('assets/750-0.jpg')],'sample.jpg',{type:'image/jpeg'})]})
  file.dispatchEvent(new w.Event('change'))
  await until(()=>d.querySelector('.media-strip img')?.src.includes('/api/image?id='))
  assert.ok([...inputs].some(el=>el.value.startsWith('api/image?id=')))
  d.querySelector('.media-actions button:last-child').click()
  await until(()=>d.querySelector('.media-picker div button'))
  d.querySelector('.media-picker div button').click()
  d.querySelector('dialog form').dispatchEvent(new w.Event('submit',{cancelable:true}))
  await until(()=>ready()&&d.querySelector('tbody').textContent.includes('QA headphones'))
  buttons().find(b=>b.textContent==='Media Library').click();await until(ready)
  const del=d.querySelector('.delete-media')
  assert.equal(del.textContent,'Delete')
  const before=calls
  w.confirm=()=>false;del.click();assert.equal(calls,before)
  w.confirm=()=>true;del.click();await until(ready)
  assert.match(d.querySelector('#msg').textContent,/product B100/)
  assert.ok(d.querySelector('.delete-media'))
  buttons().find(b=>b.textContent==='Store Settings').click();await until(ready)
  let form
  for(const market of ['GB','US']){
   d.querySelector('#controls .active').click()
   form=d.querySelector('#editor form')
   const draft=[...form.querySelectorAll('button')].find(b=>b.textContent==='Fill warehouse draft')
   form.elements.market.value=market;draft.click()
   assert.equal(form.elements.shipping.value,market==='US'?'4.99':'3.99')
   assert.ok(form.elements.feedback.checked&&!form.elements.enabled.checked&&form.elements.market.disabled)
   if(market==='GB')d.querySelector('#editor').close()
  }
  form.elements.shipping.value='0';form.elements.freeAt.value=''
  form.elements.enabled.checked=true
  form.dispatchEvent(new w.Event('submit',{cancelable:true}))
  await until(()=>!d.querySelector('#editor').open&&ready())
  await db.transaction(q=>require('../api/inbox').submit(q,'test',{market:'US',inbox:'reviews',sku:'B100',name:'Reader',rating:'4',message:'Great sound',consent:true}))
  buttons().find(b=>b.textContent==='Reviews').click();await until(ready)
  assert.match(d.querySelector('tbody').textContent,/QA headphones.*B100.*Pending/s)
  for(const status of ['Published','Pending','Published']){
   d.querySelector('tbody button').click();await until(ready)
   assert.ok(d.querySelector('tbody').textContent.includes(status))
  }
 }else if(hash==='#checkout/B112/1'){
  await until(()=>d.querySelector('#delivery'))
  const f=d.querySelector('#delivery')
  for(const [k,v] of Object.entries({name:'John Smith',email:'john@example.org',address:'123 Test Street',city:'New York',zip:'10001',state:'NY'}))f.elements.namedItem(k).value=v
  const fetch=w.fetch
  w.fetch=async()=>({ok:false,status:503,json:async()=>({error:'Pricing unavailable.'})})
  await f.onsubmit({preventDefault(){}})
  assert.ok(f.isConnected)
  assert.match(d.querySelector('#validation').textContent,/try again/)
  assert.equal(w.sessionStorage.getItem('bt-checkout'),null)
  w.fetch=fetch
  await f.onsubmit({preventDefault(){}})
  handoff=w.sessionStorage.getItem('bt-checkout')
  assert.equal(JSON.parse(handoff).cents,2900)
 }else if(file==='index.html'){
  await until(()=>d.querySelector('main').textContent.includes('QA headphones'))
  assert.ok(d.querySelector('main img[src*="api/image"]'))
  assert.match(d.querySelector('.bt-jump').textContent,/4.0 .*1 review/)
  assert.equal(d.querySelectorAll('.bt-review').length,1)
  const form=d.querySelector('form[data-inbox=reviews]')
  assert.equal(form.querySelectorAll('[name=rating]').length,5)
  form.querySelector('[value="3"]').click()
  form.elements.namedItem('name').value='Alex'
  form.elements.message.value='Good fit'
  const upload=form.querySelector('[data-attachment]')
  Object.defineProperty(upload,'files',{value:[new w.File([fs.readFileSync('assets/750-0.jpg')],'item.jpg',{type:'image/jpeg'})]})
  upload.dispatchEvent(new w.Event('change',{bubbles:true}))
  assert.equal(form.querySelector('[data-clear-photo]').hidden,false)
  form.elements.consent.checked=true
  form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}))
  await until(()=>form.textContent.includes('awaiting approval'))
  const snap=await require('../api/_lib/panel').snapshot(db,'test')
  assert.deepEqual(snap.content.filter(r=>r.section==='reviews').map(r=>r.message),['Great sound'])
  const run=b=>db.transaction(q=>require('../api/_lib/panel').run(q,b,{role:'owner',name:'owner'},'test'))
  const r=(await run({op:'list',section:'reviews'})).find(x=>x.data.message==='Good fit')
  assert.ok(r.data.hasPhoto)
  const getPhoto=async()=>{
   const res={setHeader(){},status(n){this.code=n;return this},end(data){this.data=data}}
   await require('../api/image')({method:'GET',query:{id:r.id,review:'1'}},res)
   return res
  }
  const bytes=(await run({op:'reviewPhoto',key:r.id})).bytes
  assert.equal((await getPhoto()).code,404)
  form.elements.message.value='Unsent text'
  const moderate=(published,revision)=>run({section:'reviews',op:'save',data:{...r.data,published},key:r.id,revision})
  await moderate(true,r.revision)
  await poll()
  assert.equal((await getPhoto()).data.toString('base64'),bytes)
  assert.match(d.querySelector('.bt-jump').textContent,/3.5 .*2 reviews/)
  assert.ok(d.querySelector('.bt-jump .bt-half'))
  const rendered=d.querySelector('.bt-photo')
  await poll()
  assert.equal(d.querySelector('.bt-photo'),rendered)
  rendered.click()
  assert.ok(d.querySelector('#panel img[src*="review=1"]'))
  d.querySelector('#panel').close()
  await moderate(false,r.revision+1)
  await poll()
  assert.equal((await getPhoto()).code,404)
  assert.equal(d.querySelector('.bt-photo'),null)
  assert.match(d.querySelector('.bt-jump').textContent,/4.0 .*1 review/)
  assert.equal(form.elements.message.value,'Unsent text')
 }else {
  if(!hash){
   await until(()=>d.querySelector('#fees')?.textContent.includes('Shipping'))
   assert.match(d.querySelector('.total').textContent,/29[.]00/)
   const script=d.querySelector('script[src*="challenges.cloudflare.com"]')
   assert.ok(script&&d.querySelector('#pay').disabled)
   w.turnstile={reset(){},render(slot,opts){assert.equal(opts.action,'checkout');opts.callback('simulated')}}
   script.onload()
   assert.equal(d.querySelector('#pay').disabled,false)
   const providers=require('../api/_lib/providers'),stripe=providers.stripe,fetch=global.fetch
   let created=0
   try{
    global.fetch=async()=>({ok:true,json:async()=>({success:false,'error-codes':['invalid-input-secret']})})
    await d.querySelector('#pay').onclick()
    assert.match(d.querySelector('#error').textContent,/verification 503/)
    assert.ok(d.querySelector('#pay').disabled)
    script.onload()
    global.fetch=async (endpoint,init)=>{
     assert.equal(endpoint,'https://challenges.cloudflare.com/turnstile/v0/siteverify')
     assert.equal(init.body.get('response'),'simulated')
     return {ok:true,json:async()=>({success:true,hostname:'example.org',action:'checkout'})}
    }
    providers.stripe=()=>({checkout:{sessions:{create:async (params,options)=>{
     created++
     assert.deepEqual(params.allowed_payment_method_types,['card'])
     assert.equal(Object.hasOwn(params,'payment_method_types'),false)
     assert.equal(params.line_items[0].price_data.unit_amount,2900)
     assert.equal(options.idempotencyKey,params.client_reference_id)
     return {id:'mock-ui',url:'https://checkout.stripe.com/mock'}
    }}}})
    await d.querySelector('#pay').onclick()
    assert.equal(d.querySelector('#error').textContent,'')
    assert.equal(created,1)
    assert.match(JSON.parse(w.sessionStorage.getItem('bt-checkout')).id,/^BT-/)
   }finally{providers.stripe=stripe;global.fetch=fetch}
   console.log('Delivery, challenge, server order and simulated Stripe redirect passed')
   return
  }
  await until(()=>d.body.textContent.includes('Checkout complete'))
  assert.match(d.body.textContent,/No money was taken/)
  assert.doesNotMatch(d.body.textContent,/\b(test|preview)\b/i)
 }
 console.log(file,'passed',calls)
 }finally{w.close()}
}
async function main(){
 for(const file of ['tests/setup.sql','ops/upgrade.sql','ops/test-only.sql','ops/workspace.sql'])await db.exec(fs.readFileSync(file,'utf8'))
 await test('admin/index.html')
 await test('index.html','#item/B100')
 await test('index.html','#checkout/B112/1')
 Object.assign(process.env,{PAY_DATABASE_URL:'offline',US_PRICING:'inclusive',STRIPE_SECRET_KEY:'sk_test_sample',STRIPE_WEBHOOK_SECRET:'mock',TURNSTILE_SITE_KEY:'sample',TURNSTILE_SECRET_KEY:'mock'})
 await test('payment.html')
 await test('payment.html','?order='+id)
}
main().catch(e=>{console.error(String(e).slice(0,350),e.stack?.split('\n').slice(-4));process.exitCode=1}).finally(()=>db.close())
