'use strict'
const {randomBytes}=require('node:crypto')
const {TOTP}=require('otpauth')
const store=require('./store')
const cookieName='__Host-baytak-owner'
const deny=()=>store.fail(401,'Sign-in required. Check your key and verification code.')
function cookie(res,value){
 res.setHeader('Set-Cookie',cookieName+'='+value+'; Path=/; Max-Age='+(value?14400:0)+'; Secure; HttpOnly; SameSite=Strict')
}
function network(req){
 const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'unknown').split(',')[0].trim()
 const list=process.env.BAYTAK_OWNER_IPS?.split(',').map(s=>s.trim()).filter(Boolean)
 if(list?.length&&(!list.includes(ip)||ip==='unknown'))store.fail(403,'Access denied.')
 const country=String(req.headers['x-vercel-ip-country']||'')
 return (/^[A-Z]{2}$/.test(country)?country:'--')+' '+store.hash(ip+process.env.BAYTAK_STAFF).slice(0,12)
}
async function log(q,mode,source,event,actor){
 await q.query("INSERT INTO bt_changes(mode,section,id,operation,actor) VALUES($1,'security',$2,$3,$4)",[mode,source,event,actor])
}
async function access(req,res,authenticate){
 const mode=process.env.PAY_MODE,source=network(req),b=req.body||{}
 const secret=process.env.BAYTAK_OWNER_TOTP?.trim().toUpperCase()
 if(mode==='live'&&!/^https:\/\/[a-z0-9.-]+$/i.test(process.env.PAY_ORIGIN))store.fail(503,'Check store configuration.')
 if((mode==='live'&&!secret)||(secret&&!/^[A-Z2-7]{32}$/.test(secret)))store.fail(503,'Configure owner authentication in Vercel.')
 const binding=store.hash(JSON.stringify([process.env.BAYTAK_STAFF,secret,process.env.PAY_ORIGIN,mode]))
 const id=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1)
 if(b.action==='login'){
  if(Buffer.byteLength(JSON.stringify(b))>256)deny()
  const user=await store.transaction(async q=>{
   await q.query('SELECT pg_advisory_xact_lock(719825)')
   const keys=['owner-ip:'+mode+source,'owner-global:'+mode].map(store.hash)
   const limits=await q.query('SELECT k,n FROM baytak_limits WHERE k=ANY($1) AND until_at>now()',[keys])
   if(limits.rows.some(r=>r.n>=(r.k===keys[0]?5:25)))store.fail(429,'Sign-in temporarily locked. Try again in 10 minutes.')
   const owner=authenticate(req.headers.authorization)
   const prior=(await q.query("SELECT data FROM bt_panel WHERE mode=$1 AND section='owner-session' AND id='current'",[mode])).rows[0]?.data
   const now=Date.now()
   let step=0
   if(secret&&owner&&typeof b.code==='string'&&/^\d{6}$/.test(b.code)){
    const delta=new TOTP({secret}).validate({token:b.code,timestamp:now,window:1})
    if(delta!==null)step=Math.floor(now/30000)+delta
   }
   if(!owner||secret&&(!step||prior?.binding===binding&&step<=prior.step)){
    for(const k of keys)await q.query(`INSERT INTO baytak_limits(k,n,until_at) VALUES($1,1,now()+interval '10 minutes')
     ON CONFLICT(k) DO UPDATE SET n=CASE WHEN baytak_limits.until_at<=now() THEN 1 ELSE baytak_limits.n+1 END,
     until_at=CASE WHEN baytak_limits.until_at<=now() THEN excluded.until_at ELSE baytak_limits.until_at END`,[k])
    await log(q,mode,source,'Sign-in rejected','unknown')
    return null
   }
   const raw=randomBytes(32).toString('hex')
   const session={binding,step,source,digest:store.hash(raw),until:now+14400000}
   await q.query(`INSERT INTO bt_panel(mode,section,id,data,editor) VALUES($1,'owner-session','current',$2,$3)
    ON CONFLICT(mode,section,id) DO UPDATE SET data=excluded.data,editor=excluded.editor,updated=now()`,[mode,JSON.stringify(session),owner.name])
   await q.query('DELETE FROM baytak_limits WHERE k=ANY($1)',[keys])
   const changed=prior?.source&&prior.source!==source
   await log(q,mode,source,changed?'Signed in from a different network':'Signed in',owner.name)
   return {owner,raw}
  })
  if(!user)deny()
  cookie(res,user.raw)
  return user.owner
 }
 if(!/^[a-f0-9]{64}$/.test(id||''))deny()
 const logout=b.action==='logout'
 const row=await store.transaction(async q=>{
  const result=await q.query(`UPDATE bt_panel SET updated=now(),data=CASE WHEN $4 THEN data-'digest' ELSE data END
   WHERE mode=$1 AND section='owner-session' AND id='current' AND data->>'binding'=$2 AND data->>'digest'=$3
   AND updated>now()-interval '15 minutes' AND (data->>'until')::bigint>$5 RETURNING editor`,[mode,binding,store.hash(id),logout,Date.now()])
  if(logout&&result.rows.length)await log(q,mode,source,'Signed out',result.rows[0].editor)
  return result.rows[0]
 })
 if(!row)deny()
 if(logout)cookie(res,'')
 return {name:row.editor,role:'owner'}
}
module.exports={access}
