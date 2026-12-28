'use strict'
const {test,before,after}=require('node:test'),assert=require('node:assert/strict')
const {PGlite}=require('@electric-sql/pglite'),fs=require('node:fs'),{TOTP,Secret}=require('otpauth')
const db=new PGlite(),store=require('../api/_lib/store'),admin=require('../api/admin')
const key=require('node:crypto').randomBytes(32).toString('hex'),origin='https://example.org'
before(async()=>{
 for(const f of ['tests/setup.sql','ops/upgrade.sql','ops/workspace.sql'])await db.exec(fs.readFileSync(f,'utf8'))
 store.db=()=>db;store.transaction=f=>db.transaction(f)
 Object.assign(process.env,{PAY_MODE:'test',VERCEL_ENV:'preview',PAY_ORIGIN:origin,BAYTAK_STAFF:JSON.stringify([{role:'owner',name:'owner',hash:store.hash(key)}])})
 for(const k of ['BAYTAK_OWNER_IPS','BAYTAK_OWNER_TOTP','TURNSTILE_SECRET_KEY','TURNSTILE_SITE_KEY'])delete process.env[k]
})
after(()=>db.close())
async function call(action,cookie='',extra={},code=''){
 const headers={origin,'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.1',cookie,...extra}
 const res={setHeader(k,v){if(k==='Set-Cookie')this.cookie=v},status(c){this.code=c;return this},json(data){this.data=data}}
 await admin({method:'POST',headers,body:{action,code}},res)
 return res
}
const auth={authorization:'Bearer '+key}
const login=async code=>call('login','',auth,code)
test('Owner login issues a restricted cookie and rotates sessions, logout revokes server state',async()=>{
 const a=await login()
 assert.equal(a.code,200)
 assert.match(a.cookie,/^__Host-baytak-owner=[a-f0-9]{64}; Path=\/; Max-Age=14400; Secure; HttpOnly; SameSite=Strict$/)
 assert.ok(!JSON.stringify(a.data).includes(key))
 assert.equal((await call('orders','',auth)).code,401)
 assert.equal((await call('orders',a.cookie)).code,200)
 const b=await login()
 assert.equal((await call('orders',a.cookie)).code,401)
 assert.equal((await call('logout',b.cookie)).code,200)
 assert.equal((await call('orders',b.cookie)).code,401)
})
test('Owner origin, network policy, idle and absolute expiry',async()=>{
 const a=await login()
 assert.equal((await call('orders',a.cookie,{origin:'https://example.net'})).code,403)
 process.env.BAYTAK_OWNER_IPS='192.0.2.3'
 assert.equal((await call('orders',a.cookie)).code,403)
 delete process.env.BAYTAK_OWNER_IPS
 await db.exec("UPDATE bt_panel SET updated=now()-interval '16 minutes' WHERE section='owner-session'")
 assert.equal((await call('orders',a.cookie)).code,401)
 const b=await login()
 await db.exec("UPDATE bt_panel SET data=data||'{\"until\":0}'::jsonb WHERE section='owner-session'")
 assert.equal((await call('orders',b.cookie)).code,401)
})
test('Failed attempt window enforced before accepting login, change log contains no credentials',async()=>{
 for(let i=0;i<5;i++)assert.equal((await call('login')).code,401)
 assert.equal((await login()).code,429)
 const log=JSON.stringify((await db.query('select * from bt_changes')).rows)
 assert.ok(log.includes('Sign-in rejected')&&!log.includes(key)&&!log.includes('192.0.2.1'))
 await db.exec("UPDATE baytak_limits SET until_at=now()-interval '1 minute'")
 assert.equal((await login()).code,200)
})
test('Live MFA required, code accepted once, key rotation invalidates session',async()=>{
 process.env.VERCEL_ENV='production';process.env.PAY_MODE='live'
 assert.equal((await login()).code,503)
 const secret=new Secret({size:20})
 process.env.BAYTAK_OWNER_TOTP=secret.base32
 assert.equal((await login()).code,401)
 const code=new TOTP({secret}).generate()
 const a=await login(code)
 assert.equal(a.code,200)
 assert.equal((await login(code)).code,401)
 assert.equal((await call('orders',a.cookie)).code,200)
 process.env.BAYTAK_STAFF='[]'
 assert.equal((await call('orders',a.cookie)).code,401)
})
test('Live checkout requires a configured challenge, correct action and matching hostname',async()=>{
 const challenge=require('../api/_lib/challenge')
 process.env.PAY_MODE='live'
 assert.throws(challenge.siteKey)
 process.env.TURNSTILE_SITE_KEY='site';process.env.TURNSTILE_SECRET_KEY='private'
 await assert.rejects(challenge.verify(''))
 const old=global.fetch
 try{
  const data={success:true,action:'checkout',hostname:'example.org'}
  global.fetch=async()=>({ok:true,json:async()=>data})
  await challenge.verify('sample')
  data.hostname='example.net';await assert.rejects(challenge.verify('sample'))
  data.hostname='example.org';data.action='other';await assert.rejects(challenge.verify('sample'))
  data.action='checkout';data.success=false;await assert.rejects(challenge.verify('sample'))
 }finally{global.fetch=old}
})


test('Checkout attempt limits also apply across networks for a buyer',async()=>{
 for(let n=0;n<8;n++)await store.rate(db,{headers:{'x-vercel-forwarded-for':'192.0.2.'+n}},'buyer','test@example.org')
 await assert.rejects(store.rate(db,{headers:{}},'buyer','test@example.org'),{status:429})
})
test('Oversized webhook stops before a provider request',async()=>{
 const event=require('../api/_lib/providers').event
 await assert.rejects(event({},'stripe',new Request(origin,{method:'POST',body:new Uint8Array(500001)})),/Webhook too large/)
})
