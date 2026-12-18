export type Clinic = {
id: number;
name: string;
area: string;
region: string;
services: string[];
price: string;
hours: string;
phone: string;
description: string;
demo: boolean;
};

export const clinics: Clinic[] = [
{
id: 1,
name: "Tabasamu Dental Demo Clinic",
area: "Mikocheni",
region: "Dar es Salaam",
services: ["Uchunguzi", "Kusafisha meno", "Kujaza jino"],
price: "Kuanzia TSh 25,000",
hours: "Jumatatu–Jumamosi, 08:00–18:00",
phone: "+255 700 000 001",
description: "Mfano wa ukurasa wa kliniki kwa ajili ya kuonyesha muundo wa huduma.",
demo: true
},
{
id: 2,
name: "SmileCare Sample Centre",
area: "Sinza",
region: "Dar es Salaam",
services: ["Uchunguzi", "Huduma za watoto", "Kung'oa jino"],
price: "Bei hutegemea huduma",
hours: "Jumatatu–Ijumaa, 09:00–17:00",
phone: "+255 700 000 002",
description: "Taarifa hizi ni za majaribio tu; si kliniki iliyothibitishwa.",
demo: true
},
{
id: 3,
name: "Afya ya Meno Demo Point",
area: "Kariakoo",
region: "Dar es Salaam",
services: ["Uchunguzi", "Matibabu ya fizi", "Dharura"],
price: "Wasiliana kupata makadirio",
hours: "Jumatatu–Jumamosi, 08:30–17:30",
phone: "+255 700 000 003",
description: "Kadi ya mfano inayoonyesha jinsi kliniki halisi zitakavyoonekana.",
demo: true
}
];

export const articles = [
{
id: 1,
category: "Kingamwili",
title: "Njia 5 za kutunza meno kila siku",
time: "Dakika 3",
summary: "Tabia rahisi za kila siku husaidia kulinda meno na fizi.",
body: "Piga mswaki mara mbili kwa siku kwa dakika mbili kwa dawa ya meno yenye fluoride. Safisha kati ya meno kila siku kwa uzi maalumu. Punguza vinywaji na vitafunwa vyenye sukari mara kwa mara. Kunywa maji na tembelea mtaalamu wa afya ya kinywa kwa uchunguzi wa kawaida.",
content: "Piga mswaki mara mbili kwa siku kwa dakika mbili kwa dawa ya meno yenye fluoride. Safisha kati ya meno kila siku kwa uzi maalumu. Punguza vinywaji na vitafunwa vyenye sukari mara kwa mara. Kunywa maji na tembelea mtaalamu wa afya ya kinywa kwa uchunguzi wa kawaida."
},
{
id: 2,
category: "Watoto",
title: "Afya ya meno ya mtoto huanza mapema",
time: "Dakika 4",
summary: "Jinsi mzazi anavyoweza kusaidia mtoto kuwa na tabia nzuri.",
body: "Safisha fizi za mtoto kwa kitambaa safi na laini. Meno ya kwanza yanapotokea, tumia mswaki laini unaolingana na umri na kiasi kidogo cha dawa ya meno yenye fluoride. Msaidie mtoto kupiga mswaki na panga uchunguzi wa kitaalamu.",
content: "Safisha fizi za mtoto kwa kitambaa safi na laini. Meno ya kwanza yanapotokea, tumia mswaki laini unaolingana na umri na kiasi kidogo cha dawa ya meno yenye fluoride. Msaidie mtoto kupiga mswaki na panga uchunguzi wa kitaalamu."
},
{
id: 3,
category: "Fizi",
title: "Fizi kuvimba au kutoa damu: ufanye nini?",
time: "Dakika 3",
summary: "Dalili zinazohitaji tathmini ya mtaalamu wa afya ya kinywa.",
body: "Fizi kutoa damu, kuvimba au kuwa nyekundu kunaweza kuashiria tatizo linalohitaji uchunguzi. Endelea kusafisha meno kwa upole na panga kuonana na mtaalamu. Usitumie dawa au tiba kali bila ushauri wa mtaalamu.",
content: "Fizi kutoa damu, kuvimba au kuwa nyekundu kunaweza kuashiria tatizo linalohitaji uchunguzi. Endelea kusafisha meno kwa upole na panga kuonana na mtaalamu. Usitumie dawa au tiba kali bila ushauri wa mtaalamu."
},
{
id: 4,
category: "Ujauzito",
title: "Afya ya kinywa wakati wa ujauzito",
time: "Dakika 4",
summary: "Kwa nini huduma ya kinywa ni sehemu ya afya ya mama.",
body: "Mabadiliko ya homoni yanaweza kuathiri fizi. Piga mswaki kwa upole kwa dawa yenye fluoride na mjulishe daktari wa meno kuhusu ujauzito wako. Tafuta ushauri wa kitaalamu ikiwa una maumivu, uvimbe au damu kwenye fizi.",
content: "Mabadiliko ya homoni yanaweza kuathiri fizi. Piga mswaki kwa upole kwa dawa yenye fluoride na mjulishe daktari wa meno kuhusu ujauzito wako. Tafuta ushauri wa kitaalamu ikiwa una maumivu, uvimbe au damu kwenye fizi."
},
{
id: 5,
category: "Kingamwili",
title: "Sukari na afya ya meno",
time: "Dakika 2",
summary: "Kupunguza mara ambazo meno hukutana na sukari husaidia.",
body: "Vyakula na vinywaji vyenye sukari vikiliwa mara nyingi vinaweza kuongeza hatari ya kuoza kwa meno. Punguza vitafunwa vitamu kati ya milo, chagua maji mara nyingi na piga mswaki mara mbili kwa siku.",
content: "Vyakula na vinywaji vyenye sukari vikiliwa mara nyingi vinaweza kuongeza hatari ya kuoza kwa meno. Punguza vitafunwa vitamu kati ya milo, chagua maji mara nyingi na piga mswaki mara mbili kwa siku."
}
];