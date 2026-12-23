// Local QA only. Requires fresh local PostgreSQL and an empty disposable database.
const fs=require('fs'),assert=require('node:assert/strict'),{Pool}=require('pg'),pay=require('../api/_lib/payments')
const pool=new Pool({host:'127.0.0.1',port:55987,user:'localqa',database:'postgres',password:process.env.BAYTAK_QA_PASSWORD,max:3,connectionTimeoutMillis:5000})
Object.assign(process.env,{PAY_MODE:'test',US_PRICING:'inclusive',PAY_DATABASE_URL:'offline',PAY_ORIGIN:'https://example.com',STRIPE_SECRET_KEY:'sk_test_local',STRIPE_WEBHOOK_SECRET:'whsec_local',VERCEL:'1'})
const schema='qa_'+Date.now()
async function tx(fn){
 const c=await pool.connect()
 try{await c.query('BEGIN');await c.query('SET LOCAL search_path TO '+schema);const v=await fn(c);await c.query('COMMIT');return v}
 catch(e){await c.query('ROLLBACK');throw e}
 finally{c.release()}
}
const create=()=>tx(q=>pay.create(q,{headers:{'x-vercel-ip-country':'US','content-type':'application/json'}},{market:'US',method:'card',destination:'US',items:[{id:'B100',qty:1}],attempt:crypto.randomUUID(),state:'NY',postal:'10001',customer:{name:'Test',city:'NY',state:'NY',address:'Example 1',zip:'10001',email:'qa@example.com'},cents:4900},async o=>({external:o.id,url:'https://checkout.stripe.com/test'})))
async function main(){
 await pool.query('CREATE SCHEMA '+schema)
 const c=await pool.connect()
 try{
 await c.query('SET search_path TO '+schema)
 for(const file of ['tests/setup.sql','ops/upgrade.sql','ops/upgrade.sql','ops/test-only.sql'])await c.query(fs.readFileSync(file,'utf8'))
 await c.query("UPDATE bt_inventory SET available=1 WHERE sku='B100'")
 }finally{c.release()}
 const rs=await Promise.allSettled([create(),create()])
 assert.equal(rs.filter(r=>r.status==='fulfilled').length,1)
 assert.match(rs.find(r=>r.reason).reason.message,/Out of stock/)
 console.log('Last item: 1 purchase + 1 out of stock')
 await tx(q=>q.query("UPDATE bt_inventory SET available=50 WHERE sku='B100'"))
 const ms=[],start=performance.now()
 const batch=await Promise.allSettled(Array.from({length:150},async()=>{const t=performance.now();try{return await create()}finally{ms.push(performance.now()-t)}}))
 const ok=batch.filter(x=>x.status==='fulfilled').length,conflict=batch.filter(x=>x.reason?.status===409).length
 ms.sort((a,b)=>a-b)
 console.log({ok,conflict,errors:150-ok-conflict,pool:pool.totalCount,p95Ms:ms[142],totalMs:performance.now()-start})
 assert.equal(ok,50);assert.equal(conflict,100)
 const state=await tx(q=>q.query("SELECT available FROM bt_inventory WHERE sku='B100'"))
 assert.equal(state.rows[0].available,0)
 const snapshot=await tx(q=>q.query('SELECT * FROM baytak_orders ORDER BY id'))
 await tx(async q=>{
  await q.query('CREATE TEMP TABLE restored (LIKE baytak_orders INCLUDING ALL) ON COMMIT DROP')
  await q.query('INSERT INTO restored SELECT * FROM json_populate_recordset(NULL::baytak_orders,$1::json)',[JSON.stringify(snapshot.rows)])
  assert.deepEqual((await q.query('SELECT * FROM restored ORDER BY id')).rows,snapshot.rows)
 })
 console.log('Local orders JSON roundtrip passed')
}
main().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>pool.end())
