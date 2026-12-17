import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const required = [
  'src/DentalAIStudio.tsx', 'src/ai/types.ts', 'src/ai/knowledgeBase.ts',
  'src/ai/demoEngine.ts', 'src/App.tsx', 'src/styles.css'
];
const missing = required.filter(file => !fs.existsSync(path.join(root, file)));
if (missing.length) { console.error('Missing V3 Part 1A files:', missing); process.exit(1); }
const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
const component = fs.readFileSync(path.join(root, 'src/DentalAIStudio.tsx'), 'utf8');
const engine = fs.readFileSync(path.join(root, 'src/ai/demoEngine.ts'), 'utf8');
const checks = [
  ['Dental AI imported into app', app.includes('import DentalAIStudio from "./DentalAIStudio"')],
  ['Dental AI navigation route', app.includes('"dental-ai"')],
  ['Swahili and English modes', component.includes('Kiswahili') && component.includes('English')],
  ['Provider-independent request contract', fs.existsSync(path.join(root, 'src/ai/types.ts'))],
  ['Emergency phrase screening', engine.includes('detectEmergency')],
  ['No provider API keys in browser source', !/AIza[0-9A-Za-z_-]{20,}|gsk_[A-Za-z0-9]{15,}|sk-[A-Za-z0-9]{15,}/.test(component + app + engine)],
  ['No automatic conversation persistence', !/localStorage|sessionStorage|addDoc\(/.test(component)]
];
let failed = false;
for (const [label, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed = true; }
if (failed) process.exit(1);
console.log('V3 Part 1A static checks passed.');
