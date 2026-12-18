import fs from 'node:fs';
const checks = [
  ['Payments page exists', fs.existsSync('src/Payments.tsx')],
  ['Payments page is bilingual', /lang === "sw"/.test(fs.readFileSync('src/Payments.tsx','utf8'))],
  ['All four networks are present', ['mpesa','airtel','mixx','halopesa'].every(x=>fs.readFileSync('src/Payments.tsx','utf8').includes(x))],
  ['Payments tab integrated', /tab==="payments"&&<Payments/.test(fs.readFileSync('src/App.tsx','utf8'))],
  ['Callable exists', /export const createPaymentRequest/.test(fs.readFileSync('functions/index.js','utf8'))],
  ['Callable requires authentication', /if \(!request\.auth\) throw new HttpsError\("unauthenticated"/.test(fs.readFileSync('functions/index.js','utf8'))],
  ['Server validates TZ phone', /\^255\\d\{9\}\$/.test(fs.readFileSync('functions/index.js','utf8'))],
  ['No live collection call in payment function', !/fetch\(|axios\./.test(fs.readFileSync('functions/index.js','utf8').split('export const createPaymentRequest')[1])],
  ['No gateway secret added to frontend env', !/PAYMENT_.*(SECRET|KEY)=\S+/.test(fs.readFileSync('.env.example','utf8'))],
  ['Payment preparation status explicit', /gateway_not_configured/.test(fs.readFileSync('functions/index.js','utf8'))],
  ['Payment docs explain no money collection', /does not send a USSD\/STK push/.test(fs.readFileSync('V5-PART-3-TANZANIA-MOBILE-MONEY.md','utf8'))]
];
let failed=0; for (const [name,ok] of checks) { console.log(`${ok?'PASS':'FAIL'} ${name}`); if(!ok) failed++; }
console.log(`${checks.length-failed}/${checks.length} checks passed`); if(failed) process.exit(1);
