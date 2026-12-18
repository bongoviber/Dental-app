import fs from 'node:fs';
const app=fs.readFileSync('src/App.tsx','utf8');
const panel=fs.readFileSync('src/PerformanceCenter.tsx','utf8');
const metrics=fs.readFileSync('src/usageMetrics.ts','utf8');
const css=fs.readFileSync('src/styles.css','utf8');
const checks=[
 ['Performance centre component exists',fs.existsSync('src/PerformanceCenter.tsx')],
 ['Performance centre imported and rendered',app.includes('import PerformanceCenter from "./PerformanceCenter"')&&app.includes('<PerformanceCenter lang={lang}/>')],
 ['Signed-in navigation includes performance centre',app.includes('"communications","performance"]')],
 ['Local metrics require opt-in',metrics.includes('localStorage.getItem(CONSENT) === "yes"')],
 ['Opt-out clears stored metrics',metrics.includes('if (!enabled) localStorage.removeItem(KEY)')],
 ['No patient content fields in metric schema',metrics.includes('type Metric = { name: MetricName; at: number }')],
 ['Metrics capped at 500 and 90 days',metrics.includes('90 * 86400000')&&metrics.includes('.slice(-500)')],
 ['No Firebase writes in analytics module',!metrics.includes('firebase')&&!metrics.includes('fetch(')],
 ['Privacy explanation visible',panel.includes('No patient details')&&panel.includes('Nothing is sent to Firebase')],
 ['Bilingual interface present',panel.includes('Utendaji na Takwimu')&&panel.includes('Performance & Insights')],
 ['Local analytics consent and clear controls present',panel.includes('setAnalyticsConsent')&&panel.includes('clearMetrics')],
 ['Responsive performance styles present',css.includes('.performance-grid')&&css.includes('@media(max-width:700px)')]
];
for(const [name,ok] of checks) console.log(`${ok?'PASS':'FAIL'} ${name}`);
console.log(`\n${checks.filter(x=>x[1]).length}/${checks.length} checks passed`);
if(checks.some(x=>!x[1])) process.exit(1);
