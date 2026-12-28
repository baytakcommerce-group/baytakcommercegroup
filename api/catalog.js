'use strict'
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='GET')return res.status(405).json({})
 try{
  const mode=process.env.PAY_MODE
  if(!require('./_lib/public-mode')(mode))throw Error()
  return res.status(200).json(await require('./_lib/panel').snapshot(require('./_lib/store').db(),mode))
 }catch{return res.status(503).json({error:'Catalog unavailable.'})}
}
