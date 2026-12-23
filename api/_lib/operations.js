'use strict'
const {fail}=require('./store')
async function log(q,id,kind,actor='system',key=id+':'+kind){
 await q.query('INSERT INTO bt_events(event_key,order_id,kind,actor) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[key,id,kind,actor])
}
async function stock(q,o,delta){
 for(const item of [...o.items].sort((a,b)=>a.id.localeCompare(b.id))){
  const r=await q.query(`UPDATE bt_inventory SET available=available+$4
  WHERE mode=$1 AND market=$2 AND sku=$3 AND available+$4>=0 RETURNING available`,[o.mode,o.market,item.id,item.qty*delta])
  if(!r.rows.length)fail(409,'Out of stock. Please review your cart.')
 }
}
async function reserve(q,o){
 await stock(q,o,-1)
 await q.query("UPDATE baytak_orders SET held=true,reserved_until=now()+interval '35 minutes' WHERE id=$1",[o.id])
}
async function release(q,o,stage='expired',actor){
 if(o.status!=='pending')return
 if(o.held)await stock(q,o,1)
 await q.query("UPDATE baytak_orders SET held=false,status='expired',stage=$2,redirect=NULL WHERE id=$1",[o.id,stage])
 await log(q,o.id,stage,actor)
}
async function clean(q,mode){
 const rows=(await q.query(`SELECT * FROM baytak_orders WHERE mode=$1 AND held AND status='pending'
  AND reserved_until<=now() ORDER BY reserved_until LIMIT 40 FOR UPDATE SKIP LOCKED`,[mode])).rows
 for(const o of rows)await release(q,o)
 return rows.length
}
async function paid(q,o,payment){
 let stage='processing'
 if(o.status==='expired'){
  // Stripe may report payment after a hold was released. Never overcommit inventory.
  const slots=await q.query('SELECT sku,available FROM bt_inventory WHERE mode=$1 AND market=$2 AND sku=ANY($3) ORDER BY sku FOR UPDATE',[o.mode,o.market,o.items.map(i=>i.id)])
  if(o.stage==='cancelled'||!o.items.every(i=>slots.rows.some(r=>r.sku===i.id&&r.available>=i.qty)))stage='review'
  else await stock(q,o,-1)
 }
 await q.query(`UPDATE baytak_orders SET status='paid',stage=$3,held=false,paid_at=now(),payment_id=$2,redirect=NULL WHERE id=$1`,[o.id,payment.id,stage])
 await log(q,o.id,'paid')
 if(stage==='review')await log(q,o.id,'review')
}
async function transition(q,o,next,tracking,actor){
 const steps={processing:'shipped',shipped:'delivered',delivered:'returned'}
 if(o.status!=='paid'||!next||steps[o.stage]!==next||(o.cents>0&&o.refunded>=o.cents))fail(409,'Invalid order transition.')
 if(next==='shipped'&&(typeof tracking!=='string'||!/^[-A-Za-z0-9 .]{3,90}$/.test(tracking.trim())))fail(422,'Tracking reference required.')
 await q.query('UPDATE baytak_orders SET stage=$2,tracking=COALESCE($3,tracking) WHERE id=$1',[o.id,next,next==='shipped'?tracking.trim():null])
 await log(q,o.id,next,actor)
}
module.exports={log,stock,reserve,release,clean,paid,transition}
