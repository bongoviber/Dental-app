import fs from 'node:fs';
import assert from 'node:assert/strict';
const app=fs.readFileSync('src/App.tsx','utf8');
const academy=fs.readFileSync('src/DentalAcademy.tsx','utf8');
const rules=fs.readFileSync('firestore.rules','utf8');
const css=fs.readFileSync('src/styles.css','utf8');
for (const [name,ok] of [
 ['Academy imported',app.includes('import DentalAcademy from "./DentalAcademy";')],
 ['Academy tab declared',app.includes('"academy"')],
 ['Academy navigation label',app.includes('academy:lang===')],
 ['Academy route rendered',app.includes('<DentalAcademy user={user}')],
 ['Course catalogue',academy.includes('oral-health-foundations')&&academy.includes('community-outreach')],
 ['Bilingual course content',academy.includes('titleSw')&&academy.includes('titleEn')],
 ['Enrolment requests',academy.includes('academyEnrollments')],
 ['Membership applications',academy.includes('academyMembershipApplications')],
 ['No payment collection claim',academy.includes('No payments are collected')],
 ['No accreditation claim',academy.includes('does not grant a professional licence')],
 ['Firestore enrolment rules',rules.includes('match /academyEnrollments/{enrolmentId}')],
 ['Firestore membership rules',rules.includes('match /academyMembershipApplications/{applicationId}')],
 ['Styles included',css.includes('.academy-course-grid')&&css.includes('.academy-plan-grid')]
]) { assert.ok(ok,`FAILED: ${name}`); console.log(`PASS ${name}`); }
console.log('V4 Part 5 static checks: 13/13 passed');
