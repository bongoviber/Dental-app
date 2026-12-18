import fs from 'node:fs';
const app=fs.readFileSync('src/App.tsx','utf8');
const component=fs.readFileSync('src/DentalMarketplace.tsx','utf8');
const rules=fs.readFileSync('firestore.rules','utf8');
const css=fs.readFileSync('src/styles.css','utf8');
const checks=[
 ['marketplace component imported',app.includes('import DentalMarketplace from "./DentalMarketplace"')],
 ['marketplace route rendered',app.includes('tab==="marketplace"&&<DentalMarketplace')],
 ['marketplace in logged-in and public navigation',app.includes('"marketplace"')],
 ['approved-only public listing query',component.includes('where("status","==","approved")')],
 ['new seller listings require review',component.includes('status:"pending_review"')],
 ['no in-app payment claims',component.includes('does not collect payments')],
 ['seller contact uses telephone link',component.includes('href={`tel:')],
 ['Firestore marketplace rules included',rules.includes('match /marketplaceListings/{listingId}')],
 ['seller cannot self-approve',rules.includes("request.resource.data.status == 'pending_review'")],
 ['responsive marketplace styles included',css.includes('.market-grid')&&css.includes('@media(max-width:560px)')],
];
for(const [name,ok] of checks) console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(([,ok])=>!ok)) process.exit(1);
console.log(`V4 Part 4 static checks passed (${checks.length}/${checks.length}).`);
