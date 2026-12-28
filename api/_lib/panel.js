'use strict'
const {randomUUID}=require('node:crypto')
const {fail}=require('./store')
const fields=require('../../admin/fields')
const allowed=require('./access')
const {products,store}=require('../../catalog')
const markets=require('../../markets')
const paths={media:'media-library',settings:'store-settings',contact:'contact-inquiries',pages:'cms-pages',faq:'faqs',addons:'add-ons',whatsapp:'contact-inquiries',emails:'contact-inquiries'}
const has=(o,k)=>Object.hasOwn(o,k)
const flags=['published','enabled','noPOBox','consent']
const money=s=>{if(!/^\d{1,6}(\.\d{1,2})?$/.test(s))fail(422,'Enter a valid amount with up to two decimals.');return Math.round(Number(s)*100)}
const check=(v,msg)=>{if(!v)fail(422,msg)}
function permit(role,section,verb){
 if(!has(fields,section))return false
 return !!allowed('/admin/'+(paths[section]||section),verb)?.includes(role)
}
function base(section){
 if(section==='products')return products.map(p=>({id:p.id,revision:0,data:{name:p.name,category:p.category,description:p.description||'',image:p.image,gallery:(p.images||[]).join(', '),usd:String(markets.US.prices[p.id]??''),gbp:String(markets.GB.prices[p.id]??'')}}))
 if(section==='categories')return store.categories.map((data,i)=>({id:'cat-'+i,revision:0,data}))
 return []
}
// Legacy records used the presence of a price to select a store.
function listing(d){
 return d.listing||(d.usd&&d.gbp?'both':d.usd?'US':d.gbp?'GB':'')
}
function listed(d,market){return listing(d)==='both'||listing(d)===market}
function merged(section,rows){
 const map=new Map(base(section).map(r=>[r.id,r]))
 for(const r of rows)if(r.section===section)map.set(r.id,r)
 return [...map.values()]
}
const image=s=>/^api\/image\?id=[a-f0-9]{64}$/.test(s)||/^(?:(?:assets|gallery|gallery\/angles)\/[\w.-]+\.(?:jpg|jpeg|png|avif|webp)|mark\.svg|https:\/\/[a-zA-Z0-9.-]+\/[a-zA-Z0-9_./?%&=+-]+)$/.test(s)
const skus=s=>s.split(',').map(x=>x.trim()).filter(Boolean)
function validate(section,input){
 const data={}
 for(const raw of fields[section].split(' ')){
  const key=raw.replace('?',''),val=input?.[key]
  if(flags.includes(key)){data[key]=val===true;continue}
  const s=typeof val==='string'?val.trim():''
  check((raw.endsWith('?')||s)&&s.length<=(['message','description','gallery','notes','skus'].includes(key)?5000:300)&&!/[<>\x00]/.test(s),'Check '+key+'.')
  data[key]=s
 }
 const d=data
 if(d.image)check(image(d.image),'Use an assets path or an HTTPS image URL.')
 if(d.email)check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email),'Check email.')
 if(d.market)check(['US','GB'].includes(d.market),'Select market.')
 if(section==='products'){
  d.listing=listing(d)
  check(['US','GB','both'].includes(d.listing),'Choose a country page.')
  check(!listed(d,'US')||d.usd,'Enter the US price in dollars.')
  check(!listed(d,'GB')||d.gbp,'Enter the UK price in pounds.')
  for(const k of ['usd','gbp'])if(d[k])check(money(d[k])>0,'Price must be positive.')
  check(skus(d.gallery).every(image),'Invalid gallery path.')
 }
 if(section==='settings'){
  money(d.shipping);if(d.freeAt)money(d.freeAt)
  check(!d.accent||/^#[0-9a-f]{6}$/i.test(d.accent),'Use #RRGGBB.')
  check(skus(d.taxRates).every(t=>/^[A-Z]{2}:(?:\d{1,4}|10000)$/.test(t)),'Use NY:800 or GB:2000, separated by commas.')
  check(skus(d.exclude).every(t=>/^[A-Z]{2}$/.test(t)),'Use two-letter regions.')
 }
 if(section==='coupons')check(/^[A-Z0-9-]{1,32}$/.test(d.name)&&/^([1-9]\d?|100)$/.test(d.percent),'Uppercase code, 1 to 100%.')
 if(section==='reviews')check(/^[1-5]$/.test(d.rating),'Select 1 to 5 stars.')
 if(section==='redirects')check(/^#[\w/-]+$/.test(d.source)&&/^#[\w/-]+$/.test(d.target)&&d.source!==d.target,'Use different internal #routes.')
 if(section==='newsletter')check(d.consent,'Confirm consent first.')
 return d
}
async function rowsFor(q,mode,list){
 return (await q.query('SELECT section,id,data,revision,archived FROM bt_panel WHERE mode=$1 AND section=ANY($2)',[mode,list])).rows
}
const publicSections=['products','settings','categories','collections','blog','faq','pages','industries','reviews','redirects']
async function snapshot(q,mode,privateRules=false,lock=false){
 if(lock)await q.query('SELECT pg_advisory_xact_lock_shared(719824)')
 const rows=await rowsFor(q,mode,privateRules?['products','settings','coupons']:publicSections)
 const prices={US:{},GB:{}},rules={},design={}
 for(const m of ['US','GB']){
  const s=rows.find(r=>r.section==='settings'&&r.id===m&&!r.archived)?.data
  if(s?.enabled)design[m]={announcement:s.announcement,accent:s.accent}
  if(privateRules){
   const rule=JSON.parse(process.env['RULES_'+m]||'{}')
   if(s?.enabled)Object.assign(rule,{shipping:money(s.shipping),freeAt:s.freeAt?money(s.freeAt):null,noPOBox:s.noPOBox,exclude:skus(s.exclude),quoteOnly:skus(s.quoteOnly),includedTaxBps:Object.fromEntries(skus(s.taxRates).map(t=>{const [z,v]=t.split(':');return [z,Number(v)]}))})
   rule.coupons={...rule.coupons}
   for(const r of rows)if(r.section==='coupons'&&r.data.market===m){
    if(r.archived||!r.data.enabled)delete rule.coupons[r.data.name]
    else rule.coupons[r.data.name]=Number(r.data.percent)
   }
   rules[m]=rule
  }
 }
 const items=[]
 for(const r of merged('products',rows)){
  if(r.archived)continue
  const d=r.data
  if(listed(d,'US'))prices.US[r.id]=money(d.usd)/100
  if(listed(d,'GB'))prices.GB[r.id]=money(d.gbp)/100
  if(!privateRules)items.push({id:r.id,name:d.name,image:d.image,description:d.description,category:d.category,images:skus(d.gallery)})
 }
 if(privateRules)return {prices,rules}
 const categories=merged('categories',rows).filter(r=>!r.archived).map(r=>r.data)
 const content=rows.filter(r=>!r.archived&&r.section!=='settings'&&r.section!=='products'&&r.section!=='categories'&&(r.data.published||r.data.enabled)).map(({section,id,data})=>({section,id,...data}))
 return {prices,items,categories,design,content}
}

async function run(q,b,user,mode){
 if(user.role!=='owner')fail(403,'Owner only.')
 const {section,op}=b,{role,name}=user
 check(['live','test'].includes(mode),'Mode missing.')
 if(op==='overview'){
  const rights=Object.fromEntries(Object.keys(fields).filter(s=>permit(role,s,'GET')).map(s=>[s,{edit:permit(role,s,'POST'),remove:permit(role,s,'DELETE')}]))
  const totals=(await q.query(`SELECT currency,market,count(*) orders,count(*) FILTER(WHERE status='paid') paid,
    coalesce(sum(cents-refunded) FILTER(WHERE status='paid'),0) net,
    coalesce(sum(refunded),0) refunds,count(*) FILTER(WHERE stage='processing') waiting
    FROM baytak_orders WHERE mode=$1 GROUP BY market,currency`,[mode])).rows
  const stock=(await q.query('SELECT market,count(*) items,count(*) FILTER(WHERE available=0) empty,sum(available) units FROM bt_inventory WHERE mode=$1 GROUP BY market',[mode])).rows
  const list=merged('products',await rowsFor(q,mode,['products']))
  return {rights,totals:role==='support'?[]:totals,stock,names:list.map(r=>[r.id,r.data.name])}
 }
 if(op==='analytics'){
  if(role==='support')fail(403,'Permission denied.')
  return (await q.query(`SELECT (paid_at AT TIME ZONE 'UTC')::date::text AS "day",currency,method,count(*) orders,sum(cents) gross,sum(refunded) refunded,sum(cents-refunded) net FROM baytak_orders WHERE mode=$1 AND status='paid' GROUP BY 1,2,3 ORDER BY 1 DESC LIMIT 365`,[mode])).rows
 }
 if(op==='archive'){
  if(!['owner','manager'].includes(role))fail(403,'Permission denied.')
  return (await q.query("SELECT section,id,revision,updated FROM bt_panel WHERE mode=$1 AND archived ORDER BY updated DESC",[mode])).rows.filter(r=>permit(role,r.section,'DELETE'))
 }
 if(!permit(role,section,op==='list'?'GET':op==='save'?'POST':'DELETE'))fail(403,'Permission denied.')
 if(op==='list'){
  const rows=merged(section,await rowsFor(q,mode,[section])).filter(r=>!r.archived&&(section!=='profile'||r.id===name))
  if(section==='products')return rows.map(r=>({...r,data:{...r.data,listing:listing(r.data)}}))
  return rows
 }
 const deleting=section==='media'&&op==='deleteMedia'&&b.confirmed===true
 check(deleting||['save','remove','restore'].includes(op),'Invalid action.')
 await q.query('SELECT pg_advisory_xact_lock(719824)')
 const rows=await rowsFor(q,mode,[...new Set([section,'products','categories'])])
 const d=op==='save'?validate(section,b.data):null
 let id=b.key||randomUUID()
 if(section==='profile')id=name
 else if(section==='settings'&&d)id=d.market
 else if(section==='coupons'&&d)id=d.market+'-'+d.name
 if(section==='products')check(/^[A-Z0-9]{1,32}$/.test(id),'Use a unique uppercase SKU.')
 check(typeof id==='string'&&id.length<=100&&(!b.key||b.key===id),'Cannot change this identifier.')
 const old=merged(section,rows).find(r=>r.id===id)
 if((old?old.revision:-1)!==b.revision||!!old?.archived!==(op==='restore'))fail(409,'Record changed. Refresh and retry.')
 check(old||op==='save','Record missing.')
 if(deleting){
  // The same transaction lock also guards product edits, restores and uploads.
  const path=old.data.image
  const upload=/^[a-f0-9]{64}$/.test(id)&&path==='api/image?id='+id
  if(upload){
   function matches(src){
    if(src===path)return true
    if(typeof src!=='string'||!src.startsWith('https://'))return false
    try{
     const url=new URL(src)
     return url.pathname==='/api/image'&&url.searchParams.get('id')===id
    }catch{return false}
   }
   for(const type of ['products','categories','media']){
    for(const ref of merged(type,rows)){
     if(type==='media'&&ref.id===id)continue
     if(![ref.data.image,...skus(ref.data.gallery||'')].some(matches))continue
     const where=type==='products'?'product '+ref.id:type==='categories'?'category '+ref.data.name:'media link '+ref.data.name
     fail(409,'Photo used by '+where+'. '+(ref.archived?'Restore that record first, then remove the photo.':'Remove or replace it there first.'))
    }
   }
   await q.query("DELETE FROM bt_panel WHERE mode=$1 AND section='image-blob' AND id=$2",[mode,id])
  }
  await q.query("DELETE FROM bt_panel WHERE mode=$1 AND section='media' AND id=$2",[mode,id])
  await q.query("INSERT INTO bt_changes(mode,section,id,operation,actor) VALUES($1,'media',$2,'delete',$3)",[mode,id,name])
  return {deleted:true}
 }
 const data=d||old.data
 if(section==='media'&&old?.data.image.startsWith('api/image?')&&data.image!==old.data.image)fail(422,'Uploaded files keep their original path.')
 if(op==='save'){
  const ids=[data.image,...skus(data.gallery||'')].filter(s=>s?.startsWith('api/image?id=')).map(s=>s.split('=')[1])
  if(ids.length){
   const found=await q.query("SELECT id FROM bt_panel WHERE mode=$1 AND section='image-blob' AND id=ANY($2)",[mode,ids])
   check(found.rows.length===new Set(ids).size,'Choose an existing upload.')
  }
 }
 if(section==='categories'){
  if(old?.revision===0||/^cat-\d+$/.test(id))check(op==='save'&&data.name===old.data.name,'Built-in categories keep their names and positions.')
  if(old&&(op==='remove'||data.name!==old.data.name))check(!merged('products',rows).some(r=>!r.archived&&r.data.category===old.data.name),'Move products first.')
  check(!merged(section,rows).some(r=>r.id!==id&&!r.archived&&r.data.name===data.name),'Category already exists.')
 }
 if(section==='products'&&op!=='remove'){
  check(merged('categories',rows).some(r=>!r.archived&&r.data.name===data.category),'Create the category first.')
  for(const m of ['US','GB'])if(listed(data,m))await q.query('INSERT INTO bt_inventory(mode,market,sku,available) VALUES($1,$2,$3,0) ON CONFLICT DO NOTHING',[mode,m,id])
 }
 if(section==='redirects'&&op!=='remove')check(!rows.some(r=>r.section===section&&r.id!==id&&!r.archived&&(r.data.source===data.source||r.data.target===data.source||r.data.source===data.target)),'Redirect chains are not supported.')
 await q.query(`INSERT INTO bt_panel(mode,section,id,data,editor,archived) VALUES($1,$2,$3,$4,$5,$6)
 ON CONFLICT(mode,section,id) DO UPDATE SET revision=bt_panel.revision+1,data=excluded.data,archived=excluded.archived,editor=excluded.editor,updated=now()`,[mode,section,id,JSON.stringify(data),name,op==='remove'])
 await q.query('INSERT INTO bt_changes(mode,section,id,operation,actor) VALUES($1,$2,$3,$4,$5)',[mode,section,id,op,name])
 return {ok:true}
}
module.exports={run,snapshot,validate,permit}


