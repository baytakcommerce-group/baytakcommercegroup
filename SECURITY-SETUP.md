# Baytak owner security

## Sab se pehle

Pehle share huay Stripe screenshot mein Vercel automation bypass value nazar aa rahi thi. Vercel Deployment Protection mein naya bypass banayein. Stripe aur PayPal ke affected Preview webhook URLs update karein, delivery verify karein aur purana bypass revoke karein. Agar value ka misuse lagta ho to foran revoke karein. Logs ya screenshots mein URL ka secret share na karein.

## Preview ko pehle check karein

1. Vercel mein baytak-payments-v1 branch ka Preview aur baytak-testing database rakhein. PAY_ORIGIN exact HTTPS branch origin ho, slash ke baghair. Login usi origin par karein. Preview aur Production ki keys alag rakhein.
2. Purani private key se /admin/index.html kholein. Jab tak BAYTAK_OWNER_TOTP set na ho, Preview par code blank rahega. Store checks aur Change history dekhein. Sirf aik owner aur aik active session hai. Naya login purane session ko revoke karta hai. 15 minute inactivity aur 4 ghante absolute expiry hai.
3. Authenticator mein time-based SHA1, 6 digits, 30 seconds ka account banayein. Trusted local password manager se 32 character random Base32 secret use karein. Zaroorat ho to project folder mein neeche wali command se Windows clipboard mein seed generate karein. Clipboard sync/history pehle band karein. Sirf authenticator setup aur Vercel ke sensitive BAYTAK_OWNER_TOTP field mein seed paste karein. Login par sirf 6 digit code use hoga. Encrypted recovery copy alag rakhein aur clipboard clear karein.

```cmd
node -e "process.stdout.write(new (require('otpauth').Secret)({size:20}).base32)" | clip
```

4. Redeploy Preview. Login, sign out aur aglay 30-second code se dobara login check karein. Paanch failed attempts per network label ya 25 overall par 10-minute window ka lock hai. Change history mein country aur pseudonymous network label hota hai. Yeh external alert system nahi hai.
5. Optional BAYTAK_OWNER_PATH ke liye owner- ke baad 16 se 48 lowercase letters ya digits use karein. Yeh path Production build mein lazmi hai. Local generation ke liye neeche wali command hai. Naya URL /<owner-path>/index.html hoga. Direct /api/admin par bhi owner checks lagte hain. Purane preview deployments alag URLs par rehte hain. Unki protection aur access review karein.

```cmd
node -e "console.log('owner-'+require('node:crypto').randomBytes(16).toString('hex'))"
```

6. BAYTAK_OWNER_IPS optional hai. Sirf fixed public IPs comma se separate karein, CIDR supported nahi hai. Pehle correct Vercel team mein access aur independent MFA recovery verify karein. Vercel par request headers aur apna VPN exit address verify karne ke baad Preview par test karein.
7. Cloudflare Turnstile mein branch hostname allow karein. TURNSTILE_SITE_KEY aur sensitive TURNSTILE_SECRET_KEY ek saath add karein. Production mein alag hostname aur keys use karein. Checkout verification ke baghair live online order creation band rahegi. Preview mein dono unset hon to challenge off hai.
8. Store checks mein configuration dekhein. Preview par hosted checkout aur verified webhook check karein. Provider dashboard mein AVS, CVC, fraud rules, refund permissions aur 3DS preferences alag verify karein. Sirf hosted provider par card details dein.

## Recovery

Vercel account ko hardware key ya authenticator aur offline recovery codes se secure karein. IP badalne par Vercel se BAYTAK_OWNER_IPS update karke redeploy karein. Authenticator gum ho to recovered Vercel access se naya seed set karein aur redeploy karein. Purani owner key compromise ho to BAYTAK_STAFF mein nayi key ka hash set karein, purane deployments bhi restrict karein. Production mein 2FA off karke recovery na karein. Owner path badalne par clean build use karein. Secrets, key, QR, OTP ya database URL kabhi chat mein share na karein.

## Release se pehle baqi external checks

- GitHub, Vercel, Neon, registrar, DNS, Stripe aur PayPal par account owners, collaborators, installed apps, access tokens, active sessions aur recovery contacts check karein. Unknown access ko record karke ownership verify karein. Sole owner ka recovery path pehle test karein.
- Vercel par project firewall, TLS redirect, security headers, preview protection aur login alerts verify karein. Provider webhooks ko browser challenges se bachayein aur signature verification on rakhein.
- Neon par dedicated least-privilege app role, TLS, available network restrictions, automatic backup retention aur encrypted off-site backup verify karein. Isolated restore mein schema aur order counts match karein. Production data Preview mein import na karein.
- Registrar par DNSSEC aur transfer lock check karein. Device par OS updates, disk encryption, secure DNS aur password manager enable karein. Har mahine dependency audit, code review aur recovery checks repeat karein.
- Local verification mein npm audit, npm test, isolated build aur jsdom UI checks pass hue. Live account audit, real provider settings, backup restore aur hosted security headers ki verification abhi baqi hai.
