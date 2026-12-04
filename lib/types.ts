import { z } from "zod";
import { FALLBACK, type AppLanguage, type TopicId } from "./kb";

export const askRequestSchema = z.object({
  text: z.string().trim().min(1).max(300),
  uiLanguage: z.enum(["hi", "en"]).optional(),
});

export const routerResultSchema = z.object({
  topicId: z.enum([
    "otp",
    "phishing-link",
    "fake-call",
    "upi-qr",
    "strong-password",
    "none",
  ]),
  language: z.enum(["hi", "en"]),
  confidence: z.number().min(0).max(1),
});

export type RouterResult = z.infer<typeof routerResultSchema>;
export type MatchSource = "llm" | "keyword" | "fallback";

export interface AskResponse {
  topicId: TopicId | null;
  language: AppLanguage;
  answer: string;
  matchedBy: MatchSource;
  confidence: number;
}

export function fallbackResponse(language: AppLanguage): AskResponse {
  return {
    topicId: null,
    language,
    answer: FALLBACK[language],
    matchedBy: "fallback",
    confidence: 0,
  };
}
