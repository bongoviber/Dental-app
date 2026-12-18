import fs from "node:fs";
const required=["src/ClinicTeam.tsx","src/App.tsx","src/styles.css","firestore.rules","V4-PART-2-TEAM-AND-BRANCHES.md"];
for(const f of required)if(!fs.existsSync(f))throw new Error(`Missing ${f}`);
const app=fs.readFileSync("src/App.tsx","utf8"),page=fs.readFileSync("src/ClinicTeam.tsx","utf8"),rules=fs.readFileSync("firestore.rules","utf8");
for(const x of ["ClinicTeam","clinic-team"])if(!app.includes(x))throw new Error(`App integration missing ${x}`);
for(const x of ["clinicBranches","clinicStaff","pending_verification","ownerUid","memberUid"])if(!page.includes(x))throw new Error(`Team feature missing ${x}`);
for(const x of ["match /clinicBranches/","match /clinicStaff/","request.auth.uid"])if(!rules.includes(x))throw new Error(`Rules missing ${x}`);
if(!rules.includes("allow read, write: if false"))throw new Error("Default deny rule missing");
console.log("V4 Part 2 static integration checks passed.");
