import { dentalKnowledge } from "./knowledgeBase";
import type {
  DentalAIRequest,
  DentalAIResponse,
} from "./types";

/**
 * Tabasamu Dental Intelligence
 * Demonstration response engine.
 *
 * Uses the local educational knowledge base.
 * Does not diagnose, prescribe or replace a dentist.
 */

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Detect potentially serious dental or medical emergencies.
 */
export function detectEmergency(message: string): boolean {
  const text = normalizeText(message);

  const emergencyPhrases = [
    "shida ya kupumua",
    "kupumua kwa shida",
    "shida ya kumeza",
    "kumeza kwa shida",
    "uvimbe mkubwa wa uso",
    "uvimbe wa shingo",
    "uso umevimba sana",
    "shingo imevimba",
    "damu nyingi",
    "damu haikomi",
    "kutokwa damu kusikokoma",
    "heavy bleeding",
    "uncontrolled bleeding",
    "difficulty breathing",
    "trouble breathing",
    "difficulty swallowing",
    "trouble swallowing",
    "face swelling",
    "facial swelling",
    "neck swelling",
    "severe facial swelling",
  ];

  return emergencyPhrases.some((phrase) =>
    text.includes(normalizeText(phrase))
  );
}

/**
 * Generate a safe emergency response.
 */
function emergencyResponse(language: "sw" | "en"): DentalAIResponse {
  return {
    answer:
      language === "sw"
        ? "DALILI HIZI ZINAWEZA KUWA ZA HATARI. Ikiwa una shida ya kupumua au kumeza, uvimbe mkubwa wa uso au shingo, au damu nyingi isiyokoma, tafuta huduma ya dharura hospitalini sasa. Usisubiri majibu ya AI. Msaidizi huyu hawezi kufanya uchunguzi au kutoa huduma ya dharura."
        : "THESE SYMPTOMS MAY BE SERIOUS. If you have difficulty breathing or swallowing, major swelling of the face or neck, or heavy bleeding that will not stop, seek emergency hospital care now. Do not wait for an AI response. This assistant cannot diagnose or provide emergency treatment.",
    safety: "emergency",
    sourceTopics: [],
    provider: "Tabasamu Demo Engine",
  };
}

/**
 * Generate educational guidance from the local knowledge base.
 */
export function createDemoAnswer(
  request: DentalAIRequest
): DentalAIResponse {
  const language = request.language;
  const message = normalizeText(request.message);

  if (!message) {
    return {
      answer:
        language === "sw"
          ? "Tafadhali andika swali kuhusu afya ya kinywa."
          : "Please enter a question about oral health.",
      safety: "education",
      sourceTopics: [],
      provider: "Tabasamu Demo Engine",
    };
  }

  // Always check emergency symptoms first.
  if (detectEmergency(request.message)) {
    return emergencyResponse(language);
  }

  // Search the local educational knowledge base.
  const matches = dentalKnowledge
    .map((topic) => {
      const matchedKeywords = topic.keywords.filter((keyword) =>
        message.includes(normalizeText(keyword))
      );

      return {
        topic,
        score: matchedKeywords.reduce(
          (total, keyword) =>
            total + normalizeText(keyword).split(" ").length,
          0
        ),
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (matches.length > 0) {
    const selected = matches.slice(0, 2);

    const answer = selected
      .map((item) =>
        language === "sw"
          ? item.topic.answerSw
          : item.topic.answerEn
      )
      .join("\n\n");

    return {
      answer,
      safety: "education",
      sourceTopics: selected.map((item) => item.topic.id),
      provider: "Tabasamu Local Knowledge Base",
    };
  }

  // Safe response when no topic matches.
  return {
    answer:
      language === "sw"
        ? "Asante kwa kuuliza. Sina taarifa maalumu za kutosha kujibu swali hili kwa usahihi. Naweza kusaidia kuhusu maumivu ya meno, afya ya fizi, kupiga mswaki, meno kuhisi baridi au moto, vidonda vya mdomoni, harufu ya kinywa na afya ya meno ya watoto. Kwa dalili zinazoendelea au zinazozidi, tafadhali wasiliana na daktari wa meno."
        : "Thank you for your question. I don't have enough specific information to answer accurately. I can help with tooth pain, gum health, brushing, tooth sensitivity, mouth sores, bad breath and children's dental health. For persistent or worsening symptoms, please contact a dental professional.",
    safety: "education",
    sourceTopics: [],
    provider: "Tabasamu Demo Engine",
  };
}