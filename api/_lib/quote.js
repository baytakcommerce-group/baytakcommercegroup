const {fail}=require('./store')
function quote(data,body,rules={}){
 const base=data.cents
 const money=n=>{if(!Number.isSafeInteger(n)||n<0||n>99999999)fail(422,'Review your order total.');return n}
 const code=body.coupon??''
 if(typeof code!=='string'||!/^[-A-Z0-9]{0,32}$/.test(code)||body.coupons||body.giftCard)fail(422,'Use one valid code.')
 const coupons=rules.coupons||{}
 const pct=code&&Object.hasOwn(coupons,code)?coupons[code]:code?null:0
 if(!Number.isInteger(pct)||pct<0||pct>100)fail(422,'Invalid discount code.')
 const discount=Math.floor((base*pct+50)/100),subtotal=base-discount
 const box=/\bp[.\s]*o[.\s]*box\b|\bpost office box\b/i.test(data.customer.address+' '+data.customer.unit)
 const zone=data.market==='US'?data.customer.state:'GB'
 if((box&&rules.noPOBox)||rules.exclude?.includes(zone)||data.items.some(i=>rules.quoteOnly?.includes(i.id)))fail(422,'Contact us for a delivery quote.')
 const shipping=rules.freeAt!=null&&subtotal>=money(rules.freeAt)?0:money(rules.shipping??0)
 const bp=rules.includedTaxBps?.[zone]??0
 if(!Number.isInteger(bp)||bp<0||bp>10000)fail(422,'Check tax settings.')
 const total=money(subtotal+shipping)
 const includedTax=Math.round(total*bp/(10000+bp))
 return {base,discount,code,shipping,includedTax,total}
}
function calculate(req,b){
 const data=require('./store').validate(req,b)
 const config=req.pricing?.rules[data.market]??JSON.parse(process.env['RULES_'+data.market]||'{}')
 const breakdown=quote(data,b,config)
 return {...data,cents:breakdown.total,breakdown}
}
module.exports={quote,calculate}
