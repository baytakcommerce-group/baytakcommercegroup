const fs=require('fs'),data=require('../markets')
const values=Object.entries(data).flatMap(([m,r])=>Object.keys(r.prices).map(s=>{
 if(!/^[A-Z0-9]+$/.test(s)||!['GB','US'].includes(m))throw Error('Invalid key')
 return "('test','"+m+"','"+s+"',5)"
}))
console.log('INSERT INTO bt_inventory(mode,market,sku,available) VALUES\n'+values.join(',\n')+' ON CONFLICT DO NOTHING;')
