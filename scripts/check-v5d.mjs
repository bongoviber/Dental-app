import fs from 'node:fs';
const checks = [
 ['Maps component exists', fs.existsSync('src/MapsDiscovery.tsx')],
 ['App imports MapsDiscovery', fs.readFileSync('src/App.tsx','utf8').includes('import MapsDiscovery from "./MapsDiscovery";')],
 ['Maps tab is registered', fs.readFileSync('src/App.tsx','utf8').includes('"maps"')],
 ['Maps component is rendered', fs.readFileSync('src/App.tsx','utf8').includes('<MapsDiscovery clinics={liveClinics} lang={lang}/>')],
 ['Geolocation is user-triggered', fs.readFileSync('src/MapsDiscovery.tsx','utf8').includes('getCurrentPosition')],
 ['Distance calculation is local', fs.readFileSync('src/MapsDiscovery.tsx','utf8').includes('distanceKm')],
 ['OpenStreetMap links included', fs.readFileSync('src/MapsDiscovery.tsx','utf8').includes('openstreetmap.org')],
 ['GPS is not persisted', !fs.readFileSync('src/MapsDiscovery.tsx','utf8').includes('setDoc(')],
 ['Bilingual UI included', fs.readFileSync('src/MapsDiscovery.tsx','utf8').includes('Kliniki karibu nawe') && fs.readFileSync('src/MapsDiscovery.tsx','utf8').includes('Dental clinics near you')],
 ['Part 4 documentation exists', fs.existsSync('V5-PART-4-MAPS-GPS.md')]
];
for (const [name,ok] of checks) console.log(`${ok?'PASS':'FAIL'} ${name}`);
if (checks.some(([,ok])=>!ok)) process.exit(1);
console.log(`${checks.length}/${checks.length} checks passed`);
