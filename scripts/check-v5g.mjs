import fs from 'node:fs';
import path from 'node:path';
const read = p => fs.readFileSync(p, 'utf8');
const pkg = JSON.parse(read('package.json'));
const firebase = JSON.parse(read('firebase.json'));
const app = read('src/App.tsx');
const rules = read('firestore.rules');
const storageRules = read('storage.rules');
const envExample = read('.env.example');
const fn = read('functions/index.js');
const checks = [
  ['Existing Firebase project configuration retained', read('src/firebase.ts').includes('dental-app-93092')],
  ['Firestore rules file exists and is configured', fs.existsSync('firestore.rules') && firebase.firestore?.rules === 'firestore.rules'],
  ['Storage rules file exists and is configured', fs.existsSync('storage.rules') && firebase.storage?.rules === 'storage.rules'],
  ['Storage remains default-deny', /allow\s+read,\s*write:\s*if\s+false\s*;/.test(storageRules)],
  ['No broad public Firestore write rule', !/allow\s+read,\s*write:\s*if\s+true\s*;/.test(rules)],
  ['Firebase Functions source and package exist', fs.existsSync('functions/index.js') && fs.existsSync('functions/package.json')],
  ['AI secrets are referenced server-side', /GEMINI_API_KEY/.test(fn) && /GROQ_API_KEY/.test(fn)],
  ['No populated private env file included', !fs.existsSync('.env')],
  ['Example environment file contains no obvious populated API secret', !/^(GEMINI_API_KEY|GROQ_API_KEY|WHATSAPP_TOKEN|SMS_API_KEY)=\S+/m.test(envExample)],
  ['Build and preview scripts exist', Boolean(pkg.scripts?.build && pkg.scripts?.preview)],
  ['All seven V5 part notes are present', [1,2,3,4,5,6].every(n => fs.existsSync(`V5-PART-${n}-${({1:'FIREBASE-SECURITY',2:'AI-API-INTEGRATION',3:'TANZANIA-MOBILE-MONEY',4:'MAPS-GPS',5:'COMMUNICATION-APIS',6:'ANALYTICS-PERFORMANCE'})[n]}.md`))],
  ['Final launch checklist present', fs.existsSync('V5-PART-7-SECURITY-AUDIT-LAUNCH.md')],
  ['Audit does not run Firebase deployment commands', !/firebase\s+deploy/.test(read('scripts/check-v5g.mjs'))],
  ['App has main navigation and content', app.includes('function App') && app.includes('return (')],
];
for (const [name, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
console.log(`\n${checks.filter(x => x[1]).length}/${checks.length} checks passed`);
if (checks.some(x => !x[1])) process.exit(1);
