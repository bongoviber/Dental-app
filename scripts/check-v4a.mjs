import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const checks = [
  ['Patient guidance component exists', fs.existsSync(path.join(root,'src/ai/PatientGuidance.tsx'))],
  ['Emergency signs include breathing and swallowing', /troubleBreathing\s*\|\|\s*input\.troubleSwallowing/.test(read('src/ai/PatientGuidance.tsx'))],
  ['Heavy uncontrolled bleeding triggers emergency', /input\.heavyBleeding/.test(read('src/ai/PatientGuidance.tsx'))],
  ['Major face or neck swelling triggers emergency', /input\.majorSwelling/.test(read('src/ai/PatientGuidance.tsx'))],
  ['Guidance is explicitly not diagnosis', /not a diagnosis|si utambuzi wa ugonjwa/.test(read('src/ai/PatientGuidance.tsx'))],
  ['Clinic navigation is connected', /onClick=\{onFindCare\}/.test(read('src/ai/PatientGuidance.tsx'))],
  ['Professional consultation navigation is connected', /onClick=\{onRequestConsultation\}/.test(read('src/ai/PatientGuidance.tsx'))],
  ['Dental AI imports patient guidance', /import PatientGuidance/.test(read('src/DentalAIStudio.tsx'))],
  ['App routes consultation to care form', /onRequestConsultation=\{\(\)=>go\("care"\)\}/.test(read('src/App.tsx'))],
  ['Responsive patient guidance styles exist', /\.patient-guidance/.test(read('src/styles.css'))],
];
for (const [label, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
if (checks.some(([,ok])=>!ok)) process.exit(1);
console.log(`\n${checks.length}/${checks.length} static checks passed.`);
