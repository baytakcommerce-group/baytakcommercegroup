const {Pool}=require('pg')
const crypto=require('node:crypto')
let pool
const hash=value=>crypto.createHash('sha256').update(value).digest('hex')
const fail=(status,message)=>{throw Object.assign(Error(message),{status,safe:message})}
function db(){
 if(!pool){
  const u=new URL(process.env.PAY_DATABASE_URL)
  if(!['postgresql:','postgres:'].includes(u.protocol))throw Error('database')
  for(const k of [...u.searchParams.keys()])if(k.startsWith('ssl'))u.searchParams.delete(k)
  pool=new Pool({connectionString:u.href,ssl:{rejectUnauthorized:true},max:3,idleTimeoutMillis:8000,connectionTimeoutMillis:5000})
  pool.on('error',()=>console.error('Payment database disconnected'))
 }
 return pool
}
async function transaction(fn){
 const c=await db().connect()
 try{await c.query('BEGIN');const out=await fn(c);await c.query('COMMIT');return out}
 catch(e){await c.query('ROLLBACK').catch(()=>{});throw e}
 finally{c.release()}
}
async function rate(q,req,bucket='checkout',identity){
 const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'unknown').split(',')[0].trim()
 const r=await q.query(`INSERT INTO baytak_limits(k,n,until_at) VALUES($1,1,now()+interval '5 minutes')
 ON CONFLICT(k) DO UPDATE SET n=CASE WHEN baytak_limits.until_at<now() THEN 1 ELSE baytak_limits.n+1 END,
 until_at=CASE WHEN baytak_limits.until_at<now() THEN excluded.until_at ELSE baytak_limits.until_at END RETURNING n`,[hash(bucket+':'+(identity||ip))])
 if(Math.random()<0.05)await q.query('DELETE FROM baytak_limits WHERE until_at<now()')
 if(r.rows[0].n>(bucket==='buyer'?8:18))fail(429,'Too many requests. Try again in five minutes.')
}
function validate(req,body){
 let verified
 const res={setHeader(){},status(code){this.code=code;return this},json(v){verified=v}}
 require('../market').validate({pricing:req.pricing,headers:req.headers,method:'POST',body},res)
 if(res.code!==200)fail(res.code||400,'Check your store, delivery address and current product prices.')
 if(!Number.isSafeInteger(verified.cents)||verified.cents<1||verified.cents>99999999)fail(422,'Unsupported amount.')
 const customer={}
 for(const k of ['name','email','phone','address','unit','city','state','zip','notes']){
  const v=body.customer?.[k]??''
  if(typeof v!=='string'||v.length>(k==='notes'?300:100)||/[<>\0]/.test(v)||k!=='notes'&&/[\r\n]/.test(v))fail(422,'Check your delivery details.')
  customer[k]=v.trim()
 }
 if(!customer.name||!customer.city||!customer.address||!/^\S+@[^\s@]+\.[^\s@]+$/.test(customer.email)||customer.state!==(body.state||"").trim()||customer.zip!==body.postal.trim())fail(422,'Check your delivery details.')
 return {market:verified.country,currency:verified.currency,cents:verified.cents,customer,items:body.items.map(({id,qty},i)=>({id,qty,line:verified.lines[i]}))}
}
module.exports={db,transaction,hash,rate,fail,validate}

