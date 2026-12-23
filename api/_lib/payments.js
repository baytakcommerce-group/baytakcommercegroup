const {randomUUID}=require('node:crypto')
const {hash,fail,validate}=require('./store')
const provider=require('./providers')
async function create(q,req,b,open=provider.start){
 const data=require('./quote').calculate(req,b),c=provider.config(data.market)
 if(!['card','paypal','stripe'].includes(b.method)||!c.methods[b.method])fail(409,'Payment method unavailable.')
 if(typeof b.attempt!=='string'||!(/^[a-f0-9-]{36}$/i.test(b.attempt)))fail(422,'Check your order again.')
 if((b.total??b.cents)!==data.cents)fail(409,'Your total changed. Please review checkout.')
 if(data.cents===0)b={...b,method:'free'}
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
 const ops=require('./operations')
 await ops.reserve(q,{...values,id})
 await q.query('UPDATE baytak_orders SET breakdown=$2 WHERE id=$1',[id,JSON.stringify(data.breakdown)])
 if(!values.cents){
  await ops.paid(q,{...values,id,status:'pending'},{id:'free-'+id})
  return {id,url:null}
 }
 const {external,url}=await open({...values,id},c)
 await q.query('UPDATE baytak_orders SET provider_id=$2,redirect=$3 WHERE id=$1',[id,external,url])
 return {id,url}
}
async function settle(q,o,payment){
 if(!payment?.id||payment.cents!==o.cents||payment.currency!==o.currency)throw Error('Payment mismatch')
 if(o.status==='paid'&&o.payment_id===payment.id)return
 if(!['pending','expired'].includes(o.status))throw Error('Check duplicate payment')
 await require('./operations').paid(q,o,payment)
}
async function receive(q,c,method,event){
 if(!event?.external)return
 const channel=method==='stripe'?event.method:'paypal'
 if(method==='stripe'&&!['stripe','card'].includes(channel))return
 const o=(await q.query('SELECT * FROM baytak_orders WHERE mode=$1 AND method=$2 AND provider_id=$3 FOR UPDATE',[provider.mode(),channel,event.external])).rows[0]
 if(!o)return
 if(method==='stripe'&&(event.ref!==o.id||event.market!==o.market))throw Error('Unmatched reference')
 if(event.expired){
  await require('./operations').release(q,o)
  return
 }
 if(method==='paypal'&&(o.status==='paid'||(o.status==='expired'&&!event.captured)))return
 const payment=method==='paypal'?await provider.capture(o,c,event.pp):event.payment
 if(!payment)throw Error('Awaiting capture')
 await settle(q,o,payment)
}
module.exports={create,settle,receive}
