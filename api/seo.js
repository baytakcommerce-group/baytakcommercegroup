'use strict'
const esc=x=>String(x||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const mode=process.env.PAY_MODE,origin=process.env.PAY_ORIGIN
 if(mode!=='live')res.setHeader('X-Robots-Tag','noindex')
 if(req.method!=='GET')return res.status(405).end()
 try{
  if(!require('./_lib/public-mode')(mode)||!/^https:\/\/[\w.-]+$/.test(origin))throw Error()
  const {items}=await require('./_lib/panel').snapshot(require('./_lib/store').db(),mode)
  const sku=req.query.sku
  if(sku===undefined){
   res.setHeader('Content-Type','application/xml; charset=utf-8')
   const paths=['/',...items.map(p=>'/product/'+p.id+'.html')]
   return res.status(200).end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+esc(origin+path)+'</loc></url>').join('')+'</urlset>')
  }
  const p=items.find(i=>i.id===sku)
  if(!p)return res.status(404).end('Product unavailable')
  res.setHeader('Content-Type','text/html; charset=utf-8')
  const src=p.image.startsWith('https://')?p.image:'/'+p.image
  return res.status(200).end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(p.name)} | Baytak Commerce Group</title><meta name="description" content="${esc(p.description)}"><link rel="canonical" href="${origin}/product/${sku}.html">
  <style>body{font:17px/1.6 system-ui;color:#112441;margin:6vh auto;padding:22px;max-width:600px}img{display:block;max-width:100%;height:38vh;object-fit:contain;margin:auto}a{color:#1554e8}main a{display:inline-block;padding:14px 22px;background:#1554e8;color:white;border-radius:12px;text-decoration:none}</style>
  <a href="/">Baytak Commerce Group</a><main><img src="${esc(src)}" alt="${esc(p.name)}"><small>${esc(p.category)}</small><h1>${esc(p.name)}</h1><p>${esc(p.description)}</p><a href="/#item/${sku}">Check local price and availability →</a></main></html>`)
 }catch{return res.status(503).end('Store temporarily unavailable')}
}
