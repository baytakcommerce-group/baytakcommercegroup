'use strict'
;(()=>{
const $=s=>document.querySelector(s),page=$('#page')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='bt-checkout',params=new URLSearchParams(location.search)
const names={free:'No payment required',card:'Debit or credit card',paypal:'PayPal',stripe:'Stripe Checkout'}
const logos={card:'<svg viewBox="0 0 32 26" aria-hidden="true"><rect x="2" y="3" width="28" height="20" rx="4"/><path d="M2 9h28M7 17h5"/></svg>',paypal:'Pay<b>Pal</b>',stripe:'stripe'}
const details={card:'Enter your card on a Stripe-hosted page.',paypal:'Sign in to PayPal to approve your purchase.',stripe:'Use Link for saved details when available, or pay by card.'}
let draft
try{draft=JSON.parse(sessionStorage.getItem(key))}catch{}
const format=(r,n)=>new Intl.NumberFormat(r.locale,{style:'currency',currency:r.currency}).format(n/100)
async function api(data){
 const r=await fetch('/api/payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(24000)})
 const body=await r.json()
 if(!r.ok){
  const message=body.error||'Service unavailable.'
  const stage=/^[a-z]{3,16}$/.test(body.stage||'')?body.stage:'request'
  throw Object.assign(Error(message),{stage,status:r.status})
 }
 return body
}
function result(title,text,action=''){
 page.innerHTML='<div class="box result" role="status"><h1>'+esc(title)+'</h1><p>'+esc(text)+'</p>'+action+'<a class="primary" href="./#cart">Return to store</a></div>'
}
function status(id){
 if(!/^BT-[0-9a-f]{28}$/.test(id))return result('Invalid reference','Return to your store to review your order.')
 const cancelled=params.has('cancel')
 const start=Date.now()
 let busy=false,done=false,timer
 const elapsed=()=>Date.now()-start
 const delay=()=>elapsed()<30000?3500:elapsed()<120000?8000:20000
 const modal=document.createElement('dialog')
 modal.className='receipt-modal'
 modal.setAttribute('aria-labelledby','receipt-title')
 page.innerHTML=''
 page.append(modal)
 modal.innerHTML=`<section class="receipt" data-state="waiting">
  <button class="dismiss" type="button" aria-label="Close popup" title="Close popup">×</button>
  <div class="seal" aria-hidden="true">
   <svg viewBox="0 0 32 32"><g class="lock"><rect x="7" y="14" width="18" height="14" rx="4"/><path d="M11 14V9a5 5 0 0 1 10 0v5M16 20v2"/></g><path class="tick" d="m6 17 7 7 14-16"/><path class="notice" d="M16 7v11m0 6v.2"/></svg>
  </div>
  <div role="status" aria-live="polite" aria-atomic="true">
   <h1 id="receipt-title" tabindex="-1" autofocus>Checking your payment</h1>
   <p id="receipt-note">Please keep this page open. You only need to pay once.</p>
  </div>
  <div class="receipt-info">
   <div id="receipt-total" hidden></div>
   <span>Order reference</span><strong>${esc(id)}</strong>
  </div>
  <button id="check" disabled>Checking…</button>
  <a id="resume" href="payment.html" hidden>Resume checkout</a>
  <a class="back-store" href="./#cart">Return to store</a>
 </section>`
 const panel=$('.receipt'),titleNode=$('#receipt-title'),note=$('#receipt-note'),btn=$('#check')
 function inline(){
  $('.dismiss').hidden=true
  page.replaceChildren(panel)
  titleNode.focus()
 }
 if(typeof modal.showModal==='function'){
  modal.onclose=inline
  $('.dismiss').onclick=()=>modal.close()
  modal.showModal()
 }else inline()
 function display(state,title,message){
  panel.dataset.state=state
  if(titleNode.textContent!==title)titleNode.textContent=title
  if(note.textContent!==message)note.textContent=message
 }
 function finish(state,title,message){
  done=true
  clearTimeout(timer)
  document.removeEventListener('visibilitychange',wake)
  window.removeEventListener('online',wake)
  display(state,title,message)
  btn.hidden=true
  $('#resume').hidden=true
  $('.back-store').classList.add('primary')
  titleNode.focus()
 }
 function wake(){
  if(!document.hidden&&!cancelled&&!done)check()
 }
 function waiting(error){
  const auto=!cancelled&&elapsed()<600000
  if(cancelled)display('notice','Checkout interrupted','Check your payment provider before resuming.')
  else if(!auto)display('notice','Confirmation still pending','Automatic checks have paused. Check the status or contact Baytak before paying again.')
  else if(error)display('waiting','Confirmation unavailable','We’ll try again automatically. Please don’t pay again.')
  else display('waiting','Checking your payment',elapsed()<30000?
   'This page updates automatically. Please don’t pay again.':
   'Confirmation is taking a little longer. We’re still checking. Please don’t pay again.')
  btn.disabled=false
  btn.textContent='Check status'
  $('#resume').hidden=!(cancelled&&!error&&draft?.id===id)
  if(auto&&!document.hidden)timer=setTimeout(wake,delay())
 }
 btn.onclick=check
 async function check(){
  if(done||busy)return
  clearTimeout(timer)
  busy=true
  const button=$('#check')
  if(button){button.disabled=true;button.textContent='Checking…'}
  try{
    const info=await api({action:'status',id,attempt:sessionStorage.getItem('bt-access-'+id)||(draft?.id===id?draft.attempt:'')})
    const r=BaytakMarkets[info.market]
    const total=$('#receipt-total')
    total.hidden=false
    total.textContent=format(r,info.cents)+' '+info.currency+' · '+names[info.method]
    if(info.status==='paid'){
     if(info.refunded>0)return finish('notice',info.refunded===info.cents?'Payment refunded':'Partial refund',format(r,info.refunded)+' refunded.')
     if(info.stage==='review')return finish('notice','Payment received','We are reviewing availability. Please contact Baytak before paying again.')
     if(draft?.id===id){
      try{
       if(draft.cart){
        const ck='baytak-'+info.market+'-cart',cart=JSON.parse(localStorage.getItem(ck))
        if(cart&&Object.keys(cart).length===draft.items.length&&draft.items.every(x=>cart[x.id]===x.qty))localStorage.removeItem(ck)
       }
       sessionStorage.removeItem(key)
      }catch{}
     }
     return finish('paid',info.mode==='test'?'Checkout complete':'Payment confirmed',
      info.mode==='test'?'No money was taken. Nothing will be shipped.':'Thank you for your order. Keep your reference for your records.')
    }
   if(info.status==='expired'){
    try{if(draft?.id===id)sessionStorage.removeItem(key)}catch{}
    return finish('notice',info.stage==='cancelled'?'Order cancelled':'Payment expired','Start again from your cart.')
   }
   waiting(false)
  }catch{
   waiting(true)
  }finally{busy=false}
 }
 document.addEventListener('visibilitychange',wake)
 window.addEventListener('online',wake)
 return check()
}
async function checkout(){
 if(params.has('order'))return status(params.get('order'))
 if(!draft||Date.now()-draft.created>1800000||!['US','GB'].includes(draft.market)||localStorage.getItem('baytak-market')!==draft.market)return result('Review your cart','Enter your delivery details to start a new payment.')
 await loadWorkspace()
 const r=BaytakMarkets[draft.market],d=draft.customer
 const payload={market:r.code,destination:r.code,items:draft.items,cents:draft.cents,postal:d.zip,state:d.state||''}
 const verified=await marketRequest(payload)
 if(verified.error||verified.country!==r.code||verified.cents!==draft.cents||verified.recipient!==r.email)return result('Checkout unavailable','Please check your location, delivery details and current item prices.')
 const list=draft.items.map(x=>({product:products.find(p=>p.id===x.id),qty:x.qty}))
 if(list.some(x=>!x.product))return result('Cart changed','Please review your cart before checking out.')
 const fmt=n=>format(r,n)
 const options=await api({action:'options',market:r.code}).catch(()=>({methods:{}}))
 const methods=options.methods,active=Object.keys(names).filter(k=>methods[k])
 const online=active.length>0
 const back=/^#checkout(\/[a-zA-Z0-9_-]+\/\d+)?$/.test(draft.back)?draft.back:'#cart'
 const quote=orderRequest(list,d,verified,r)
 const note=quote.body.replace('I would like to order the following products.','Please send me a final quote for these products, including shipping and applicable taxes.')
 const short=encodeURIComponent(note).length>1650
 const message=encodeURIComponent(short?'Hello Baytak, please send me a quote for the following order.':note)
 const rows=list.map(({product:p,qty})=>'<div class="item"><img alt="" src="'+esc(p.image)+'"><span>'+esc(p.name)+'<small>Qty '+qty+' · '+esc(p.id)+'</small></span><b>'+fmt(Math.round(r.prices[p.id]*100)*qty)+'</b></div>').join('')
 const choices=['card','paypal','stripe'].map(k=>'<label class="method"><input type="radio" name="method" value="'+k+'" '+(methods[k]?'':'disabled ')+(k===(draft.method||active[0])?'checked':'')+'><span class="logo '+k+'" aria-hidden="true">'+logos[k]+'</span><span><strong>'+names[k]+'</strong><small>'+details[k]+'</small>'+(!methods[k]?'<em>Currently unavailable</em>':'')+'</span></label>').join('')
 page.innerHTML=`<div class="step"><a href="./#cart">Cart</a><i></i><a href="./${back}">Delivery</a><i></i><b>Payment</b></div>
 <h1>Review and pay</h1>
 ${online&&options.mode==='test'?'<div class="test">Use sample details only. No money will be taken and nothing will be shipped.</div>':''}
 <div class="layout"><div>
 <section class="box"><div class="flex"><h2>Deliver to</h2><a href="./${back}">Edit</a></div>
 <p><strong>${esc(d.name)}</strong> · ${esc(d.email)}<br>${[d.address,d.unit,d.city,d.state,d.zip,r.name].filter(Boolean).map(esc).join(', ')}</p></section>
 <section class="box"><h2>Payment method</h2>${choices}
 <p class="note">${online?'Baytak will redirect you to the provider. We never ask for your PIN or card number here.':'Online payment is currently unavailable. Request a quote below to confirm the full price before paying.'}</p></section>
 </div><div><section class="box"><div class="flex"><h2>Order summary</h2><strong>${r.label} · ${r.currency}</strong></div>${rows}<hr>
 <div class="row">Items <b>${fmt(draft.cents)}</b></div>
 <div class="row">Shipping &amp; applicable tax <b>${online?'Included':'To confirm'}</b></div>
 <div class="row total">${online?'Total':'Subtotal'} <b>${fmt(draft.cents)} ${r.currency}</b></div>
 ${online?'<button id="pay"></button><p role="alert" id="error"></p>':''}</section>
 <details class="box" ${online?'':'open'}><summary>Request a final quote</summary>
 <p>Review your address and order, then press Send in your app. This does not take payment or confirm an order.</p>
 <textarea aria-label="Quote details" readonly>${esc(note)}</textarea>
 ${short?'<p>Copy these details and paste them into your message before sending.</p><button id="copy">Copy details</button>':''}
 <div class="links"><a href="https://wa.me/${r.tel.slice(1)}?text=${message}" target="_blank" rel="noreferrer">WhatsApp</a><a href="mailto:${r.email}?subject=Baytak%20${r.label}%20quote&body=${message}">Email</a></div></details>
 </div></div>`
 if($('#copy'))$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(note);$('#copy').textContent='Copied'}catch{$('textarea').select()}}
 if(!online)return
 const button=$('#pay')
 const summary=document.createElement('div')
 summary.innerHTML='<label for="promo">Discount code (optional)</label><div class="row"><input id="promo" maxlength="32" autocomplete="off"><button id="apply">Apply</button></div><p id="fees"></p>'
 button.before(summary)
 let challenge='',widget,busy=false
 if(options.siteKey){
  const slot=document.createElement('div')
  button.before(slot)
  const script=document.createElement('script')
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  const expired=()=>{challenge='';update()}
  script.onerror=()=>{expired();$('#error').textContent='Verification unavailable. Reload the page to try again.'}
  script.onload=()=>{
   widget=window.turnstile.render(slot,{sitekey:options.siteKey,action:'checkout',size:'flexible',
    callback:value=>{challenge=value;update()},'expired-callback':expired,'error-callback':script.onerror})
  }
  document.head.append(script)
 }
 let priced=false,price
 const promo=$('#promo')
 promo.value=draft.coupon||''
 promo.disabled=!!draft.id
 $('#apply').disabled=!!draft.id
 async function reprice(){
  priced=false;button.disabled=true;$('#apply').disabled=true;promo.disabled=true
  $('#error').textContent=''
  try{
   const coupon=promo.value.toUpperCase().trim()
   price=await api({...payload,action:'quote',coupon,customer:d})
   $('#fees').textContent='Discount '+fmt(price.discount)+' · Shipping '+fmt(price.shipping)+(price.includedTax?' · Tax included '+fmt(price.includedTax):'')
   $('.total b').textContent=fmt(price.total)+' '+r.currency
   draft.coupon=coupon;priced=true
  }catch{$('#error').textContent='Unable to confirm pricing. Check the code and address or request a quote.'}
  promo.disabled=!!draft.id;$('#apply').disabled=!!draft.id;update()
 }
 promo.oninput=()=>{priced=false;button.disabled=true;button.textContent='Apply code to update total'}
 $('#apply').onclick=reprice
 function update(){
  const choice=$('input:checked:not(:disabled)')
  button.disabled=busy||!choice||!priced||!!(options.siteKey&&!challenge)
  button.textContent=priced&&price.total===0?'Place order':choice?'Continue to '+(choice.value==='card'?'card payment':names[choice.value])+' →':'Choose a payment method'
 }
 if(draft.id)document.querySelectorAll('input[type=radio]').forEach(x=>{if(x.value!==draft.method)x.disabled=true})
 document.querySelectorAll('input[type=radio]').forEach(x=>x.onchange=update)
 await reprice()
 button.onclick=async()=>{
  if(busy||!priced||options.siteKey&&!challenge)return
  busy=true;$('#error').textContent=''
  promo.disabled=true;$('#apply').disabled=true
  const method=$('input:checked').value
  button.disabled=true;button.textContent='Opening secure checkout…'
  try{
   const result=await api({...payload,action:'create',challenge,coupon:draft.coupon,total:price.total,method,attempt:draft.attempt,customer:d})
   if(!/^BT-[a-f0-9]{28}$/.test(result.id))throw Error('Invalid reference.')
   sessionStorage.setItem('bt-access-'+result.id,draft.attempt)
   draft.id=result.id;draft.method=method;sessionStorage.setItem(key,JSON.stringify(draft))
   if(!result.url)return location.replace('payment.html?order='+result.id)
   const url=new URL(result.url)
   if(!['https://checkout.stripe.com','https://www.paypal.com','https://www.sandbox.paypal.com'].includes(url.origin))throw Error('Unable to open checkout.')
   location.assign(url.href)
  }catch(e){
   busy=false
   if(options.siteKey){challenge='';window.turnstile?.reset(widget)}
   promo.disabled=!!draft.id;$('#apply').disabled=!!draft.id
   const message=e.status?e.message:'Could not start payment. Check for an existing checkout or contact Baytak before retrying.'
   $('#error').textContent=message+(options.mode==='test'?' ('+(e.stage||'browser')+' '+(e.status||'connection')+')':'')
   update()
  }
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
checkout().catch(()=>result('Please review your order','We could not verify your checkout. Return to the cart and try again.'))
})()
