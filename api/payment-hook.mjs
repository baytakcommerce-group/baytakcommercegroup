import store from './_lib/store.js'
import provider from './_lib/providers.js'
import payments from './_lib/payments.js'
export async function POST(request){
 const params=new URL(request.url).searchParams
 const method=params.get('method')
 if(!['stripe','paypal'].includes(method))return new Response('Invalid route',{status:400})
 const c=provider.config('US',true)
 if(!c.methods[method])return new Response('Unavailable',{status:503})
 let event
 try{event=await provider.event(c,method,request)}
 catch{return new Response('Webhook verification failed',{status:400})}
 try{
  if(event?.external)await store.transaction(q=>payments.receive(q,c,method,event))
  return Response.json({received:true})
 }catch{return new Response('Reconciliation required',{status:500})}
}
