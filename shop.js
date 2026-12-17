const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog'), cats=store.categories;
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
const price=n=>'$'+n.toFixed(2),find=id=>products.find(p=>p.id===id)
function read(k,d){try{return JSON.parse(localStorage.getItem('baytak-'+k))||d}catch{return d}}
let cart=read('cart',{}),saved=read('saved',[]).filter(find),timer,slide=0;
const items=()=>products.filter(p=>cart[p.id]>0).map(product=>({product,qty:cart[product.id]}))
function sync(){
 $('#count').textContent=items().reduce((a,b)=>a+b.qty,0)
 if($('#bag-total'))$('#bag-total').textContent=$('#count').textContent
 document.querySelectorAll('[data-save]').forEach(b=>b.setAttribute('aria-pressed',saved.includes(b.dataset.save)))
 try{localStorage.setItem('baytak-cart',JSON.stringify(cart));localStorage.setItem('baytak-saved',JSON.stringify(saved))}catch{}
}
function note(s){const t=$('#toast');t.textContent=s;clearTimeout(timer);timer=setTimeout(()=>t.textContent='',2300)}
function photo(src,alt=''){return `<img loading="lazy" src="${esc(src||'mark.svg')}" alt="${esc(alt)}">`}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&!e.target.src.endsWith('mark.svg')){e.target.src='mark.svg';e.target.classList.add('fallback')}},true)
const link=(href,label,cls='more')=>`<a class="${cls}" href="#${href}">${label}${icon('arrow')}</a>`
const head=(title,to='shop',label='View all')=>`<div class="row heading"><h2>${title}</h2>${link(to,label)}</div>`
const saveBtn=p=>`<button class="heart" data-save="${p.id}" aria-label="Save ${esc(p.name)}">${icon('heart')}</button>`
function cards(list){return '<div class="grid">'+list.map(p=>`<article>
<a href="#item/${p.id}"><div class="pic">${photo(p.image,p.name)}</div><small>${esc(p.category)}</small><h3>${esc(p.name)}</h3></a>
${saveBtn(p)}<div class="row"><b>${price(p.price)}</b><button aria-label="Add ${esc(p.name)} to cart" data-add="${p.id}">${icon('plus')}</button></div></article>`).join('')+'</div>'}
const picks=['B100','B111','B101','B102','B108','B105','B110','B109'].map(find).filter(Boolean)
const budget=products.filter(p=>p.price<10)
const categoryLinks=()=>cats.map((c,i)=>`<a href="#cat/${i}">${esc(c.name)}${icon('right')}</a>`).join('')
const slides=[
 ['The Baytak edit','Everyday finds.','Better living.','Explore tech, home, fashion and more, all in one place.','shop','Shop all products',store.hero],
 ['Home & kitchen','Small details.','Cozy spaces.','From your first cup of coffee to the last light of the day.','cat/1','Shop home',cats[1].image],
 ['Sports & outdoors','Pack light.','Go further.','Find your next day bag and gear for the journey.','cat/4','Shop outdoors',cats[4].image]]
function hero(){
 const [tag,a,b,desc,url,label,img]=slides[slide]
 $('.hero').className='hero slide'+slide
 $('.hero').innerHTML=`<img class="back" fetchpriority="high" src="${esc(img)}" alt=""><div class="wrap"><div class="copy">
<div class="kicker">${tag}</div><h1>${a}<br><em>${b}</em></h1><p>${desc}</p>${link(url,label,'btn')}
<div class="pager"><button data-slide="-1" aria-label="Previous slide">${icon('left')}</button><button data-slide="1" aria-label="Next slide">${icon('right')}</button>
0${slide+1}<div class="line"><i style="left:${slide*100/3}%"></i></div><span>03</span></div></div></div>`
}
const travel=['B102','B103','4343','4433'].map(find).filter(Boolean)
function calculator(){
 const form=$('#estimate')
 if(!form)return
 function update(){
 const values=[...form.querySelectorAll('input')].map(i=>i.valueAsNumber)
 const [cost,sale,ship,fees]=values
 const profit=Math.round((sale-cost-ship-fees)*100)/100
 $('#profit').textContent=form.checkValidity()&&values.every(Number.isFinite)?(profit<0?'−':'')+price(Math.abs(profit))+'  ·  '+(100*profit/sale).toFixed(1)+'% margin':'Check the amounts above'
 }
 form.onsubmit=e=>e.preventDefault()
 form.oninput=update
 $('#unit').onchange=()=>{$('#cost').value=$('#unit').value;update()}
 update()
}
function shelf(i){
 const c=cats[i],list=products.filter(p=>p.category===c.name)
 return `<section class="wrap block department count-${list.length}" id="dept-${i}"><div class="row heading"><h2>${esc(c.name)} <small>${list.length}</small></h2>${link('cat/'+i,'Shop category')}</div>${cards(list)}</section>`
}
function home(){
 const order=[0,12,2,11,4,3,10,1,6,8,7,9,5,13,...cats.map((_,i)=>i).slice(14)]
 main.innerHTML=`<section class="hero" aria-label="Featured collections"></section>
<section class="wrap block categories" id="departments">${head('Shop by category','shop','All '+products.length+' products')}
<div class="tiles">${cats.map((c,i)=>`<a href="#dept-${i}">${photo(c.image)}<b>${esc(c.name)}</b></a>`).join('')}</div></section>
${shelf(0)}${shelf(12)}
<section class="wrap pair">${[[0,'Sound on.','Shop electronics'],[1,'At home.','Shop home & kitchen']].map(([i,title,action])=>`<a href="#cat/${i}">${photo(cats[i].image)}<div><h2>${title}</h2>${action} ${icon('arrow')}</div></a>`).join('')}</section>
${shelf(2)}${shelf(11)}
<section class="wrap block split feature travel"><div>${photo(cats[4].image,'Green backpack in the mountains')}</div><div><div class="kicker">Shop the set</div><h2>Ready for the road.</h2>
<p>Pack a day bag with the little things that make travel easier.</p>
${travel.map(p=>`<a class="row spec" href="#item/${p.id}"><span>${esc(p.name)}</span><b>${price(p.price)}</b></a>`).join('')}
<button class="btn" data-set>Add set to cart · ${price(travel.reduce((a,p)=>a+p.price,0))}</button></div></section>
${shelf(4)}<div class="blush">${shelf(3)}</div>${shelf(10)}
<div class="wrap"><section class="block split feature" id="story"><div>${photo('assets/0ba-8.jpg')}</div><div><div class="kicker">The weekend edit</div><h2>From the studio<br>to the street.</h2><p>Roll up your mat, grab a tote and head out for the day.</p>${link('weekend','Shop the edit','btn')}</div></section>
</div>
${shelf(1)}${shelf(6)}<div class="tint">${shelf(8)}</div>${shelf(7)}${shelf(9)}${shelf(5)}${shelf(13)}
${order.slice(14).map(shelf).join('')}
<section id="dropship"><div class="wrap split block"><div><div class="kicker">Baytak for business</div><h2>Dropship with Baytak</h2><p>Source products for your store and request delivery directly to your customer.</p>
<ol><li>Pick products and quantities for one destination.</li><li>Choose Dropshipping in your cart and send the request.</li><li>Confirm stock, costs and delivery terms with our team before you commit.</li></ol>
${link('shop','Browse the catalog','btn')} <a class="more" href="mailto:${salesEmail}?subject=Dropshipping%20inquiry">Talk to us ${icon('arrow')}</a></div><div id="video-slot">${store.videoUrl?`<button class="poster" data-video>${photo(store.videoPoster)}<b>▶ &nbsp; ${esc(store.videoTitle)}</b></button>`:photo(store.videoPoster,'Packing a shipment')}</div></div></section>
<section class="wrap block split tools"><div><div class="kicker">Seller tools</div><h2>Estimate your margin</h2><p>Choose a product and enter your own selling price and costs. See how much you could keep on each sale.</p><p>All amounts are in USD per item. These example figures exclude taxes and any costs you leave out.</p></div>
<form id="estimate"><label>Product<select id="unit">${products.map(p=>`<option value="${p.price}">${esc(p.name)}</option>`).join('')}</select></label>
<div class="amounts">${['Product cost','Selling price','Shipping','Other costs'].map((label,i)=>`<label>${label}<input ${i===0?'id="cost"':''} type="number" min="${i===1?0.01:0}" max="1000000" step="0.01" required value="${[products[0].price,79,6,4][i]}"></label>`).join('')}</div>
<div>Estimated profit per sale<output id="profit"></output></div></form></section>
<section class="source"><div class="wrap block"><h2>Looking for something else?</h2><p>Send the product name or a link, the quantity you need and the destination country. Ask our team about sourcing options.</p><a class="btn" href="mailto:${salesEmail}?subject=Product%20sourcing%20request&body=Product%20or%20link%3A%20%0AQuantity%3A%20%0ADestination%3A%20">Request a product ${icon('arrow')}</a></div></section>
<section id="help" class="wrap block faq"><h2>Shopping with Baytak</h2><div>${[
['How do I order?','Add items to your cart and prepare an email request. Send it using your email app or copy the details into a message. A request does not charge you or reserve stock.'],
['Where do you ship?','Include your country and postal code so we can check the delivery route, timing and cost with the supplier. Items may ship separately.'],
['Are prices and images final?','Prices are indicative in USD. Some products are examples and images are illustrative. Ask for verified photos, specifications, taxes and a final quote before ordering.'],
['Can I ship to a customer?','Select Dropshipping in your cart. Request packaging and tracking details for your destination. Confirm availability before listing products in your own shop.'],
['How do returns work?','Request the return window and conditions with your quote. For an issue with a delivery, contact Baytak with your order reference and wait for the correct return address.']
].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`
 hero();calculator()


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
function detail(p){
 main.innerHTML=`<div class="wrap block"><a href="#shop">← All products</a><section class="split product">
 ${photo(p.image,p.name)}<div><div class="kicker">${esc(p.category)}</div><h1>${esc(p.name)}</h1><h3>${price(p.price)} USD</h3><p>${esc(p.description)}</p>
 ${Object.entries(p.specs||{}).map(([k,v])=>`<div class="row spec">${esc(k)}<b>${esc(v)}</b></div>`).join('')}
 <div class="buy"><input type="number" min="1" max="999" value="1" aria-label="Quantity" id="qty"><button class="btn" data-add="${p.id}">Add to cart</button>${saveBtn(p)}</div>
 <p>${p.sample?'Sample listing. ':''}Image for illustration. Confirm availability, final pricing and shipping by email. SKU ${esc(p.id)}</p></div></section>
 ${head('Explore more')}${cards([...products.filter(x=>x.category===p.category),...picks.filter(x=>x.category!==p.category)].filter(x=>x!==p).slice(0,4))}</div>`
}
function route(){
 modal.close()
 let [key,arg]=location.hash.slice(1).split('/')
 let query='';try{query=decodeURIComponent(arg||'')}catch{}
 $('#search input').value=key==='search'?query:''
 if(key==='item'&&find(arg))detail(find(arg))
 else if(key==='cat'&&/^\d+$/.test(arg)&&cats[arg])listing(cats[arg].name,products.filter(p=>p.category===cats[arg].name))
 else if(key==='search')listing('Results for “'+query+'”',products.filter(p=>query.toLowerCase().split(/\s+/).every(word=>[p.name,p.description,p.category,p.id].join(' ').toLowerCase().includes(word))))
 else if(key==='saved')listing('Wishlist',products.filter(p=>saved.includes(p.id)))
 else if(key==='shop')listing('All products',products)
 else if(key==='new')listing('New arrivals',products.slice(-16).reverse())
 else if(key==='budget')listing('Under $10',budget)
 else if(key==='picks')listing('Baytak top picks',picks)
 else if(key==='weekend')listing('The weekend edit',['B104','B109','B110','B103'].map(find).filter(Boolean))
 else if(!$('#departments')||!(key==='departments'||/^dept-\d+$/.test(key)))home()
 document.title=(main.querySelector('h1')?.innerText.replace(/\n/g,' ')||'Shop')+' | Baytak Commerce Group'
 sync();window.scrollTo(0,0);activeLink=null;requestAnimationFrame(refreshBar)
 if(key==='departments'||/^dept-\d+$/.test(key)){

 document.getElementById(key)?.scrollIntoView()
 }
 if(['help','contact','dropship','story'].includes(key))document.getElementById(key)?.scrollIntoView()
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
<div class="category-track">${cats.map((c,i)=>`<a href="#dept-${i}">${esc(c.name)}</a>`).join('')}</div>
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
   const section=Array.from(document.querySelectorAll('.department,#dropship,#help,#contact')).filter(el=>el.getBoundingClientRect().top<=100).pop()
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
function basket(){
 const list=items()
 panel('Your cart',!list.length?'<p>Your cart is empty.</p>'+link('shop','Start shopping','btn'):list.map(({product:p,qty:q})=>`<div class="item">${photo(p.image)}<div><a href="#item/${p.id}">${esc(p.name)}</a><div><button aria-label="Decrease" data-dec="${p.id}">−</button> ${q} <button aria-label="Increase" data-inc="${p.id}">+</button><button data-remove="${p.id}">Remove</button></div></div><b>${price(p.price*q)}</b></div>`).join('')+`
 <h3 class="row">Estimated subtotal <span>${price(list.reduce((s,i)=>s+i.qty*i.product.price,0))}</span></h3>
 <p>USD, before tax and delivery. Prices and availability require confirmation. No payment is taken here.</p>
 <button class="btn" data-request>Prepare order request ${icon('arrow')}</button><button class="continue" data-close>Continue shopping</button>`,'drawer')
}
function prepare(){
 panel('Order request',`<form id="request"><label>Order type<select name="mode"><option>Personal order</option><option>Dropshipping</option></select></label>
 <label>Destination<input name="place" placeholder="Country and postal code" required pattern=".*\\S.*" maxlength="90"></label>
 <label>Notes (optional)<textarea name="notes" maxlength="350" placeholder="Sizes, colors or packaging questions"></textarea></label>
 <p>Leave out payment details and customer names. You’ll review the email before sending.</p><button class="btn">Review request</button></form><button class="continue" data-cart>Back to cart</button>`)
 $('#request').onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(e.target),r=orderRequest(items(),data.get('mode'),data.get('place'),data.get('notes'))
 panel('Review your request',`<p>Send this message to ${salesEmail} using your email app. Nothing has been sent yet.</p><textarea id="draft" readonly aria-label="Order details">${esc(r.body)}</textarea><a class="btn" href="${esc(r.link)}">Open email app</a><button class="continue" data-copy>Copy details</button><button class="continue" data-cart>Back to cart</button>`)
 }
}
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
 if('close'in d)modal.close()
 if('menu'in d)panel('Explore Baytak','<div class="links"><a href="#shop">Shop all</a>'+categoryLinks()+'<a href="#new">New arrivals</a><a href="#picks">Top picks</a><a href="#budget">Under $10</a><a href="#dropship">Dropshipping</a><a href="#contact">Contact us</a></div>','drawer menu')
 if(d.slide){slide=(slide+Number(d.slide)+slides.length)%slides.length;hero()}
 if(d.save){
 const exists=saved.includes(d.save)
 saved=exists?saved.filter(x=>x!==d.save):[...saved,d.save]
 if(location.hash==='#saved')$('#filter').onchange()

 sync();note(exists?'Removed from wishlist':'Saved to wishlist')
 }
 if(d.add){
 const qty=b.closest('.buy')?$('#qty'):null
 if(qty&&(!qty.reportValidity()||!qty.value))return
 cart[d.add]=Math.min(999,(cart[d.add]||0)+Number(qty?.value||1));sync();note('Added to cart')
 }
 if(d.inc||d.dec||d.remove){
 const id=d.inc||d.dec||d.remove
 cart[id]=d.remove?0:Math.min(999,cart[id]+(d.inc?1:-1));sync();basket()
 }
 if('set'in d){travel.forEach(p=>cart[p.id]=Math.min(999,(cart[p.id]||0)+1));sync();basket()}
 if('cart'in d)basket()
 if('request'in d)prepare()
 if('copy'in d){$('#draft').select();try{await navigator.clipboard.writeText($('#draft').value);b.textContent='Copied'}catch{b.textContent=document.execCommand('copy')?'Copied':'Select and copy the text above'}}
 if('video'in d)video()
 if('info'in d)panel('Privacy & terms','<p>Your wishlist and cart are saved in this browser. Clear site data to remove them. A video provider may receive connection data when you play a video.</p><p>Requests are sent through your own email app. Only send details needed for a quote. Product images are illustrative. Confirm specifications, prices, delivery and return terms before purchasing.</p>')
})
route()

