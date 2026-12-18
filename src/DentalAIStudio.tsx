import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertTriangle, Bot, BookOpen, ChevronRight, CircleHelp, Eraser, Languages, LockKeyhole, Send, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import { createDemoAnswer, detectEmergency } from "./ai/demoEngine";
import { askLiveDentalAI, isLiveDentalAIEnabled } from "./ai/liveGateway";
import type { DentalAILanguage, DentalAIMessage } from "./ai/types";
import PatientGuidance from "./ai/PatientGuidance";

type Props = { lang: DentalAILanguage; onFindCare: () => void; onRequestConsultation: () => void };
const starters = {
  sw: ["Ninawezaje kupiga mswaki vizuri?", "Kwa nini fizi zinavuja damu?", "Mtoto aanze lini kusafishwa meno?", "Meno yangu yanahisi baridi."],
  en: ["How should I brush my teeth?", "Why do my gums bleed?", "When should a child's teeth be cleaned?", "My teeth are sensitive to cold."]
};
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const welcome = (lang: DentalAILanguage): DentalAIMessage => ({
  id: "welcome", role: "assistant", createdAt: new Date().toISOString(), safety: "education",
  content: lang === "sw"
    ? "Karibu kwenye Tabasamu Dental Intelligence. Naweza kusaidia kwa elimu ya jumla ya afya ya kinywa. Uliza swali kwa Kiswahili au Kiingereza. Kwa sasa hili ni toleo la majaribio lenye majibu kutoka maktaba ndogo ya elimu—bado halijaunganishwa na AI API."
    : "Welcome to Tabasamu Dental Intelligence. I can help with general oral-health education. Ask in Swahili or English. This is currently a demonstration using a small educational library—it is not connected to a live AI API yet."
});

export default function DentalAIStudio({ lang, onFindCare, onRequestConsultation }: Props) {
  const [language, setLanguage] = useState<DentalAILanguage>(lang);
  const [messages, setMessages] = useState<DentalAIMessage[]>([welcome(lang)]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const sw = language === "sw";

  useEffect(() => { setLanguage(lang); }, [lang]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);
  useEffect(() => { setMessages(current => current.length === 1 && current[0].id === "welcome" ? [welcome(language)] : current); }, [language]);

  function submit(event?: FormEvent, suggested?: string) {
    event?.preventDefault();
    const text = (suggested ?? input).trim();
    if (!text || busy) return;
    if (text.length > 1000) return;
    const userMessage: DentalAIMessage = { id: makeId(), role: "user", content: text, createdAt: new Date().toISOString() };
    setMessages(previous => [...previous, userMessage]);
    setInput(""); setBusy(true);
    const conversation = messages.filter(m => m.id !== "welcome").map(({ role, content }) => ({ role, content }));
    const respond = async () => {
      try {
        if (detectEmergency(text)) {
          const result = createDemoAnswer({ message: text, language, conversation });
          setMessages(previous => [...previous, { id: makeId(), role: "assistant", content: result.answer, createdAt: new Date().toISOString(), safety: "emergency" }]);
        } else if (isLiveDentalAIEnabled()) {
          const result = await askLiveDentalAI({ message: text, language, conversation });
          setMessages(previous => [...previous, { id: makeId(), role: "assistant", content: result.answer, createdAt: new Date().toISOString(), safety: result.safety }]);
        } else {
          await new Promise(resolve => window.setTimeout(resolve, 450));
          const result = createDemoAnswer({ message: text, language, conversation });
          setMessages(previous => [...previous, { id: makeId(), role: "assistant", content: result.answer, createdAt: new Date().toISOString(), safety: result.safety }]);
        }
      } catch {
        const fallback = createDemoAnswer({ message: text, language, conversation });
        setMessages(previous => [...previous, { id: makeId(), role: "assistant", content: language === "sw" ? `Huduma ya AI ya moja kwa moja haipatikani kwa sasa. Huu ni mwongozo wa majaribio: ${fallback.answer}` : `The live AI service is unavailable right now. Here is demonstration guidance: ${fallback.answer}`, createdAt: new Date().toISOString(), safety: fallback.safety }]);
      } finally { setBusy(false); }
    };
    void respond();
  }

  function clearConversation() { setMessages([welcome(language)]); setInput(""); }

  return <section className="section page-section dental-ai-page">
    <div className="dental-ai-heading">
      <div><span className="eyebrow"><Sparkles size={14}/> TABASAMU INTELLIGENCE</span><h1>{sw ? "Msaidizi wa afya ya kinywa" : "Dental health assistant"}</h1><p>{sw ? "Elimu ya afya ya kinywa kwa Kiswahili na Kiingereza." : "Oral-health education in Swahili and English."}</p></div>
      <div className="dental-ai-mark"><Bot size={29}/><span>{sw ? "TDI" : "TDI"}</span></div>
    </div>

    <div className="dental-ai-notice"><ShieldCheck size={19}/><div><b>{sw ? "Toleo la majaribio — si huduma ya uchunguzi" : "Demonstration version — not a diagnostic service"}</b><p>{isLiveDentalAIEnabled() ? (sw ? "Msaidizi wa AI wa moja kwa moja umewezeshwa. Ingia kwenye akaunti yako ili kuutumia." : "Live AI is enabled. Sign in to use it.") : (sw ? "Hali ya majaribio: majibu yanatoka kwenye maktaba ya elimu. API za AI bado hazijawezeshwa." : "Demo mode: replies use the built-in education library. Live AI APIs are not enabled yet.")}</p></div></div>

    <PatientGuidance lang={language} onFindCare={onFindCare} onRequestConsultation={onRequestConsultation}/>

    <div className="dental-ai-layout">
      <aside className="dental-ai-side">
        <div className="dental-ai-side-card"><span className="dental-ai-side-icon"><BookOpen/></span><h3>{sw ? "Naweza kusaidia kuhusu" : "Topics I can help with"}</h3><ul>{(sw ? ["Maumivu ya jino", "Afya ya fizi", "Kupiga mswaki", "Meno kuhisi baridi/moto", "Vidonda vya mdomoni", "Harufu ya kinywa", "Meno ya watoto"] : ["Tooth pain", "Gum health", "Brushing", "Tooth sensitivity", "Mouth sores", "Bad breath", "Children's teeth"]).map(item => <li key={item}>{item}</li>)}</ul></div>
        <div className="dental-ai-side-card safety-side"><AlertTriangle/><b>{sw ? "Dalili za hatari" : "Emergency warning signs"}</b><p>{sw ? "Shida ya kupumua/kumeza, uvimbe mkubwa wa uso au shingo, au damu nyingi isiyokoma: nenda hospitali kwa huduma ya dharura sasa." : "Difficulty breathing/swallowing, major face or neck swelling, or uncontrolled heavy bleeding: seek emergency hospital care now."}</p></div>
      </aside>

      <div className="dental-ai-chat">
        <div className="dental-ai-chatbar"><div><span className="online-dot"/><b>{sw ? "Mazungumzo mapya" : "New conversation"}</b><small>{sw ? "Mwongozo wa elimu" : "Educational guidance"}</small></div><div className="dental-ai-chat-actions"><label className="ai-language"><Languages size={15}/><select value={language} onChange={e => setLanguage(e.target.value as DentalAILanguage)} aria-label="Conversation language"><option value="sw">Kiswahili</option><option value="en">English</option></select></label><button className="ai-clear" type="button" onClick={clearConversation} title={sw ? "Futa mazungumzo" : "Clear conversation"}><Eraser size={16}/></button></div></div>
        <div className="dental-ai-messages" aria-live="polite">
          {messages.map(message => <div key={message.id} className={`ai-message ${message.role === "user" ? "user-message" : "assistant-message"}`}><span className="ai-message-avatar">{message.role === "user" ? "U" : <Bot size={17}/>}</span><div className="ai-message-body">{message.safety === "emergency" && <div className="ai-emergency-tag"><AlertTriangle size={14}/>{sw ? "TAFUTA HUDUMA YA DHARURA" : "SEEK EMERGENCY CARE"}</div>}<p>{message.content}</p><small>{message.role === "assistant" ? "Tabasamu TDI · " : "You · "}{new Date(message.createdAt).toLocaleTimeString(sw ? "sw-TZ" : "en-GB", { hour: "2-digit", minute: "2-digit" })}</small></div></div>)}
          {busy && <div className="ai-typing"><span/><span/><span/>{sw ? "Inaandaa mwongozo…" : "Preparing guidance…"}</div>}
          <div ref={bottomRef}/>
        </div>
        {messages.length <= 1 && <div className="ai-starters"><span>{sw ? "Jaribu kuuliza:" : "Try asking:"}</span>{starters[language].map(question => <button key={question} type="button" onClick={() => submit(undefined, question)}>{question}<ChevronRight size={14}/></button>)}</div>}
        <form className="dental-ai-composer" onSubmit={submit}><textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} placeholder={sw ? "Andika swali lako hapa…" : "Type your question here…"} rows={2} maxLength={1000} aria-label={sw ? "Andika swali" : "Type your question"}/><button className="primary" type="submit" disabled={!input.trim() || busy}><Send size={17}/><span>{sw ? "Tuma" : "Send"}</span></button><small>{input.length}/1000</small></form>
        <div className="ai-chat-foot"><LockKeyhole size={13}/>{sw ? "Usiandike jina, namba ya simu, taarifa za akaunti au taarifa binafsi za afya. Mazungumzo haya hayahifadhiwi kwenye akaunti yako." : "Do not enter your name, phone number, account details or identifying health information. This conversation is not saved to your account."}</div>
      </div>
    </div>
    <div className="dental-ai-bottom-note"><CircleHelp/><div><b>{sw ? "Unahitaji msaada wa daktari wa meno?" : "Need help from a dental professional?"}</b><p>{sw ? "AI haiwezi kuchukua nafasi ya uchunguzi wa kitaalamu." : "AI cannot replace a professional examination."}</p></div><button className="secondary" type="button" onClick={onFindCare}><Stethoscope size={16}/>{sw ? "Tafuta huduma" : "Find care"}</button></div>
  </section>;
}
