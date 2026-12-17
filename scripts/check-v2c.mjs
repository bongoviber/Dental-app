import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = process.cwd();
const required = [
  'src/App.tsx','src/PatientDashboard.tsx','src/ProfessionalPortal.tsx','src/firebase.ts',
  'src/data.ts','src/main.tsx','src/styles.css','package.json','firestore.rules',
  'V2-PART-1A-DELIVERY.md','V2-PART-1B-DELIVERY.md','V2-PART-1C-DELIVERY.md'
];
const missing = required.filter(file => !existsSync(resolve(root,file)));
if (missing.length) { console.error('Missing files:', missing.join(', ')); process.exit(1); }
const app = readFileSync(resolve(root,'src/App.tsx'),'utf8');
const patient = readFileSync(resolve(root,'src/PatientDashboard.tsx'),'utf8');
const pro = readFileSync(resolve(root,'src/ProfessionalPortal.tsx'),'utf8');
const styles = readFileSync(resolve(root,'src/styles.css'),'utf8');
const checks = [
  ['V1 tabs retained', ['home','learn','clinics','booking','care'].every(x=>app.includes(`"${x}"`))],
  ['Patient dashboard integrated', app.includes('PatientDashboard')],
  ['Professional portal integrated', app.includes('ProfessionalPortal')],
  ['Patient appointment history retained', patient.includes('appointments')],
  ['Reminder preferences are device-local', patient.includes('tabasamu-reminders-')],
  ['Clinic appointment workflow clearly gated', pro.includes('Live appointment management is not connected yet')],
  ['Responsive workflow styles present', styles.includes('.workflow-grid') && styles.includes('@media(max-width:480px)')],
  ['Firebase project ID preserved', readFileSync(resolve(root,'src/firebase.ts'),'utf8').includes('dental-app-93092')]
];
for (const [name,ok] of checks) console.log(`${ok?'PASS':'FAIL'} ${name}`);
if (checks.some(([,ok])=>!ok)) process.exit(1);
console.log(`PASS required files (${required.length})`);
