const p=require('./providers'),{fail}=require('./store'),ops=require('./operations')
async function submit(o,r){
 const c=p.config(o.market,true)
 if(!c.methods[o.method]||o.mode!==p.mode())fail(409,'Provider unavailable.')
 if(o.method==='paypal'){
  const pp=await p.paypal(c)
  const reply=r.remote_id?await pp('/v2/payments/refunds/'+encodeURIComponent(r.remote_id)):
   await pp('/v2/payments/captures/'+encodeURIComponent(o.payment_id)+'/refund',{amount:{value:(r.cents/100).toFixed(2),currency_code:o.currency}},r.id)
  if(!reply.id||reply.amount?.value!==(r.cents/100).toFixed(2)||reply.amount.currency_code!==o.currency)throw Error('Review refund')
  return {id:reply.id,state:reply.status==='COMPLETED'?'completed':reply.status==='FAILED'?'failed':'pending'}
 }
 const api=p.stripe(c).refunds
 const reply=r.remote_id?await api.retrieve(r.remote_id):await api.create({amount:r.cents,payment_intent:o.payment_id},{idempotencyKey:r.id})
 if(!reply.id||reply.payment_intent!==o.payment_id||reply.amount!==r.cents||reply.currency!==o.currency.toLowerCase())throw Error('Review refund')
 return {id:reply.id,state:reply.status==='succeeded'?'completed':['failed','canceled'].includes(reply.status)?'failed':'pending'}
}
async function refund(tx,b,actor,role,send=submit){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(b.requestId))fail(400,'Request ID required.')
 const {o,r}=await tx(async q=>{
  const o=(await q.query("SELECT * FROM baytak_orders WHERE id=$1 AND mode=$2 AND status='paid' FOR UPDATE",[b.id,p.mode()])).rows[0]
  if(!o||!o.payment_id||o.cents===0)fail(409,'No refundable payment.')
  const prior=(await q.query('SELECT * FROM bt_refunds WHERE id=$1',[b.requestId])).rows[0]
  if(prior){
   if(prior.order_id!==o.id||prior.cents!==b.cents||prior.actor!==actor&&role!=='owner')fail(409,'Refund request mismatch.')
   return {o,r:prior}
  }
  const left=o.cents-o.refunded
  if(!Number.isSafeInteger(b.cents)||b.cents<1||b.cents>left||role==='support'&&b.cents>=left)fail(403,'Check refund amount or permissions.')
  if((await q.query("SELECT id FROM bt_refunds WHERE order_id=$1 AND state IN ('pending','requested')",[o.id])).rows.length)fail(409,'A refund needs reconciliation.')
  const r=(await q.query('INSERT INTO bt_refunds(id,order_id,cents,actor) VALUES($1,$2,$3,$4) RETURNING *',[b.requestId,o.id,b.cents,actor])).rows[0]
  return {o,r}
 })
 if(['completed','failed'].includes(r.state))return {state:r.state}
 if(!r.remote_id&&Date.now()-new Date(r.created).getTime()>3600000)fail(409,'Check provider history before reconciliation.')
 const reply=await send(o,r)
 return tx(async q=>{
  const row=(await q.query('SELECT * FROM baytak_orders WHERE id=$1 FOR UPDATE',[o.id])).rows[0]
  const current=(await q.query('SELECT * FROM bt_refunds WHERE id=$1 FOR UPDATE',[r.id])).rows[0]
  if(current.remote_id&&current.remote_id!==reply.id)throw Error('Refund mismatch')
  if(['completed','failed'].includes(current.state))return {state:current.state}
  await q.query('UPDATE bt_refunds SET remote_id=$2,state=$3 WHERE id=$1',[r.id,reply.id,reply.state])
  if(reply.state==='completed'){
   const full=row.refunded+r.cents===row.cents
   const cancel=full&&row.stage==='processing'
   if(cancel&&row.breakdown)await ops.stock(q,row,1)
   await q.query('UPDATE baytak_orders SET refunded=refunded+$2,stage=$3 WHERE id=$1',[row.id,r.cents,cancel?'cancelled':row.stage])
   await ops.log(q,row.id,full?'refunded':'partial refund',actor,r.id)
  }
  return {state:reply.state}
 })
}
async function cancel(q,o,actor){
 if(o.status!=='pending')fail(409,'Refund a paid order first.')
 if(o.method!=='paypal'){
  const c=p.config(o.market,true)
  if(!c.methods[o.method])fail(409,'Provider unavailable.')
  const session=await p.stripe(c).checkout.sessions.expire(o.provider_id)
  if(session.status!=='expired')fail(409,'Check provider status.')
 }else{
  const pp=await p.paypal(p.config(o.market,true))
  const order=await pp('/v2/checkout/orders/'+encodeURIComponent(o.provider_id))
  if(!['CREATED','PAYER_ACTION_REQUIRED','APPROVED'].includes(order.status)||order.purchase_units?.some(u=>u.payments?.captures?.length))fail(409,'Check PayPal status.')
 }
 await ops.release(q,o,'cancelled',actor)
}
module.exports={refund,submit,cancel}
