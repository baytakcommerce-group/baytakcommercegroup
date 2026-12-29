const {fail}=require('./store')
const mode=()=>process.env.PAY_MODE
const live=()=>mode()==='live'
function config(market,webhook=false){
 if(!['US','GB'].includes(market))fail(400,'Invalid market.')
 const val=k=>process.env[k]
 const origin=process.env.PAY_ORIGIN
 const ready=!!((webhook||process.env[market+'_PRICING']==='inclusive')&&process.env.PAY_DATABASE_URL&&/^https:\/\/[\w.-]+$/.test(origin||'')&&(mode()==='test'&&process.env.VERCEL_ENV!=='production'||live()&&process.env.VERCEL_ENV==='production'&&!process.env.BAYTAK_TEST_COUNTRY&&process.env.BAYTAK_MANUAL_APPROVED==='yes'&&process.env.PAY_LIVE_CONFIRM==='PRICES_STOCK_AND_SHIPPING_VERIFIED'))
 const stripeKey=val('STRIPE_SECRET_KEY'),stripeHook=val('STRIPE_WEBHOOK_SECRET')
 const ppId=val('PAYPAL_CLIENT_ID'),ppKey=val('PAYPAL_CLIENT_SECRET'),ppHook=val('PAYPAL_WEBHOOK_ID')
 const stripeOn=!!(ready&&stripeHook&&stripeKey?.startsWith(live()?'sk_live_':'sk_test_'))
 const methods={card:stripeOn,paypal:!!(ready&&ppId&&ppKey&&ppHook),stripe:stripeOn}
 return {origin,market,methods,stripeKey,stripeHook,ppId,ppKey,ppHook}
}
async function json(url,init){
 const r=await fetch(url,{...init,redirect:'error',signal:AbortSignal.timeout(9500)})
 if(!r.ok)throw Error('Provider request failed '+r.status)
 return r.json()
}
async function paypal(c){
 const url=live()?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com'
 const token=await json(url+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(c.ppId+':'+c.ppKey).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'})
 return (path,data,key)=>json(url+path,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+token.access_token,'Content-Type':'application/json',...(key?{'PayPal-Request-Id':key}:{})},body:data?JSON.stringify(data):undefined})
}
const stripe=c=>require('stripe')(c.stripeKey,{timeout:9000,maxNetworkRetries:0})
function safeRedirect(method,url){
 const hosts={paypal:['www.paypal.com','www.sandbox.paypal.com'],card:['checkout.stripe.com'],stripe:['checkout.stripe.com']}
 const target=new URL(url)
 if(target.protocol!=='https:'||!hosts[method]?.includes(target.host)||target.username||target.password)throw Error('Unexpected redirect')
 return target.href
}
async function start(o,c){
 const back=c.origin+'/payment.html?order='+o.id
 const cancel=back+'&cancel=1'
 const label='Baytak '+o.id
 let external,url
 if(o.method!=='paypal'){
  const s=await module.exports.stripe(c).checkout.sessions.create({mode:'payment',expires_at:Math.floor(Date.now()/1000)+1920,adaptive_pricing:{enabled:false},allowed_payment_method_types:o.method==='card'?['card']:['card','link'],customer_email:o.customer.email,client_reference_id:o.id,metadata:{order:o.id,market:o.market,method:o.method},payment_intent_data:{metadata:{order:o.id}},line_items:[{quantity:1,price_data:{currency:o.currency.toLowerCase(),unit_amount:o.cents,product_data:{name:label}}}],success_url:back,cancel_url:cancel},{idempotencyKey:o.id})
  external=s.id;url=s.url
 }else if(o.method==='paypal'){
  const pp=await paypal(c),d=o.customer
  const s=await pp('/v2/checkout/orders',{intent:'CAPTURE',payment_source:{paypal:{experience_context:{user_action:'PAY_NOW',shipping_preference:'SET_PROVIDED_ADDRESS',return_url:back,cancel_url:cancel}}},purchase_units:[{reference_id:o.id,invoice_id:o.id,amount:{currency_code:o.currency,value:(o.cents/100).toFixed(2)},shipping:{name:{full_name:d.name},address:{address_line_1:d.address,address_line_2:d.unit||undefined,admin_area_2:d.city,admin_area_1:d.state||undefined,postal_code:d.zip,country_code:o.market}}}]},o.id)
  external=s.id;url=s.links?.find(l=>['payer-action','approve'].includes(l.rel))?.href
 }
 if(!external)throw Error('Missing provider reference')
 return {external,url:safeRedirect(o.method,url)}
}
async function capture(o,c,pp){
 const path='/v2/checkout/orders/'+encodeURIComponent(o.provider_id)
 let order=await pp(path)
 if(order.id!==o.provider_id||order.purchase_units?.length!==1||order.purchase_units[0].reference_id!==o.id)throw Error('Reference mismatch')
 const unit=order.purchase_units[0]
 if(unit.amount.currency_code!==o.currency||unit.amount.value!==(o.cents/100).toFixed(2))throw Error('Price mismatch')
 if(order.status==='APPROVED'){
  await pp(path+'/capture',{},'cap-'+o.id)
  order=await pp(path)
 }
 const paid=order.purchase_units?.[0]?.payments?.captures
 if(order.status!=='COMPLETED'||order.id!==o.provider_id||paid?.length!==1||paid[0].status!=='COMPLETED')return null
 return {id:paid[0].id,cents:Math.round(Number(paid[0].amount.value)*100),currency:paid[0].amount.currency_code}
}
async function event(c,method,request){
 const h=k=>request.headers.get(k)
 if(!request.body||Number(h('content-length'))>500000)throw Error('Invalid webhook size')
 const chunks=[]
 let size=0
 for await(const chunk of request.body){
  size+=chunk.byteLength
  if(size>500000)throw Error('Webhook too large')
  chunks.push(chunk)
 }
 const raw=Buffer.concat(chunks,size)
 if(method==='stripe'){
  const e=stripe(c).webhooks.constructEvent(raw,h('stripe-signature'),c.stripeHook)
  if(e.livemode!==live()||!['checkout.session.completed','checkout.session.expired'].includes(e.type))return
  const s=e.data.object
  if(!s.client_reference_id?.startsWith('BT-'))return
  if(s.payment_status!=='paid'&&e.type!=='checkout.session.expired')return
  return {method:s.metadata?.method,market:s.metadata?.market,external:s.id,ref:s.client_reference_id,expired:e.type==='checkout.session.expired',payment:{id:s.payment_intent,cents:s.amount_total,currency:s.currency.toUpperCase()}}
 }
 const e=JSON.parse(raw)
 if(!['paypal-auth-algo','paypal-cert-url','paypal-transmission-id','paypal-transmission-sig','paypal-transmission-time'].every(k=>h(k)))throw Error('Missing signature')
 const pp=await paypal(c)
 const result=await pp('/v1/notifications/verify-webhook-signature',{auth_algo:h('paypal-auth-algo'),cert_url:h('paypal-cert-url'),transmission_id:h('paypal-transmission-id'),transmission_sig:h('paypal-transmission-sig'),transmission_time:h('paypal-transmission-time'),webhook_id:c.ppHook,webhook_event:e})
 if(result.verification_status!=='SUCCESS')throw Error('Invalid signature')
 if(e.event_type==='CHECKOUT.ORDER.APPROVED')return {external:e.resource.id,pp}
 if(e.event_type==='PAYMENT.CAPTURE.COMPLETED')return {captured:true,external:e.resource.supplementary_data?.related_ids?.order_id,pp}
}
module.exports={stripe,mode,config,start,capture,event,paypal,safeRedirect}
