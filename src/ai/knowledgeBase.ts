export type KnowledgeTopic = {
  id: string;
  keywords: string[];
  titleSw: string;
  titleEn: string;
  answerSw: string;
  answerEn: string;
};

/** Starter educational content. It is not a clinical guideline or diagnostic dataset. */
export const dentalKnowledge: KnowledgeTopic[] = [
  {
    id: "tooth-pain", keywords: ["jino", "meno", "maumivu", "toothache", "tooth pain", "painful tooth"],
    titleSw: "Maumivu ya jino", titleEn: "Tooth pain",
    answerSw: "Maumivu ya jino yanaweza kuwa na sababu tofauti, na ujumbe pekee hauwezi kubaini chanzo. Panga uchunguzi kwa daktari wa meno, hasa kama maumivu yanaendelea, yanarudia au yanaongezeka. Epuka kuweka kemikali, aspirini au dawa nyingine moja kwa moja kwenye jino au fizi. Kama una uvimbe mkubwa wa uso/shingo, homa pamoja na kuvimba, au shida ya kupumua/kumeza, tafuta huduma ya dharura.",
    answerEn: "Tooth pain can have different causes, and a message alone cannot identify the cause. Arrange a dental examination, especially if pain persists, returns or worsens. Do not place chemicals, aspirin or other medicines directly on the tooth or gums. If you have major face/neck swelling, fever with swelling, or difficulty breathing/swallowing, seek urgent care."
  },
  {
    id: "gum-health", keywords: ["fizi", "ufizi", "gums", "gum", "bleeding", "damu"],
    titleSw: "Afya ya fizi", titleEn: "Gum health",
    answerSw: "Fizi zinazovuja damu, kuvimba au kuwa nyekundu zinaweza kuhitaji uchunguzi wa kitaalamu. Piga mswaki taratibu kwa brashi laini na safisha katikati ya meno kwa njia inayofaa. Usikate au kuchokonoa fizi. Panga miadi ya uchunguzi; damu nyingi isiyokoma inahitaji huduma ya dharura.",
    answerEn: "Bleeding, swollen or red gums may need professional assessment. Brush gently with a soft toothbrush and clean between teeth appropriately. Do not cut or pick at the gums. Arrange a dental check-up; heavy bleeding that will not stop needs emergency care."
  },
  {
    id: "brushing", keywords: ["kupiga mswaki", "mswaki", "brush", "brushing", "toothpaste", "dawa ya meno"],
    titleSw: "Kupiga mswaki", titleEn: "Brushing your teeth",
    answerSw: "Piga mswaki mara mbili kwa siku kwa takribani dakika mbili kwa kutumia dawa ya meno yenye fluoride na brashi laini. Safisha sehemu zote za meno kwa upole, na usisahau kusafisha ulimi. Watoto wadogo wanahitaji msaada wa mtu mzima na kiasi cha dawa ya meno kinacholingana na umri wao.",
    answerEn: "Brush twice a day for about two minutes using fluoride toothpaste and a soft toothbrush. Gently clean all tooth surfaces and remember to clean the tongue. Young children need adult help and an age-appropriate amount of toothpaste."
  },
  {
    id: "sensitivity", keywords: ["meno kuhisi", "jino kuhisi", "sensitivity", "sensitive teeth", "baridi", "moto"],
    titleSw: "Meno kuhisi baridi au moto", titleEn: "Tooth sensitivity",
    answerSw: "Meno kuhisi baridi, moto au vitu vitamu kunaweza kuwa na sababu mbalimbali. Tumia brashi laini na epuka kusugua kwa nguvu. Daktari wa meno anaweza kusaidia kutafuta chanzo, hasa kama hali ni mpya, kali au inazidi. Ujumbe huu hauwezi kutambua chanzo.",
    answerEn: "Sensitivity to cold, heat or sweet foods can have several causes. Use a soft toothbrush and avoid brushing forcefully. A dentist can help identify the cause, especially if it is new, severe or worsening. This message cannot diagnose the cause."
  },
  {
    id: "mouth-ulcer", keywords: ["kidonda mdomoni", "vidonda", "ulcer", "mouth sore", "mouth ulcer"],
    titleSw: "Vidonda vya mdomoni", titleEn: "Mouth sores",
    answerSw: "Vidonda vya mdomoni vinaweza kutokana na sababu tofauti. Epuka vyakula vinavyokera eneo hilo na dumisha usafi wa kinywa kwa upole. Tafuta uchunguzi ikiwa kidonda hakiponi ndani ya wiki mbili, kinaongezeka, kinajirudia au kinaambatana na dalili nyingine.",
    answerEn: "Mouth sores can have different causes. Avoid foods that irritate the area and maintain gentle oral hygiene. Seek an examination if a sore has not healed within two weeks, is growing, keeps returning or comes with other symptoms."
  },
  {
    id: "bad-breath", keywords: ["harufu mbaya", "pumzi", "bad breath", "halitosis", "mouth smell"],
    titleSw: "Harufu mbaya ya kinywa", titleEn: "Bad breath",
    answerSw: "Harufu ya kinywa inaweza kuhusishwa na usafi wa meno na ulimi, ukavu wa kinywa au sababu nyingine. Piga mswaki, safisha ulimi, safisha katikati ya meno na kunywa maji ya kutosha. Ikiendelea licha ya usafi mzuri, pata ushauri wa daktari wa meno.",
    answerEn: "Bad breath may be related to cleaning the teeth and tongue, dry mouth or other causes. Brush, clean your tongue, clean between teeth and drink enough water. If it continues despite good hygiene, ask a dentist for advice."
  },
  {
    id: "children", keywords: ["mtoto", "watoto", "child", "children", "baby teeth", "meno ya mtoto"],
    titleSw: "Afya ya meno ya watoto", titleEn: "Children's dental health",
    answerSw: "Anza kusafisha meno ya mtoto yanapoanza kuota. Msaidie mtoto kupiga mswaki na panga uchunguzi wa meno mapema. Punguza vinywaji na vitafunwa vyenye sukari mara kwa mara, hasa kati ya milo. Kwa maumivu, uvimbe au jeraha, tafuta ushauri wa mtaalamu.",
    answerEn: "Start cleaning a child's teeth as soon as they appear. Help the child brush and arrange dental check-ups early. Limit frequent sugary drinks and snacks, especially between meals. For pain, swelling or injury, seek professional advice."
  }
];
