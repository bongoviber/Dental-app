import fs from 'node:fs';
import assert from 'node:assert/strict';
const app=fs.readFileSync('src/App.tsx','utf8');
const component=fs.readFileSync('src/CommunicationHub.tsx','utf8');
const fn=fs.readFileSync('functions/index.js','utf8');
const checks=[
 ['Communication hub imported',app.includes('import CommunicationHub from "./CommunicationHub"')],
 ['Communication navigation tab',app.includes('"communications"')],
 ['Communication hub rendered',app.includes('<CommunicationHub user={user}')],
 ['Swahili and English labels',component.includes('Mawasiliano')&&component.includes('Communication & Notifications')],
 ['Explicit channel preferences',component.includes('whatsapp')&&component.includes('sms')&&component.includes('email')&&component.includes('inApp')],
 ['Consent checkbox required',component.includes('required type="checkbox"')],
 ['Callable preference save',component.includes('httpsCallable(functions,"saveCommunicationPreferences")')],
 ['Server requires authentication',fn.includes('export const saveCommunicationPreferences')&&fn.includes('if (!request.auth)')],
 ['Server validates contact data',fn.includes('Enter a valid phone number.')&&fn.includes('Enter a valid email address.')],
 ['No outbound message falsely claimed',component.includes('No SMS, email or WhatsApp messages are sent yet.')],
 ['No new client-side database write',!component.includes('setDoc(')&&!component.includes('addDoc(')]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);assert.ok(ok,name)}
console.log(`V5 Part 5 checks: ${checks.length}/${checks.length} passed`);
