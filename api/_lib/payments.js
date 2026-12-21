const {randomUUID}=require('node:crypto')
const {hash,fail,validate}=require('./store')
const provider=require('./providers')
async function create(q,req,b,open=provider.start){
 const data=validate(req,b),c=provider.config(data.market)
 if(!['card','paypal','stripe'].includes(b.method)||!c.methods[b.method])fail(409,'Payment method unavailable.')
 if(typeof b.attempt!=='string'||!(/^[a-f0-9-]{36}$/i.test(b.attempt)))fail(422,'Check your order again.')
 const values={...data,method:b.method,mode:provider.mode()}
 const fingerprint=hash(JSON.stringify(values)),key=hash(b.attempt)
 const id='BT-'+randomUUID().replaceAll('-','').slice(0,28)
 const inserted=await q.query(`INSERT INTO baytak_orders(id,attempt,fingerprint,mode,market,currency,cents,customer,items,method)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(attempt) DO NOTHING RETURNING id`,
 [id,key,fingerprint,values.mode,data.market,data.currency,data.cents,JSON.stringify(data.customer),JSON.stringify(data.items),b.method])
 if(!inserted.rows.length){
  const old=(await q.query('SELECT * FROM baytak_orders WHERE attempt=$1 FOR UPDATE',[key])).rows[0]
  if(!old||old.fingerprint!==fingerprint)fail(409,'A payment is already open for this checkout. Return to that provider or contact Baytak.')
  return {id:old.id,url:old.status==='pending'?provider.safeRedirect(old.method,old.redirect):null}
 }
 const {external,url}=await open({...values,id},c)
 await q.query('UPDATE baytak_orders SET provider_id=$2,redirect=$3 WHERE id=$1',[id,external,url])
 return {id,url}
}
async function settle(q,o,payment){
 if(!payment?.id||payment.cents!==o.cents||payment.currency!==o.currency)throw Error('Payment mismatch')
 if(o.status==='paid'&&o.payment_id===payment.id)return
 if(o.status!=='pending')throw Error('Check duplicate payment')
 await q.query("UPDATE baytak_orders SET status='paid',paid_at=now(),payment_id=$2,redirect=NULL WHERE id=$1",[o.id,payment.id])
}
async function receive(q,c,method,event){
 if(!event?.external)return
 const channel=method==='stripe'?event.method:'paypal'
 if(method==='stripe'&&!['stripe','card'].includes(channel))return
 const o=(await q.query('SELECT * FROM baytak_orders WHERE mode=$1 AND method=$2 AND provider_id=$3 FOR UPDATE',[provider.mode(),channel,event.external])).rows[0]
 if(!o)return
 if(method==='stripe'&&(event.ref!==o.id||event.market!==o.market))throw Error('Unmatched reference')
 if(event.expired){
  if(o.status==='pending')await q.query("UPDATE baytak_orders SET status='expired',redirect=NULL WHERE id=$1",[o.id])
  return
 }
 if(method==='paypal'&&o.status==='paid')return
 const payment=method==='paypal'?await provider.capture(o,c,event.pp):event.payment
 if(!payment)throw Error('Awaiting capture')
 await settle(q,o,payment)
}
module.exports={create,settle,receive}
