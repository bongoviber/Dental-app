import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { User as FirebaseUser } from "firebase/auth";
import { BadgeCheck, Building2, CalendarClock, ClipboardCheck, FileText, LockKeyhole, Save, ShieldCheck, Stethoscope, UserRoundCheck } from "lucide-react";

type Lang = "sw" | "en";
type Kind = "clinic" | "dentist";
type Application = {
  kind: Kind; organisationName: string; contactName: string; email: string; phone: string;
  region: string; district: string; address: string; services: string; website: string;
  professionalName: string; qualification: string; registrationBody: string; registrationNumber: string;
  


yearsExperience: string;
experience?: string;
languages: string;
bio: string;
profileUrl: string;

};
const blank: Application = {
  kind: "clinic", organisationName: "", contactName: "", email: "", phone: "", region: "", district: "", address: "", services: "", website: "",
  professionalName: "", qualification: "", registrationBody: "", registrationNumber: "", yearsExperience: "", languages: "", bio: "", profileUrl: ""
};
const keyFor = (uid: string) => `tabasamu-professional-application-${uid}`;
const validOptionalUrl = (value: string) => { if (!value.trim()) return true; try { const url = new URL(value.trim()); return url.protocol === "https:" && !!url.hostname && !url.username && !url.password; } catch { return false; } };

export default function ProfessionalPortal({ user, lang, onLogin }: { user: FirebaseUser | null; lang: Lang; onLogin: () => void }) {
  const sw = lang === "sw";
  const [kind, setKind] = useState<Kind>("clinic");
  const [form, setForm] = useState<Application>(blank);
  const [savedAt, setSavedAt] = useState("");
  const [message, setMessage] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [profileState, setProfileState] = useState<"draft" | "prepared">("draft");

  useEffect(() => {
    if (!user) { setForm(blank); setSavedAt(""); setProfileState("draft"); return; }
    try {
      const raw = localStorage.getItem(keyFor(user.uid));
      if (raw) {
        const parsed = JSON.parse(raw) as { form?: Application; savedAt?: string; profileState?: "draft" | "prepared" };
        if (parsed.form) { setForm({ ...blank, ...parsed.form }); setKind(parsed.form.kind || "clinic"); }
        setSavedAt(parsed.savedAt || ""); setProfileState(parsed.profileState || "draft");
      } else { setForm({ ...blank, email: user.email || "", contactName: user.displayName || "" }); }
    } catch { setForm({ ...blank, email: user.email || "", contactName: user.displayName || "" }); }
  }, [user]);

  const labels = useMemo(() => sw ? {
    title: "Portal ya Kliniki na Wataalamu", subtitle: "Jisajili kama kliniki au mtaalamu wa afya ya kinywa ili kuanza mchakato wa uthibitishaji.", clinic: "Kliniki", dentist: "Daktari / Mtaalamu", clinicName: "Jina la kliniki", contact: "Jina la mtu wa mawasiliano", email: "Barua pepe", phone: "Namba ya simu", region: "Mkoa", district: "Wilaya / Halmashauri", address: "Anuani au eneo", services: "Huduma zinazotolewa", website: "Tovuti (si lazima)", professional: "Jina kamili la mtaalamu", qualification: "Cheti / Sifa za kitaaluma", body: "Baraza au mamlaka ya usajili", number: "Namba ya usajili wa kitaaluma", experience: "Miaka ya uzoefu", languages: "Lugha unazotumia", bio: "Wasifu mfupi wa kitaaluma", profileUrl: "Kiungo cha picha ya wasifu (si lazima)", save: "Hifadhi rasimu kwenye kifaa", prepare: "Andaa ombi la uthibitishaji", saved: "Rasimu imehifadhiwa kwenye kifaa hiki.", prepared: "Ombi limeandaliwa kama rasimu. Bado HALIJATUMWA kwa Tabasamu.", login: "Ingia kwanza ili kuendelea.", privacy: "Usalama wa taarifa", privacyText: "Kwa sasa taarifa hizi zinahifadhiwa kwenye kifaa hiki pekee. Hazijatumwa kwa Firebase wala kwa msimamizi. Usipakie nyaraka za siri, vitambulisho au taarifa za wagonjwa katika sehemu hii.", pending: "Haijawasilishwa", draft: "Rasimu kwenye kifaa", verification: "Uthibitishaji wa binadamu unahitajika", verificationText: "Timu ya Tabasamu itahitaji kuthibitisha taarifa za kliniki na usajili wa mtaalamu kabla ya kuweka alama ya Verified. Kujaza fomu hakumaanishi kuwa umethibitishwa.", consent: "Nathibitisha kuwa nina ruhusa ya kutoa taarifa hizi na ziko sahihi kadiri ya ufahamu wangu.", required: "Tafadhali jaza sehemu zote zinazohitajika na ukubali tamko.", badUrl: "Tumia kiungo cha HTTPS kilicho sahihi.", noAccount: "Akaunti ya mtumiaji inahitajika.", status: "Hali ya ombi", clear: "Futa rasimu", clearConfirm: "Ufute rasimu iliyohifadhiwa kwenye kifaa hiki?", clinicIntro: "Taarifa za kituo cha huduma", dentistIntro: "Taarifa za mtaalamu", note: "Hii ni hatua ya maandalizi ya V2. Uwasilishaji salama, nyaraka na uthibitishaji vitaunganishwa katika Part 2 ya Firebase."
  } : {
    title: "Clinic & Professional Portal", subtitle: "Register as a clinic or oral-health professional to begin the verification process.", clinic: "Clinic", dentist: "Dentist / Professional", clinicName: "Clinic name", contact: "Primary contact person", email: "Email address", phone: "Phone number", region: "Region", district: "District / Council", address: "Address or area", services: "Services offered", website: "Website (optional)", professional: "Professional full name", qualification: "Qualification", body: "Registration council or authority", number: "Professional registration number", experience: "Years of experience", languages: "Languages spoken", bio: "Short professional biography", profileUrl: "Profile photo URL (optional)", save: "Save draft on this device", prepare: "Prepare verification application", saved: "Draft saved on this device.", prepared: "Application prepared as a draft. It has NOT been submitted to Tabasamu.", login: "Please sign in to continue.", privacy: "Information safety", privacyText: "For now, this information is stored only on this device. It has not been sent to Firebase or an administrator. Do not enter confidential documents, identity numbers or patient information here.", pending: "Not submitted", draft: "Device draft", verification: "Human verification required", verificationText: "The Tabasamu team must verify clinic details and professional registration before assigning a Verified badge. Completing this form does not mean you are verified.", consent: "I confirm I am authorised to provide this information and it is accurate to the best of my knowledge.", required: "Complete all required fields and accept the declaration.", badUrl: "Enter a valid HTTPS link.", noAccount: "A user account is required.", status: "Application status", clear: "Clear draft", clearConfirm: "Clear the draft saved on this device?", clinicIntro: "Clinic information", dentistIntro: "Professional information", note: "This is the V2 preparation stage. Secure submission, document handling and verification will be connected in Firebase Part 2."
  }, [sw]);

  function update<K extends keyof Application>(field: K, value: Application[K]) { setForm(previous => ({ ...previous, [field]: value, kind })); setMessage(""); }
  function persist(state: "draft" | "prepared") {
    if (!user) { setMessage(labels.login); return; }
    const stamp = new Date().toISOString();
    const next = { ...form, kind };
    localStorage.setItem(keyFor(user.uid), JSON.stringify({ form: next, savedAt: stamp, profileState: state }));
    setForm(next); setSavedAt(stamp); setProfileState(state);
    setMessage(state === "prepared" ? labels.prepared : labels.saved);
  }
  function submit(event: FormEvent) {
    event.preventDefault(); setAttempted(true);
    if (!user) { setMessage(labels.login); return; }
    const common = [form.phone, form.region, form.district, form.address];
    const specific = kind === "clinic" ? [form.organisationName, form.contactName, form.services] : [form.professionalName, form.qualification, form.registrationBody, form.registrationNumber, form.experience];
    if (!accepted || [...common, ...specific].some(value => !value.trim())) { setMessage(labels.required); return; }
    if (!validOptionalUrl(form.website) || !validOptionalUrl(form.profileUrl)) { setMessage(labels.badUrl); return; }
    persist("prepared");
  }
  function clearDraft() {
    if (!user || !window.confirm(labels.clearConfirm)) return;
    localStorage.removeItem(keyFor(user.uid)); setForm({ ...blank, email: user.email || "", contactName: user.displayName || "" }); setKind("clinic"); setSavedAt(""); setProfileState("draft"); setAccepted(false); setAttempted(false); setMessage("");
  }
  const field = (label: string, value: string, onChange: (value: string) => void, required = false, type = "text", hint?: string) => <label className="field"><span>{label}{required ? " *" : ""}</span><input type={type} required={required} value={value} onChange={event => onChange(event.target.value)} maxLength={type === "url" ? 300 : 180}/>{hint && <small className="professional-hint">{hint}</small>}</label>;

  return <section className="section page-section professional-portal">
    <div className="page-heading"><span className="heading-icon"><Building2/></span><div><h1>{labels.title}</h1><p>{labels.subtitle}</p></div></div>
    {!user ? <div className="professional-login"><LockKeyhole/><h3>{labels.noAccount}</h3><p>{labels.login}</p><button className="primary" onClick={onLogin}>{sw ? "Ingia" : "Sign in"}</button></div> : <>
      <div className="professional-status"><div><span className="eyebrow">{labels.status}</span><h3>{profileState === "prepared" ? labels.pending : labels.draft}</h3><p>{savedAt ? `${sw ? "Imehifadhiwa" : "Last saved"}: ${new Date(savedAt).toLocaleString(sw ? "sw-TZ" : "en-GB")}` : labels.note}</p></div><span className="professional-status-icon"><ClipboardCheck/></span></div>
      <div className="professional-type-switch"><button type="button" className={kind === "clinic" ? "selected" : ""} onClick={() => { setKind("clinic"); setForm(p => ({ ...p, kind: "clinic" })); setMessage(""); }}><Building2/>{labels.clinic}</button><button type="button" className={kind === "dentist" ? "selected" : ""} onClick={() => { setKind("dentist"); setForm(p => ({ ...p, kind: "dentist" })); setMessage(""); }}><Stethoscope/>{labels.dentist}</button></div>
      <form className="professional-form" onSubmit={submit}>
        <div className="professional-form-panel"><div className="patient-panel-head"><div><span className="eyebrow">{kind === "clinic" ? "CLINIC PROFILE" : "PROFESSIONAL PROFILE"}</span><h3>{kind === "clinic" ? labels.clinicIntro : labels.dentistIntro}</h3></div>{kind === "clinic" ? <Building2/> : <UserRoundCheck/>}</div>
          {kind === "clinic" ? <div className="form-grid">
            {field(labels.clinicName, form.organisationName, v => update("organisationName", v), true)}
            {field(labels.contact, form.contactName, v => update("contactName", v), true)}
            {field(labels.email, form.email || user.email || "", v => update("email", v), true, "email")}
            {field(labels.phone, form.phone, v => update("phone", v), true, "tel")}
            {field(labels.region, form.region, v => update("region", v), true)}
            {field(labels.district, form.district, v => update("district", v), true)}
            {field(labels.address, form.address, v => update("address", v), true)}
            {field(labels.website, form.website, v => update("website", v), false, "url")}
            <label className="field wide"><span>{labels.services} *</span><textarea required rows={4} maxLength={1200} value={form.services} onChange={e => update("services", e.target.value)} placeholder={sw ? "Mfano: uchunguzi, usafishaji, matibabu ya fizi…" : "e.g. check-ups, cleaning, gum care…"}/></label>
          </div> : <div className="form-grid">
            {field(labels.professional, form.professionalName, v => update("professionalName", v), true)}
            {field(labels.phone, form.phone, v => update("phone", v), true, "tel")}
            {field(labels.email, form.email || user.email || "", v => update("email", v), true, "email")}
            {field(labels.qualification, form.qualification, v => update("qualification", v), true)}
            {field(labels.body, form.registrationBody, v => update("registrationBody", v), true)}
            {field(labels.number, form.registrationNumber, v => update("registrationNumber", v), true)}
            {field(labels.experience, form.yearsExperience, v => update("yearsExperience", v), true, "number")}
            {field(labels.region, form.region, v => update("region", v), true)}
            {field(labels.district, form.district, v => update("district", v), true)}
            {field(labels.address, form.address, v => update("address", v), true)}
            {field(labels.languages, form.languages, v => update("languages", v))}
            {field(labels.profileUrl, form.profileUrl, v => update("profileUrl", v), false, "url")}
            <label className="field wide"><span>{labels.bio}</span><textarea rows={4} maxLength={1000} value={form.bio} onChange={e => update("bio", e.target.value)}/></label>
          </div>}
          <label className={`checkline professional-consent ${attempted && !accepted ? "professional-invalid" : ""}`}><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)}/><span>{labels.consent}</span></label>
          {message && <div className="professional-message" role="status">{message}</div>}
          <div className="professional-actions"><button className="secondary" type="button" onClick={() => persist("draft")}><Save size={16}/>{labels.save}</button><button className="primary" type="submit"><ShieldCheck size={16}/>{labels.prepare}</button></div>
          <button className="textlink professional-clear" type="button" onClick={clearDraft}>{labels.clear}</button>
        </div>
      </form>
      <div className="professional-notices"><div className="professional-notice"><LockKeyhole/><div><b>{labels.privacy}</b><p>{labels.privacyText}</p></div></div><div className="professional-notice"><BadgeCheck/><div><b>{labels.verification}</b><p>{labels.verificationText}</p></div></div><div className="professional-notice"><FileText/><div><b>{sw ? "Hatua inayofuata" : "Next step"}</b><p>{labels.note}</p></div></div></div>
      <section className="professional-workspace">
        <div className="patient-panel-head"><div><span className="eyebrow">{sw ? "USIMAMIZI WA HUDUMA" : "CARE OPERATIONS"}</span><h3>{sw ? "Usimamizi wa miadi ya kliniki" : "Clinic appointment management"}</h3></div><CalendarClock/></div>
        <p className="workspace-intro">{sw ? "Sehemu hii inaonyesha mtiririko wa kazi utakaotumiwa na kliniki baada ya uthibitishaji wa akaunti." : "This section previews the workflow clinics will use after their accounts are verified."}</p>
        <div className="workflow-grid">
          <div><span className="workflow-step">01</span><b>{sw ? "Ombi limepokelewa" : "Request received"}<small>{sw ? "Ombi jipya linasubiri ukaguzi." : "A new request awaits review."}</small></b></div>
          <div><span className="workflow-step">02</span><b>{sw ? "Kagua na jibu" : "Review and respond"}<small>{sw ? "Thibitisha huduma na muda." : "Review service and proposed time."}</small></b></div>
          <div><span className="workflow-step">03</span><b>{sw ? "Miadi imethibitishwa" : "Appointment confirmed"}<small>{sw ? "Mgonjwa hupokea jibu." : "The patient receives the response."}</small></b></div>
          <div><span className="workflow-step">04</span><b>{sw ? "Kamilisha huduma" : "Complete the visit"}<small>{sw ? "Weka hali baada ya huduma." : "Update status after the visit."}</small></b></div>
        </div>
        <div className="workspace-lock"><LockKeyhole/><span><b>{sw ? "Usimamizi wa miadi bado haujaunganishwa" : "Live appointment management is not connected yet"}</b><small>{sw ? "Orodha halisi, majibu ya kliniki na arifa zitawezeshwa katika Firebase Part 2 baada ya ruhusa salama kuwekwa." : "Live appointment lists, clinic responses and notifications will be enabled in Firebase Part 2 after secure permissions are configured."}</small></span></div>
      </section>
    </>}
  </section>;
}
