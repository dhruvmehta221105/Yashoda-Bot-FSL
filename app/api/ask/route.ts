import { NextResponse } from "next/server";
import { KNOWLEDGE_BASE, type AppLanguage } from "@/lib/kb";
import { matchByKeywords } from "@/lib/keywordMatch";
import { detectLanguage } from "@/lib/language";
import { isRateLimited } from "@/lib/rateLimit";
import { classifyQuestion } from "@/lib/router";
import {
  askRequestSchema,
  fallbackResponse,
  type AskResponse,
} from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = askRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a question of up to 300 characters." },
      { status: 400 },
    );
  }

  const { text } = parsed.data;
  const detectedLanguage = detectLanguage(text);
  let response: AskResponse | null = null;
  let routed = null;
  try {
    routed = await classifyQuestion(text);
  } catch {
    routed = null;
  }

  if (routed && routed.topicId !== "none" && routed.confidence >= 0.6) {
    const entry = KNOWLEDGE_BASE.find(({ id }) => id === routed.topicId);
    if (entry) {
      const language: AppLanguage = routed.language;
      response = {
        topicId: routed.topicId,
        language,
        answer: entry[language].answer,
        matchedBy: "llm",
        confidence: routed.confidence,
      };
    }
  }

  if (!response) {
    const keywordMatch = matchByKeywords(text);
    if (keywordMatch) {
      const entry = KNOWLEDGE_BASE.find(({ id }) => id === keywordMatch.topicId);
      if (entry) {
        response = {
          topicId: keywordMatch.topicId,
          language: keywordMatch.language,
          answer: entry[keywordMatch.language].answer,
          matchedBy: "keyword",
          confidence: keywordMatch.confidence,
        };
      }
    }
  }

  return NextResponse.json(response ?? fallbackResponse(detectedLanguage));
}
