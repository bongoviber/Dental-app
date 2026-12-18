import { httpsCallable } from "firebase/functions";
import { auth, functions } from "../firebase";
import type { DentalAIRequest, DentalAIResponse } from "./types";

const callDentalAssistant = httpsCallable<DentalAIRequest, DentalAIResponse>(functions, "dentalAssistant");

export function isLiveDentalAIEnabled(): boolean {
  return (import.meta as any).env?.VITE_DENTAL_AI_LIVE === "true";
}

export async function askLiveDentalAI(request: DentalAIRequest): Promise<DentalAIResponse> {
  if (!auth.currentUser) throw new Error("Sign in to use the live dental assistant.");
  const result = await callDentalAssistant({
    message: request.message.slice(0, 1000), language: request.language,
    conversation: request.conversation.slice(-6).map(item => ({ role: item.role, content: item.content.slice(0, 800) }))
  });
  return result.data;
}
