import { NextResponse } from "next/server";
import { z } from "zod";
import { KNOWLEDGE_BASE, type TopicId } from "@/lib/kb";
import { isRateLimited } from "@/lib/rateLimit";
import {
  createFallbackRound,
  ROUND_SIZE,
  type ScamScenario,
} from "@/lib/scenarios";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const scenarioTextSchema = z.object({
  text: z
    .string()
    .trim()
    .min(12)
    .max(280)
    .refine((text) => !/(https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,})/iu.test(text)),
}).strict();
const generatedScenarioSchema = z.object({
  topicId: z.enum(["otp", "phishing-link", "fake-call", "upi-qr", "strong-password"]),
  en: scenarioTextSchema,
  hi: scenarioTextSchema,
}).strict();
const generatedScenariosSchema = z.object({
  scenarios: z.array(generatedScenarioSchema).length(ROUND_SIZE),
}).strict();
const groqResponseSchema = z.object({
  choices: z.array(
    z.object({
      message: z.object({ content: z.string().nullable() }),
    }),
  ).min(1),
});

const IS_SCAM_BY_TOPIC: Record<TopicId, boolean> = {
  otp: true,
  "phishing-link": true,
  "fake-call": true,
  "upi-qr": true,
  "strong-password": false,
};

function isCompleteRound(scenarios: z.infer<typeof generatedScenarioSchema>[]): boolean {
  const topicIds = new Set(scenarios.map(({ topicId }) => topicId));
  return topicIds.size === ROUND_SIZE && KNOWLEDGE_BASE.every(({ id }) => topicIds.has(id));
}

function localRoundResponse(): NextResponse {
  return NextResponse.json({
    scenarios: createFallbackRound(),
    source: "local",
  });
}

export async function GET(request: Request): Promise<NextResponse> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many game requests. Please try again in a minute." },
      { status: 429 },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return localRoundResponse();
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content:
              "Create five concise, realistic cyber-safety quiz situations in natural English and Hindi. Return only JSON shaped as {\"scenarios\":[{\"topicId\":\"otp|phishing-link|fake-call|upi-qr|strong-password\",\"en\":{\"text\":\"...\"},\"hi\":{\"text\":\"...\"}}]}. Include each topicId exactly once. Make otp, phishing-link, fake-call, and upi-qr situations clearly scams. Make the strong-password situation clearly safe: a long unique password with two-step verification. Each text must be one or two short sentences describing only the situation, not advice or an answer. Keep facts consistent with these rules: never share an OTP; a suspicious link asking for details is a scam; banks do not ask for card details, PINs, or OTPs on calls; never scan a QR or enter a UPI PIN to receive money; long unique passwords with two-step verification are safe. Do not include URLs, phone numbers, personal data, instructions to commit fraud, or answer text.",
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
        max_tokens: 1400,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.warn("Groq game scenario request failed with status", response.status);
      return localRoundResponse();
    }

    const groqPayload = groqResponseSchema.safeParse(await response.json());
    const content = groqPayload.success
      ? groqPayload.data.choices[0].message.content
      : null;
    if (!content) {
      console.warn("Groq game scenario response did not contain valid content.");
      return localRoundResponse();
    }

    let output: unknown;
    try {
      output = JSON.parse(content);
    } catch {
      console.warn("Groq game scenario response was not valid JSON.");
      return localRoundResponse();
    }
    const parsed = generatedScenariosSchema.safeParse(output);
    if (!parsed.success || !isCompleteRound(parsed.data.scenarios)) {
      console.warn("Groq game scenario response did not pass validation.");
      return localRoundResponse();
    }

    const scenarios: ScamScenario[] = parsed.data.scenarios.map((scenario, index) => ({
      ...scenario,
      id: `generated-${scenario.topicId}-${index + 1}`,
      isScam: IS_SCAM_BY_TOPIC[scenario.topicId],
    }));
    return NextResponse.json({ scenarios, source: "groq" });
  } catch {
    console.warn("Groq game scenario generation failed; serving local scenarios.");
    return localRoundResponse();
  } finally {
    clearTimeout(timeout);
  }
}
