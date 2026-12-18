import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

import {
Activity, ArrowRight, BookOpen, CalendarDays, Check,
Heart, Languages, LogIn, LogOut, MapPin, Menu,
MessageCircle, Search, ShieldCheck, Smile, Sparkles,
User, X
} from "lucide-react";

import {
createUserWithEmailAndPassword,
onAuthStateChanged,
signInWithEmailAndPassword,
signOut,
updateProfile,
type User as FirebaseUser
} from "firebase/auth";

import {
addDoc, collection, doc, onSnapshot, query,
serverTimestamp, setDoc, where
} from "firebase/firestore";

import { auth, db } from "./firebase";

import { articles, clinics as sampleClinics, type Clinic } from "./data";

import PatientDashboard from "./PatientDashboard";
import ProfessionalPortal from "./ProfessionalPortal";
import DentalAIStudio from "./DentalAIStudio";
import ProfessionalIntelligence from "./ProfessionalIntelligence";
import ClinicManagement from "./ClinicManagement";
import ClinicTeam from "./ClinicTeam";
import ClinicAnalytics from "./ClinicAnalytics";
import DentalMarketplace from "./DentalMarketplace";
import DentalAcademy from "./DentalAcademy";
import Payments from "./Payments";
import MapsDiscovery from "./MapsDiscovery";
import CommunicationHub from "./CommunicationHub";
import PerformanceCenter from "./PerformanceCenter";

import { trackMetric } from "./usageMetrics";

type Lang = "sw" | "en";

type Tab =
| "home" | "dashboard" | "learn" | "clinics"
| "booking" | "care" | "professionals"
| "dental-ai" | "professional-intelligence"
| "clinic-management" | "clinic-team"
| "clinic-analytics" | "marketplace"
| "academy" | "payments" | "maps"
| "communications" | "performance";

type LiveClinic = {
id: string;
name: string;
area: string;
region: string;
services: string[];
phone?: string;
imageUrl?: string;
ownerUid?: string;
status: "verified";
};

const copy = {
sw: {
nav: ["Nyumbani", "Jifunze", "Kliniki", "Miadi", "Pata msaada"],
heroTag: "AFYA YA KINYWA, TABASAMU LA MAISHA",
hero: "Tabasamu lenye afya huanza na hatua ndogo.",
sub: "Jifunze kutunza meno, tafuta huduma za afya ya kinywa na panga miadi kwa urahisi.",
find: "Tafuta kliniki",
learn: "Jifunze afya ya meno",
trust: "Taarifa sahihi • Huduma karibu nawe • Elimu kwa wote",
services: "Unachoweza kufanya hapa",
servicesSub: "Zana rahisi za kukusaidia kutunza afya ya kinywa.",
education: "Elimu ya afya ya kinywa",
educationSub: "Maarifa rahisi kwa familia nzima.",
clinics: "Tafuta kliniki za meno",
clinicsSub: "Angalia huduma, eneo na maelezo ya mawasiliano.",
all: "Angalia zote",
search: "Tafuta kwa jina, eneo au huduma…",
book: "Panga miadi",
bookSub: "Tuma ombi la miadi kwa kliniki iliyothibitishwa.",
name: "Jina lako",
phone: "Namba ya simu",
clinic: "Chagua kliniki",
service: "Huduma unayohitaji",
date: "Tarehe unayopendelea",
notes: "Maelezo ya ziada (si lazima)",
send: "Tuma ombi la miadi",
care: "Unahitaji ushauri wa awali?",
careSub: "Eleza kinachokusumbua ili timu ya huduma iweze kukuelekeza. Fomu hii si huduma ya dharura wala utambuzi wa ugonjwa.",
message: "Eleza dalili au swali lako",
consent: "Ninakubali kutuma taarifa hizi kwa madhumuni ya kuwasiliana nami kuhusu ombi langu.",
submit: "Tuma ombi",
saved: "Ombi limetumwa salama.",
demo: "DATA ZA MFANO",
demoText: "Kliniki hizi ni mifano tu. Hazijathibitishwa na haziwezi kupokea miadi.",
footer: "Afya ya kinywa ni sehemu ya afya yako yote.",
disclaimer: "Maudhui ni ya elimu tu; hayawezi kuchukua nafasi ya uchunguzi au ushauri wa daktari wa meno.",
open: "Soma zaidi",
savedArticle: "Imehifadhiwa",
save: "Hifadhi",
noResults: "Hakuna matokeo. Jaribu neno jingine.",
area: "Eneo",
hours: "Saa za kazi",
price: "Makadirio ya bei",
servicesLabel: "Huduma",
close: "Funga",
emergency: "Dharura: Ikiwa una shida ya kupumua au kumeza, uvimbe mkubwa wa uso/shingo, au damu nyingi isiyokoma, tafuta huduma ya dharura hospitalini mara moja.",
login: "Ingia",
register: "Fungua akaunti",
logout: "Toka",
email: "Barua pepe",
password: "Nenosiri (angalau herufi 6)",
account: "Akaunti",
welcome: "Karibu",
authNeeded: "Ingia au fungua akaunti ili kutuma ombi.",
noClinics: "Bado hakuna kliniki zilizothibitishwa zinazopokea miadi. Tafadhali jaribu tena baadaye.",
imageUrl: "Kiungo cha picha (HTTPS, si lazima)",
imageWarning: "Tumia tu kiungo cha picha ambacho una ruhusa ya kushiriki. Picha za meno zinaweza kuwa taarifa nyeti; usitumie kiungo cha umma kwa picha za siri.",
urlInvalid: "Tumia kiungo halali kinachoanza na https://.",
sending: "Inatuma…",
authIntro: "Akaunti ya mgonjwa",
photoPreview: "Hakiki picha"
},

en: {
nav: ["Home", "Learn", "Clinics", "Appointments", "Get help"],
heroTag: "ORAL HEALTH, A LIFETIME OF SMILES",
hero: "A healthier smile starts with small steps.",
sub: "Learn how to care for your teeth, find oral health services and request an appointment with ease.",
find: "Find a clinic",
learn: "Explore dental health",
trust: "Helpful information • Care near you • Education for everyone",
services: "What you can do here",
servicesSub: "Simple tools to help you care for your oral health.",
education: "Oral health education",
educationSub: "Practical knowledge for the whole family.",
clinics: "Find dental clinics",
clinicsSub: "Explore services, locations and contact information.",
all: "View all",
search: "Search by name, area or service…",
book: "Request an appointment",
bookSub: "Send a request to a verified clinic.",
name: "Your name",
phone: "Phone number",
clinic: "Choose a clinic",
service: "Service needed",
date: "Preferred date",
notes: "Additional notes (optional)",
send: "Send appointment request",
care: "Need initial guidance?",
careSub: "Describe your concern so the care team can guide you. This form is not emergency care or a diagnosis.",
message: "Describe your symptoms or question",
consent: "I agree to send this information so I can be contacted about my request.",
submit: "Send request",
saved: "Your request was submitted securely.",
demo: "SAMPLE DATA",
demoText: "These clinics are illustrative only. They are not verified and cannot receive appointments.",
footer: "Oral health is part of your overall health.",
disclaimer: "Content is educational only and cannot replace a dental examination or professional advice.",
open: "Read more",
savedArticle: "Saved",
save: "Save",
noResults: "No results. Try another search.",
area: "Area",
hours: "Opening hours",
price: "Indicative price",
servicesLabel: "Services",
close: "Close",
emergency: "Emergency: If you have difficulty breathing or swallowing, major face/neck swelling, or heavy bleeding that will not stop, seek emergency hospital care immediately.",
login: "Sign in",
register: "Create account",
logout: "Sign out",
email: "Email address",
password: "Password (at least 6 characters)",
account: "Account",
welcome: "Welcome",
authNeeded: "Sign in or create an account to submit a request.",
noClinics: "There are no verified clinics accepting appointments yet. Please check again later.",
imageUrl: "Image link (HTTPS, optional)",
imageWarning: "Only use an image link you have permission to share. Dental photos can be sensitive health information; do not use a public link for private images.",
urlInvalid: "Enter a valid link beginning with https://.",
sending: "Sending…",
authIntro: "Patient account",
photoPreview: "Image preview"
}
};

function validHttpsUrl(value: string) {
if (!value.trim()) return true;

try {
const u = new URL(value.trim());
return u.protocol === "https:" && !!u.hostname && !u.username && !u.password;
} catch {
return false;
}
}

function friendlyError(error: unknown) {
const code = (error as { code?: string })?.code;

const map: Record<string, string> = {
"auth/email-already-in-use": "This email is already registered.",
"auth/invalid-email": "Enter a valid email address.",
"auth/weak-password": "Use a stronger password with at least 6 characters.",
"auth/invalid-credential": "Email or password is incorrect.",
"auth/network-request-failed": "Network error. Check your connection and try again.",
"permission-denied": "Permission denied by database security rules.",
"unavailable": "Service temporarily unavailable. Try again."
};

return (code && map[code]) ||
(error instanceof Error ? error.message : "Something went wrong. Please try again.");
}

function PageHeading({
icon,
title,
subtitle
}: {
icon: ReactNode;
title: string;
subtitle: string;
}) {
return (
<div className="page-heading">
<span className="heading-icon">{icon}</span>
<div>
<h1>{title}</h1>
<p>{subtitle}</p>
</div>
</div>
);
}

function ArticleCard({
a,
t,
saved,
onOpen,
onSave
}: {
a: (typeof articles)[number];
t: typeof copy.sw;
saved: boolean;
onOpen: () => void;
onSave: () => void;
}) {
return (
<article className="article-card">
<div className="article-content">
<span className="eyebrow">{a.category}</span>
<h3>{a.title}</h3>
<p>{a.summary}</p>
<div className="article-actions">
<button className="textlink" onClick={onOpen}>
{t.open} <ArrowRight size={15} />
</button>
<button className="secondary compact" onClick={onSave}>
{saved ? <Check size={15} /> : <Heart size={15} />}
{saved ? t.savedArticle : t.save}
</button>
</div>
</div>
</article>
);
}

function LiveClinicCard({ c }: { c: LiveClinic }) {
return (
<article className="clinic-card">
{c.imageUrl && <img src={c.imageUrl} alt={c.name} />}
<div className="clinic-card-content">
<span className="verified"><ShieldCheck size={15} /> Verified clinic</span>
<h3>{c.name}</h3>
<p><MapPin size={15} /> {c.area}, {c.region}</p>
<p>{c.services.join(" • ")}</p>
{c.phone && <p>{c.phone}</p>}
</div>
</article>
);
}

export default function App() {
const [lang, setLang] = useState<Lang>("sw");
const t = copy[lang];

const [tab, setTab] = useState<Tab>("home");
const [mobile, setMobile] = useState(false);

const [queryText, setQueryText] = useState("");
const [category, setCategory] = useState("Zote");

const [article, setArticle] =
useState<(typeof articles)[number] | null>(null);

const [clinic, setClinic] = useState<Clinic | null>(null);

const [saved, setSaved] = useState<number[]>(() => {
try {
return JSON.parse(localStorage.getItem("tabasamu-saved") || "[]");
} catch {
return [];
}
});

const [notice, setNotice] = useState("");
const [busy, setBusy] = useState(false);
const [user, setUser] = useState<FirebaseUser | null>(null);

const [authOpen, setAuthOpen] = useState(false);
const [authMode, setAuthMode] = useState<"login" | "register">("login");

const [authForm, setAuthForm] = useState({
name: "",
email: "",
password: ""
});

const [liveClinics, setLiveClinics] = useState<LiveClinic[]>([]);

const [booking, setBooking] = useState({
name: "",
phone: "",
clinicId: "",
service: "",
date: "",
notes: ""
});

const [care, setCare] = useState({
message: "",
imageUrl: "",
consent: false
});

const [bookingConsent, setBookingConsent] = useState(false);

useEffect(() => {
return onAuthStateChanged(auth, setUser);
}, []);

useEffect(() => {
const q = query(
collection(db, "clinics"),
where("status", "==", "verified")
);

return onSnapshot(
  q,
  snapshot => {
    setLiveClinics(
      snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as LiveClinic))
    );
  },
  error => flash(friendlyError(error))
);

}, []);

const go = (next: Tab) => {
setTab(next);
trackMetric("page_view");
setMobile(false);
window.scrollTo({ top: 0, behavior: "smooth" });
};

const filteredArticles = useMemo(
() =>
articles.filter(a =>
(category === "Zote" || a.category === category) &&

`${a.title} ${a.summary} ${a.category}`
.toLowerCase()
.includes(queryText.toLowerCase())
  
),
[category, queryText]
);

const filteredClinics = useMemo(
() =>
sampleClinics.filter(c =>

`${c.name} ${c.area} ${c.region} ${c.services.join(" ")}`
.toLowerCase()
.includes(queryText.toLowerCase())
  
),
[queryText]
);

function flash(msg: string) {
setNotice(msg);
window.setTimeout(() => setNotice(""), 4500);
}

const toggleSave = (id: number) => {
const next = saved.includes(id)
? saved.filter(x => x !== id)
: [...saved, id];

setSaved(next);
localStorage.setItem("tabasamu-saved", JSON.stringify(next));

};

async function handleAuth(e: FormEvent) {
e.preventDefault();
setBusy(true);

try {
  if (authMode === "register") {
    const credential = await createUserWithEmailAndPassword(
      auth,
      authForm.email.trim(),
      authForm.password
    );

    await updateProfile(credential.user, {
      displayName: authForm.name.trim()
    });

    await setDoc(
      doc(db, "userProfiles", credential.user.uid),
      {
        uid: credential.user.uid,
        displayName: authForm.name.trim(),
        email: authForm.email.trim().toLowerCase(),
        role: "patient",
        createdAt: serverTimestamp()
      }
    );
  } else {
    await signInWithEmailAndPassword(
      auth,
      authForm.email.trim(),
      authForm.password
    );
  }

  setAuthOpen(false);
  setAuthForm({ name: "", email: "", password: "" });

  flash(lang === "sw" ? "Umefanikiwa kuingia." : "You are signed in.");
} catch (e) {
  flash(friendlyError(e));
} finally {
  setBusy(false);
}

}

async function submitBooking(e: FormEvent) {
e.preventDefault();

if (!user) {
  flash(t.authNeeded);
  setAuthOpen(true);
  return;
}

if (!bookingConsent) {
  flash(
    lang === "sw"
      ? "Tafadhali kubali matumizi ya taarifa zako."
      : "Please consent to the use of your information."
  );
  return;
}

const selected = liveClinics.find(c => c.id === booking.clinicId);

if (!selected) {
  flash(t.noClinics);
  return;
}

setBusy(true);

try {
  await addDoc(collection(db, "appointments"), {
    patientUid: user.uid,
    patientName: booking.name.trim(),
    phone: booking.phone.trim(),
    clinicId: selected.id,
    clinicName: selected.name,
    service: booking.service,
    preferredDate: booking.date,
    notes: booking.notes.trim(),
    clinicOwnerUid: selected.ownerUid || null,
    consent: true,
    status: "requested",
    createdAt: serverTimestamp()
  });

  setBooking({
    name: "",
    phone: "",
    clinicId: "",
    service: "",
    date: "",
    notes: ""
  });

  setBookingConsent(false);
  flash(t.saved);
} catch (e) {
  flash(friendlyError(e));
} finally {
  setBusy(false);
}

}

async function submitCare(e: FormEvent) {
e.preventDefault();

if (!user) {
  flash(t.authNeeded);
  setAuthOpen(true);
  return;
}

if (!care.consent) return;

if (!validHttpsUrl(care.imageUrl)) {
  flash(t.urlInvalid);
  return;
}

setBusy(true);

try {
  await addDoc(collection(db, "careRequests"), {
    patientUid: user.uid,
    message: care.message.trim(),
    imageUrl: care.imageUrl.trim() || null,
    consent: true,
    status: "received",
    createdAt: serverTimestamp()
  });

  setCare({
    message: "",
    imageUrl: "",
    consent: false
  });

  flash(t.saved);
} catch (e) {
  flash(friendlyError(e));
} finally {
  setBusy(false);
}

}

const navItems: Tab[] = user
? [
"home", "dashboard", "learn", "clinics",
"marketplace", "booking", "care", "dental-ai",
"professionals", "professional-intelligence",
"clinic-management", "clinic-team", "clinic-analytics",
"academy", "payments", "maps", "communications",
"performance"
]
: [
"home", "learn", "clinics", "marketplace",
"booking", "care", "dental-ai", "professionals",
"professional-intelligence", "academy",
"payments", "maps", "communications"
];

const labels: Record<Tab, string> = {
home: t.nav[0],
dashboard: lang === "sw" ? "Dashibodi" : "Dashboard",
learn: t.nav[1],
clinics: t.nav[2],
booking: t.nav[3],
care: t.nav[4],
professionals: lang === "sw" ? "Wataalamu" : "Professionals",
"dental-ai": "Dental AI",
"professional-intelligence": lang === "sw" ? "Akili ya Wataalamu" : "Professional Lab",
"clinic-management": lang === "sw" ? "Usimamizi wa Kliniki" : "Clinic Manager",
"clinic-team": lang === "sw" ? "Timu na Matawi" : "Team & Branches",
"clinic-analytics": lang === "sw" ? "Takwimu za Kliniki" : "Clinic Analytics",
marketplace: lang === "sw" ? "Soko" : "Marketplace",
academy: lang === "sw" ? "Chuo cha Tabasamu" : "Dental Academy",
payments: lang === "sw" ? "Malipo" : "Payments",
maps: lang === "sw" ? "Ramani" : "Maps & GPS",
communications: lang === "sw" ? "Mawasiliano" : "Communications",
performance: lang === "sw" ? "Utendaji" : "Performance"
};

return (
<div className="app">

  <header className="topbar">
    <div className="navwrap">

      <button className="brand" onClick={() => go("home")}>
        <span className="brandmark"><Smile size={25} /></span>
        <span>
          <b>tabasamu</b>
          <small>DENTAL CARE</small>
        </span>
      </button>

      <nav className="desktopnav">
        {navItems.map(n => (
          <button
            key={n}
            className={tab === n ? "active" : ""}
            onClick={() => go(n)}
          >
            {labels[n]}
          </button>
        ))}
      </nav>

      <div className="navactions">
        <button
          className="lang"
          onClick={() => setLang(lang === "sw" ? "en" : "sw")}
        >
          <Languages size={17} />
          {lang === "sw" ? "EN" : "SW"}
        </button>

        {user ? (
          <button
            className="secondary compact"
            onClick={() =>
              signOut(auth)
                .then(() => flash(lang === "sw" ? "Umetoka." : "Signed out."))
                .catch(e => flash(friendlyError(e)))
            }
          >
            <LogOut size={15} /> {t.logout}
          </button>
        ) : (
          <button
            className="primary small"
            onClick={() => {
              setAuthMode("login");
              setAuthOpen(true);
            }}
          >
            <LogIn size={15} /> {t.login}
          </button>
        )}

        <button
          className="iconbtn mobile-menu"
          onClick={() => setMobile(!mobile)}
          aria-label="Menu"
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </div>
    </div>

    {mobile && (
      <nav className="mobile-nav">
        {navItems.map(n => (
          <button key={n} onClick={() => go(n)}>
            {labels[n]}
          </button>
        ))}
      </nav>
    )}
  </header>

  <main>

    {tab === "home" && (
      <>
        <section className="hero">
          <div className="hero-inner">

            <div className="hero-copy">
              <span className="eyebrow">
                <Sparkles size={14} /> {t.heroTag}
              </span>

              <h1>{t.hero}</h1>
              <p>{t.sub}</p>

              <div className="hero-buttons">
                <button className="primary" onClick={() => go("clinics")}>
                  {t.find} <ArrowRight size={18} />
                </button>

                <button className="secondary" onClick={() => go("learn")}>
                  <BookOpen size={18} /> {t.learn}
                </button>
              </div>

              <div className="trustline">
                <ShieldCheck size={17} /> {t.trust}
              </div>

              {user && (
                <p className="account-welcome">
                  <User size={16} /> {t.welcome}, {user.displayName || user.email}
                </p>
              )}
            </div>

            <div className="hero-art">
              <div className="art-circle">
                <div className="tooth">✦</div>
                <div className="art-label">
                  <span className="pulse" />
                  <b>Tabasamu bora</b>
                  <small>Huanzia na wewe</small>
                </div>
              </div>

              <div className="floating-card">
                <span className="float-icon"><Heart size={18} /></span>
                <span>
                  <b>Jali tabasamu lako</b>
                  <small>Kila siku, hatua kwa hatua</small>
                </span>
              </div>
            </div>

          </div>
        </section>

        <section className="section quick-section">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t.services}</span>
              <h2>{t.servicesSub}</h2>
            </div>
          </div>

          <div className="quick-grid">
            {[
              { tab: "learn" as Tab, icon: <BookOpen />, title: t.nav[1], text: "Soma na hifadhi makala za afya ya meno." },
              { tab: "clinics" as Tab, icon: <MapPin />, title: t.nav[2], text: "Tafuta huduma na maelezo ya kliniki." },
              { tab: "booking" as Tab, icon: <CalendarDays />, title: t.nav[3], text: "Tuma ombi la miadi kwa urahisi." },
              { tab: "care" as Tab, icon: <MessageCircle />, title: t.nav[4], text: "Tuma swali au ombi la mawasiliano." }
            ].map((item, i) => (
              <button className="quick-card" key={item.tab} onClick={() => go(item.tab)}>
                <span className="quick-icon">{item.icon}</span>
                <b>{item.title}</b>
                <small>{lang === "sw" ? item.text : ["Read and save oral health articles.", "Explore clinic services.", "Send an appointment request.", "Send a question or contact request."][i]}</small>
                <ArrowRight className="quick-arrow" />
              </button>
            ))}
          </div>
        </section>

        <section className="section tinted">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t.education}</span>
              <h2>{t.educationSub}</h2>
</div>

<button className="textlink" onClick={() => go("learn")}>
              {t.all} <ArrowRight size={16} />
            </button>
          </div>

          <div className="article-grid">
            {articles.slice(0, 3).map(a => (
              <ArticleCard
                key={a.id}
                a={a}
                t={t}
                saved={saved.includes(a.id)}
                onOpen={() => setArticle(a)}
                onSave={() => toggleSave(a.id)}
              />
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t.clinics}</span>
              <h2>{t.clinicsSub}</h2>
            </div>
            <button className="textlink" onClick={() => go("clinics")}>{t.all}</button>
          </div>

          {liveClinics.length ? (
            <div className="clinic-grid">
              {liveClinics.slice(0, 2).map(c => <LiveClinicCard key={c.id} c={c} />)}
            </div>
          ) : (
            <div className="inline-note">{t.noClinics}</div>
          )}
        </section>
      </>
    )}

    

    {tab === "dashboard" && (
  <PatientDashboard
    user={user}
    lang={lang}
    onNotice={flash}
    onLogin={() => setAuthOpen(true)}
  />
)}

{tab === "professionals" && (
      <ProfessionalPortal user={user} lang={lang} onLogin={() => setAuthOpen(true)} />
    )}

    {tab === "dental-ai" && (
      <DentalAIStudio lang={lang} onFindCare={() => go("clinics")} onRequestConsultation={() => go("care")} />
    )}

    {tab === "professional-intelligence" && (
      <ProfessionalIntelligence lang={lang} />
    )}

    {tab === "clinic-management" && (
      <ClinicManagement user={user} lang={lang} onLogin={() => setAuthOpen(true)} onNotice={flash} />
    )}

    {tab === "clinic-team" && (
      <ClinicTeam user={user} lang={lang} onLogin={() => setAuthOpen(true)} onNotice={flash} />
    )}

    {tab === "clinic-analytics" && (
      <ClinicAnalytics user={user} lang={lang} onLogin={() => setAuthOpen(true)} onNotice={flash} />
    )}

    {tab === "marketplace" && (
      <DentalMarketplace user={user} lang={lang} onLogin={() => setAuthOpen(true)} onNotice={flash} />
    )}

    {tab === "academy" && (
      <DentalAcademy user={user} lang={lang} onLogin={() => setAuthOpen(true)} onNotice={flash} />
    )}

    {tab === "payments" && (
      <Payments user={user} lang={lang} onLogin={() => setAuthOpen(true)} onNotice={flash} />
    )}

    {tab === "maps" && (
      <MapsDiscovery clinics={liveClinics} lang={lang} />
    )}

    {tab === "communications" && (
      <CommunicationHub user={user} lang={lang} onLogin={() => setAuthOpen(true)} onNotice={flash} />
    )}

    {tab === "performance" && (
      <PerformanceCenter lang={lang} />
    )}

    {tab === "learn" && (
      <section className="section page-section">
        <PageHeading icon={<BookOpen />} title={t.education} subtitle={t.educationSub} />

        <div className="searchbar">
          <Search />
          <input value={queryText} onChange={e => setQueryText(e.target.value)} placeholder={t.search} />
        </div>

        <div className="chips">
          {["Zote", "Kingamwili", "Watoto", "Fizi", "Ujauzito"].map(c => (
            <button key={c} className={category === c ? "selected" : ""} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>

        <div className="article-grid">
          {filteredArticles.map(a => (
            <ArticleCard
              key={a.id}
              a={a}
              t={t}
              saved={saved.includes(a.id)}
              onOpen={() => setArticle(a)}
              onSave={() => toggleSave(a.id)}
            />
          ))}
        </div>

        {!filteredArticles.length && <div className="inline-note">{t.noResults}</div>}
      </section>
    )}

    {tab === "clinics" && (
      <section className="section page-section">
        <PageHeading icon={<MapPin />} title={t.clinics} subtitle={t.clinicsSub} />

        <div className="searchbar">
          <Search />
          <input value={queryText} onChange={e => setQueryText(e.target.value)} placeholder={t.search} />
        </div>

        <h3>Verified clinics</h3>

        {liveClinics.length > 0 && (
          <div className="clinic-grid">
            {liveClinics
              .filter(c => `${c.name} ${c.area} ${c.region} ${c.services.join(" ")}`.toLowerCase().includes(queryText.toLowerCase()))
              .map(c => <LiveClinicCard key={c.id} c={c} />)}
          </div>
        )}

        <h3>Sample clinic directory</h3>
        <div className="inline-note">{t.demoText}</div>

        <div className="clinic-grid">
          {filteredClinics.map(c => (
            <article className="clinic-card" key={c.id}>
              <div className="clinic-card-content">
                <span className="eyebrow">{t.demo}</span>
                <h3>{c.name}</h3>
                <p><MapPin size={15} /> {c.area}, {c.region}</p>
                <p>{c.services.join(" • ")}</p>
                <button className="secondary compact" onClick={() => setClinic(c)}>Details</button>
              </div>
            </article>
          ))}
        </div>

        {!filteredClinics.length && !liveClinics.length && <div className="inline-note">{t.noResults}</div>}
      </section>
    )}

    {tab === "booking" && (
      <section className="section page-section narrow">
        <PageHeading icon={<CalendarDays />} title={t.book} subtitle={t.bookSub} />

        <form className="form-card" onSubmit={submitBooking}>
          <label>{t.name}<input required value={booking.name} onChange={e => setBooking({ ...booking, name: e.target.value })} /></label>

          <label>{t.phone}<input required type="tel" value={booking.phone} onChange={e => setBooking({ ...booking, phone: e.target.value })} /></label>

          <label>{t.clinic}
            <select required value={booking.clinicId} onChange={e => setBooking({ ...booking, clinicId: e.target.value })}>
              <option value="">-- Select clinic --</option>
              {liveClinics.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>

          <label>{t.service}<input required value={booking.service} onChange={e => setBooking({ ...booking, service: e.target.value })} /></label>

          <label>{t.date}<input required type="date" min={new Date().toISOString().split("T")[0]} value={booking.date} onChange={e => setBooking({ ...booking, date: e.target.value })} /></label>

          <label>{t.notes}<textarea value={booking.notes} onChange={e => setBooking({ ...booking, notes: e.target.value })} /></label>

          <label className="consent">
            <input type="checkbox" checked={bookingConsent} onChange={e => setBookingConsent(e.target.checked)} />
            {t.consent}
          </label>

          <button className="primary" disabled={busy}>{busy ? t.sending : t.send}</button>
        </form>
      </section>
    )}

    {tab === "care" && (
      <section className="section page-section narrow">
        <PageHeading icon={<MessageCircle />} title={t.care} subtitle={t.careSub} />

        <div className="emergency-note">{t.emergency}</div>

        <form className="form-card" onSubmit={submitCare}>
          <label>{t.message}
            <textarea required minLength={5} value={care.message} onChange={e => setCare({ ...care, message: e.target.value })} />
          </label>

          <label>{t.imageUrl}
            <input type="url" value={care.imageUrl} onChange={e => setCare({ ...care, imageUrl: e.target.value })} />
          </label>

          <p className="muted">{t.imageWarning}</p>

          <label className="consent">
            <input type="checkbox" checked={care.consent} onChange={e => setCare({ ...care, consent: e.target.checked })} />
            {t.consent}
          </label>

          <button className="primary" disabled={busy}>{busy ? t.sending : t.submit}</button>
        </form>
      </section>
    )}

  </main>

  <footer className="footer">
    <div className="footer-inner">
      <div className="brand">
        <span className="brandmark"><Smile size={24} /></span>
        <span><b>tabasamu</b><small>DENTAL CARE</small></span>
      </div>

      <p>{t.footer}</p>
      <p className="muted">{t.disclaimer}</p>
      <small>© {new Date().getFullYear()} Tabasamu Dental Care. All rights reserved.</small>
    </div>
  </footer>

  {notice && (
    <div className="toast" role="status">
      <Check size={17} /> {notice}
      <button onClick={() => setNotice("")}><X size={16} /></button>
    </div>
  )}

  {authOpen && (
    <div className="modal-backdrop" onClick={() => setAuthOpen(false)}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setAuthOpen(false)}><X /></button>

        <span className="eyebrow">{t.authIntro}</span>
        <h2>{authMode === "login" ? t.login : t.register}</h2>

        <form onSubmit={handleAuth}>
          {authMode === "register" && (
            <label>{t.name}
              <input required value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} />
            </label>
          )}

          <label>{t.email}
            <input required type="email" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} />
          </label>

          <label>{t.password}
            <input required minLength={6} type="password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} />
          </label>

          <button className="primary" disabled={busy}>{busy ? t.sending : authMode === "login" ? t.login : t.register}</button>
        </form>

        <button className="textlink" onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>
          {authMode === "login" ? t.register : t.login}
        </button>
      </div>
    </div>
  )}

  {article && (
    <div className="modal-backdrop" onClick={() => setArticle(null)}>
      <article className="modal-card article-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setArticle(null)}><X /></button>
        <span className="eyebrow">{article.category}</span>
        <h2>{article.title}</h2>
        <p>{article.summary}</p>
        <p>{article.content}</p>
        <button className="primary" onClick={() => setArticle(null)}>{t.close}</button>
      </article>
    </div>
  )}

  {clinic && (
    <div className="modal-backdrop" onClick={() => setClinic(null)}>
      <article className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setClinic(null)}><X /></button>
        <h2>{clinic.name}</h2>
        <p><MapPin size={15} /> {clinic.area}, {clinic.region}</p>
        <p>{clinic.services.join(" • ")}</p>
        <p className="muted">{t.demoText}</p>
        <button className="primary" onClick={() => setClinic(null)}>{t.close}</button>
      </article>
    </div>
  )}

</div>

);
}
