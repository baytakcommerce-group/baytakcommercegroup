// Run locally. Output contains a password-equivalent access key. Never commit it.
const crypto=require('node:crypto')
const [name,role]=process.argv.slice(2)
if(!/^[a-z0-9_-]{2,32}$/.test(name||'')||role!=='owner')throw Error('Use node ops/staff.cjs owner owner')
const key=crypto.randomBytes(32).toString('hex')
console.log('Private key for this user only:',key)
console.log('Add this object to BAYTAK_STAFF JSON array:', JSON.stringify({name,role,hash:crypto.createHash('sha256').update(key).digest('hex')}))
