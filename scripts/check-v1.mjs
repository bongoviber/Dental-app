import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const required = [
  'index.html', 'package.json', 'vite.config.ts', 'firebase.json',
  'firestore.rules', 'firestore.indexes.json', 'src/App.tsx',
  'src/main.tsx', 'src/firebase.ts', 'src/data.ts', 'src/styles.css',
  'public/tabasamu-icon.svg', 'README.md', 'DEPLOYMENT-CHECKLIST.md'
];
const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error('FAIL: Missing required files:', missing.join(', '));
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const firebaseJson = JSON.parse(fs.readFileSync(path.join(root, 'firebase.json'), 'utf8'));
const indexes = JSON.parse(fs.readFileSync(path.join(root, 'firestore.indexes.json'), 'utf8'));
const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
const firebase = fs.readFileSync(path.join(root, 'src/firebase.ts'), 'utf8');
const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
const vite = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
const errors = [];

if (pkg.scripts?.build !== 'tsc -b && vite build') errors.push('Unexpected or missing production build script.');
for (const dependency of ['react', 'react-dom', 'firebase', 'lucide-react']) {
  if (!pkg.dependencies?.[dependency]) errors.push(`Missing runtime dependency: ${dependency}`);
}
if (!pkg.devDependencies?.['vite-plugin-pwa']) errors.push('PWA plugin dependency is missing.');
if (firebaseJson.firestore?.rules !== 'firestore.rules') errors.push('firebase.json does not point to firestore.rules.');
if (firebaseJson.firestore?.indexes !== 'firestore.indexes.json') errors.push('firebase.json does not point to firestore.indexes.json.');
if (!Array.isArray(indexes.indexes) || !Array.isArray(indexes.fieldOverrides)) errors.push('Firestore indexes JSON has an invalid shape.');
if (!firebase.includes('projectId: "dental-app-93092"')) errors.push('Firebase project ID does not match the intended project.');
for (const collection of ['clinics', 'userProfiles', 'appointments', 'careRequests']) {
  if (!rules.includes(`/${collection}/`)) errors.push(`Firestore rules do not include ${collection}.`);
}
for (const token of ['createUserWithEmailAndPassword', 'signInWithEmailAndPassword', 'submitBooking', 'submitCare', 'bookingConsent']) {
  if (!app.includes(token)) errors.push(`App source is missing expected V1 feature marker: ${token}.`);
}
if (!vite.includes('VitePWA')) errors.push('Vite PWA plugin is not configured.');
if (!rules.includes('match /{document=**}') || !rules.includes('allow read, write: if false')) errors.push('Deny-by-default Firestore catch-all rule is missing.');

if (errors.length) {
  console.error('FAIL: V1 integration checks found issues:');
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}
console.log('PASS: Required files, package scripts/dependencies, Firebase project/configuration, V1 collection rules, app feature markers, PWA configuration, and deny-by-default rule are present.');
console.log('NOTE: This is an integration smoke check, not a TypeScript production build or Firebase Rules emulator test.');
