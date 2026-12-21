'use strict'
;(()=>{
const $=s=>document.querySelector(s),page=$('#page')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='bt-checkout',params=new URLSearchParams(location.search)
const names={card:'Debit or credit card',paypal:'PayPal',stripe:'Stripe Checkout'}
const logos={card:'<svg viewBox="0 0 32 26" aria-hidden="true"><rect x="2" y="3" width="28" height="20" rx="4"/><path d="M2 9h28M7 17h5"/></svg>',paypal:'Pay<b>Pal</b>',stripe:'stripe'}
const details={card:'Enter your card on a Stripe-hosted page.',paypal:'Sign in to PayPal to approve your purchase.',stripe:'Use Link for saved details when available, or pay by card.'}
let draft
try{draft=JSON.parse(sessionStorage.getItem(key))}catch{}
const format=(r,n)=>new Intl.NumberFormat(r.locale,{style:'currency',currency:r.currency}).format(n/100)
async function api(data){
 const r=await fetch('/api/payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(24000)})
 const body=await r.json()
 if(!r.ok)throw Error(body.error||'Service unavailable.')
 return body
}
function result(title,text,action=''){
 page.innerHTML='<div class="box result" role="status"><h1>'+esc(title)+'</h1><p>'+esc(text)+'</p>'+action+'<a class="primary" href="./#cart">Return to store</a></div>'
}
async function status(id,n=0){
 if(!/^BT-[0-9a-f]{28}$/.test(id))return result('Invalid reference','Return to your store to review your order.')
 try{
 const info=await api({action:'status',id})
 const r=BaytakMarkets[info.market]
 const label=(info.mode==='test'?'TEST · ':'')+format(r,info.cents)+' '+info.currency+' · '+names[info.method]+' · '+id
 if(info.status==='paid'){
  if(draft?.id===id){
   try{
    if(draft.cart){
     const ck='baytak-'+info.market+'-cart',cart=JSON.parse(localStorage.getItem(ck))
     if(cart&&Object.keys(cart).length===draft.items.length&&draft.items.every(x=>cart[x.id]===x.qty))localStorage.removeItem(ck)
    }
    sessionStorage.removeItem(key)
   }catch{}
  }
  return result(info.mode==='test'?'Test payment confirmed':'Payment confirmed',label+'. Keep this reference for your records.')
 }
 if(info.status==='expired'&&draft?.id===id)sessionStorage.removeItem(key)
 if(info.status==='expired')return result('Payment expired',label+'. Start again from your cart.')
 const cancelled=params.has('cancel')
 result(cancelled?'Checkout interrupted':'Checking payment',label+'. We have not confirmed payment. Check your provider before trying again.','<button id="check">Check status</button>'+(cancelled&&draft?.id===id?'<p><a href="payment.html">Resume checkout</a></p>':''))
 const t=n<6&&!cancelled?setTimeout(()=>status(id,n+1),3500):null
 $('#check').onclick=()=>{clearTimeout(t);status(id,6)}
 }catch{result('Confirmation unavailable','Keep reference '+id+' and contact Baytak before paying again.','<button id="check">Check again</button>');$('#check').onclick=()=>status(id,6)}
}
async function checkout(){
 if(params.has('order'))return status(params.get('order'))
 if(!draft||Date.now()-draft.created>1800000||!['US','GB'].includes(draft.market)||localStorage.getItem('baytak-market')!==draft.market)return result('Review your cart','Enter your delivery details to start a new payment.')
 const r=BaytakMarkets[draft.market],d=draft.customer
 const payload={market:r.code,destination:r.code,items:draft.items,cents:draft.cents,postal:d.zip,state:d.state||''}
 const verified=await marketRequest(payload)
 if(verified.error||verified.country!==r.code||verified.cents!==draft.cents||verified.recipient!==r.email)return result('Checkout unavailable','Please check your location, delivery details and current item prices.')
 const list=draft.items.map(x=>({product:products.find(p=>p.id===x.id),qty:x.qty}))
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
 const choices=Object.keys(names).map(k=>'<label class="method"><input type="radio" name="method" value="'+k+'" '+(methods[k]?'':'disabled ')+(k===(draft.method||active[0])?'checked':'')+'><span class="logo '+k+'" aria-hidden="true">'+logos[k]+'</span><span><strong>'+names[k]+'</strong><small>'+details[k]+'</small>'+(!methods[k]?'<em>Currently unavailable</em>':'')+'</span></label>').join('')
 page.innerHTML=`<div class="step"><a href="./#cart">Cart</a><i></i><a href="./${back}">Delivery</a><i></i><b>Payment</b></div>
 <h1>Review and pay</h1>
 ${online&&options.mode==='test'?'<div class="test">Test checkout · Use test credentials only. No real payment or shipment.</div>':''}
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
 function update(){
  const choice=$('input:checked:not(:disabled)')
  button.disabled=!choice
  button.textContent=choice?'Continue to '+(choice.value==='card'?'card payment':names[choice.value])+' →':'Choose a payment method'
 }
 if(draft.id)document.querySelectorAll('input').forEach(x=>{if(x.value!==draft.method)x.disabled=true})
 document.querySelectorAll('input').forEach(x=>x.onchange=update)
 update()
 button.onclick=async()=>{
  const method=$('input:checked').value
  button.disabled=true;button.textContent='Opening secure checkout…'
  try{
   const result=await api({...payload,action:'create',method,attempt:draft.attempt,customer:d})
   if(!/^BT-[a-f0-9]{28}$/.test(result.id))throw Error('Invalid reference.')
   draft.id=result.id;draft.method=method;sessionStorage.setItem(key,JSON.stringify(draft))
   if(!result.url)return location.replace('payment.html?order='+result.id)
   const url=new URL(result.url)
   if(!['https://checkout.stripe.com','https://www.paypal.com','https://www.sandbox.paypal.com'].includes(url.origin))throw Error('Unable to open checkout.')
   location.assign(url.href)
  }catch(e){$('#error').textContent='Could not start payment. Check for an existing checkout or contact Baytak before retrying.';update()}
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
checkout().catch(()=>result('Please review your order','We could not verify your checkout. Return to the cart and try again.'))
})()
