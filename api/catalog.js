'use strict'
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='GET')return res.status(405).json({})
 try{
  const mode=process.env.PAY_MODE
  if(!require('./_lib/public-mode')(mode))throw Error()
  if(req.query?.reviews==='1'){
   const db=require('./_lib/store').db()
   const changes=await db.query("SELECT COALESCE(max(seq),0)::text AS last FROM bt_changes WHERE mode=$1 AND section='reviews'",[mode])
   const version=require('./_lib/store').hash(mode+':'+changes.rows[0].last)
   if(req.query.version===version)return res.status(200).json({version})
   const {rows}=await db.query(`SELECT id,data FROM bt_panel WHERE mode=$1 AND section='reviews'
    AND NOT archived AND data @> '{"published":true}'::jsonb ORDER BY updated DESC,id`,[mode])
   return res.status(200).json({version,reviews:rows.map(r=>({section:'reviews',id:r.id,...r.data}))})
  }
  return res.status(200).json(await require('./_lib/panel').snapshot(require('./_lib/store').db(),mode))
 }catch{return res.status(503).json({error:'Catalog unavailable.'})}
}
