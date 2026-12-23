'use strict'
const {createHash}=require('node:crypto')
const {fail}=require('./store')
const max=2*1024*1024
async function prepare(body){
 const raw=body.bytes
 if(typeof raw!=='string'||raw.length>Math.ceil(max/3)*4)fail(413,'Choose a smaller photo.')
 const input=Buffer.from(raw,'base64')
 if(!input.length||input.length>max||input.toString('base64')!==raw)fail(422,'Invalid image.')
 const sharp=require('sharp')
 let bytes
 try{
  const img=sharp(input,{limitInputPixels:32000000,failOn:'error'})
  const info=await img.metadata()
  if(!['jpeg','png','webp','heif'].includes(info.format)||info.format==='heif'&&info.compression!=='av1'||info.pages>1)throw Error()
  for(const [size,quality] of [[1600,84],[1280,77],[960,70]]){
   bytes=await img.clone().rotate().resize(size,size,{fit:'inside',withoutEnlargement:true}).webp({quality}).toBuffer()
   if(bytes.length<=600*1024)break
  }
 }catch{fail(422,'Use a readable still JPG, PNG, WebP or AVIF image.')}
 if(bytes.length>600*1024)fail(413,'Choose a smaller or simpler photo.')
 const id=createHash('sha256').update(bytes).digest('hex')
 const name=String(body.name||'').replace(/\.[^.]+$/,'').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,120)||'Product photo'
 return {id,bytes:bytes.toString('base64'),name,image:'api/image?id='+id}
}
async function save(q,mode,actor,file){
 const {id,image,name,bytes}=file
 await q.query('SELECT pg_advisory_xact_lock(719824)')
 await q.query("INSERT INTO bt_panel(mode,section,id,data,editor) VALUES($1,'image-blob',$2,$3,$4) ON CONFLICT DO NOTHING",[mode,id,JSON.stringify({bytes}),actor])
 const result=await q.query(`INSERT INTO bt_panel(mode,section,id,data,editor) VALUES($1,'media',$2,$3,$4)
 ON CONFLICT(mode,section,id) DO UPDATE SET archived=false,revision=bt_panel.revision+1,updated=now(),editor=excluded.editor WHERE bt_panel.archived
 RETURNING id`,[mode,id,JSON.stringify({image,name,alt:''}),actor])
 if(result.rows.length)await q.query("INSERT INTO bt_changes(mode,section,id,operation,actor) VALUES($1,'media',$2,'upload',$3)",[mode,id,actor])
 return {id,image,name}
}
module.exports={prepare,save}

