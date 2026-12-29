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
async function test(file,hash=''){
 const {window:w}=new JSDOM(read(file),{url:url+'/'+file+hash,runScripts:'outside-only',pretendToBeVisual:true})
 try{
 const d=w.document
 let calls=0,cookie=''
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 w.HTMLDialogElement.prototype.close=function(){this.open=false}
 w.ResizeObserver=class{observe(){}};w.matchMedia=()=>({matches:false,addEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.localStorage.setItem('baytak-market','US')
 w.sessionStorage.setItem('bt-access-'+id,'sample')
 w.fetch=async(path,options={})=>{
  calls++
  if(path==='/api/payment')return {ok:true,json:async()=>({market:'US',mode:'test',method:'card',currency:'USD',cents:4900,status:calls===1?'pending':'paid'})}
  const u=new URL(path,url),api=require('..'+u.pathname)
  const res={code:200,setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},status(n){this.code=n;return this},json(data){this.data=data}}
  await api({method:options.method||'GET',headers:{cookie,origin:url,'content-type':'application/json',authorization:options.headers?.Authorization,'x-vercel-ip-country':'US'},body:JSON.parse(options.body||'{}'),query:Object.fromEntries(u.searchParams)},res)
  return {ok:res.code===200,json:async()=>res.data}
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
 }else if(file==='index.html'){
  await until(()=>d.querySelector('main').textContent.includes('QA headphones'))
  assert.ok(d.querySelector('main img[src*="api/image"]'))
 }else {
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
 await test('payment.html','?order='+id)
}
main().catch(e=>{console.error(String(e).slice(0,350),e.stack?.split('\n').slice(-4));process.exitCode=1}).finally(()=>db.close())
