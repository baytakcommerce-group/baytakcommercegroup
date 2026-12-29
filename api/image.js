'use strict'
const store=require('./_lib/store')
module.exports=async(req,res)=>{
 const id=req.query?.id,mode=process.env.PAY_MODE
 if(mode!==(process.env.VERCEL_ENV==='production'?'live':'test'))return res.status(404).end()
 if(!['GET','HEAD'].includes(req.method)||typeof id!=='string'||!/^[0-9a-f]{64}$/.test(id)||!['test','live'].includes(mode))return res.status(404).end()
 try{
  const review=req.query.review==='1'
  const sql=review?`SELECT p.data->>'bytes' AS bytes FROM bt_panel p
   JOIN bt_panel r ON r.mode=p.mode AND r.id=p.id AND r.section='reviews'
   WHERE p.mode=$1 AND p.id=$2 AND p.section='review-photo' AND NOT p.archived
   AND NOT r.archived AND r.data @> '{"published":true,"hasPhoto":true}'::jsonb`:
   "SELECT data->>'bytes' AS bytes FROM bt_panel WHERE mode=$1 AND section='image-blob' AND id=$2"
  const r=await store.db().query(sql,[mode,id])
  if(!r.rows.length)return res.status(404).end()
  const data=Buffer.from(r.rows[0].bytes,'base64')
  res.setHeader('Content-Type','image/webp')
  res.setHeader('Content-Length',String(data.length))
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cache-Control',review?'private, no-store':'public, max-age=0, must-revalidate')
  res.status(200).end(req.method==='HEAD'?undefined:data)
 }catch{return res.status(503).end()}
}
