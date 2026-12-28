const fs=require('node:fs'),vm=require('node:vm')
const products=vm.runInNewContext(fs.readFileSync('catalog.js','utf8')+'\n;products')

const prod=process.env.VERCEL_ENV==='production'
const origin=process.env.PAY_ORIGIN||'https://'+(process.env.VERCEL_URL||'example.invalid')
if(!/^https:\/\/[a-z0-9.-]+$/i.test(origin)||prod&&!process.env.PAY_ORIGIN)throw Error('Configure PAY_ORIGIN')
fs.mkdirSync('store-build',{recursive:true})
const ownerPath=process.env.BAYTAK_OWNER_PATH||'admin'
if(ownerPath!=='admin'&&!/^owner-[a-z0-9]{16,48}$/.test(ownerPath))throw Error('Check BAYTAK_OWNER_PATH')
if(prod&&ownerPath==='admin')throw Error('Configure BAYTAK_OWNER_PATH for production')
const ownerFiles=['index.html','manifest.webmanifest','desk.js','desk.css','fields.js','tabs.js','icons.js','media.js','media.css','raiwa.css']
for(const existing of fs.readdirSync('store-build')){
 if((existing==='admin'||existing.startsWith('owner-'))&&existing!==ownerPath)throw Error('Use a clean build output directory after changing owner path')
}
fs.mkdirSync('store-build/'+ownerPath,{recursive:true})
for(const file of ownerFiles)fs.copyFileSync('admin/'+file,'store-build/'+ownerPath+'/'+file)
for(const path of ['gallery','assets','contact.css','contact.js','GB.jpg','US.jpg','uk-hero.jpg','mark.svg','index.html','payment.html','payment.css','receipt.css','style.css','shop.js','payment.js','catalog.js','markets.js','orders.js'])fs.cpSync(path,'store-build/'+path,{recursive:true})
for(const p of products)if(!/^[A-Z0-9]+$/.test(p.id)||!fs.existsSync(p.image))throw Error('Check product '+p.id)
if(prod){
 const {store}=require('../catalog')
 const markets=structuredClone(require('../markets'))
 for(const region of Object.values(markets))region.prices={}
 fs.writeFileSync('store-build/catalog.js','const store='+JSON.stringify(store)+';const products=[];')
 fs.writeFileSync('store-build/markets.js','const BaytakMarkets='+JSON.stringify(markets)+';')
}
fs.writeFileSync('store-build/robots.txt',prod?'User-agent: *\nDisallow: /payment.html\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
console.log(products.length,'base images checked')

for(const file of ['index.html','payment.html',ownerPath+'/index.html']){
 const page=fs.readFileSync('store-build/'+file,'utf8')
 for(const match of page.matchAll(/<script\b([^>]*)>/gi)){
  if(!/\bsrc="(?:\.\.\/)?[a-z0-9-]+\.js(?:\?v=[a-z0-9]+)?"/i.test(match[1]))throw Error('Review script in '+file)
 }
}
for(const folder of ['assets','gallery']){
 for(const file of fs.readdirSync('store-build/'+folder,{recursive:true})){
  if(fs.statSync('store-build/'+folder+'/'+file).isFile()&&!/\.(?:webp|avif|png|jpe?g|gif|mp4)$/i.test(file))throw Error('Review media file '+file)
 }
}
