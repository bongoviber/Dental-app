import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const app = readFileSync('src/App.tsx','utf8');
const portal = readFileSync('src/ProfessionalPortal.tsx','utf8');
const css = readFileSync('src/styles.css','utf8');
const pkg = JSON.parse(readFileSync('package.json','utf8'));
const checks = [
  ['Professional portal component exists', existsSync(resolve('src/ProfessionalPortal.tsx'))],
  ['App imports professional portal', app.includes('import ProfessionalPortal from "./ProfessionalPortal";')],
  ['Professionals navigation tab exists', app.includes('"professionals"') && app.includes('tab==="professionals"')],
  ['Clinic application form exists', portal.includes('organisationName') && portal.includes('labels.clinicName')],
  ['Dentist application and registration fields exist', portal.includes('registrationNumber') && portal.includes('qualification')],
  ['Local per-account draft storage exists', portal.includes('localStorage.setItem(keyFor(user.uid)')],
  ['Explicit not-submitted safety notice exists', portal.includes('NOT been submitted') || portal.includes('HALIJATUMWA')],
  ['Verification disclaimer exists', portal.includes('Human verification required') || portal.includes('Uthibitishaji wa binadamu unahitajika')],
  ['Responsive professional styles exist', css.includes('.professional-portal') && css.includes('@media(max-width:700px)')],
  ['V1 integration smoke-check script remains', pkg.scripts['check:package'] === 'node scripts/check-v1.mjs']
];
let failed = false;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); if (!ok) failed = true; }
if (failed) process.exit(1);
console.log('NOTE: Static integration checks only; not a TypeScript build, Firebase submission test, or verification workflow test.');
