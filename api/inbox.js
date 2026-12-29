'use strict'
const store=require('./_lib/store'),panel=require('./_lib/panel')
const switches={contact:'inquiries',newsletter:'subscribe',waitlist:'restock',reviews:'feedback'}
async function submit(q,mode,b){
 const {market,inbox:section}=b
 if(typeof section!=='string'||!Object.hasOwn(switches,section)||!['US','GB'].includes(market)||b.consent!==true)store.fail(422,'Check form.')
 const snap=await panel.snapshot(q,mode)
 if(!snap.design[market]?.[switches[section]])store.fail(403,'Form disabled.')
 if(['reviews','waitlist'].includes(section)&&(!snap.prices[market]||typeof b.sku!=='string'||!Object.hasOwn(snap.prices[market],b.sku)))store.fail(422,'Check item.')
 const data=panel.validate(section,{email:b.email,name:b.name,message:b.message,sku:b.sku,rating:b.rating,status:'Open',consent:true,published:false,notes:market})
 data.market=market
 const photo=section==='reviews'&&b.photo!==undefined?await require('./_lib/images').prepare({bytes:b.photo}):null
 if(photo)data.hasPhoto=true
 const key=store.hash(JSON.stringify([mode,market,section,data.email?.toLowerCase(),data.sku,section==='reviews'?data.name:null,data.message]))
 const inserted=await q.query("INSERT INTO bt_panel(mode,section,id,data,editor) VALUES($1,$2,$3,$4,'storefront') ON CONFLICT DO NOTHING",[mode,section,key,JSON.stringify(data)])
 if(photo&&inserted.rowCount)await q.query("INSERT INTO bt_panel(mode,section,id,data,editor) VALUES($1,'review-photo',$2,$3,'storefront')",[mode,key,JSON.stringify({bytes:photo.bytes})])
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).json({})
 const mode=process.env.PAY_MODE
 if(!require('./_lib/public-mode')(mode)||!process.env.PAY_ORIGIN||req.headers.origin!==process.env.PAY_ORIGIN)return res.status(403).json({})
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||!req.body||typeof req.body!=='object')return res.status(400).json({})
 const {photo,...fields}=req.body
 if(Buffer.byteLength(JSON.stringify(fields))>8192)return res.status(400).json({})
 if(photo!==undefined&&(fields.inbox!=='reviews'||typeof photo!=='string'||photo.length>2796204))return res.status(413).json({})
 try{
  await store.rate(store.db(),req,'inbox')
  await store.transaction(q=>submit(q,mode,req.body))
  return res.status(200).json({ok:true})
 }catch(e){return res.status(e.safe?e.status:503).json({error:'Unable to save. Please try later.'})}
}
module.exports.submit=submit
