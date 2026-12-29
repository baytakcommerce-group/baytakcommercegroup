launchBaytak(function(products,region,openRegions,geo){
const $=s=>document.querySelector(s), main=$('main'), modal=$('#panel');
const extras=published.filter(x=>!['reviews','redirects','faq'].includes(x.section)&&(x.section!=='collections'||x.skus.split(',').some(id=>products.some(p=>p.id===id.trim()))))
const design=brand[region.code]||{}
if(design.announcement){
 const msg=document.createElement('div');msg.textContent=design.announcement
 msg.style.cssText='text-align:center;padding:12px;background:#eaf2ff;color:#132846'
 document.body.prepend(msg)
}
if(design.accent)document.documentElement.style.setProperty('--blue',design.accent)
if(extras.length){
 const menu=document.createElement('nav');menu.className='wrap block'
 for(const x of extras){
  const a=document.createElement('a');a.href='#read/'+x.id;a.textContent=x.name;a.style.marginRight='20px';menu.append(a)
 }
 (document.querySelector('footer')||document.body.lastElementChild).before(menu)
}
const uk=region.code==='GB',salesEmail=region.email,code=region.code
const only='Available for orders in the '+region.label+' only.'
const currency=new Intl.NumberFormat(region.locale,{style:'currency',currency:region.currency})
const fmtPrice=n=>currency.format(n)
const budgetText='Under '+region.symbol+'10'
const keyFor=k=>'baytak-'+code+'-'+k
const domestic=()=>geo===code
const notice=document.querySelector('#marketNotice')
function helpText(){
 if(geo==='pending')return 'Checking your location before checkout…'
 if(geo==null)return 'Location could not be verified. You can browse, but checkout is unavailable.'
 return only+' Your current location is outside this store’s delivery area.'
}
function refreshGeo(country){
 geo=country
 notice.hidden=domestic()
 notice.querySelector('span').textContent=helpText()
 document.querySelectorAll('[data-now],[data-add],[data-set]').forEach(b=>{
 b.setAttribute('aria-disabled',String(!domestic()))
 b.title=domestic()?'':helpText()
 })
 if(!domestic()&&document.querySelector('#draft'))modal.close()
 if(location.hash.startsWith('#checkout')&&!document.querySelector('#delivery'))route()
 if(location.hash.startsWith('#checkout')&&!domestic()&&document.querySelector('#delivery'))route()
}
function wrongStore(){
 main.innerHTML=`<div class="wrap block shopping"><div class="kicker">Baytak ${region.label}</div><h1>Item unavailable</h1><p>This product is not available in the ${region.label} store.</p><button class="btn" data-switch>Change store</button> &nbsp; ${link('shop','Shop local products')}</div>`
}
function locked(){
 main.innerHTML=`<div class="wrap block shopping"><div class="kicker">Baytak ${region.label}</div><h1>${geo==='pending'?'Checking location':'Checkout unavailable'}</h1><p>${helpText()}</p><button class="btn" data-switch>Choose a store</button> &nbsp; ${link('shop','Keep browsing')}</div>`
}
function actionBlocked(){
 panel('Shopping in the '+region.label+' store','<p>'+helpText()+'</p><button class="btn" data-switch>Choose a store</button><button class="continue" data-close>Keep browsing</button>')
}
function localText(s){
 if(!uk)return s.replace(/colour/gi,m=>m[0]==='C'?'Color':'color')
 return s.replace(/color/gi,m=>m[0]==='C'?'Colour':'colour').replace(/jewelry/gi,m=>m[0]==='J'?'Jewellery':'jewellery').replace(/organizer/gi,m=>m[0]==='O'?'Organiser':'organiser').replace(/Sneakers/g,'Trainers').replace(/Soccer Ball/g,'Football').replace(/\bGray\b/g,'Grey')
}
const localCat=s=>localText(s)
for(const p of products){
 p.name=localText(p.name)
 p.description=localText(p.description)
 p.category=localCat(p.category)
 p.specs=Object.fromEntries(Object.entries(p.specs||{}).map(([k,v])=>[localText(k),localText(String(v))]))
}
const cats=store.categories.map(c=>({...c,name:localCat(c.name)}))
const travel=(uk?['B104','BT234','BT236','4433']:['B102','B103','BT239','BT237']).map(id=>products.find(p=>p.id===id)).filter(Boolean)
const weekends=products.filter(p=>[2,4,11].includes(cats.findIndex(c=>c.name===p.category)))
const galleryPick=(i)=>products.find(p=>p.category===cats[i].name)
const lifestyle=p=>p?.images?.filter(Boolean).at(-1)||p?.image
for(let i=0;i<cats.length;i++){
 const p=galleryPick(i)
 if(p&&!cats[i].image)cats[i].image=lifestyle(p)
}
const available=i=>Boolean(galleryPick(i))
const usStates='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ')


const paths={
truck:'M2 5h12v12H8M4 17H2V5m12 4h4l4 5v3h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
bag:'M4 7h16l1 15H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
heart:'M12 21 3.5 12A5.6 5.6 0 0 1 12 4.7 5.6 5.6 0 0 1 20.5 12Z',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
menu:'M2 5h20M2 12h20M2 19h20',
phone:'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q0 3-7 0Q4 16 2 5Z',
tag:'M3 3h8l11 11-8 8L3 11ZM8 7v1',
arrow:'M3 12h17m-7-7 7 7-7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',plus:'M4 12h16M12 4v16',close:'M5 5l14 14M5 19 19 5'}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const price=fmtPrice,find=id=>products.find(p=>p.id===id)
function read(k,d){try{return JSON.parse(localStorage.getItem(keyFor(k)))||d}catch{return d}}
let cart=read('cart',{}),saved=read('saved',[]).filter(find),timer,slide=0;
const items=()=>products.filter(p=>cart[p.id]>0).map(product=>({product,qty:cart[product.id]}))
const helpDesk=baytakContact(region,find,items,price)
function sync(){
 $('#count').textContent=items().reduce((a,b)=>a+b.qty,0)
 if($('#bag-total'))$('#bag-total').textContent=$('#count').textContent
 document.querySelectorAll('[data-save]').forEach(b=>b.setAttribute('aria-pressed',saved.includes(b.dataset.save)))
 try{localStorage.setItem(keyFor('cart'),JSON.stringify(cart));localStorage.setItem(keyFor('saved'),JSON.stringify(saved))}catch{}
}
function note(s){const t=$('#toast');t.textContent=s;clearTimeout(timer);timer=setTimeout(()=>t.textContent='',2300)}
function photo(src,alt=''){return `<img loading="lazy" src="${esc(src||'mark.svg')}" alt="${esc(alt)}">`}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&!e.target.src.endsWith('mark.svg')){e.target.src='mark.svg';e.target.classList.add('fallback')}},true)
const link=(href,label,cls='more')=>`<a class="${cls}" href="#${href}">${label}${icon('arrow')}</a>`
const head=(title,to='shop',label='View all')=>`<div class="row heading"><h2>${title}</h2>${link(to,label)}</div>`
const saveBtn=p=>`<button class="heart" data-save="${p.id}" aria-label="Save ${esc(p.name)}">${icon('heart')}</button>`
const ratings=new Map()
function indexReviews(records){
 ratings.clear()
 for(const review of records){
  if(review.section!=='reviews'||!review.published||!/^[1-5]$/.test(review.rating))continue
  if(!ratings.has(review.sku))ratings.set(review.sku,[])
  ratings.get(review.sku).push(review)
 }
}
indexReviews(published)
let reviewVersion='',checkingReviews=false
async function refreshReviews(){
 if(checkingReviews||document.visibilityState==='hidden'||!main.querySelector('[data-score]'))return
 checkingReviews=true
 try{
  const res=await fetch('/api/catalog?reviews=1&version='+reviewVersion,{cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!res.ok)return
  const data=await res.json()
  if(!Array.isArray(data.reviews))return
  indexReviews(data.reviews)
  for(const node of main.querySelectorAll('[data-score]'))node.innerHTML=scoreText(node.dataset.score)
  const list=$('#bt-review-list')
  if(list)list.innerHTML=reviewRows(list.dataset.sku)
  reviewVersion=data.version
 }catch{/* Keep the last published ratings during a connection failure. */}
 finally{checkingReviews=false}
}
setInterval(refreshReviews,20000)
document.addEventListener('visibilitychange',refreshReviews)
window.addEventListener('pageshow',e=>{if(e.persisted)refreshReviews()})
main.addEventListener('click',e=>{
 const button=e.target.closest('[data-review-photo]')
 if(button)panel('Customer photo',photo(button.dataset.reviewPhoto,'Customer product photo'),'zoom')
})
function stars(n){
 const units=Math.round(n*2),count=Math.floor(units/2)
 const half=units%2?'<span class="bt-half">★</span>':''
 return '<span class="bt-stars" aria-hidden="true">'+'★'.repeat(count)+half+'☆'.repeat(5-Math.ceil(units/2))+'</span>'
}
function score(id){
 return '<span data-score="'+esc(id)+'">'+scoreText(id)+'</span>'
}
function scoreText(id){
 const list=ratings.get(id)||[]
 if(!list.length)return '<span class="bt-score">'+stars(0)+' No reviews yet</span>'
 const avg=list.reduce((sum,x)=>sum+Number(x.rating),0)/list.length
 return '<span class="bt-score">'+stars(avg)+' '+avg.toFixed(1)+' / 5 ('+list.length+' review'+(list.length===1?'':'s')+')</span>'
}
function customerReviews(id){
 return '<section class="bt-reviews" id="customer-reviews"><h2>Customer reviews</h2>'+score(id)+inboxForm('reviews',id)+
 '<div id="bt-review-list" data-sku="'+esc(id)+'">'+reviewRows(id)+'</div></section>'
}
function reviewRows(id){
 return (ratings.get(id)||[]).map(x=>{
  const src=x.hasPhoto&&/^[a-f0-9]{64}$/.test(x.id)?'/api/image?review=1&id='+x.id:''
  const image=src?'<button class="bt-photo" type="button" data-review-photo="'+esc(src)+'" aria-label="Enlarge customer photo">'+photo(src,'Customer photo of '+find(id).name)+'</button>':''
  return '<div class="bt-review"><strong>'+esc(x.name)+'</strong> '+stars(+x.rating)+' '+x.rating+'/5<p>'+esc(x.message)+'</p>'+image+'</div>'
 }).join('')
}
function cards(list){return '<div class="grid">'+list.map(p=>`<article>
<a href="#item/${p.id}"><div class="pic">${photo(p.image,p.name)}</div><small>${esc(p.category)}</small><h3>${esc(p.name)}</h3>${score(p.id)}</a>
${saveBtn(p)}<div class="row"><b>${price(p.price)}</b></div>${actions(p)}</article>`).join('')+'</div>'}
const featured=products.filter(p=>p.featured)
const picks=featured.length?featured:[0,1,2,4,7,10,11,12].map(galleryPick).filter(Boolean)
const budget=products.filter(p=>p.price<10)
const categoryLinks=()=>cats.map((c,i)=>!available(i)?"":`<a href="#cat/${i}">${esc(c.name)}${icon('right')}</a>`).join('')
const slides=[
 ['Baytak · '+region.name,'Everyday finds.','Better living.','Explore tech, home, fashion and more, all in one place.','shop','Shop all products',uk?'uk-hero.jpg':store.hero],
 ['Home & kitchen','Small details.','Cozy spaces.','From your first cup of coffee to the last light of the day.','cat/1','Shop home',cats[1].image],
 ['Sports & outdoors',uk?'Move more.':'Pack light.','Go further.','Explore everyday gear for an active routine.','cat/4','Shop outdoors',cats[4].image]]
if(design.headline){slides[0][1]=esc(design.headline);slides[0][2]=''}
if(design.subtitle)slides[0][3]=esc(design.subtitle)
if(design.banner)slides[0][6]=design.banner
for(let i=slides.length-1;i>0;i--)if(!available(Number(slides[i][4].split('/')[1])))slides.splice(i,1)
function hero(){
 const [tag,a,b,desc,url,label,img]=slides[slide]
 $('.hero').className='hero slide'+slide
 $('.hero').innerHTML=`<img class="back" fetchpriority="high" src="${esc(img)}" alt=""><div class="wrap"><div class="copy">
<div class="kicker">${tag}</div><h1>${a}<br><em>${b}</em></h1><p>${desc}</p>${link(url,label,'btn')}
<div class="pager"><button data-slide="-1" aria-label="Previous slide">${icon('left')}</button><button data-slide="1" aria-label="Next slide">${icon('right')}</button>
0${slide+1}<div class="line"><i style="left:${slide*100/slides.length}%"></i></div><span>0${slides.length}</span></div></div></div>`
}

function shelf(i){
 const c=cats[i],list=products.filter(p=>p.category===c.name);if(!list.length)return ""
 return `<section class="wrap block department count-${list.length}" id="dept-${i}"><div class="row heading"><h2>${esc(c.name)} <small>${list.length}</small></h2>${link('cat/'+i,'Shop category')}</div>${cards(list)}</section>`
}
function home(){
 const order=[0,12,2,11,4,3,10,1,6,8,7,9,5,13,...cats.map((_,i)=>i).slice(14)]
 main.innerHTML=`<section class="hero" aria-label="Featured collections"></section>
${helpDesk.strip}
<section class="wrap block categories" id="departments">${head('Shop by category','shop','All '+products.length+' products')}
<div class="tiles">${cats.map((c,i)=>!available(i)?"":`<a href="#dept-${i}">${photo(c.image)}<b>${esc(c.name)}</b></a>`).join('')}</div></section>
${shelf(0)}${shelf(12)}
<section class="wrap pair">${[[0,uk?'Stay connected.':'Sound on.','Shop electronics'],[1,'At home.','Shop home & kitchen']].filter(([i])=>available(i)).map(([i,title,action])=>`<a href="#cat/${i}">${photo(cats[i].image)}<div><h2>${title}</h2>${action} ${icon('arrow')}</div></a>`).join('')}</section>
${shelf(2)}${shelf(11)}
<section class="wrap block split feature travel"><div>${photo(uk?lifestyle(find('BT236'))||cats[11].image:cats[4].image,'Travel essentials')}</div><div><div class="kicker">Shop the set</div><h2>Ready for the road.</h2>
<p>Pack a day bag with the little things that make travel easier.</p>
${travel.map(p=>`<a class="row spec" href="#item/${p.id}"><span>${esc(p.name)}</span><b>${price(p.price)}</b></a>`).join('')}
<button class="btn" data-set>Add set to cart · ${price(travel.reduce((a,p)=>a+p.price,0))}</button></div></section>
${shelf(4)}<div class="blush">${shelf(3)}</div>${shelf(10)}
<div class="wrap"><section class="block split feature" id="story"><div>${photo(lifestyle(find(uk?'B110':'B109'))||cats[2].image)}</div><div><div class="kicker">The weekend edit</div><h2>From the studio<br>to the street.</h2><p>Make room for a few weekend essentials.</p>${link('weekend','Shop the edit','btn')}</div></section>
</div>
${shelf(1)}${shelf(6)}<div class="tint">${shelf(8)}</div>${shelf(7)}${shelf(9)}${shelf(5)}${shelf(13)}
${order.slice(14).map(shelf).join('')}
<section id="delivery-info"><div class="wrap split block"><div><div class="kicker">Baytak delivery</div><h2>From our store to your door.</h2><p>Shop directly with Baytak. We coordinate delivery with our shipping partners and help with questions before and after your purchase.</p>
${link('help','Delivery & returns','btn')}</div><div id="video-slot">${store.videoUrl?`<button class="poster" data-video>${photo(store.videoPoster)}<b>▶ &nbsp; ${esc(store.videoTitle)}</b></button>`:photo(store.videoPoster,'Packing a shipment')}</div></div></section>
<section id="help" class="wrap block faq"><h2>Shopping with Baytak</h2><div>${[
...published.filter(x=>x.section==='faq').map(x=>[esc(x.name),esc(x.description)]),
['How do I place an order?','Use Buy Now for one product or check out from your cart. Enter your delivery details, then choose online payment when available, or request a final quote via WhatsApp or email.'],
['Where do you deliver?',only+' Your current location and delivery address must match this store. Some items may arrive separately.'],
['How do I pay?','Choose a debit or credit card, PayPal or Stripe Checkout when available. For a quote, wait for our confirmed total before paying. We do not accept cash on delivery. Never send card or bank details by message.'],
['Are the photos and prices final?','Images are illustrative. Online checkout shows your final total in '+region.currency+'. For quote requests, we confirm delivery and applicable taxes separately.'],
['How do I track or return an order?','Contact Baytak with your order reference for tracking or return instructions. Please confirm the return window before purchase and the address before shipping anything back.']
].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`
 if(!travel.length||travel.some(p=>unavailable.has(p.id)))main.querySelector('.travel')?.remove()
 if(!weekends.length)main.querySelector('#story')?.remove()
 hero()
 if(slides.length===1)main.querySelector('.hero .pager')?.remove()


}
function listing(title,list){
 main.innerHTML=`<div class="wrap block listing"><a href="#home">← Home</a><h1>${esc(title)}</h1>
<div class="row filters"><span id="results"></span><select aria-label="Filter category" id="filter"><option value="">All categories</option>${cats.map(c=>`<option>${esc(c.name)}</option>`).join('')}</select>
<select id="sort" aria-label="Sort products"><option>Featured</option><option>Price low to high</option><option>Price high to low</option><option>Name A–Z</option></select></div><div id="list"></div></div>`
 function update(){
 let a=list.filter(p=>(location.hash!=='#saved'||saved.includes(p.id))&&(!$('#filter').value||p.category===$('#filter').value))
 const sort=$('#sort').selectedIndex
 if(sort)a.sort((a,b)=>sort===3?a.name.localeCompare(b.name):(a.price-b.price)*(sort===1?1:-1))
 $('#results').textContent=a.length+' products'
 $('#list').innerHTML=a.length?cards(a):'<p>No products here yet.</p>'+link('shop','Browse all products','btn')
 sync()
 }
 $('#filter').onchange=$('#sort').onchange=update;update()
}
function inboxForm(section,sku=''){
 const [flag,title]=({contact:['inquiries','Ask a question'],newsletter:['subscribe','Subscribe to updates'],waitlist:['restock','Request a stock alert'],reviews:['feedback','Write a review']})[section]
 if(!design[flag])return ''
 return '<details class="customer-form"><summary>'+title+'</summary><form data-inbox="'+section+'" data-sku="'+esc(sku)+'">'+
 (section==='newsletter'?'':'<label>Display name<input name="name" maxlength="80" required></label>')+
 (section==='reviews'?'<fieldset class="bt-rate"><legend>Your rating</legend>'+[1,2,3,4,5].map(n=>'<label><input type="radio" name="rating" value="'+n+'" required aria-label="'+n+' out of 5 stars"><span aria-hidden="true">★</span></label>').join('')+'</fieldset>':'<label>Email<input type="email" name="email" required maxlength="254"></label>')+
 (['contact','reviews'].includes(section)?'<label>Message<textarea name="message" maxlength="1500" required></textarea></label>':'')+
 (section==='reviews'?'<label>Product photo (optional)<input type="file" data-attachment accept="image/jpeg,image/png,image/webp,image/avif"></label><small>One JPG, PNG, WebP or AVIF up to 10 MB. Avoid faces, addresses and shipping labels.</small><button type="button" data-clear-photo hidden>Remove photo</button>':'')+
 '<label><input name="consent" type="checkbox" required> '+({newsletter:'Email me store updates.',contact:'Use my details to reply.',waitlist:'Email me when this product returns.',reviews:'Publish my display name, rating, review and any photo after moderation.'})[section]+'</label><button type="submit" class="btn">Submit</button><p role="status"></p></form></details>'
}
function soldOut(id){return '<p class="unavailable">Out of stock</p>'+inboxForm('waitlist',id)}
const forms=inboxForm('contact')+inboxForm('newsletter')
if(forms)document.querySelector('main').insertAdjacentHTML('afterend','<section class="wrap block">'+forms+'</section>')
document.addEventListener('change',e=>{
 if(e.target.matches('[data-attachment]'))e.target.form.querySelector('[data-clear-photo]').hidden=!e.target.files.length
})
document.addEventListener('click',e=>{
 if(!e.target.matches('[data-clear-photo]'))return
 e.target.form.querySelector('[data-attachment]').value=''
 e.target.hidden=true
})
async function reviewPhoto(file){
 if(!file.size||file.size>10*1024*1024||!/^image\/(jpeg|png|webp|avif)$/.test(file.type))throw Error()
 if(file.size>2*1024*1024){
  const image=await createImageBitmap(file)
  try{
   const factor=Math.min(1,1500/Math.max(image.width,image.height))
   const canvas=document.createElement('canvas')
   canvas.width=Math.max(1,Math.round(image.width*factor));canvas.height=Math.max(1,Math.round(image.height*factor))
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
   file=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.8))
   if(!file||file.size>2*1024*1024)throw Error()
  }finally{image.close()}
 }
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result.split(',')[1])
  reader.onerror=reject
  reader.readAsDataURL(file)
 })
}
document.addEventListener('submit',async event=>{
 const f=event.target
 if(!f.matches('form[data-inbox]'))return
 event.preventDefault()
 const btn=f.querySelector('button'),msg=f.querySelector('[role=status]')
 if(btn.disabled)return
 btn.disabled=true;msg.textContent='Saving…'
 try{
  const body={...Object.fromEntries(new FormData(f)),...f.dataset,market:code,consent:f.elements.consent.checked}
  const attachment=f.querySelector('[data-attachment]')?.files[0]
  if(attachment){
   try{body.photo=await reviewPhoto(attachment)}catch{msg.textContent='Choose a readable JPG, PNG, WebP or AVIF up to 10 MB.';return}
  }
  const response=await fetch('/api/inbox',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})
  if(!response.ok)throw Error()
  if(body.photo)f.querySelector('[data-clear-photo]').hidden=true
  f.reset();msg.textContent=body.inbox==='reviews'?'Thank you. Your review is awaiting approval.':'Thank you. Your submission was received.'
 }catch{msg.textContent='Please check your details and try again later.'}
 finally{btn.disabled=false}
})

let unavailable=new Set()
function actions(p){
 if(unavailable.has(p.id))return soldOut(p.id)
 return `<div class="actions"><button data-add="${p.id}">Add to Cart</button><button data-now="${p.id}">Buy Now</button></div>`
}
function detail(p){
 const images=[...new Set([p.image,...(p.images||[])].filter(Boolean))]
 const cat=cats.findIndex(c=>c.name===p.category)
 main.innerHTML=`<div class="wrap block"><a href="#home">Home</a> &nbsp; / &nbsp; <a href="#cat/${cat}">${esc(p.category)}</a>
 <section class="split product">
 <div class="gallery">
 <div class="stage"><button id="enlarge" aria-label="Enlarge product photo"></button>
 ${images.length>1?'<button class="backward" data-move="-1" aria-label="Previous photo">'+icon('left')+'</button><button class="forward" data-move="1" aria-label="Next photo">'+icon('right')+'</button>':''}
 <span id="position"></span></div>
 <div class="thumbs">${images.length>1?images.map((src,i)=>`<button aria-label="Show photo ${i+1}" data-thumb="${i}">${photo(src)}</button>`).join(''):''}</div>
 </div><div class="info"><div class="kicker">${esc(p.category)}</div><h1>${esc(p.name)}</h1>
 <button type="button" class="bt-jump">${score(p.id)}</button>
 <h3>${price(p.price)} <small>${region.currency}</small></h3><p>${esc(p.description)}</p>
 <div class="buy"><label for="qty">Quantity</label><button data-less aria-label="Decrease quantity">−</button><input type="number" min="1" max="999" required value="1" id="qty"><button data-more aria-label="Increase quantity">+</button>${saveBtn(p)}</div>
 ${actions(p)}
 <p class="fine"><b>${only}</b> Check delivery and tax details before paying. Product images are illustrative.</p>
 ${helpDesk.product}
 <details open><summary>Product details</summary><div class="row spec">Item number <b>${esc(p.id)}</b></div>
 ${Object.entries(p.specs||{}).map(([k,v])=>`<div class="row spec">${esc(k)}<b>${esc(v)}</b></div>`).join('')}</details>
 <details><summary>Shipping & returns</summary><p>${esc([design.delivery,design.returns].filter(Boolean).join(' ')||'We’ll confirm delivery timing and return terms for your address before you pay.')} For help with an existing order, <a class="blue" href="#contact">contact Baytak</a>.</p></details>
 </div></section>${customerReviews(p.id)}${head('You may also like')}${cards([...products.filter(x=>x.category===p.category),...picks.filter(x=>x.category!==p.category)].filter(x=>x!==p).slice(0,4))}</div>`
 const jump=$('.bt-jump')
 if(jump)jump.onclick=()=>$('#customer-reviews').scrollIntoView({block:'center'})
 let current=0
 function show(i){
   current=(i+images.length)%images.length
   $('#enlarge').innerHTML=photo(images[current],p.name+' · '+(current+1))
   $('#position').textContent=images.length>1?(current+1)+' / '+images.length+'  ·  Zoom':'Zoom'
   main.querySelectorAll('[data-thumb]').forEach((b,j)=>b.setAttribute('aria-pressed',j===current))
 }
 show(0)
 main.querySelectorAll('[data-thumb]').forEach(b=>b.onclick=()=>show(+b.dataset.thumb))
 main.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>show(current+Number(b.dataset.move)))
 $('.gallery').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}}
 let x=0,swiped=false
 const stage=$('#enlarge')
 stage.ontouchstart=e=>{x=e.touches[0].clientX;swiped=false}
 stage.ontouchend=e=>{const diff=e.changedTouches[0].clientX-x;if(Math.abs(diff)>45){swiped=true;show(current+(diff<0?1:-1))}}
 stage.onclick=()=>{if(swiped){swiped=false;return}panel(p.name,photo(images[current],p.name),'zoom')}
 $('[data-less]').onclick=()=>$('#qty').stepDown()
 $('[data-more]').onclick=()=>$('#qty').stepUp()
}
function basket(){
 const list=items()
 const n=list.reduce((sum,i)=>sum+i.qty,0)
 main.innerHTML=`<div class="wrap block shopping"><a href="#shop">← Continue shopping</a><h1>Your cart</h1><p>${only}</p>
 ${!list.length?'<p>Your cart is empty.</p>'+link('shop','Shop all products','btn'):`<div class="columns"><section><h3>${n} item${n===1?'':'s'}</h3>
 ${list.map(({product:p,qty:q})=>`<div class="lineitem">${photo(p.image,p.name)}<div><small>${esc(p.category)}</small><a href="#item/${p.id}">${esc(p.name)}</a><small>${price(p.price)} each</small>
 <div class="stepper"><button data-dec="${p.id}" aria-label="Decrease quantity" ${q===1?'disabled':''}>−</button> ${q} <button data-inc="${p.id}" aria-label="Increase quantity" ${q===999?'disabled':''}>+</button><button data-remove="${p.id}">Remove</button></div></div><b>${price(p.price*q)}</b></div>`).join('')}</section>
 ${summaryBox(list,link('checkout','Checkout','btn'),false)}</div>`}
 </div>`
}
function summaryBox(list,action,showRows=true){
 return `<aside class="summary"><h2>Order summary</h2>
 ${showRows?list.map(({product:p,qty:q})=>`<div class="row mini">${photo(p.image)}<span>${esc(p.name)}<br>Qty ${q}</span><b>${price(p.price*q)}</b></div>`).join(''):''}
 <div class="row spec">Subtotal <b>${price(subtotal(list))}</b></div>
 <div class="row spec">Shipping & tax <span>Reviewed next</span></div>
 <h3 class="row">Estimated total <b>${price(subtotal(list))} ${region.currency}</b></h3>
 <p>Review your total and available payment options before you pay.</p>${action}</aside>`
}
function checkout(id,q){
 if(!domestic()){locked();return}
 if(id&&!find(id)){wrongStore();return}
 const product=find(id)
 const list=id?(product?[{product,qty:Math.min(999,Math.max(1,parseInt(q)||1))}]:[]):items()
 if(list.some(x=>unavailable.has(x.product.id))){main.innerHTML='<section class="wrap block"><h1>Item out of stock</h1>'+link('cart','Review cart','btn')+'</section>';return}
 if(!list.length){main.innerHTML='<div class="wrap block shopping"><h1>No items to check out</h1>'+link('shop','Shop products','btn')+'</div>';return}
const fields=[['Full name','name','name'],['Email','email','email','email'],['Phone (optional)','phone','tel','tel'],['Street address','address','address-line1'],[uk?'Flat or unit (optional)':'Apartment or suite (optional)','unit','address-line2'],[uk?'Town or city':'City','city','address-level2']]
 main.innerHTML=`<div class="wrap block shopping"><a href="${id?'#item/'+id:'#cart'}">← Back to ${id?'product':'cart'}</a>
 <h1>Checkout</h1><div class="columns"><form id="delivery"><h2>Delivery details</h2><p>${only}</p><div class="fields">
 ${fields.map(([label,k,autofill,type])=>`<label>${label}<input type="${type||'text'}" name="${k}" autocomplete="${autofill}" maxlength="100" ${label.includes('(')?'':'required pattern=".*\\S.*"'}></label>`).join('')}
 ${uk?'<label>County (optional)<input name="state" autocomplete="address-level1" maxlength="80"></label>':'<label>State<select name="state" autocomplete="address-level1" required><option value="">Select state</option>'+usStates.map(s=>'<option>'+s+'</option>').join('')+'</select></label>'}
 <label>${uk?'Postcode':'ZIP code'}<input name="zip" required maxlength="10" autocomplete="postal-code" placeholder="${uk?'SW1A 1AA':'10001'}"></label>
 <label class="wide">Delivery country<input name="country" value="${region.name}" readonly></label>
 <label class="wide">Order notes (optional)<textarea name="notes" maxlength="300" placeholder="Size, ${uk?'colour':'color'} or delivery instructions"></textarea></label></div>
 <p class="fine">We check your IP country, delivery region, postal code and items before payment or a quote request. Never include payment details.</p>
 </form>${summaryBox(list,'<div id="validation" role="alert"></div><button type="submit" form="delivery" class="btn">Continue to payment '+icon('arrow')+'</button>')}</div></div>`
 const form=$('#delivery'),btn=$('[form="delivery"]'),err=$('#validation')
 let previous
 try{
  const old=JSON.parse(sessionStorage.getItem('bt-checkout'))
  if(old?.market===code&&Date.now()-old.created<1800000&&old.back===location.hash){
   previous=old
   for(const field of form.elements)if(field.name&&field.name!=='country'&&typeof old.customer[field.name]==='string')field.value=old.customer[field.name]
  }
 }catch{}
 form.onsubmit=async e=>{
   e.preventDefault()
   if(btn.disabled)return
   const data=Object.fromEntries(new FormData(form))
   if(!domestic()){locked();return}
   if(data.country!==region.name){err.textContent=only;return}
   const before=JSON.stringify(data)
   btn.disabled=true;err.textContent='Verifying availability…'
   try{
    const verified=await marketRequest({market:code,destination:code,state:data.state,postal:data.zip,items:list.map(({product,qty})=>({id:product.id,qty})),cents:Math.round(100*subtotal(list))})
    if(!form.isConnected)return
    if(verified.country!==code){refreshGeo(verified.country||null);return}
    if(verified.error){
     err.textContent=verified.error==='address'?(uk?'Enter a valid UK postcode.':'Select a US state and enter a valid ZIP code.'):verified.error==='changed'?'Prices have changed. Refresh and review your cart.':'This order is unavailable in the '+region.label+' store.'
     return
    }
    if(before!==JSON.stringify(Object.fromEntries(new FormData(form)))){err.textContent='Details changed. Please review again.';return}
    if(verified.recipient!==salesEmail||verified.currency!==region.currency||verified.cents!==Math.round(100*subtotal(list)))throw Error('checkout')
    const request=orderRequest(list,data,verified,region)
    try{
     const summary=list.map(({product:p,qty})=>({id:p.id,qty}))
     const draft={market:code,customer:data,items:summary,cents:verified.cents,cart:!id,back:location.hash,attempt:crypto.randomUUID(),created:Date.now()}
     if(previous&&JSON.stringify(previous.items)===JSON.stringify(summary)&&previous.cents===draft.cents&&JSON.stringify(previous.customer)===JSON.stringify(data)){
      draft.attempt=previous.attempt;draft.id=previous.id;draft.method=previous.method
     }
     sessionStorage.setItem('bt-checkout',JSON.stringify(draft))
     location.assign('payment.html')
     return
    }catch{ /* Storage unavailable. Preserve the original quote flow. */ }
    err.textContent=''
    panel('Review your order',`${helpDesk.order(request)}
    <textarea id="draft" readonly aria-label="Order details">${esc(request.body)}</textarea>

    <button class="continue" data-copy>Copy order details</button><button class="continue" data-close>Edit delivery details</button>`)
   }catch{err.textContent='We could not verify this order. Please try again.'}
   finally{btn.disabled=false}
 }
}


function route(){
 modal.close()
 let [key,arg]=location.hash.slice(1).split('/')
 let query='';try{query=decodeURIComponent(arg||'')}catch{}
 $('#search input').value=key==='search'?query:''
 const jump=published.find(x=>x.section==='redirects'&&x.source===location.hash)
 if(jump){location.replace(jump.target);return}
 const article=extras.find(x=>x.id===arg)
 if(key==='read'&&article){
  if(article.section==='collections')listing(article.name,products.filter(p=>article.skus.split(',').map(x=>x.trim()).includes(p.id)))
  else main.innerHTML='<article class="wrap block"><h1>'+esc(article.name)+'</h1><p style="white-space:pre-line">'+esc(article.description)+'</p></article>'
 }
 else if(key==='cart')basket()
 else if(key==='checkout')checkout(arg,location.hash.split('/')[2])
 else if(key==='item')find(arg)?detail(find(arg)):wrongStore()
 else if(key==='cat'&&/^\d+$/.test(arg)&&cats[arg])listing(cats[arg].name,products.filter(p=>p.category===cats[arg].name))
 else if(key==='search')listing('Results for “'+query+'”',products.filter(p=>query.toLowerCase().split(/\s+/).every(word=>[p.name,p.description,p.category,p.id].join(' ').toLowerCase().includes(word))))
 else if(key==='saved')listing('Wishlist',products.filter(p=>saved.includes(p.id)))
 else if(key==='shop')listing('All products',products)
 else if(key==='new')listing('New arrivals',products.slice(-16).reverse())
 else if(key==='budget')listing(budgetText,budget)
 else if(key==='picks')listing('Baytak top picks',picks)
 else if(key==='weekend')listing('The weekend edit',weekends)
 else if(!$('#departments')||!(key==='departments'||/^dept-\d+$/.test(key)))home()
 helpDesk.refresh()
 document.title=(main.querySelector('h1')?.textContent.replace(/\n/g,' ')||'Shop')+' | Baytak Commerce Group'
 sync()
 main.querySelectorAll('[data-add],[data-now],[data-set]').forEach(b=>{b.setAttribute('aria-disabled',String(!domestic()));b.title=domestic()?'':helpText()})
 window.scrollTo(0,0);activeLink=null;requestAnimationFrame(refreshBar)
 if(key==='departments'||/^dept-\d+$/.test(key)){

 document.getElementById(key)?.scrollIntoView()
 }
 if(['help','contact','delivery-info','story'].includes(key))document.getElementById(key)?.scrollIntoView()
}
window.onhashchange=route
// Keep a single category bar outside the short masthead so it can stick across the whole page.
const bar=$('header nav')
const originalLinks=Array.from(bar.querySelectorAll('a'))
bar.className='category-bar'
bar.setAttribute('aria-label','Store navigation')
bar.innerHTML=`<div class="wrap rail">
<button data-menu aria-label="All categories">${icon('menu')}<span>All categories</span></button>
<a class="home-link" href="#home">Home</a>
<button class="step" aria-label="Previous categories">${icon('left')}</button>
<div class="category-track">${cats.map((c,i)=>!available(i)?"":`<a href="#dept-${i}">${esc(c.name)}</a>`).join('')}</div>
<button class="step" aria-label="More categories">${icon('right')}</button>
<button class="rail-cart" data-cart aria-label="Shopping cart">${icon('bag')}<b id="bag-total">0</b></button></div>`
$('header').after(bar)
const track=bar.querySelector('.category-track')
track.prepend(...originalLinks)
const [prev,next]=bar.querySelectorAll('.step')
function arrowState(){
 const bounds=track.getBoundingClientRect()
 for(const a of track.children){
   const rect=a.getBoundingClientRect()
   a.style.opacity=rect.left<bounds.left-1||rect.right>bounds.right+1?'0':'1'
 }
 prev.disabled=track.scrollLeft<2
 next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2
}
for(const [btn,dir] of [[prev,-1],[next,1]]){
 btn.onclick=()=>track.scrollBy({left:dir*(matchMedia("(max-width:520px)").matches?track.clientWidth:Math.max(120,track.clientWidth-205)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
track.addEventListener('scroll',arrowState,{passive:true})
new ResizeObserver(arrowState).observe(track)
let activeLink=null,pendingScroll=false
function refreshBar(){
 pendingScroll=false
 const pinned=bar.getBoundingClientRect().top<=0
 bar.classList.toggle('pinned',pinned)
 const [key,id]=location.hash.slice(1).split('/')
 let hash=location.hash||'#home'
 if($('#departments')){
   const section=Array.from(document.querySelectorAll('.department,#delivery-info,#help,#contact')).filter(el=>el.getBoundingClientRect().top<=100).pop()
   hash=section?'#'+section.id:'#home'
 }else if(key==='cat')hash='#dept-'+id
 else if(key==='item'&&find(id))hash='#dept-'+cats.findIndex(c=>c.name===find(id).category)
 const link=Array.from(bar.querySelectorAll('a')).find(a=>a.hash===hash)
 if(activeLink!==link){
   bar.querySelector('[aria-current]')?.removeAttribute('aria-current')
   activeLink=link
   link?.setAttribute('aria-current','location')
   if(link?.parentElement===track){
     const x=link.getBoundingClientRect(),r=track.getBoundingClientRect()
     if(x.left<r.left||x.right>r.right)track.scrollLeft+=x.left-r.left-(r.width-x.width)/2
   }else if(hash==='#home')track.scrollLeft=0
 }
 arrowState()
}
window.addEventListener('scroll',()=>{
 if(!pendingScroll){pendingScroll=true;requestAnimationFrame(refreshBar)}
},{passive:true})
window.addEventListener('resize',refreshBar)

$('#search').onsubmit=e=>{e.preventDefault();location.hash='search/'+encodeURIComponent($('#search input').value.trim())}
function panel(title,body,cls=''){
 modal.className=cls
 modal.innerHTML=`<div class="row"><h2>${esc(title)}</h2><button data-close aria-label="Close">${icon('close')}</button></div>`+body
 modal.showModal()
}
modal.onclose=()=>{if(!modal.open)modal.innerHTML=''}
function video(){
 try{
 const u=new URL(store.videoUrl)
 if(u.protocol!=='https:')throw Error()
 const host=u.hostname.replace(/^(www\.|m\.)/,''),parts=u.pathname.split('/').filter(Boolean)
 let embed=''
 if(['youtube.com','youtu.be','youtube-nocookie.com'].includes(host)){
 const id=u.searchParams.get('v')||parts.at(-1)
 if(!/^[\w-]{11}$/.test(id))throw Error()
 embed='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1'
 }else if(['vimeo.com','player.vimeo.com'].includes(host)){
 const id=parts.find(p=>/^\d+$/.test(p));if(!id)throw Error()
 embed='https://player.vimeo.com/video/'+id+'?autoplay=1'
 }
 panel(store.videoTitle,(embed?`<iframe title="Store video" src="${embed}" allow="autoplay; fullscreen" allowfullscreen></iframe>`:`<video controls autoplay playsinline src="${esc(u.href)}"></video>`)+`<a target="_blank" rel="noopener" href="${esc(u.href)}">Open original video ↗</a>`,'movie')
 }catch{note('Video unavailable')}
}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a')
 if(a&&a.hash&&a.origin===location.origin&&a.hash===location.hash){e.preventDefault();route();return}
 const b=e.target.closest('button')
 if(!b){if(e.target===modal&&!e.target.closest('button')&&(e.clientX<modal.getBoundingClientRect().left||e.clientY<modal.getBoundingClientRect().top||e.clientX>modal.getBoundingClientRect().right||e.clientY>modal.getBoundingClientRect().bottom))modal.close();return}
 const d=b.dataset
 if('switch' in d){modal.close();openRegions();return}
 if((d.add||d.now||'set'in d)&&!domestic()){actionBlocked();return}
 if('close'in d)modal.close()
 if('menu'in d)panel('Explore Baytak','<div class="links"><a href="#shop">Shop all</a>'+categoryLinks()+'<a href="#new">New arrivals</a><a href="#picks">Top picks</a><a href="#budget">'+budgetText+'</a><a href="#delivery-info">Delivery</a><a href="#contact">Contact us</a></div>','drawer menu')
 if(d.slide){slide=(slide+Number(d.slide)+slides.length)%slides.length;hero()}
 if(d.save){
 const exists=saved.includes(d.save)
 saved=exists?saved.filter(x=>x!==d.save):[...saved,d.save]
 if(location.hash==='#saved')$('#filter').onchange()

 sync();note(exists?'Removed from wishlist':'Saved to wishlist')
 }
 if(d.add||d.now){
 if(!find(d.add||d.now)){wrongStore();return}
 const qty=b.closest('.info')?$('#qty'):null
 if(qty&&!qty.reportValidity())return
 const q=Number(qty?.value||1)
 if(d.now){location.hash='checkout/'+d.now+'/'+q;return}
 cart[d.add]=Math.min(999,(cart[d.add]||0)+q);sync();note('Added to cart')
 }
 if(d.inc||d.dec||d.remove){
 const id=d.inc||d.dec||d.remove
 cart[id]=d.remove?0:Math.min(999,cart[id]+(d.inc?1:-1));sync();basket()
 }
 if('set'in d&&travel.some(p=>unavailable.has(p.id))){note('This set is out of stock.');return}
 if('set'in d){travel.forEach(p=>cart[p.id]=Math.min(999,(cart[p.id]||0)+1));sync();location.hash="cart"}
 if('cart'in d)location.hash='cart'
 
 if('copy'in d){$('#draft').select();try{await navigator.clipboard.writeText($('#draft').value);b.textContent='Copied'}catch{b.textContent=document.execCommand('copy')?'Copied':'Select and copy the text above'}}
 if('video'in d)video()
 if('info'in d)panel('Privacy & terms','<p>Your store choice, wishlist and cart are saved in this browser. We check your IP country for local availability. We also check postal code, region and item details at checkout. Clear site data to remove them. For online payments Baytak stores order and delivery information and sends checkout details to Stripe or PayPal. WhatsApp or your email app receives the message details when you open a draft. A video provider may receive connection data when you play a video.</p><p>Choose WhatsApp or email to send your request. Only share the details needed for your order. Product images are illustrative. Confirm specifications, prices, delivery and return terms before purchasing.</p>')
})
route()
fetch('/api/availability?market='+code,{cache:'no-store'}).then(r=>r.json()).then(x=>{
 if(!Array.isArray(x.out)||localStorage.getItem('baytak-market')!==code)return
 unavailable=new Set(x.out)
 if(travel.some(p=>unavailable.has(p.id)))main.querySelector('.travel')?.remove()
 document.querySelectorAll('[data-now]').forEach(b=>{
  if(unavailable.has(b.dataset.now))b.parentNode.outerHTML=soldOut(b.dataset.now)
 })
}).catch(()=>{})
return refreshGeo
})
