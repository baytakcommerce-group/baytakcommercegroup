// Shared storefront bootstrap and checkout handoff
function subtotal(list){
 return list.reduce((sum,{product,qty})=>sum+Math.round(product.price*100)*qty,0)/100
}
async function marketRequest(payload){
 if(!/^https?:$/.test(location.protocol))throw Error('offline')
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000)
 try{
 const response=await fetch('/api/market',{cache:'no-store',signal:ctrl.signal,...(payload?{
 method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})})
 const data=await response.json()
 if(response.status>=500||!data||!Object.hasOwn(data,'country')||!response.ok&&!data.error)throw Error('offline')
 return data
 }finally{clearTimeout(timer)}
}
function orderRequest(list,d,verified,region){
 const lines=verified.lines.map((line,i)=>line+'  '+list[i].product.name)
 const body=['Hello Baytak '+region.label+',','I would like to order the following products.',...lines,'Product subtotal '+region.currency+' '+(verified.cents/100).toFixed(2),'','Delivery details',d.name,d.email,d.phone,d.address,d.unit,[d.city,d.state,d.zip].filter(Boolean).join(', '),region.name,d.notes?'Notes: '+d.notes:'','Please confirm availability, final costs and the delivery date.'].join('\r\n')
 return {body,link:'mailto:'+verified.recipient+'?subject=Baytak%20'+region.label+'%20order%20request&body='+encodeURIComponent(body)}
}
let published=[],brand={}
async function loadWorkspace(){
 const r=await fetch('/api/catalog',{cache:'no-store',signal:AbortSignal.timeout(8000)})
 if(!r.ok)throw Error('Store update unavailable')
 const j=await r.json()
 const old=new Map(products.map(p=>[p.id,p]))
 products.splice(0,products.length,...j.items.map(p=>({...old.get(p.id),...p})))
 for(const k of ['US','GB'])BaytakMarkets[k].prices=j.prices[k]
 store.categories=j.categories
 published=j.content
 brand=j.design
}
async function launchBaytak(run){
 try{await loadWorkspace()}catch{document.body.classList.remove('awaiting');document.body.textContent='Store temporarily unavailable. ';const retry=document.createElement('button');retry.textContent='Try again';retry.onclick=()=>location.reload();document.body.append(retry);return}
 const chooser=document.querySelector('#countries')
 const options=chooser.querySelector('.choices')
 let current='',remembered='',detected='pending',onGeo=()=>{}
 try{remembered=localStorage.getItem('baytak-market')}catch{}
 const allowed=code=>code==='US'||code==='GB'
 const lookup=async()=>{
   detected=null
   for(let attempt=0;attempt<2;attempt++){
    try{detected=(await marketRequest()).country||null}catch{}
    if(detected)break
   }
   for(const b of options.querySelectorAll('button'))b.classList.toggle('nearby',detected===b.dataset.region)
   onGeo(detected)
 }
 options.innerHTML=Object.values(BaytakMarkets).map(r=>`<button data-region="${r.code}">
 <div class="city"><img src="${r.code}.jpg" alt=""><span>Suggested</span></div>
 <div class="choice"><div><strong>${r.name}</strong><small>English &nbsp; · &nbsp; ${r.currency} (${r.symbol})</small></div><i aria-hidden="true">→</i></div></button>`).join('')
 const close=chooser.querySelector('.dismiss')
 function open(){
 close.hidden=!current
 for(const b of options.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.region===current)
 chooser.showModal()
 }
 chooser.oncancel=e=>{if(!current)e.preventDefault()}
 close.onclick=()=>chooser.close()
 function start(code){
 current=code
 document.body.classList.remove('awaiting')
 const r=BaytakMarkets[code]
 document.documentElement.lang=r.locale
 document.querySelector('#regionLabel').textContent=r.label+' · '+r.currency+' '+r.symbol
 document.querySelector('#regionSwitch').onclick=open
 document.querySelector('#localContact').innerHTML=`<h3>Contact Baytak ${r.label}</h3><a href="mailto:${r.email}">${r.email}</a><a href="tel:${r.tel}">${r.phone}</a><p>${r.name}</p><button data-switch>Change country</button>`
 document.querySelectorAll('a[href="#budget"]').forEach(a=>a.lastChild.textContent='Under '+r.symbol+'10')
 document.querySelector('#tagline').textContent=r.code==='GB'?'Delivery across the UK':'Delivery within the USA'
 document.querySelector('#helpLink').textContent=r.code==='GB'?'Help centre':'Help center'
 const filtered=products.filter(p=>Object.hasOwn(r.prices,p.id)).map(p=>({...p,price:r.prices[p.id]}))
 if(!filtered.length){document.querySelector('main').innerHTML='<section class="wrap block"><h1>Coming soon</h1><p>This store has no published items yet.</p></section>';return}
 onGeo=run(filtered,r,open,detected)
 onGeo(detected)
 }
 options.onclick=e=>{
 const code=e.target.closest('[data-region]')?.dataset.region
 if(!allowed(code))return
 chooser.close()
 if(code===current)return
 try{localStorage.setItem('baytak-market',code)}catch{}
 if(!current)start(code)
 else{
   // Reload to discard all in-memory cart, form and navigation state for the old market.
   let stored=false
   try{stored=localStorage.getItem('baytak-market')===code}catch{}
   if(!stored){window.name='baytak-switch-'+code}
   location.hash='home'
   location.reload()
 }
 }
 if(/^baytak-switch-(US|GB)$/.test(window.name)){remembered=window.name.slice(-2);window.name=''}
 if(allowed(remembered))start(remembered);else open()
 lookup()
 window.addEventListener('pageshow',e=>{if(e.persisted)lookup()})
}
