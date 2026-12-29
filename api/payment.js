const store=require('./_lib/store')
const provider=require('./_lib/providers')
const challenge=require('./_lib/challenge')
const payments=require('./_lib/payments')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 let stage='request'
 try{
  if(req.method!=='POST'||!/^application\/json\b/i.test(req.headers['content-type']||''))store.fail(405,'POST JSON only.')
  if(Number(req.headers['content-length'])>32000||Buffer.byteLength(JSON.stringify(req.body||{}))>32000)store.fail(413,'Order too large.')
  const b=req.body||{}
  if(b.action!=='status'&&!require('./_lib/public-mode')(provider.mode()))store.fail(503,'Store unavailable.')
  if(b.action==='options'){
   const c=provider.config(b.market)
   return res.status(200).json({siteKey:challenge.siteKey(),methods:c.methods,mode:provider.mode()==='live'?'live':'test'})
  }
  if(!process.env.PAY_DATABASE_URL)store.fail(503,'Online payments unavailable.')
  if(req.headers.origin!==process.env.PAY_ORIGIN)store.fail(403,'Use the official store domain.')
  if(b.action==='quote'){
   await store.rate(store.db(),req,'quote')
   const pricing=await require('./_lib/panel').snapshot(store.db(),provider.mode(),true)
   const data=require('./_lib/quote').calculate({headers:req.headers,pricing},b)
   return res.status(200).json(data.breakdown)
  }
  if(b.action==='status'){
   if(!/^BT-[a-f0-9]{28}$/.test(b.id))store.fail(400,'Invalid reference.')
   const o=(await store.db().query('SELECT status,mode,market,currency,cents,method,stage,tracking,refunded FROM baytak_orders WHERE id=$1 AND mode=$2 AND attempt=$3',[b.id,provider.mode(),store.hash(String(b.attempt||''))])).rows[0]
   if(!o)store.fail(404,'Order not found.')
   return res.status(200).json(o)
  }
  if(b.action!=='create')store.fail(400,'Invalid request.')
  stage='limit'
  await store.rate(store.db(),req)
  stage='verification'
  await challenge.verify(b.challenge)
  stage='buyer'
  if(typeof b.customer?.email==='string')await store.rate(store.db(),req,'buyer',b.customer.email.trim().toLowerCase())
  stage='inventory'
  await store.transaction(q=>require('./_lib/operations').clean(q,provider.mode()))
  stage='pricing'
  const result=await store.transaction(async q=>{
   const pricing=await require('./_lib/panel').snapshot(q,provider.mode(),true,true)
   stage='order'
   const result=await payments.create(q,{headers:req.headers,pricing},b,async(order,config)=>{
    stage=order.method==='paypal'?'paypal':'stripe'
    const session=await provider.start(order,config)
    stage='save'
    return session
   })
   stage='commit'
   return result
  })
  res.status(200).json(result)
 }catch(e){
  const status=e.safe?e.status:503
  if(req.body?.action==='create'){
   const reason=['StripeAuthenticationError','StripeInvalidRequestError','StripePermissionError','StripeConnectionError','StripeRateLimitError','TimeoutError'].includes(e.type||e.name)?(e.type||e.name):'unavailable'
   const sql=['23505','23514','23502','42703','42P01','42501','22P02'].includes(e.code)?e.code:undefined
   console.warn('Checkout stopped',{stage,status,reason,sql})
  }
  res.status(status).json({stage,error:e.safe||'Payment could not be opened. Check your order before retrying.'})
 }
}
