import { useState, type FormEvent } from "react";
import { httpsCallable } from "firebase/functions";
import { ArrowRight, CheckCircle2, CreditCard, LockKeyhole, Smartphone } from "lucide-react";
import { functions } from "./firebase";

type Lang = "sw" | "en";
const operators = [
  { id: "mpesa", name: "M-Pesa", brand: "Vodacom" },
  { id: "airtel", name: "Airtel Money", brand: "Airtel" },
  { id: "mixx", name: "Mixx by Yas", brand: "Yas" },
  { id: "halopesa", name: "HaloPesa", brand: "Halotel" }
];
const plans = [
  { id: "academy_public", title: "Uanachama wa Umma / Public Membership", amount: 5000 },
  { id: "academy_professional", title: "Uanachama wa Mtaalamu / Professional Membership", amount: 15000 },
  { id: "academy_clinic", title: "Uanachama wa Kliniki / Clinic Membership", amount: 50000 }
];
export default function Payments({ lang, user, onLogin, onNotice }: { lang: Lang; user: any; onLogin: () => void; onNotice: (message: string) => void }) {
  const sw = lang === "sw";
  const [plan, setPlan] = useState(plans[0].id);
  const [operator, setOperator] = useState("mpesa");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user) { onLogin(); return; }
    const normalized = phone.replace(/[\s()-]/g, "").replace(/^0/, "255").replace(/^\+/, "");
    if (!/^255\d{9}$/.test(normalized)) { onNotice(sw ? "Weka namba sahihi ya Tanzania, mfano 2557XXXXXXXX." : "Enter a valid Tanzanian number, e.g. 2557XXXXXXXX."); return; }
    setBusy(true);
    try {
      const create = httpsCallable(functions, "createPaymentRequest");
      const result: any = await create({ planId: plan, operator, phone: normalized });
      setReference(result.data.reference || "");
      onNotice(sw ? "Ombi la malipo limehifadhiwa. Huduma ya malipo bado haijaunganishwa." : "Payment request saved. The payment gateway is not connected yet.");
    } catch (error: any) { onNotice(error?.message || (sw ? "Imeshindikana kuunda ombi." : "Could not create the request.")); }
    finally { setBusy(false); }
  }
  return <section className="section page-section payment-page">
    <div className="page-heading"><span className="heading-icon"><CreditCard/></span><div><h1>{sw ? "Malipo ya Tabasamu" : "Tabasamu Payments"}</h1><p>{sw ? "Lipa uanachama kwa kutumia huduma za simu za Tanzania." : "Prepare membership payments using Tanzania's mobile money networks."}</p></div></div>
    <div className="payment-banner"><LockKeyhole/><div><b>{sw ? "Malipo salama kwa hatua" : "Secure payments, step by step"}</b><p>{sw ? "Hatua hii inaandaa mfumo. Hakuna fedha zitakazokatwa hadi mtoa huduma aunganishwe na kuthibitishwa." : "This stage prepares the payment workflow. No money will be collected until a provider is connected and verified."}</p></div></div>
    <div className="payment-layout"><form className="form-panel payment-form" onSubmit={submit}>
      <h2>{sw ? "Chagua uanachama" : "Choose membership"}</h2>
      <div className="plan-list">{plans.map(p=><label className={`plan-option ${plan===p.id?"selected":""}`} key={p.id}><input type="radio" name="plan" value={p.id} checked={plan===p.id} onChange={()=>setPlan(p.id)}/><span><b>{p.title}</b><small>{p.amount.toLocaleString("en-US")} TZS / {sw?"mwaka":"year"}</small></span></label>)}</div>
      <h2>{sw ? "Chagua mtandao wa simu" : "Choose mobile network"}</h2>
      <div className="operator-grid">{operators.map(o=><button type="button" key={o.id} className={`operator-card ${operator===o.id?"selected":""}`} onClick={()=>setOperator(o.id)}><Smartphone/><b>{o.name}</b><small>{o.brand}</small></button>)}</div>
      <label className="field"><span>{sw ? "Namba ya simu" : "Mobile money phone number"}</span><input required inputMode="tel" autoComplete="tel" maxLength={16} placeholder="2557XXXXXXXX" value={phone} onChange={e=>setPhone(e.target.value)}/></label>
      <button className="primary full" disabled={busy}>{busy?(sw?"Inatayarisha…":"Preparing…"):(sw?"Tengeneza ombi la malipo":"Prepare payment request")}<ArrowRight size={17}/></button>
      {!user&&<p className="inline-note">{sw?"Ingia kwanza ili kuendelea.":"Sign in before continuing."}</p>}
      {reference&&<div className="payment-reference"><CheckCircle2/><span><b>{sw?"Rejea ya ombi":"Request reference"}</b><strong>{reference}</strong></span></div>}
    </form>
    <aside className="side-note"><span className="quick-icon mint"><ShieldCheckIcon/></span><h3>{sw?"Mitandao inayopangwa":"Supported networks planned"}</h3><ul><li>M-Pesa (Vodacom)</li><li>Airtel Money</li><li>Mixx by Yas</li><li>HaloPesa</li></ul><p>{sw?"Utaombwa kuthibitisha malipo kwenye simu yako baada ya muunganisho rasmi. Usimpe mtu PIN au OTP yako.":"You will approve a payment on your phone after the official gateway is connected. Never share your PIN or OTP."}</p></aside></div>
    <div className="inline-note payment-disclaimer">{sw?"Bei zilizoonyeshwa ni za maandalizi tu na zinaweza kubadilishwa na msimamizi. Malipo halisi, risiti na uanzishaji wa uanachama havijawashwa.":"Displayed prices are setup placeholders and may be changed by an administrator. Live collection, receipts and membership activation are not enabled."}</div>
  </section>;
}
function ShieldCheckIcon(){return <LockKeyhole/>;}
