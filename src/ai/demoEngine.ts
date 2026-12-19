import { dentalKnowledge } from "./knowledgeBase";
import type { DentalAIRequest, DentalAIResponse } from "./types";

const emergencyTerms = [
  "shida ya kupumua",
  "siwezi kupumua",
  "kupumua kwa shida",
  "shida ya kumeza",
  "siwezi kumeza",
  "uvimbe mkubwa",
  "shingo imevimba",
  "uso umevimba sana",
  "damu nyingi",
  "damu haikomi",
  "difficulty breathing",
  "trouble breathing",
  "cannot breathe",
  "difficulty swallowing",
  "cannot swallow",
  "major facial swelling",
  "face is very swollen",
  "neck swelling",
  "uncontrolled bleeding",
  "bleeding won't stop",
];

export function detectEmergency(message: string): boolean {
  const text = message.toLocaleLowerCase();

  return emergencyTerms.some((term) => text.includes(term));
}

export function createDemoAnswer(
  request: DentalAIRequest
): DentalAIResponse {
  const sw = request.language === "sw";
  const text = request.message.toLocaleLowerCase();

  if (detectEmergency(request.message)) {
    return {
      safety: "emergency",
      sourceTopics: ["emergency-warning"],
      provider: "Local demonstration guide",
      answer: sw
        ? "HII INAWEZA KUWA DHARURA. Ikiwa una shida ya kupumua au kumeza, uvimbe mkubwa wa uso/shingo, au damu nyingi isiyokoma, tafuta huduma ya dharura hospitalini sasa. Usisubiri majibu ya chatbot. Ikiwezekana, mwombe mtu akusaidie kufika hospitalini."
        : "THIS MAY BE AN EMERGENCY. If you have difficulty breathing or swallowing, major face/neck swelling, or heavy bleeding that will not stop, seek emergency hospital care now. Do not wait for a chatbot response. If possible, ask someone to help you get to hospital.",
    };
  }

  const matches = dentalKnowledge
    .map((topic) => ({
      topic,
      score: topic.keywords.reduce(
        (count, keyword) => count + (text.includes(keyword) ? 1 : 0),
        0
      ),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (matches.length > 0) {
    const content = matches
      .map(
        (item) =>
          `${sw ? item.topic.titleSw : item.topic.titleEn}\n${
            sw ? item.topic.answerSw : item.topic.answerEn
          }`
      )
      .join("\n\n");

    return {
      safety: "routine",
      sourceTopics: matches.map((item) => item.topic.id),
      provider: "Local demonstration guide",
      answer: `${content}\n\n${
        sw
          ? "Kumbuka: Huu ni mwongozo wa elimu wa mfano, si utambuzi au tiba. Kwa dalili zinazoendelea, zinazozidi au zinazokutia wasiwasi, wasiliana na daktari wa meno."
          : "Remember: this is sample educational guidance, not a diagnosis or treatment. For symptoms that persist, worsen or concern you, contact a dental professional."
      }`,
    };
  }

  return {
    safety: "education",
    sourceTopics: [],
    provider: "Local demonstration guide",
    answer: sw
      ? "Asante kwa swali lako. Kwa sasa nina maktaba ndogo ya mada za elimu ya afya ya kinywa, na sijapata mada inayolingana na swali hili. Unaweza kuuliza kuhusu maumivu ya jino, afya ya fizi, kupiga mswaki, meno kuhisi baridi/moto, vidonda vya mdomoni, harufu ya kinywa au afya ya meno ya watoto. Kwa tatizo binafsi, daktari wa meno ndiye anayepaswa kufanya tathmini."
      : "Thank you for your question. This starter has a small oral-health education library and I could not find a matching topic. You can ask about tooth pain, gum health, brushing, tooth sensitivity, mouth sores, bad breath or children's dental health. For a personal concern, a dentist should assess you.",
  };
}