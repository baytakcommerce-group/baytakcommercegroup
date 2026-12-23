'use strict'
function mediaTools({api,panel,add,button}){
 const path=src=>src.startsWith('https://')?src:'/'+src
 function thumb(parent,src,title){
  if(!src||/^(?:\/|\\)/.test(src))return
  const im=add(parent,'img')
  im.alt=title;im.referrerPolicy='no-referrer';im.loading='lazy';im.src=path(src)
  im.onerror=()=>{im.alt='Image unavailable'}
 }
 async function upload(file){
  if(!file||!/^image\/(jpeg|png|webp|avif)$/.test(file.type)||file.size>20*1024*1024)throw Error('Choose a JPG, PNG, WebP or AVIF up to 20 MB.')
  let blob=file
  if(file.size>2097152){
   const bmp=await createImageBitmap(file)
   try{
    const canvas=document.createElement('canvas'),s=Math.min(1,1800/Math.max(bmp.width,bmp.height))
    canvas.width=Math.max(1,Math.round(bmp.width*s));canvas.height=Math.max(1,Math.round(bmp.height*s))
    canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height)
    blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.87))
   }finally{bmp.close()}
  }
  if(!blob||blob.size>2097152)throw Error('Please choose a smaller image.')
  const bytes=await new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(reader.result.split(',')[1])
   reader.onerror=()=>reject(Error('Could not read this image.'))
   reader.readAsDataURL(blob)
  })
  return api('uploadImage',{name:file.name,bytes})
 }
 function picker(parent,onSave,msg){
  const file=add(parent,'input');file.type='file';file.accept='image/jpeg,image/png,image/webp,image/avif';file.hidden=true
  const btn=button(parent,'Upload from computer',()=>file.click())
  btn.className='upload-photo'
  file.onchange=async()=>{
   const selected=file.files[0];file.value=''
   if(!selected)return
   const form=parent.closest('form')
   const controls=[...(form||parent).querySelectorAll('input:not(:disabled),button:not(:disabled),select:not(:disabled),textarea:not(:disabled)')]
   for(const el of controls)el.disabled=true
   if(form)form.dataset.uploading='yes'
   msg.textContent='Uploading…'
   try{
    const result=await upload(selected)
    msg.textContent='Saved to Media Library.'
    await onSave(result)
   }catch(e){msg.textContent=e.message||'Upload failed. Please retry.'}
   finally{
    for(const el of controls)el.disabled=false
    if(form)delete form.dataset.uploading
   }
  }
 }
 function field(form,input,gallery){
  const row=add(form,'div');row.className='media-box'
  const strip=add(row,'div');strip.className='media-strip'
  const bar=add(row,'div');bar.className='media-actions'
  const msg=add(row,'small');msg.setAttribute('role','status')
  const paths=()=>gallery?input.value.split(',').map(s=>s.trim()).filter(Boolean):[input.value.trim()].filter(Boolean)
  function show(){
   strip.replaceChildren()
   paths().forEach((src,i)=>{
    const frame=add(strip,'div')
    thumb(frame,src,'Photo '+(i+1))
    if(gallery)button(frame,'Remove',()=>{input.value=paths().filter((_,j)=>i!==j).join(', ');show()})
   })
  }
  function use(item){
   input.value=gallery?[...new Set([...paths(),item.image])].join(', '):item.image
   show()
  }
  input.addEventListener('input',show);show()
  picker(bar,use,msg)
  button(bar,'Media Library',async()=>{
   msg.textContent='Loading…'
   try{
    const data=await panel('list',{section:'media'})
    msg.textContent=''
    if(!form.isConnected)return
    const modal=add(document.body,'dialog');modal.className='media-picker'
    modal.onclose=()=>modal.remove()
    button(modal,'Close',()=>modal.close())
    add(modal,'h2','Media Library')
    const search=add(modal,'input');search.placeholder='Find an image'
    const list=add(modal,'div')
    function render(){
     list.replaceChildren()
     for(const {data:d} of data){
      if(!(d.name+' '+d.image).toLowerCase().includes(search.value.toLowerCase().trim()))continue
      const btn=button(list,'',()=>{use(d);modal.close()})
      thumb(btn,d.image,d.alt||d.name);add(btn,'span',d.name)
     }
     if(!list.children.length)add(list,'p','No matching photos. Upload a photo first.')
    }
    search.oninput=render;render();modal.showModal()
   }catch(e){msg.textContent=e.message}
  })
 }
 return {field,picker}
}

