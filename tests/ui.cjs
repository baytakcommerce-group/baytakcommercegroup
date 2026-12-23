const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert/strict')
const read=f=>fs.readFileSync('public/'+f,'utf8')
const id='BT-'+'a'.repeat(28)
async function test(admin){
 const file=admin?'admin/index.html':'payment.html'
 const {window:w}=new JSDOM(read(file),{url:'https://example.org/'+file+'?order='+id,runScripts:'outside-only',pretendToBeVisual:true})
 try{
 const d=w.document
 let calls=0
 w.sessionStorage.setItem('bt-access-'+id,'sample')
 w.fetch=async(url,options)=>{
 calls++
 return {ok:true,json:async()=>admin?{mode:'test',user:{role:'owner',name:'QA'},data:[{market:'US',sku:'B100',available:5}]}:{market:'US',mode:'test',method:'card',currency:'USD',cents:4900,status:calls===1?'pending':'paid'}}}
 w.eval([...d.querySelectorAll('script[src]')].map(s=>read(new URL(s.src).pathname.slice(1))).join('\n;'))
 if(admin)d.querySelector('#login').dispatchEvent(new w.Event('submit',{cancelable:true}))
 await new Promise(r=>setTimeout(r,admin?150:3950))
 assert.match(d.body.textContent,admin?/Cobalt Over-Ear Headphones/:/Test payment confirmed/)
 console.log(file,'passed',calls)
 }finally{w.close()}
}
Promise.all([test(true),test(false)]).catch(e=>{console.error(e);process.exitCode=1})
