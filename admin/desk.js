'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 let user,view='',offset=0,filter='',idle,loading=false
 const labels={orders:'Orders',inventory:'Inventory',events:'Manual follow-up',summary:'Sales by currency'}
 const names=new Map(products.map(p=>[p.id,p.name]))
 const money=(v,c)=>new Intl.NumberFormat('en',{currency:c,style:'currency'}).format(Number(v)/100)
 function add(parent,tag,text){
  const el=document.createElement(tag);el.textContent=text??'';parent.append(el);return el
 }
 function button(parent,title,action){
  const btn=add(parent,'button',title);btn.type='button';btn.onclick=action;return btn
 }
 async function api(action,rest={},key){
  const r=await fetch('/api/admin',{method:'POST',credentials:'same-origin',headers:{...(key?{Authorization:'Bearer '+key}:{}),'Content-Type':'application/json'},body:JSON.stringify({action,...rest}),cache:'no-store'})
  const j=await r.json()
  if(r.status===401&&action!=='login'&&action!=='logout'){location.reload();throw Error('Session expired.')}
  if(!r.ok)throw Error(j.error||'Action failed.')
  user=j.user;sessionMode=j.mode
  if(action==='login')$('#who').textContent='Owner'
  clearTimeout(idle);idle=setTimeout(signOut,900000)
  return j.data
 }
 function row(parent,fields,head=false){
  const tr=add(parent,'tr');return fields.map(x=>add(tr,head?'th':'td',x))
 }
 function rows(columns){
  const t=add($('#grid'),'table');row(add(t,'thead'),columns,true);return add(t,'tbody')
 }
 let stats,marketFilter='',sessionMode
 const panel=(op,params={})=>api('workspace',{op,...params})
 const titles={security:'Owner security',history:'Change history',archive:'Archive & trash',events:'Manual follow-up',ai:'Store checks',addons:'Integration register','phone-app':'Desktop & mobile',industries:'Industry guides',emails:'Email log',whatsapp:'WhatsApp log'}
 const label=k=>titles[k]||Admin.tabs[k]?.label.replaceAll('&amp;',' & '.trim())||k
 const grid=()=>$('#grid')
 function sidebar(){
  const nav=$('nav'),scroll=nav.scrollTop
  nav.replaceChildren()
  for(const group of Admin.navGroups){
   const entries=group.items.concat(group.items.includes('orders')?['events']:group.items.includes('archive')?['history']:[]).filter(k=>{
    if(workspaceFields[k])return stats.rights[k]
    if(user.role==='accountant')return ['dashboard','analytics','inventory','accounting','phone-app','ai'].includes(k)
    if(user.role==='support')return !['archive','analytics','accounting'].includes(k)
    return true
   })
   if(!entries.length)continue
   add(nav,'strong',group.name.replaceAll('&amp;','&'))
   for(const k of entries){
    const btn=button(nav,label(k),()=>{offset=0;filter='';marketFilter='';load(k)})
    btn.classList.toggle('active',view===k)
    const icon=Admin.glyphs[Admin.tabs[k]?.icon]||Admin.glyphs.dashboard
    btn.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none">'+icon+'</svg>')
   }
  }
  nav.scrollTop=scroll
 }
 function note(text){return add(grid(),'p',text)}
 function checks(){
  const t=rows(['Store','Published','Out of stock','Store rules','Delivery & returns','Payment options'])
  for(const s of stats.checks)row(t,[s.market==='GB'?'UK':'USA',s.selected,s.empty.length,s.ready?'Enabled':'Review settings',s.policies?'Saved':'Missing',Object.keys(s.methods).filter(k=>s.methods[k]).join(', ')||'Off'])
  note('Payment options show configuration, not a successful transaction. Review each store before opening checkout.')
  const protection=stats.checks[0].security
  note('Owner 2FA '+(protection.mfa?'configured':'off')+' · Checkout verification '+(protection.challenge?'configured':'off')+' · Owner IP restrictions '+(protection.network?'configured':'off'))
  for(const s of stats.checks)if(s.empty.length)note(s.market+' · Check stock for '+s.empty.join(', '))
  for(const tab of ['settings','products','inventory','history'])button($('#controls'),label(tab),()=>load(tab))
 }
 function overview(){
  const intro=add(grid(),'section');intro.className='owner-summary'
  add(intro,'h2',stats.profile?'Welcome, '+stats.profile:'Store overview')
  add(intro,'p',stats.drafts+' drafts · '+(sessionMode==='test'?'No real payments or shipments':'Live orders and stock'))
  button(intro,'Review store checks',()=>load('ai'))
  const board=add(grid(),'div');board.className='board'
  for(const s of stats.checks.map(c=>stats.stock.find(s=>s.market===c.market)||{market:c.market,items:0,empty:0,units:0})){
   const t=stats.totals.find(x=>x.market===s.market)
   const card=add(board,'article')
   add(card,'small',s.market==='US'?'UNITED STATES   /   USD':'UNITED KINGDOM   /   GBP')
   add(card,'h2',t?money(t.net,t.currency):s.units+' units')
   if(t)add(card,'p',t.paid+' paid orders · '+t.waiting+' to ship')
   add(card,'p',s.items+' inventory records · '+s.empty+' out of stock')
   button(card,'View stock',()=>{marketFilter=s.market;load('inventory')})
  }
  if(user.role!=='accountant'){
   add(grid(),'h2','Recent orders')
   const t=rows(['Reference','Market','Status','Total'])
   for(const o of stats.recent||[])row(t,[o.id,o.market,o.status+' · '+o.stage,money(o.cents,o.currency)])
  }
 }
 const help={products:'Choose a category and the stores where the product will appear. New stock starts at zero in each store.',settings:'One configuration per market. Enter amounts like 4.99. Included tax is a breakdown only. Enable to override the environment rules.',media:'Upload public product photos here or add a link. Archiving hides a photo from the picker and keeps existing product links working.',coupons:'One uppercase code per checkout. Discounts apply before shipping.',contact:'Customer enquiries and manual notes. Reply opens a draft in your email app.',emails:'Manual records only. Nothing is sent here.',whatsapp:'Manual records only. Nothing is sent here.',newsletter:'Record consent before adding a subscriber. No campaigns are sent.',addons:'Track service setup. Do not enter credentials.',redirects:'Internal storefront links only. Example #deals to #budget.',profile:'Choose the name shown on your dashboard. Access keys stay in Vercel.',collections:'Use comma-separated SKUs.',reviews:'Publish only genuine reviews with permission.'}
 const photos=mediaTools({api,panel,add,button})
 let categoryChoices=[]
 const countryPages={US:'United States (USA)',GB:'United Kingdom (UK)',both:'USA and UK'}
 function editor(record){
  const box=$('#editor'), data=record?.data||{}
  box.replaceChildren()
  const form=add(box,'form')
  add(form,'h2',(record?'Edit ':'New ')+label(view))
  const inputs={}
  if(help[view])add(form,'small',help[view])
  function field(key){
   const k=key.replace('?','')
   const options={category:categoryChoices,listing:Object.keys(countryPages),market:['US','GB'],status:['Open','In progress','Done'],rating:['5','4','3','2','1']}[k]
   const cap={visible:'Publish on the selected storefronts',featured:'Show in Top picks',inquiries:'Show contact form',subscribe:'Show newsletter signup',restock:'Show restock requests',feedback:'Accept reviews for moderation',banner:'Homepage image',headline:'Homepage title',subtitle:'Homepage description',delivery:'Delivery policy',returns:'Return policy',id:'SKU',listing:'Country page',usd:'US price ($)',gbp:'UK price (£)',gallery:'Gallery paths, comma separated',image:'Image path or HTTPS URL',freeAt:'Free delivery from',taxRates:'Included tax in basis points, e.g. NY:800',quoteOnly:'Quote-only SKUs',exclude:'Excluded regions',noPOBox:'Block PO boxes',accent:'Accent colour #RRGGBB',name:view==='coupons'?'Code':'Name'}[k]
   const wrap=add(form,'label',(cap||k[0].toUpperCase()+k.slice(1))+(key.endsWith('?')&&!['listing','usd','gbp'].includes(k)?' (optional)':''))
   const el=add(wrap,options?'select':['message','notes','description','gallery','delivery','returns'].includes(k)?'textarea':'input')
   el.name=k
   const choose=k==='listing'||k==='category'
   if(choose)add(el,'option',k==='category'?'Select a category':'Select a country page').value=''
   if(options)for(const v of options)add(el,'option',k==='listing'?countryPages[v]:v).value=v
   if(['published','consent','enabled','noPOBox','visible','featured','inquiries','subscribe','feedback','restock'].includes(k)){el.type='checkbox';el.checked=!!data[k]}
   else{
    el.value=k==='id'?record?.id||'':data[k]??(choose?'':options?.[0]??(k==='shipping'?'0':''))
    el.required=choose||!key.endsWith('?')
   }
   if(record&&(k==='id'||k==='market'||k==='name'&&['coupons'].includes(view)))el.disabled=true
   inputs[k]=el
   if(k==='image'&&view==='media'&&data.image?.startsWith('api/image?'))el.readOnly=true
   if(k==='image'&&view!=='media'||k==='gallery'||k==='banner')photos.field(form,el,k==='gallery')
  }
  if(view==='settings'&&!record){
   button(form,'Fill warehouse draft',()=>{
    const uk=inputs.market.value==='GB'
    if(!confirm('Replace draft fields for '+(uk?'UK':'USA')+'? Check shipping and returns before enabling.'))return
    const fields={announcement:'Free standard delivery on orders of '+(uk?'£40':'$50')+' or more',headline:'Everyday finds for home and life',subtitle:'Explore practical electronics, home essentials and accessories from Baytak.',accent:'#1554F5',shipping:uk?'3.99':'4.99',freeAt:uk?'40':'50',
     delivery:'We aim to dispatch from our warehouse within 1-2 business days. Standard delivery usually takes '+(uk?'2-4':'3-7')+' business days after dispatch. Free delivery is based on the subtotal after discounts.',
     returns:'Contact us with your order reference within 30 days of delivery to request a return. We will send instructions. For damaged, faulty or incorrect items, we cover return shipping. For changes of mind, you pay return postage. Your statutory rights are unaffected.'}
    for(const [k,v] of Object.entries(fields))inputs[k].value=v
    for(const k of ['feedback','inquiries','restock'])inputs[k].checked=true
    inputs.enabled.checked=false
    inputs.market.disabled=true
   })
   add(form,'small','Draft only. Check fees, delivery times, returns and tax before enabling. Choose the market first.')
  }
  if(view==='products')field('id')
  workspaceFields[view].split(' ').forEach(field)
  if(view==='products'){
   const hint=add(form,'small','')
   inputs.listing.parentElement.after(hint)
   function syncMarkets(){
    const page=inputs.listing.value
    for(const [k,code] of [['usd','US'],['gbp','GB']]){
     const field=inputs[k],show=page===code||page==='both'
     field.parentElement.hidden=!show
     field.disabled=!show
     field.required=show
     field.inputMode='decimal'
    }
    hint.textContent=page==='both'?'Set a separate price for each store.':page?'Only the selected store will list this product. Other prices are kept for later.':''
   }
   inputs.listing.onchange=syncMarkets
   syncMarkets()
  }
  const error=add(form,'p');error.setAttribute('role','alert')
  const save=add(form,'button','Save changes');save.className='active'
  button(form,'Cancel',()=>box.close())
  form.onsubmit=async e=>{
   e.preventDefault();if(form.dataset.uploading||save.disabled)return;save.disabled=true
   const data=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.type==='checkbox'?v.checked:v.value.trim()]))
   const key=record?.id||data.id
   try{await panel('save',{section:view,key,revision:record?.revision??-1,data});box.close();await load(view)}
   catch(err){error.textContent=err.message;save.disabled=false}
  }
  box.oncancel=e=>{if(form.dataset.uploading)e.preventDefault()}
  box.showModal()
 }
 async function change(op,r){
  if(!confirm((op==='remove'?'Archive ':'Restore ')+r.id+'?'))return
  await load(view,'workspace',{op,section:r.section||view,key:r.id,revision:r.revision})
 }
 function reviewQueue(data,bar,rights){
  const search=add(bar,'input');search.placeholder='Product, SKU or reviewer'
  const filter=add(bar,'select');filter.setAttribute('aria-label','Moderation status')
  for(const s of ['All reviews','Pending','Published'])add(filter,'option',s)
  note('Approve a review to show it on the product page. Hide removes it from the average. Archive dismisses it.')
  const t=rows(['Product / SKU','Customer review','Status','Actions'])
  function render(){
   t.replaceChildren()
   for(const r of [...data].sort((a,b)=>Number(a.data.published)-Number(b.data.published))){
    const d=r.data,status=d.published?'Published':'Pending'
    if(filter.selectedIndex&&filter.value!==status)continue
    if(![r.productName,d.sku,d.name,d.message].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))continue
    const cells=row(t,[r.productName+'\n'+d.sku+' - '+(d.market==='GB'?'UK':d.market||'-'),'',status,''])
    add(cells[1],'strong','★'.repeat(+d.rating)+'☆'.repeat(5-d.rating)+'  '+d.name)
    add(cells[1],'p',d.message)
    if(d.hasPhoto)button(cells[1],'View customer photo',async e=>{
     const btn=e.currentTarget
     btn.disabled=true
     try{
      const {bytes}=await panel('reviewPhoto',{key:r.id})
      const img=await createImageBitmap(new Blob([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],{type:'image/webp'}))
      const box=$('#editor');box.replaceChildren()
      button(box,'Close',()=>box.close())
      add(box,'h2',r.productName+' / '+d.sku)
      const canvas=add(box,'canvas');canvas.width=img.width;canvas.height=img.height
      canvas.setAttribute('aria-label','Customer photo')
      canvas.getContext('2d').drawImage(img,0,0);img.close()
      box.showModal()
     }catch{btn.textContent='Photo unavailable. Retry'}finally{btn.disabled=false}
    })
    if(rights.edit)button(cells[3],d.published?'Hide':'Approve',()=>load('reviews','workspace',{op:'save',section:'reviews',key:r.id,revision:r.revision,data:{...d,published:!d.published}})).className=d.published?'':'active'
    if(rights.remove)button(cells[3],'Archive',()=>change('remove',r))
   }
   if(!t.rows.length)row(t,['No matching reviews','','',''])
  }
  filter.onchange=search.oninput=render;render()
 }
 function records(data,bar){
  if(view==='reviews')return reviewQueue(data,bar,stats.rights.reviews)
  const rights=stats.rights[view]
  if(help[view])note(help[view])
  if(rights.edit&&!(view==='profile'&&data.length))button(bar,view==='media'?'+ Add link':'+ New',()=>editor()).className='active'
  if(view==='media'&&rights.edit)photos.picker(bar,()=>load('media'),add(bar,'small'))
  const input=add(bar,'input');input.placeholder='Search records'
  const t=rows(['Record','Details','Actions'])
  input.oninput=()=>{for(const tr of t.rows)tr.hidden=!tr.textContent.toLowerCase().includes(input.value.trim().toLowerCase())}
  for(const r of data){
   const d=r.data
   const details=view==='products'?[d.visible?'Published':'Draft',d.featured?'Top pick':'',d.category,d.listing!=='GB'?'USA $'+d.usd:'',d.listing!=='US'?'UK £'+d.gbp:''].filter(Boolean).join(' · '):Object.entries(d).filter(([k,v])=>v!==''&&k!=='name').map(([k,v])=>k+': '+String(v).slice(0,220)).join('\n')
   const cells=row(t,[(d.name||d.email||d.source||r.id)+(view==='products'?'\n'+r.id:''),details,''])
   if(d.image){const im=add(cells[0],'img');im.loading='lazy';im.referrerPolicy='no-referrer';im.src=d.image.startsWith('https:')?d.image:'/'+d.image;im.alt=''}
   if(view==='media')button(cells[2],'Copy path',async e=>{
    const btn=e.currentTarget
    try{await navigator.clipboard.writeText(d.image);btn.textContent='Copied'}catch{prompt('Copy image path',d.image)}
   })
   if(rights.edit)button(cells[2],'Edit',()=>editor(r))
   if(view==='products'&&rights.remove){
    button(cells[2],'Delete',async()=>{
     if(confirm('Move '+d.name+' ('+r.id+') to trash? It will be removed from the storefront. Orders and stock are kept.'))await load(view,'workspace',{op:'trash',section:view,key:r.id,revision:r.revision,confirmed:true})
    }).className='delete-media'
   }
   if(['contact','waitlist','emails','suppliers'].includes(view)&&d.email){
    const link=add(cells[2],'a','Draft email')
    link.href='mailto:'+encodeURIComponent(d.email)+'?subject='+encodeURIComponent(d.subject||'Baytak '+(d.sku||'support'))+'&body='+encodeURIComponent(view==='emails'?d.message:'')
   }
   if(view==='whatsapp'&&d.phone){
    const link=add(cells[2],'a','Open chat')
    link.href='https://wa.me/'+d.phone.replace(/\D/g,'')+'?text='+encodeURIComponent(d.message)
    link.rel='noopener noreferrer';link.target='_blank'
   }
   if(view==='media'&&rights.remove){
    const del=button(cells[2],'Delete',async()=>{
     const upload=d.image==='api/image?id='+r.id
     const detail=upload?'The uploaded file will also be deleted.':'Only the library link will be removed. The original file stays in place.'
     if(!confirm('Permanently delete “'+d.name+'”?\n\n'+detail+' This cannot be undone.'))return
     await load('media','workspace',{op:'deleteMedia',section:'media',key:r.id,revision:r.revision,confirmed:true})
    })
    del.className='delete-media'
    del.setAttribute('aria-label','Delete '+d.name)
   }
   if(rights.remove&&!(view==='categories'&&r.id.startsWith('cat-')))button(cells[2],'Archive',()=>change('remove',r))
  }
  if(!data.length)note('No records yet.')
 }
 function render(data){
  const manager=['owner','manager'].includes(user.role)
  sidebar();$('#controls').replaceChildren();grid().replaceChildren()
  $('#title').textContent=label(view)
  const bar=$('#controls')
  button(bar,'Refresh',()=>load(view))
  if(view==='dashboard')return overview()
  if(view==='phone-app')return note('Open this workspace in Chrome and create a shortcut to this page. The shortcut requires a connection. Push alerts are not configured.')
  if(view==='ai'){
   return checks()

  }
  if(view==='history'){
   const t=rows(['Time','Section','Record','Action','By'])
   for(const d of data)row(t,[new Date(d.changed).toLocaleString(),label(d.section),d.id,d.operation,d.actor])
   if(!data.length)note('No changes recorded yet.')
   return
  }
  if(view==='analytics'){
   const t=rows(['UTC date','Method','Orders','Gross','Refunds','Net'])
   for(const d of data)row(t,[d.day,d.method,d.orders,...[d.gross,d.refunded,d.net].map(x=>money(x,d.currency))])
   return
  }
  if(view==='archive'){
   const t=rows(['Section','Record','Archived','Actions'])
   for(const r of data)button(row(t,[label(r.section),[r.trashed?'Trash':'Archive',r.name,r.id].filter(Boolean).join(' · '),new Date(r.updated).toLocaleString(),''])[3],'Restore',()=>change('restore',r))
   return
  }
  if(workspaceFields[view])return records(data,bar)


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
   for(const m of ['','US','GB'])button(bar,m||'All markets',()=>{marketFilter=m;render(data)}).classList.toggle('active',m===marketFilter)
   const t=rows(['Product','SKU','Market','Available','Actions'])
   const input=add(bar,'input');input.placeholder='Find by product or SKU'
   input.oninput=()=>{for(const r of t.rows)r.hidden=!r.textContent.toLowerCase().includes(input.value.trim().toLowerCase())}
   for(const o of data){
    if(marketFilter&&o.market!==marketFilter)continue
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
   if(!stats||['dashboard','products','ai','inventory','profile'].includes(tab)||action){
    stats=await panel('overview')
    for(const [id,name] of stats.names)names.set(id,name)
   }
   let data=[]
   if(tab==='dashboard'&&user.role!=='accountant')stats.recent=(await api('orders',{offset:0})).slice(0,6)
   else if(tab==='products'){
    const [items,categories]=await Promise.all([panel('list',{section:tab}),panel('list',{section:'categories'})])
    categoryChoices=categories.map(r=>r.data.name).sort((a,b)=>a.localeCompare(b))
    data=items
   }
   else if(workspaceFields[tab])data=await panel('list',{section:tab})
   else if(['analytics','archive','history'].includes(tab))data=await panel(tab)
   else if(['orders','events','inventory','accounting'].includes(tab))data=await api(tab==='accounting'?'summary':tab,{offset,id:filter})
   view=tab;$('#login').hidden=true;$('#app').hidden=false;$('#exit').hidden=false
   render(data);$('#msg').textContent=saved?.deleted?'Media deleted.':saved?.state?'Refund status: '+saved.state:''
   $('nav').classList.remove('expanded')
  }catch(e){$('#msg').textContent=e.message}
  finally{loading=false}
 }


 $('#login').onsubmit=async e=>{
  e.preventDefault()
  const btn=$('#login button')
  if(btn.disabled)return
  btn.disabled=true;$('#msg').textContent='Working…'
  const key=$('#token').value.trim(),code=$('#otp').value.trim()
  $('#token').value='';$('#otp').value=''
  try{
   const info=await api('login',{code},key)
   await load('dashboard')
   if(!$('#app').hidden)$('#who').textContent+=info.mfa?' · 2FA on':' · 2FA off'
  }catch(err){$('#msg').textContent=err.message}
  finally{btn.disabled=false}
 }
 async function signOut(){
  clearTimeout(idle)
  $('#editor').close();$('#app').hidden=true;$('#exit').hidden=true
  try{await api('logout')}finally{location.reload()}
 }
 $('#exit').onclick=signOut
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()
