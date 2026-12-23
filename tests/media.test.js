const {test,before,after}=require('node:test'),assert=require('node:assert/strict')
const fs=require('fs'),sharp=require('sharp'),{PGlite}=require('@electric-sql/pglite')
const store=require('../api/_lib/store'),panel=require('../api/_lib/panel')
const db=new PGlite(),owner={name:'owner',role:'owner'},key='f'.repeat(64)
const run=(b)=>db.transaction(q=>panel.run(q,b,owner,'test'))
before(async()=>{
 Object.assign(process.env,{PAY_MODE:'test',PAY_ORIGIN:'https://example.org',BAYTAK_STAFF:JSON.stringify([{...owner,hash:store.hash(key)}])})
 for(const file of ['tests/setup.sql','ops/upgrade.sql','ops/test-only.sql','ops/workspace.sql'])await db.exec(fs.readFileSync(file,'utf8'))
 store.db=()=>db;store.transaction=fn=>db.transaction(fn)
})
after(()=>db.close())
async function request(body,token=key,id){
 const res={code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(data){this.data=data},end(data){this.data=data}}
 const api=id?require('../api/image'):require('../api/admin')
 await api({method:id?'GET':'POST',headers:{origin:'https://example.org',authorization:'Bearer '+token,'content-type':'application/json'},query:{id},body},res)
 return res
}
const photo={action:'uploadImage',bytes:fs.readFileSync('assets/750-0.jpg').toString('base64'),name:'headphones.jpg'}
test('Owner upload, deduplication, library picker and storefront image',async()=>{
 const res=await request(photo)
 assert.equal(res.code,200)
 const {image,id}=res.data.data
 assert.equal(image,'api/image?id='+id)
 assert.equal((await request(photo)).data.data.id,id)
 const list=await run({section:'media',op:'list'})
 assert.equal(list.length,1);assert.equal(list[0].data.name,'headphones')
 const r=(await run({section:'products',op:'list'})).find(r=>r.id==='B100')
 await run({section:'products',op:'save',key:r.id,revision:r.revision,data:{...r.data,image,gallery:'assets/750-0.jpg, '+image}})
 const snap=await panel.snapshot(db,'test')
 const p=snap.items.find(i=>i.id===r.id)
 assert.equal(p.image,image);assert.ok(p.images.includes(image))
 assert.doesNotMatch(JSON.stringify(snap),/image-blob|"bytes":/)
 const file=await request(null,null,id)
 assert.equal(file.headers['Content-Type'],'image/webp')
 assert.equal((await sharp(file.data).metadata()).format,'webp')
 await run({section:'media',op:'remove',key:id,revision:1})
 assert.equal((await request(null,null,id)).code,200)
 assert.equal((await run({section:'media',op:'list'})).length,0)
 await request(photo)
 assert.equal((await run({section:'media',op:'list'})).length,1)
 process.env.PAY_MODE='live'
 try{assert.equal((await request(null,null,id)).code,404)}finally{process.env.PAY_MODE='test'}
})
test('Reject missing credentials, corrupt, vector and oversized data',async()=>{
 assert.equal((await request(photo,'bad')).code,401)
 for(const bytes of ['bad',Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>').toString('base64')])assert.equal((await request({...photo,bytes})).code,422)
 assert.equal((await request({...photo,bytes:'a'.repeat(3000000)})).code,413)
 await assert.rejects(run({op:'list',section:'image-blob'}))
})
test('Large PNG is resized for product pages',async()=>{
 const bytes=(await sharp({create:{width:2200,height:300,channels:4,background:'#ffffff80'}}).png().toBuffer()).toString('base64')
 const item=await require('../api/_lib/images').prepare({...photo,bytes})
 assert.equal((await sharp(Buffer.from(item.bytes,'base64')).metadata()).width,1600)
})

