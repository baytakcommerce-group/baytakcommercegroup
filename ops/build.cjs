const fs=require('node:fs'),vm=require('node:vm')
const products=vm.runInNewContext(fs.readFileSync('catalog.js','utf8')+'\n;products')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const prod=process.env.VERCEL_ENV==='production'
const origin=process.env.PAY_ORIGIN||'https://'+(process.env.VERCEL_URL||'example.invalid')
if(!/^https:\/\/[a-z0-9.-]+$/i.test(origin)||prod&&!process.env.PAY_ORIGIN)throw Error('Configure PAY_ORIGIN')
fs.mkdirSync('public/product',{recursive:true})
for(const path of ['admin','gallery','assets','contact.css','contact.js','GB.jpg','US.jpg','uk-hero.jpg','mark.svg','index.html','payment.html','payment.css','receipt.css','style.css','shop.js','payment.js','catalog.js','markets.js','orders.js'])fs.cpSync(path,'public/'+path,{recursive:true})
const paths=['/']
for(const p of products){
 if(!/^[A-Z0-9]+$/.test(p.id)||!fs.existsSync(p.image))throw Error('Check product '+p.id)
 const path='/product/'+p.id+'.html'
 paths.push(path)
 fs.writeFileSync('public'+path,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${esc(p.name)} | Baytak Commerce Group</title><meta name="description" content="${esc(p.description)}">
 ${prod?'<link rel="canonical" href="'+origin+path+'">':'<meta name="robots" content="noindex">'}
 <style>body{font:17px/1.6 system-ui;color:#112441;margin:6vh auto;padding:22px;max-width:600px}img{display:block;max-width:100%;height:38vh;object-fit:contain;margin:auto}a{color:#1554e8}main a{display:inline-block;padding:14px 22px;background:#1554e8;color:white;border-radius:12px;text-decoration:none}</style>
 <a href="/">Baytak Commerce Group</a><main><img src="/${esc(p.image)}" alt="${esc(p.name)}"><small>${esc(p.category)}</small><h1>${esc(p.name)}</h1><p>${esc(p.description)}</p><a href="/#item/${p.id}">Check local price and availability →</a></main></html>`)
}
fs.writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>')
fs.writeFileSync('public/robots.txt',prod?'User-agent: *\nDisallow: /admin/\nDisallow: /payment.html\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
console.log(products.length,'product pages built')

