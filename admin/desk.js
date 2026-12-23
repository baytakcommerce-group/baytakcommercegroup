'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 let token='',user,view='',offset=0,filter='',idle,loading=false
 const labels={orders:'Orders',inventory:'Inventory',events:'Manual follow-up',summary:'Sales by currency'}
 const names=new Map(products.map(p=>[p.id,p.name]))
 const money=(v,c)=>new Intl.NumberFormat('en',{currency:c,style:'currency'}).format(Number(v)/100)
 function add(parent,tag,text){
  const el=document.createElement(tag);el.textContent=text??'';parent.append(el);return el
 }
 function button(parent,title,action){
  const btn=add(parent,'button',title);btn.type='button';btn.onclick=action;return btn
 }
 async function api(action,rest={}){
  const r=await fetch('/api/admin',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,...rest}),cache:'no-store'})
  const j=await r.json()
  if(!r.ok)throw Error(j.error||'Action failed.')
  user=j.user
  $('#who').textContent=j.mode.toUpperCase()+' · '+user.name+' / '+user.role
  clearTimeout(idle);idle=setTimeout(()=>location.reload(),900000)
  return j.data
 }
 function row(parent,fields,head=false){
  const tr=add(parent,'tr');return fields.map(x=>add(tr,head?'th':'td',x))
 }
 function rows(columns){
  const t=add($('#grid'),'table');row(add(t,'thead'),columns,true);return add(t,'tbody')
 }
 function render(data){
  const manager=['owner','manager'].includes(user.role)
  $('nav').replaceChildren();$('#controls').replaceChildren();$('#grid').replaceChildren()
  $('#title').textContent=labels[view]
  for(const [key,label] of Object.entries(labels)){
   if(user.role==='accountant'&&!['summary','inventory'].includes(key)||key==='summary'&&user.role==='support')continue
   button($('nav'),label,()=>{offset=0;filter='';load(key)}).classList.toggle('active',view===key)
  }
  const bar=$('#controls')
  button(bar,'Refresh',()=>load(view))
  if(view==='orders'){
   const input=add(bar,'input');input.placeholder='Exact order reference';input.value=filter
   button(bar,'Find',()=>{offset=0;filter=input.value.trim();load(view)})
   if(offset)button(bar,'Previous',()=>{offset-=30;load(view)})
   if(data.length===30)button(bar,'Next',()=>{offset+=30;load(view)})
   const t=rows(['Order / delivery','Items','Payment','Fulfilment','Actions'])
   for(const o of data){
    const cells=row(t,[o.id+'\n'+new Date(o.created).toLocaleString(),o.items.map(i=>(names.get(i.id)||i.id)+' × '+i.qty).join('\n'),
     o.method+' · '+o.status+'\n'+money(o.cents,o.currency)+(o.refunded?'\nRefunded '+money(o.refunded,o.currency):''),o.stage+'\n'+(o.tracking||''),''])
    if(o.delivery){
     const d=add(cells[0],'details');add(d,'summary','Delivery details')
     add(d,'div',Object.values(o.delivery).filter(Boolean).join('\n'))
    }
    const next=({processing:'shipped',shipped:'delivered',delivered:'returned'})[o.stage]
    if(manager&&next&&o.status==='paid'&&(!o.cents||o.cents!==o.refunded))button(cells[4],'Mark '+next,()=>{
     const tracking=next==='shipped'?prompt('Carrier and tracking reference'):''
     if(tracking!==null&&confirm('Mark '+o.id+' '+next+'?'))load(view,'advance',{id:o.id,stage:next,tracking})
    })
    if(o.status==='pending'&&manager)button(cells[4],'Cancel',()=>{if(confirm('Cancel pending order and release stock?'))load(view,'cancel',{id:o.id})})
    if(o.status==='paid'&&o.refunded<o.cents)button(cells[4],o.request?'Reconcile refund':'Refund',()=>{
     const v=o.request?null:prompt('Refund in '+o.currency+' (example 5.00). Full refund cancels unshipped orders.')
     if(!o.request&&!/^\d+(\.\d{1,2})?$/.test(v))return
     const cents=o.requested||Math.round(Number(v)*100)
     if(confirm('Request or check refund of '+money(cents,o.currency)+' for '+o.id+'?'))load(view,'refund',{id:o.id,cents,requestId:o.request||crypto.randomUUID()})
    })
   }
  }else if(view==='inventory'){
   const t=rows(['Product','SKU','Market','Available','Actions'])
   const input=add(bar,'input');input.placeholder='Find by product or SKU'
   input.oninput=()=>{for(const r of t.rows)r.hidden=!r.textContent.toLowerCase().includes(input.value.trim().toLowerCase())}
   for(const o of data){
    const cells=row(t,[names.get(o.sku),o.sku,o.market,o.available,''])
    if(manager)button(cells[4],'Adjust',()=>{
     const v=prompt('Available units excluding existing holds',o.available)
     if(/^\d+$/.test(v))load(view,'set',{sku:o.sku,market:o.market,qty:Number(v),previous:o.available})
    })
   }
  }else if(view==='events'){
   add(bar,'span','Handle customer updates manually, then mark them done.')
   const t=rows(['Order','Event','Actor','Time','Follow-up'])
   for(const e of data){
    const cells=row(t,[e.order_id,e.kind,e.actor,new Date(e.created).toLocaleString(),e.handled?'Done':'Open'])
    if(manager&&!e.handled)button(cells[4],'Done',()=>load(view,'handled',{key:e.event_key}))
   }
  }else{
   const t=rows(['Currency','Paid orders','After refunds, before fees'])
   for(const r of data)row(t,[r.currency,r.orders,money(r.net,r.currency)])
  }
  if(!data.length)add($('#grid'),'p','No records found.')
 }
 async function load(tab,action,args){
  if(loading)return
  loading=true;$('#msg').textContent='Working…'
  try{
   const saved=action?await api(action,args):null
   const data=await api(tab,{offset,id:filter})
   view=tab;$('#login').hidden=true;$('#app').hidden=false;$('#exit').hidden=false
   render(data);$('#msg').textContent=saved?.state?'Refund status: '+saved.state:''
  }catch(e){$('#msg').textContent=e.message}
  finally{loading=false}
 }
 $('#login').onsubmit=e=>{e.preventDefault();token=$('#token').value.trim();$('#token').value='';load('inventory')}
 $('#exit').onclick=()=>location.reload()
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()
