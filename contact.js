// Baytak customer contact. Addresses and numbers come from markets.js.
function baytakContact(region,find,items,price){
 const wa='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke-width="2.4" d="M5.2 23A13 13 0 1 1 10 27.2L3.5 29Z"/><path stroke="none" fill="currentColor" d="M11 8.6c-.6 0-1.2.3-1.7.9-1.2 1.3-1.7 3.2-.7 5.5 1.5 3.5 5.1 7.2 9.5 8.4 2.6.7 5.3-.7 5.6-2.9l.1-1c0-.4-.4-.6-.7-.8l-3.1-1.5c-.5-.2-.9-.2-1.2.2l-1.4 1.7c-.3.4-.7.3-1.1.1-1.8-.9-3.3-2.3-4.2-4.1-.2-.4-.1-.6.1-.9l1.1-1.4c.2-.3.2-.6.1-.9l-1.2-2.8c-.2-.5-.6-.5-1.2-.5Z"/></svg>'
 const mail='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>'
 const gmail='<svg viewBox="0 0 24 20" aria-hidden="true" style="stroke:none"><path fill="#4285F4" d="M2 19h3.5V9.5L0 5.4V17a2 2 0 0 0 2 2Z"/><path fill="#34A853" d="M18.5 19H22a2 2 0 0 0 2-2V5.4l-5.5 4.1Z"/><path fill="#FBBC04" d="M18.5 2.7 20 1.6A2.5 2.5 0 0 1 24 3.6v1.8l-5.5 4.1Z"/><path fill="#EA4335" d="M5.5 2.7 12 7.6l6.5-4.9v6.8L12 14.4 5.5 9.5Z"/><path fill="#C5221F" d="M0 3.6a2.5 2.5 0 0 1 4-2l1.5 1.1v6.8L0 5.4Z"/></svg>'
 const phone=region.tel.replace(/\D/g,'')
 const hello='Hello Baytak '+region.label+' team,'
 const subject='Baytak '+region.label+' | '
 const whatsapp=body=>'https://wa.me/'+phone+'?text='+encodeURIComponent(body)
 const email=(title,body)=>'mailto:'+region.email+'?subject='+encodeURIComponent(subject+title)+'&body='+encodeURIComponent(body)
 const base='https://baytakcommercegroup.com/'
 const buttons='<a data-chat target="_blank" rel="noopener noreferrer">'+wa+'WhatsApp</a><a data-email>'+mail+'Email us</a>'
 const dock=document.createElement('aside')
 dock.className='bt-dock'
 dock.setAttribute('aria-label','Customer support')
 dock.innerHTML='<button type="button" aria-label="Back to top" hidden>↑</button><a data-email aria-label="Email Baytak '+region.label+'">'+gmail+'<span>Email us</span></a><a data-chat target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Baytak '+region.label+'">'+wa+'<span>WhatsApp</span></a>'
 document.body.append(dock)
 const up=dock.querySelector('button')
 up.onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 let scheduled=false
 function scroll(){
  if(scheduled)return
  scheduled=true
  requestAnimationFrame(()=>{
   scheduled=false
   up.hidden=scrollY<innerHeight*1.5
   // Keep both icons visible. Move above nearby purchasing controls instead of hiding them.
   const box=dock.getBoundingClientRect()
   const base=box.bottom+(parseFloat(dock.style.getPropertyValue('--lift'))||0)
   let bottom=base
   const controls=document.querySelectorAll('.actions,.bt-actions,.summary .btn,.stepper,[data-set],.pager button,.thumbs,#delivery :focus')
   const obstacles=Array.from(controls,el=>el.getBoundingClientRect())
    .filter(r=>r.right>box.left-3&&r.left<box.right&&r.bottom>0&&r.top<base)
    .sort((a,b)=>b.top-a.top)
   for(const r of obstacles){
    if(r.bottom>bottom-box.height-7&&r.top<bottom&&r.top-box.height>82)bottom=r.top-12
   }
   dock.style.setProperty('--lift',Math.round(base-bottom)+'px')
  })
 }
 window.addEventListener('resize',scroll)
 window.addEventListener('focusout',scroll)
 window.addEventListener('focusin',scroll)
 document.addEventListener('close',scroll,true)
 new ResizeObserver(scroll).observe(document.querySelector('main'))
 window.addEventListener('scroll',scroll,{passive:true})
 const footer=document.querySelector('#localContact')
 footer.querySelector('a').setAttribute('data-email','')
 footer.querySelector('h3').insertAdjacentHTML('afterend','<a class="bt-footer" data-chat target="_blank" rel="noopener noreferrer">'+wa+' Chat on WhatsApp</a>')
 const strip='<section class="wrap bt-strip" aria-label="Shopping help"><div><b>Shopping in the '+region.label+'</b><small>Local selection · '+region.currency+' prices</small></div><div><b>Delivery &amp; returns</b><a href="#help">How orders work →</a></div><div><b>Have a question?</b><span><a data-chat target="_blank" rel="noopener noreferrer">'+wa+'WhatsApp</a><a data-email>'+mail+'Email us</a></span></div></section>'
 function refresh(){
  const [route,id]=location.hash.slice(1).split('/')
  const product=route==='item'&&find(id)
  let topic='Shopping enquiry',body='I’m browsing your '+region.name+' store. Could you help me with a product or delivery question?'
  if(product){
   topic='Product enquiry · '+product.id
   const q=document.getElementById('qty')
   const qty=q?.validity.valid?q.value:1
   body=['I’m interested in '+product.name+' (SKU '+product.id+').','Quantity: '+qty+' · Unit price: '+price(product.price)+' '+region.currency,base+'#item/'+product.id,'Could you confirm availability and the estimated delivery time?'].join('\r\n')
  }else if(route==='cart'&&items().length){
   topic='Cart enquiry'
   const list=items()
   body=['Could you check availability and delivery for these items?',...list.slice(0,5).map(({product:p,qty})=>qty+' × '+p.name+' ['+p.id+']'),...(list.length>5?['And '+(list.length-5)+' more items.']:[])].join('\r\n')
  }else if(route==='checkout'){
   topic='Checkout support'
   body='I need help completing checkout in the '+region.name+' store. Could you guide me through the next step?'
  }else if(route==='help'||route==='delivery-info'){
   topic='Delivery and returns'
   body='Could you help me with delivery times or returns in the '+region.name+'?'
  }
  const draft=hello+'\r\n\r\n'+body+'\r\n\r\nThank you!'
  document.querySelectorAll('[data-chat]').forEach(a=>a.href=whatsapp(draft))
  document.querySelectorAll('[data-email]').forEach(a=>a.href=email(topic,draft))
  scroll()
 }
 document.addEventListener('input',e=>{if(e.target.id==='qty')refresh()})
 document.addEventListener('click',e=>{if(e.target.closest('[data-more],[data-less],[data-inc],[data-dec],[data-remove]'))queueMicrotask(refresh)})
 function order(request){
  const long=request.link.length>1850||whatsapp(request.body).length>1850
  const draft=long?hello+'\r\nI would like to place an order. My order details are below.\r\n':request.body
  return '<p>Check your details, then choose an app and press <strong>Send</strong>. Baytak will confirm availability, delivery and the final price. No payment is taken here.</p>'+
   (long?'<p><strong>Large order</strong> · Copy the details below and paste them into the message before sending.</p>':'')+
   '<div class="bt-actions"><a href="'+whatsapp(draft)+'" target="_blank" rel="noopener noreferrer">'+wa+'WhatsApp</a><a href="'+(long?email('Order request',draft):request.link)+'">'+mail+'Email order</a></div><small class="bt-privacy">Your chosen app will receive '+(long?'the introductory message':'your delivery details')+'. Only send to '+region.phone+' or '+region.email+'.</small>'
 }
 return {refresh,strip,order,product:'<div class="bt-product"><strong>Ask about this item</strong><div class="bt-actions">'+buttons+'</div></div>'}
}

