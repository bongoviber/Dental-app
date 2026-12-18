import { useEffect, useMemo, useState } from "react";
import { updateProfile, type User as FirebaseUser } from "firebase/auth";
import { collection, onSnapshot, query, where, doc, updateDoc } from "firebase/firestore";
import { Activity, CalendarDays, CheckCircle2, Clock3, Download, FileHeart, LockKeyhole, ShieldCheck, UserRound, ClipboardList, AlertCircle, Save, Bell, BellRing } from "lucide-react";
import { db } from "./firebase";

type Lang = "sw" | "en";
type Appointment = { id: string; clinicName?: string; service?: string; preferredDate?: string; status?: string; createdAt?: { toDate?: () => Date } };
type CareRequest = { id: string; message?: string; status?: string; createdAt?: { toDate?: () => Date } };

export default function PatientDashboard({ user, lang, onNotice, onLogin }: { user: FirebaseUser | null; lang: Lang; onNotice: (message: string) => void; onLogin: () => void }) {
  const sw = lang === "sw";
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [requests, setRequests] = useState<CareRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileName, setProfileName] = useState(user?.displayName || "");
  const [saving, setSaving] = useState(false);
  const [updates, setUpdates] = useState(() => localStorage.getItem("tabasamu-product-updates") === "true");
  const [reminders, setReminders] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`tabasamu-reminders-${user?.uid || "guest"}`) || '{"appointment":true,"education":false,"service":true}') as { appointment: boolean; education: boolean; service: boolean }; }
    catch { return { appointment: true, education: false, service: true }; }
  });
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    setProfileName(user?.displayName || "");
    if (!user) { setAppointments([]); setRequests([]); setLoading(false); return; }
    setLoading(true);
    const stopAppointments = onSnapshot(
      query(collection(db, "appointments"), where("patientUid", "==", user.uid)),
      snapshot => { setAppointments(snapshot.docs.map(item => ({ id: item.id, ...item.data() } as Appointment))); setLoading(false); },
      () => { setDataError(sw ? "Imeshindikana kupakia miadi. Jaribu tena baadaye." : "Appointments could not be loaded. Please try again later."); setLoading(false); }
    );
    const stopRequests = onSnapshot(
      query(collection(db, "careRequests"), where("patientUid", "==", user.uid)),
      snapshot => setRequests(snapshot.docs.map(item => ({ id: item.id, ...item.data() } as CareRequest))),
      () => setDataError(sw ? "Imeshindikana kupakia maombi yako." : "Your care requests could not be loaded.")
    );
    return () => { stopAppointments(); stopRequests(); };
  }, [user, sw]);

  const dateLabel = (value?: string) => value ? new Date(`${value}T00:00:00`).toLocaleDateString(sw ? "sw-TZ" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : (sw ? "Haijawekwa" : "Not set");
  const statusLabel = (status?: string) => {
    const labels: Record<string, string> = sw
      ? { requested: "Imetumwa", accepted: "Imekubaliwa", declined: "Imekataliwa", reschedule_requested: "Muda mpya unapendekezwa", completed: "Imekamilika", received: "Imepokelewa" }
      : { requested: "Requested", accepted: "Accepted", declined: "Declined", reschedule_requested: "Reschedule proposed", completed: "Completed", received: "Received" };
    return labels[status || ""] || status || (sw ? "Haijulikani" : "Unknown");
  };

  async function saveProfile() {
    if (!user || profileName.trim().length < 2 || profileName.trim().length > 100) {
      onNotice(sw ? "Jina liwe na herufi 2 hadi 100." : "Name must be between 2 and 100 characters."); return;
    }
    setSaving(true);
    try {
      await updateProfile(user, { displayName: profileName.trim() });
      await updateDoc(doc(db, "userProfiles", user.uid), { displayName: profileName.trim() });
      onNotice(sw ? "Wasifu umehifadhiwa." : "Profile updated.");
    } catch {
      onNotice(sw ? "Imeshindikana kuhifadhi wasifu. Hakikisha sheria za Firebase zinaruhusu." : "Profile could not be saved. Check your Firebase rules.");
    } finally { setSaving(false); }
  }

  function toggleUpdates(value: boolean) {
    setUpdates(value);
    localStorage.setItem("tabasamu-product-updates", String(value));
    onNotice(sw ? "Upendeleo umehifadhiwa kwenye kifaa hiki." : "Preference saved on this device.");
  }

  function updateReminder(key: "appointment" | "education" | "service", value: boolean) {
    const next = { ...reminders, [key]: value };
    setReminders(next);
    if (user) localStorage.setItem(`tabasamu-reminders-${user.uid}`, JSON.stringify(next));
    onNotice(sw ? "Upendeleo wa vikumbusho umehifadhiwa kwenye kifaa hiki." : "Reminder preferences saved on this device.");
  }

  function exportData() {
    if (!user) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      notice: sw ? "Hii ni nakala ya taarifa zinazoonekana kwenye dashibodi yako; si rekodi kamili ya kitabibu." : "This is a copy of information visible in your dashboard; it is not a complete medical record.",
      profile: { uid: user.uid, displayName: user.displayName || profileName, email: user.email },
      appointments: appointments.map(({ id, clinicName, service, preferredDate, status }) => ({ id, clinicName, service, preferredDate, status })),
      careRequests: requests.map(({ id, message, status }) => ({ id, message, status }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "tabasamu-my-data.json"; anchor.click(); URL.revokeObjectURL(url);
  }

  const completed = useMemo(() => appointments.filter(item => item.status === "completed").length, [appointments]);

  if (!user) return <section className="section page-section"><div className="page-heading"><span className="heading-icon"><UserRound/></span><div><h1>{sw ? "Dashibodi ya mgonjwa" : "Patient dashboard"}</h1><p>{sw ? "Ingia ili kuona taarifa za akaunti yako." : "Sign in to view your account information."}</p></div></div><div className="patient-empty"><LockKeyhole/><h3>{sw ? "Ingia kwenye akaunti yako" : "Sign in to your account"}</h3><p>{sw ? "Dashibodi hii inaonyesha miadi na maombi yanayohusishwa na akaunti yako pekee." : "This dashboard only shows appointments and requests associated with your account."}</p><button className="primary" onClick={onLogin}>{sw ? "Ingia" : "Sign in"}</button></div></section>;

  return <section className="section page-section patient-dashboard">
    <div className="page-heading"><span className="heading-icon"><Activity/></span><div><h1>{sw ? "Dashibodi ya mgonjwa" : "Patient dashboard"}</h1><p>{sw ? "Dhibiti wasifu wako na fuatilia maombi yako ya huduma." : "Manage your profile and follow your care requests."}</p></div></div>
    <div className="patient-welcome"><div><span>{sw ? "KARIBU TENA" : "WELCOME BACK"}</span><h2>{user.displayName || user.email}</h2><p>{user.email}</p></div><span className="patient-avatar"><UserRound/></span></div>
    <div className="patient-stat-grid">
      <div className="patient-stat"><CalendarDays/><strong>{appointments.length}</strong><span>{sw ? "Maombi ya miadi" : "Appointment requests"}</span></div>
      <div className="patient-stat"><ClipboardList/><strong>{requests.length}</strong><span>{sw ? "Maombi ya msaada" : "Care requests"}</span></div>
      <div className="patient-stat"><CheckCircle2/><strong>{completed}</strong><span>{sw ? "Miadi iliyokamilika" : "Completed appointments"}</span></div>
    </div>
    {dataError && <div className="patient-alert"><AlertCircle/>{dataError}</div>}
    <div className="patient-panel reminder-panel"><div className="patient-panel-head"><div><span className="eyebrow">{sw ? "ARIFA NA VIKUMBUSHO" : "ALERTS & REMINDERS"}</span><h3>{sw ? "Chagua taarifa unazopendelea" : "Choose the updates you prefer"}</h3></div><BellRing/></div>
      <p className="patient-hint">{sw ? "Hivi ni vipendeleo vinavyohifadhiwa kwenye kifaa hiki. Arifa za moja kwa moja hazijawashwa bado." : "These preferences are stored on this device. Live push notifications are not enabled yet."}</p>
      <div className="reminder-options">
        <label className="privacy-row"><div><b>{sw ? "Mabadiliko ya miadi" : "Appointment updates"}</b><p>{sw ? "Mapendeleo ya taarifa kuhusu miadi yako." : "Your preference for appointment status updates."}</p></div><input type="checkbox" checked={reminders.appointment} onChange={e=>updateReminder("appointment",e.target.checked)}/></label>
        <label className="privacy-row"><div><b>{sw ? "Elimu ya afya ya kinywa" : "Oral-health education"}</b><p>{sw ? "Taarifa kuhusu maudhui mapya ya elimu." : "Updates about new educational content."}</p></div><input type="checkbox" checked={reminders.education} onChange={e=>updateReminder("education",e.target.checked)}/></label>
        <label className="privacy-row"><div><b>{sw ? "Taarifa za huduma" : "Service announcements"}</b><p>{sw ? "Habari muhimu kuhusu huduma za Tabasamu." : "Important Tabasamu service announcements."}</p></div><input type="checkbox" checked={reminders.service} onChange={e=>updateReminder("service",e.target.checked)}/></label>
      </div>
    </div>
    <div className="patient-columns">
      <div className="patient-panel"><div className="patient-panel-head"><div><span className="eyebrow">{sw ? "WASIFU WANGU" : "MY PROFILE"}</span><h3>{sw ? "Taarifa za akaunti" : "Account details"}</h3></div><UserRound/></div>
        <label className="field"><span>{sw ? "Jina kamili" : "Full name"}</span><input value={profileName} maxLength={100} onChange={event => setProfileName(event.target.value)} /></label>
        <label className="field patient-field-gap"><span>{sw ? "Barua pepe" : "Email address"}</span><input value={user.email || ""} readOnly /></label>
        <p className="patient-hint">{sw ? "Kwa sasa unaweza kubadilisha jina pekee. Mabadiliko ya barua pepe yatahitaji uthibitishaji wa akaunti." : "You can currently change your name only. Changing your email requires account re-verification."}</p>
        <button className="primary" onClick={saveProfile} disabled={saving}><Save size={16}/>{saving ? (sw ? "Inahifadhi…" : "Saving…") : (sw ? "Hifadhi wasifu" : "Save profile")}</button>
      </div>
      <div className="patient-panel"><div className="patient-panel-head"><div><span className="eyebrow">{sw ? "USALAMA NA FARAGHA" : "SECURITY & PRIVACY"}</span><h3>{sw ? "Udhibiti wa faragha" : "Privacy controls"}</h3></div><ShieldCheck/></div>
        <div className="privacy-row"><div><b>{sw ? "Taarifa za elimu na masasisho" : "Education and product updates"}</b><p>{sw ? "Upendeleo huu huhifadhiwa kwenye kifaa hiki pekee." : "This preference is stored on this device only."}</p></div><input type="checkbox" checked={updates} onChange={event => toggleUpdates(event.target.checked)} aria-label={sw ? "Ruhusu masasisho" : "Allow updates"}/></div>
        <div className="privacy-row"><div><b>{sw ? "Taarifa za afya" : "Health information"}</b><p>{sw ? "Taarifa zako za maombi zinaonyeshwa kwa akaunti yako kulingana na ruhusa za Firebase." : "Your request information is shown to your account according to Firebase permissions."}</p></div><LockKeyhole/></div>
        <button className="secondary patient-export" onClick={exportData}><Download size={16}/>{sw ? "Pakua taarifa zangu" : "Download my data"}</button>
      </div>
    </div>
    <div className="patient-panel patient-record-panel"><div className="patient-panel-head"><div><span className="eyebrow">{sw ? "REKODI ZA AFYA" : "HEALTH RECORDS"}</span><h3>{sw ? "Rekodi zangu za meno" : "My dental records"}</h3></div><FileHeart/></div>
      <div className="record-coming"><LockKeyhole/><div><b>{sw ? "Sehemu ya rekodi inaandaliwa" : "Patient records are being prepared"}</b><p>{sw ? "Muonekano wa sehemu hii umejengwa. Hifadhi salama ya rekodi, ruhusa za daktari na historia ya mabadiliko vitaunganishwa katika Part 2 ya Firebase kabla ya taarifa zozote za kitabibu kuhifadhiwa." : "The records interface is ready. Secure record storage, dentist permissions and audit history will be connected in Firebase Part 2 before any medical information is stored."}</p></div></div>
    </div>
    <div className="patient-panel"><div className="patient-panel-head"><div><span className="eyebrow">{sw ? "MIADI YANGU" : "MY APPOINTMENTS"}</span><h3>{sw ? "Historia ya maombi ya miadi" : "Appointment request history"}</h3></div><CalendarDays/></div>
      {loading ? <div className="patient-empty small-empty">{sw ? "Inapakia…" : "Loading…"}</div> : appointments.length ? <div className="patient-list">{appointments.map(item => <article className="patient-list-item" key={item.id}><div><b>{item.clinicName || (sw ? "Kliniki" : "Clinic")}</b><p>{item.service || "—"} · {dateLabel(item.preferredDate)}</p></div><span className={`status-badge status-${item.status || "unknown"}`}><Clock3 size={13}/>{statusLabel(item.status)}</span></article>)}</div> : <div className="patient-empty small-empty">{sw ? "Bado hujatuma ombi la miadi." : "You have not submitted an appointment request yet."}</div>}
    </div>
    <div className="patient-panel"><div className="patient-panel-head"><div><span className="eyebrow">{sw ? "MAOMBI YA MSAADA" : "CARE REQUESTS"}</span><h3>{sw ? "Maswali na maombi yangu" : "My questions and requests"}</h3></div><ClipboardList/></div>
      {requests.length ? <div className="patient-list">{requests.map(item => <article className="patient-list-item" key={item.id}><div><b>{(item.message || "").slice(0, 115)}{(item.message || "").length > 115 ? "…" : ""}</b><p>{sw ? "Ombi la mawasiliano" : "Contact request"}</p></div><span className="status-badge"><CheckCircle2 size={13}/>{statusLabel(item.status)}</span></article>)}</div> : <div className="patient-empty small-empty">{sw ? "Bado huna maombi ya msaada." : "You have no care requests yet."}</div>}
    </div>
  </section>;
}
