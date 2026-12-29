// Vercel supplies the IP-derived country. Never read it from a form, query, cookie or localStorage.
const regions = require('../markets.js')
const states = new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '))
const zipUS = /^(?!00000)\d{5}(?:-\d{4})?$/
const zipGB = /^(?!JE|GY|IM)(?:GIR ?0AA|[A-PR-UWYZ][A-HK-Y]?\d[\dA-Z]? ?\d[ABD-HJLNP-UW-Z]{2})$/
module.exports = async function handler(req,res){
 if(req.method!=='POST')return validate(req,res)
 if(!require('./_lib/public-mode')(process.env.PAY_MODE))return res.status(503).json({error:'Store unavailable.'})
 try{
  const snap=await require('./_lib/panel').snapshot(require('./_lib/store').db(),process.env.PAY_MODE,true)
  // Node request headers are inherited accessors. Preserve the original request.
  return validate(req,res,snap)
 }catch{return res.status(503).json({error:'Pricing unavailable.'})}
}
module.exports.validate=validate
function validate(req,res,pricing=req.pricing){
  res.setHeader('Cache-Control','private, no-store, max-age=0')
  res.setHeader('Vercel-CDN-Cache-Control','no-store')
  const env=process.env
  const detected=env.VERCEL==='1' ? req.headers['x-vercel-ip-country'] : null
  // Optional QA simulation for Pakistan on the sandbox branch only.
  const simulate=detected==='PK' && env.VERCEL_ENV==='preview' &&
    env.VERCEL_GIT_COMMIT_REF==='baytak-payments-v1' &&
    env.PAY_MODE==='test' && env.STRIPE_SECRET_KEY?.startsWith('sk_test_') &&
    ['US','GB'].includes(env.BAYTAK_TEST_COUNTRY)
  const geo=simulate ? env.BAYTAK_TEST_COUNTRY : detected
  const country=geo==='US'||geo==='GB'?geo:(/^[A-Z]{2}$/.test(geo||'')?'other':null)
  const respond=(status,data)=>res.status(status).json({country,...data})
  const fail=(status,error)=>respond(status,{error})
  if(req.method==='GET')return respond(200,{})
  if(req.method!=='POST')return fail(405,'method')
  if(!country||country==='other')return fail(403,'location')
  if(!/^application\/json\b/i.test(req.headers['content-type']||''))return fail(415,'format')
  let body=req.body
  if(typeof body==='string'){try{body=JSON.parse(body)}catch{return fail(400,'format')}}
  if(!body||country!==body.market||body.destination!==country)return fail(403,'location')
  const market={...regions[country],prices:pricing?.prices[country]??regions[country].prices}
  const postal=typeof body.postal==='string'?body.postal.trim().toUpperCase():''
  if(country==='US'?(!zipUS.test(postal)||!states.has(body.state)):!zipGB.test(postal))return fail(422,'address')
  if(!Array.isArray(body.items)||body.items.length<1||body.items.length>Object.keys(market.prices).length)return fail(400,'items')
  let cents=0
  const seen=new Set(),lines=[]
  for(const item of body.items){
    if(!item||typeof item.id!=='string'||!Object.hasOwn(market.prices,item.id)||seen.has(item.id))return fail(403,'unavailable')
    const price=market.prices[item.id]
    if(!Number.isSafeInteger(item.qty)||item.qty<1||item.qty>999||!Number.isFinite(price)||price<=0)return fail(422,'items')
    seen.add(item.id)
    const total=Math.round(price*100)*item.qty
    cents+=total
    lines.push(item.qty+' x ['+item.id+'] '+market.symbol+(total/100).toFixed(2))
  }
  if(cents!==body.cents)return fail(409,'changed')
  return respond(200,{currency:market.currency,cents,lines,recipient:market.email})
}
