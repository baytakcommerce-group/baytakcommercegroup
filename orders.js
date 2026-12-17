const salesEmail='accont.usa@baytakgroup.com'
function subtotal(list){
 return list.reduce((sum,{product,qty})=>sum+Math.round(product.price*100)*qty,0)/100
}
function orderRequest(list,d){
 const lines=list.map(({product:p,qty})=>qty+' × '+p.name+' ['+p.id+'] — $'+(p.price*qty).toFixed(2))
 const body=['Hello Baytak,','I would like to order the following products.','',...lines,'Product subtotal USD '+subtotal(list).toFixed(2),'','Delivery details',d.name,d.email,d.phone,d.address,d.unit,[d.city,d.state,d.zip].filter(Boolean).join(', '),d.country,d.notes?'Notes: '+d.notes:'','Please confirm availability, the final total including shipping and taxes, and the estimated delivery date.'].filter(Boolean).join('\r\n')
 return {body,link:'mailto:'+salesEmail+'?subject=Baytak%20order%20request&body='+encodeURIComponent(body)}
}
