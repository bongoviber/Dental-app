import { useMemo, useState } from "react";
import { AlertOctagon, BookOpen, CalendarCheck, ChevronDown, ClipboardList, HeartPulse, MapPin, ShieldAlert, Stethoscope } from "lucide-react";
import type { DentalAILanguage } from "./types";

type Props = { lang: DentalAILanguage; onFindCare: () => void; onRequestConsultation: () => void };
type Symptom = "tooth-pain" | "gum" | "sensitivity" | "mouth-sore" | "injury" | "child" | "other";
type Urgency = "emergency" | "same-day" | "soon" | "routine";

const symptomLabels = {
  sw: ["Maumivu ya jino", "Fizi kuuma au kuvimba", "Meno kuhisi baridi/moto", "Kidonda mdomoni", "Jeraha la meno au mdomo", "Tatizo la meno ya mtoto", "Dalili nyingine"],
  en: ["Tooth pain", "Sore or swollen gums", "Tooth sensitivity", "Mouth sore", "Dental or mouth injury", "A child's dental concern", "Other symptoms"]
};
const symptomValues: Symptom[] = ["tooth-pain", "gum", "sensitivity", "mouth-sore", "injury", "child", "other"];

function assessUrgency(input: { symptom: Symptom; severe: boolean; duration: string; swelling: boolean; majorSwelling: boolean; fever: boolean; troubleBreathing: boolean; troubleSwallowing: boolean; heavyBleeding: boolean; facialInjury: boolean }): Urgency {
  if (input.troubleBreathing || input.troubleSwallowing || input.heavyBleeding || input.majorSwelling) return "emergency";
  if (input.facialInjury || (input.swelling && input.fever) || (input.symptom === "injury" && input.severe)) return "same-day";
  if (input.severe || input.swelling || input.fever || input.duration === "days" || input.duration === "week") return "soon";
  return "routine";
}

const guidance = {
  sw: {
    title: "Mwongozo wa dalili", intro: "Jibu maswali machache ili kupata mwongozo wa hatua inayofaa. Huu si utambuzi wa ugonjwa.",
    symptom: "Ni tatizo gani linalokusumbua zaidi?", severity: "Maumivu au usumbufu ni mkali?", yes: "Ndiyo", no: "Hapana", duration: "Dalili zimekuwepo kwa muda gani?", today: "Leo / zimeanza karibuni", days: "Siku kadhaa", week: "Wiki moja au zaidi", signs: "Je, una mojawapo ya haya?", swelling: "Uvimbe wa uso, taya au fizi", majorSwelling: "Uvimbe mkubwa wa uso au shingo", fever: "Homa", breath: "Shida ya kupumua", swallow: "Shida ya kumeza", bleeding: "Damu nyingi isiyokoma", injury: "Jeraha la uso au taya", assess: "Pata mwongozo", reset: "Anza upya", emergencyTitle: "Tafuta huduma ya dharura sasa", emergencyText: "Shida ya kupumua au kumeza, uvimbe mkubwa wa uso au shingo, au damu nyingi isiyokoma inaweza kuwa hatari. Nenda idara ya dharura ya hospitali au piga huduma za dharura za eneo lako sasa. Usisubiri majibu ya AI.", sameTitle: "Tafuta huduma ya meno leo", sameText: "Jeraha au uvimbe unaoambatana na homa unahitaji tathmini ya haraka ya mtaalamu. Tafuta kliniki au hospitali leo.", soonTitle: "Panga kuonana na mtaalamu hivi karibuni", soonText: "Dalili kali, zinazoendelea au zinazoambatana na uvimbe/homa zinahitaji tathmini ya daktari wa meno haraka iwezekanavyo.", routineTitle: "Pata ushauri wa kawaida na fuatilia dalili", routineText: "Ikiwa dalili ni ndogo, panga uchunguzi wa kawaida ikiwa zinaendelea, zinajirudia au zinakutia wasiwasi. Zikizidi, tafuta huduma mapema.", clinic: "Tafuta kliniki", consult: "Omba mawasiliano ya mtaalamu", disclaimer: "Mwongozo huu ni wa awali tu. Hauwezi kutambua chanzo cha dalili, kupima hali yako au kuchukua nafasi ya ushauri wa mtaalamu. Kama una wasiwasi mkubwa, tafuta huduma ya afya.", learn: "Elimu ya afya ya kinywa", learnText: "Soma makala za elimu kabla au baada ya kuzungumza na mtaalamu.", clinicText: "Tafuta kliniki zilizothibitishwa kwenye Tabasamu.", consultText: "Tuma ombi kwa timu ya huduma kupitia fomu ya Tabasamu. Usitume taarifa za siri zisizohitajika."
  },
  en: {
    title: "Symptom guidance", intro: "Answer a few questions to receive general next-step guidance. This is not a diagnosis.",
    symptom: "What is your main concern?", severity: "Is the pain or discomfort severe?", yes: "Yes", no: "No", duration: "How long have you had the symptoms?", today: "Today / recently started", days: "Several days", week: "A week or longer", signs: "Do you have any of these?", swelling: "Swelling of the face, jaw or gums", majorSwelling: "Major swelling of the face or neck", fever: "Fever", breath: "Difficulty breathing", swallow: "Difficulty swallowing", bleeding: "Heavy bleeding that will not stop", injury: "Facial or jaw injury", assess: "Get guidance", reset: "Start again", emergencyTitle: "Seek emergency care now", emergencyText: "Difficulty breathing or swallowing, major face or neck swelling, or heavy bleeding that will not stop can be dangerous. Go to a hospital emergency department or call local emergency services now. Do not wait for an AI response.", sameTitle: "Seek dental care today", sameText: "An injury or swelling with fever needs prompt professional assessment. Find a clinic or hospital today.", soonTitle: "Arrange professional care soon", soonText: "Severe or persistent symptoms, or symptoms with swelling or fever, need prompt assessment by a dental professional.", routineTitle: "Arrange routine advice and monitor symptoms", routineText: "For mild symptoms, arrange a routine check if they persist, return or worry you. Seek care sooner if they worsen.", clinic: "Find a clinic", consult: "Request professional contact", disclaimer: "This guidance is preliminary only. It cannot identify the cause of symptoms, examine you or replace professional advice. If you are seriously concerned, seek healthcare.", learn: "Oral-health education", learnText: "Read educational articles before or after speaking with a professional.", clinicText: "Find verified clinics listed in Tabasamu.", consultText: "Send a request through the Tabasamu care form. Do not include unnecessary confidential details."
  }
};

export default function PatientGuidance({ lang, onFindCare, onRequestConsultation }: Props) {
  const t = guidance[lang];
  const [symptom, setSymptom] = useState<Symptom>("tooth-pain");
  const [severe, setSevere] = useState(false);
  const [duration, setDuration] = useState("today");
  const [swelling, setSwelling] = useState(false);
  const [majorSwelling, setMajorSwelling] = useState(false);
  const [fever, setFever] = useState(false);
  const [troubleBreathing, setTroubleBreathing] = useState(false);
  const [troubleSwallowing, setTroubleSwallowing] = useState(false);
  const [heavyBleeding, setHeavyBleeding] = useState(false);
  const [facialInjury, setFacialInjury] = useState(false);
  const [result, setResult] = useState<Urgency | null>(null);
  const urgencyCopy = useMemo(() => result ? ({
    emergency: [t.emergencyTitle, t.emergencyText], "same-day": [t.sameTitle, t.sameText], soon: [t.soonTitle, t.soonText], routine: [t.routineTitle, t.routineText]
  }[result]) : null, [result, t]);
  const reset = () => { setSymptom("tooth-pain"); setSevere(false); setDuration("today"); setSwelling(false); setMajorSwelling(false); setFever(false); setTroubleBreathing(false); setTroubleSwallowing(false); setHeavyBleeding(false); setFacialInjury(false); setResult(null); };
  const checkbox = (label: string, checked: boolean, set: (v: boolean) => void) => <label className="guidance-check" key={label}><input type="checkbox" checked={checked} onChange={e => set(e.target.checked)}/><span>{label}</span></label>;
  return <section className="patient-guidance" aria-labelledby="patient-guidance-title">
    <div className="guidance-heading"><div className="guidance-heading-icon"><HeartPulse/></div><div><span className="eyebrow">{lang === "sw" ? "MSAADA KWA WAGONJWA" : "PATIENT SUPPORT"}</span><h2 id="patient-guidance-title">{t.title}</h2><p>{t.intro}</p></div></div>
    <div className="guidance-form">
      <div className="guidance-field"><label htmlFor="guidance-symptom">{t.symptom}</label><select id="guidance-symptom" value={symptom} onChange={e => { setSymptom(e.target.value as Symptom); setResult(null); }}>{symptomLabels[lang].map((label, i) => <option key={symptomValues[i]} value={symptomValues[i]}>{label}</option>)}</select></div>
      <div className="guidance-field"><label>{t.severity}</label><div className="guidance-choice"><button type="button" className={severe ? "selected" : ""} onClick={() => {setSevere(true);setResult(null)}}>{t.yes}</button><button type="button" className={!severe ? "selected" : ""} onClick={() => {setSevere(false);setResult(null)}}>{t.no}</button></div></div>
      <div className="guidance-field"><label htmlFor="guidance-duration">{t.duration}</label><select id="guidance-duration" value={duration} onChange={e => {setDuration(e.target.value);setResult(null)}}><option value="today">{t.today}</option><option value="days">{t.days}</option><option value="week">{t.week}</option></select></div>
      <fieldset className="guidance-flags"><legend>{t.signs}</legend><div className="guidance-check-grid">
        {checkbox(t.swelling, swelling, setSwelling)}{checkbox(t.majorSwelling, majorSwelling, setMajorSwelling)}{checkbox(t.fever, fever, setFever)}{checkbox(t.breath, troubleBreathing, setTroubleBreathing)}{checkbox(t.swallow, troubleSwallowing, setTroubleSwallowing)}{checkbox(t.bleeding, heavyBleeding, setHeavyBleeding)}{checkbox(t.injury, facialInjury, setFacialInjury)}
      </div></fieldset>
      <div className="guidance-actions"><button type="button" className="primary" onClick={() => setResult(assessUrgency({ symptom, severe, duration, swelling, majorSwelling, fever, troubleBreathing, troubleSwallowing, heavyBleeding, facialInjury }))}><ClipboardList size={16}/>{t.assess}</button><button type="button" className="secondary" onClick={reset}>{t.reset}</button></div>
      {urgencyCopy && <div className={`guidance-result urgency-${result}`} role="status"><div className="guidance-result-title">{result === "emergency" ? <AlertOctagon/> : result === "routine" ? <BookOpen/> : <ShieldAlert/>}<b>{urgencyCopy[0]}</b></div><p>{urgencyCopy[1]}</p>{result !== "emergency" && <div className="guidance-result-actions"><button type="button" className="primary" onClick={onFindCare}><MapPin size={15}/>{t.clinic}</button><button type="button" className="secondary" onClick={onRequestConsultation}><CalendarCheck size={15}/>{t.consult}</button></div>}</div>}
      <p className="guidance-disclaimer"><ShieldAlert size={14}/>{t.disclaimer}</p>
    </div>
    <div className="guidance-next-grid"><button type="button" onClick={onFindCare}><MapPin/><span><b>{t.clinic}</b><small>{t.clinicText}</small></span><ChevronDown/></button><button type="button" onClick={onRequestConsultation}><Stethoscope/><span><b>{t.consult}</b><small>{t.consultText}</small></span><ChevronDown/></button></div>
  </section>;
}
