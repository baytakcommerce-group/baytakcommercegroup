const fs=require('node:fs'),vm=require('node:vm')
const products=vm.runInNewContext(fs.readFileSync('catalog.js','utf8')+'\n;products')

const prod=process.env.VERCEL_ENV==='production'
const origin=process.env.PAY_ORIGIN||'https://'+(process.env.VERCEL_URL||'example.invalid')
if(!/^https:\/\/[a-z0-9.-]+$/i.test(origin)||prod&&!process.env.PAY_ORIGIN)throw Error('Configure PAY_ORIGIN')
fs.mkdirSync('store-build',{recursive:true})
for(const path of ['admin','gallery','assets','contact.css','contact.js','GB.jpg','US.jpg','uk-hero.jpg','mark.svg','index.html','payment.html','payment.css','receipt.css','style.css','shop.js','payment.js','catalog.js','markets.js','orders.js'])fs.cpSync(path,'store-build/'+path,{recursive:true})
for(const p of products)if(!/^[A-Z0-9]+$/.test(p.id)||!fs.existsSync(p.image))throw Error('Check product '+p.id)
if(prod){
 const {store}=require('../catalog')
 const markets=structuredClone(require('../markets'))
 for(const region of Object.values(markets))region.prices={}
 fs.writeFileSync('store-build/catalog.js','const store='+JSON.stringify(store)+';const products=[];')
 fs.writeFileSync('store-build/markets.js','const BaytakMarkets='+JSON.stringify(markets)+';')
}
fs.writeFileSync('store-build/robots.txt',prod?'User-agent: *\nDisallow: /admin/\nDisallow: /payment.html\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
console.log(products.length,'base images checked')
