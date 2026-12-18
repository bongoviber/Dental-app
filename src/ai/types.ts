export type DentalAILanguage = "sw" | "en";
export type DentalAIMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  safety?: "emergency" | "routine" | "education";
};

/** Provider-neutral contract. Real provider adapters will implement this in V3 Part 2. */
export type DentalAIRequest = {
  message: string;
  language: DentalAILanguage;
  conversation: Pick<DentalAIMessage, "role" | "content">[];
};
export type DentalAIResponse = {
  answer: string;
  safety: "emergency" | "routine" | "education";
  sourceTopics: string[];
  provider: string;
};
export interface DentalAIProvider {
  id: string;
  displayName: string;
  generate(request: DentalAIRequest): Promise<DentalAIResponse>;
}
