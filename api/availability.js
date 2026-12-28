const store=require('./_lib/store'),p=require('./_lib/providers')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private,no-store')
 if(!require('./_lib/public-mode')(process.env.PAY_MODE))return res.status(503).json({error:'Store unavailable.'})
 try{
  const m=req.query.market
  if(req.method!=='GET'||!['GB','US'].includes(m))return res.status(400).json({})
  const mode=p.mode()
  const available=await store.transaction(async q=>{
   await require('./_lib/operations').clean(q,mode)
   return (await q.query('SELECT sku FROM bt_inventory WHERE mode=$1 AND market=$2 AND available>0',[mode,m])).rows.map(i=>i.sku)
  })
  res.json({out:Object.keys((await require('./_lib/panel').snapshot(store.db(),mode,true)).prices[m]).filter(id=>!available.includes(id))})
 }catch{res.status(503).json({error:'Stock unavailable'})}
}
