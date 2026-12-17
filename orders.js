// Replace this handoff when your checkout service is ready.
const salesEmail = 'accont.usa@baytakgroup.com';
function orderRequest(items, mode, destination, notes) {
  const lines = items.map(({product, qty}) => qty+' x '+product.name+' ['+product.id+']');
  const total = items.reduce((sum,item)=>sum+Math.round(item.product.price*100)*item.qty,0)/100;
  const subject = 'Baytak '+mode+' request';
  const body = ['Hello Baytak,','Please confirm availability, shipping costs, delivery time and final pricing for:',...lines,
    'Estimated product subtotal USD '+total.toFixed(2),'Destination: '+destination,notes].join('\r\n');
  return {body, link:'mailto:'+salesEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)};
}
