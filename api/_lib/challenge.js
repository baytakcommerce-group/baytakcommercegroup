'use strict'
const {fail}=require('./store')
function siteKey(){
 const site=process.env.TURNSTILE_SITE_KEY?.trim(),secret=process.env.TURNSTILE_SECRET_KEY?.trim()
 if(!site&&!secret&&process.env.PAY_MODE==='test')return null
 if(!site||!secret)fail(503,'Checkout protection is not configured.')
 return site
}
async function verify(token){
 if(!siteKey())return
 if(typeof token!=='string'||!token||token.length>2048)fail(403,'Please repeat verification.')
 const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
  method:'POST',body:new URLSearchParams({secret:process.env.TURNSTILE_SECRET_KEY.trim(),response:token}),
  signal:AbortSignal.timeout(6000),redirect:'error'
 })
 if(!response.ok)fail(503,'Verification unavailable.')
 const data=await response.json()
 if(data.success!==true){
  const codes=data['error-codes']||[]
  if(codes.includes('invalid-input-secret')||codes.includes('missing-input-secret'))fail(503,'Verification is not configured correctly.')
  if(codes.includes('timeout-or-duplicate'))fail(403,'Verification expired. Please verify again.')
  fail(403,'Please repeat verification.')
 }
 if(data.action!=='checkout')fail(403,'Verification did not match checkout.')
 if(data.hostname!==new URL(process.env.PAY_ORIGIN).hostname)fail(403,'Open checkout on the official store domain.')
}
module.exports={siteKey,verify}
