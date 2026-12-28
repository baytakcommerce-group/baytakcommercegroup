'use strict'
const store=require('./_lib/store'),p=require('./_lib/providers'),ops=require('./_lib/operations')
const {fail}=store,allowed=require('./_lib/access'),{refund,cancel}=require('./_lib/refunds')
const {timingSafeEqual,randomUUID}=require('node:crypto')
function authenticate(header){
 const key=/^Bearer ([a-f0-9]{64})$/.exec(header||'')?.[1]
 if(!key)return null
 const digest=Buffer.from(store.hash(key),'hex')
 const configured=JSON.parse(process.env.BAYTAK_STAFF||'[]')
 if(!Array.isArray(configured)||configured.length!==1)return
 const user=configured.find(x=>x?.role==='owner'&&/^[a-f0-9]{64}$/.test(x.hash)&&timingSafeEqual(digest,Buffer.from(x.hash,'hex')))
 if(user)return {name:user.name,role:user.role}
}
function authorize(role,action){
 const read=['summary','orders','inventory','events'].includes(action)
 const path=({summary:'accounting',orders:'orders',events:'orders',inventory:'inventory',set:'inventory',advance:'orders',refund:'orders',cancel:'orders',handled:'orders'})[action]
 if(!path||!allowed('/admin/'+path,read?'GET':'POST')?.includes(role))fail(403,'Permission denied.')
 if(['advance','cancel','handled'].includes(action)&&!['owner','manager'].includes(role))fail(403,'Manager required.')
}
async function run(q,b,user){
 const mode=p.mode(),{role,name}=user
 authorize(role,b.action)
 switch(b.action){
 case 'summary':return (await q.query(`SELECT currency,count(*) orders,sum(cents-refunded) net FROM baytak_orders WHERE mode=$1 AND status='paid' GROUP BY currency`,[mode])).rows
 case 'inventory':{
  const panel=require('./_lib/panel')
  const catalog=panel.merged('products',await panel.rowsFor(q,mode,['products']))
  const inventory=(await q.query('SELECT market,sku,available FROM bt_inventory WHERE mode=$1 ORDER BY market,sku',[mode])).rows
  return inventory.filter(i=>catalog.some(r=>!r.archived&&r.id===i.sku&&panel.listed(r.data,i.market)))
 }
 case 'set':{
  if(!Number.isInteger(b.qty)||b.qty<0||b.qty>100000||!['GB','US'].includes(b.market)||typeof b.sku!=='string'||!/^[A-Z0-9]{1,32}$/.test(b.sku))fail(422,'Invalid stock.')
  const r=await q.query(`UPDATE bt_inventory SET available=$4 WHERE mode=$1 AND market=$2 AND sku=$3 AND available=$5 RETURNING sku`,[mode,b.market,b.sku,b.qty,b.previous])
  if(!r.rows.length)fail(409,'Stock changed. Refresh first.')
  await q.query("INSERT INTO bt_changes(mode,section,id,operation,actor) VALUES($1,'inventory',$2,$3,$4)",[mode,b.market+' '+b.sku,b.previous+' → '+b.qty,name])
  await ops.log(q,null,b.sku+' stock '+b.previous+' → '+b.qty,name,randomUUID())
  return {ok:true}
 }
 case 'events':return (await q.query(`SELECT e.* FROM bt_events e JOIN baytak_orders o ON e.order_id=o.id WHERE o.mode=$1 ORDER BY e.created DESC LIMIT 150`,[mode])).rows
 case 'handled':
  await q.query(`UPDATE bt_events e SET handled=now() FROM baytak_orders o WHERE o.id=e.order_id AND o.mode=$1 AND e.event_key=$2 AND handled IS NULL`,[mode,b.key])
  return {ok:true}
 case 'orders':{
  const offset=Number.isSafeInteger(b.offset)&&b.offset>=0?b.offset:0
  const rows=(await q.query(`SELECT o.id,o.market,o.method,o.currency,o.status,o.cents,o.stage,o.tracking,o.refunded,o.created,o.items,
  CASE WHEN $2::boolean THEN o.customer END AS delivery,r.id request,r.cents requested
  FROM baytak_orders o LEFT JOIN bt_refunds r ON r.order_id=o.id AND r.state in ('pending','requested')
  WHERE mode=$1 AND ($3::text='' OR o.id=$3) ORDER BY o.created DESC LIMIT 30 OFFSET $4`,[mode,['owner','manager'].includes(role),String(b.id||''),offset])).rows
  return rows
 }
 case 'advance':case 'cancel':{
  const o=(await q.query('SELECT * FROM baytak_orders WHERE mode=$1 AND id=$2 FOR UPDATE',[mode,b.id])).rows[0]
  if(!o)fail(404,'Unknown order.')
  if(b.action==='advance')await ops.transition(q,o,b.stage,b.tracking,name)
  else await cancel(q,o,name)
  return {ok:true}
 }
 default:fail(400,'Unknown action.')
 }
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 try{
  if(req.method!=='POST'||!process.env.PAY_ORIGIN||req.headers.origin!==process.env.PAY_ORIGIN||!/^application\/json\b/.test(req.headers['content-type']||''))fail(403,'Access denied.')
  if(process.env.VERCEL_ENV==='production'&&p.mode()!=='live')fail(503,'Production requires live configuration.')
  if(!['test','live'].includes(p.mode())||p.mode()==='live'&&process.env.VERCEL_ENV!=='production')fail(503,'Admin unavailable.')
  const panel=require('./_lib/panel')
  const b=req.body||{}
  const user=await require('./_lib/owner-session').access(req,res,authenticate)
  if(b.action==='login'||b.action==='logout')return res.status(200).json({user,mode:p.mode(),data:{mfa:!!process.env.BAYTAK_OWNER_TOTP?.trim()}})
  if(b.action==='uploadImage'){
   await store.rate(store.db(),req,'owner-upload')
   const images=require('./_lib/images')
   const file=await images.prepare(b)
   const data=await store.transaction(q=>images.save(q,p.mode(),user.name,file))
   return res.status(200).json({user,mode:p.mode(),data})
  }
  if(b.action==='workspace'){
   if(Buffer.byteLength(JSON.stringify(b))>40000)fail(413,'Record too large.')
   const data=await store.transaction(q=>panel.run(q,b,user,p.mode()))
   return res.status(200).json({user,mode:p.mode(),data})
  }
  authorize(user.role,b.action)
  if(b.action==='inventory'||b.action==='orders')await store.transaction(q=>ops.clean(q,p.mode()))
  const data=b.action==='refund'?await refund(store.transaction,b,user.name,user.role):await store.transaction(q=>run(q,b,user))
  res.status(200).json({user,mode:p.mode(),data})
 }catch(e){res.status(e.safe?e.status:503).json({error:e.safe||'Action not confirmed. Refresh before retrying.'})}
}
Object.assign(module.exports,{run,authenticate,authorize})
