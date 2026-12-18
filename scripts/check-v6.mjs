import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = p => fs.readFileSync(p, 'utf8');
const app = read('src/App.tsx');
const pkg = JSON.parse(read('package.json'));
const firebase = read('src/firebase.ts');
const rules = read('firestore.rules');
const storage = read('storage.rules');
const functions = read('functions/index.js');
const required = [
  ['Patient dashboard', 'src/PatientDashboard.tsx'],
  ['Dental AI', 'src/DentalAIStudio.tsx'],
  ['Professional portal', 'src/ProfessionalPortal.tsx'],
  ['Clinic management', 'src/ClinicManagement.tsx'],
  ['Clinic team and branches', 'src/ClinicTeam.tsx'],
  ['Clinic analytics', 'src/ClinicAnalytics.tsx'],
  ['Dental marketplace', 'src/DentalMarketplace.tsx'],
  ['Dental Academy', 'src/DentalAcademy.tsx'],
  ['Tanzania payments foundation', 'src/Payments.tsx'],
  ['Maps and GPS discovery', 'src/MapsDiscovery.tsx'],
  ['Communications hub', 'src/CommunicationHub.tsx'],
  ['Performance centre', 'src/PerformanceCenter.tsx'],
  ['AI provider gateway', 'src/ai/liveGateway.ts'],
  ['Firebase App Check foundation', 'src/appCheck.ts'],
];
for (const [name, file] of required) assert.ok(fs.existsSync(file), `${name} missing`);
assert.equal(pkg.version, '6.0.0-alpha.1');
assert.ok(pkg.scripts.build && pkg.scripts['check:v6']);
assert.match(firebase, /dental-app-93092/);
assert.match(app, /<Payments /);
assert.match(app, /<MapsDiscovery /);
assert.match(app, /<CommunicationHub /);
assert.match(app, /<PerformanceCenter /);
assert.match(app, /<DentalAIStudio /);
assert.match(rules, /allow read, write: if false/);
assert.match(storage, /allow read, write: if false/);
assert.match(functions, /defineSecret\("GEMINI_API_KEY"\)/);
assert.match(functions, /defineSecret\("GROQ_API_KEY"\)/);
assert.ok(!fs.existsSync('.env'), 'Private .env must not be packaged');
console.log(`V6 integration checks: ${required.length + 10}/${required.length + 10} passed`);
console.log('Static integration only: production build, emulator, live provider and device tests remain outstanding.');
