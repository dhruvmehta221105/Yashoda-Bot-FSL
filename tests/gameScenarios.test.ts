import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "../app/api/game/scenarios/route";
import { KNOWLEDGE_BASE } from "../lib/kb";

function groqResponse(payload: unknown): Response {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: JSON.stringify(payload) } }],
    }),
    { status: 200 },
  );
}

function request(ip: string): Request {
  return new Request("http://localhost/api/game/scenarios", {
    headers: { "x-forwarded-for": ip },
  });
}

function generatedRound() {
  return {
    scenarios: KNOWLEDGE_BASE.map(({ id }) => ({
      topicId: id,
      en: { text: `A realistic English safety situation for topic ${id}.` },
      hi: { text: `इस ${id} विषय पर एक वास्तविक सुरक्षा स्थिति है।` },
    })),
  };
}

describe("GET /api/game/scenarios", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.stubEnv("GROQ_API_KEY", "test-api-key");
    vi.stubEnv("GROQ_MODEL", "test-model");
  });

  it("returns a validated bilingual round with one scenario per topic", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(groqResponse(generatedRound())));

    const response = await GET(request("valid-round"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.source).toBe("groq");
    expect(body.scenarios).toHaveLength(5);
    expect(
      body.scenarios
        .map(({ topicId }: { topicId: string }) => topicId)
        .sort(),
    ).toEqual(KNOWLEDGE_BASE.map(({ id }) => id).sort());
    expect(body.scenarios[0].id).toMatch(/^generated-/);
    expect(body.scenarios.some(({ isScam }: { isScam: boolean }) => !isScam)).toBe(true);
  });

  it("serves a local round when no API key is configured", async () => {
    vi.stubEnv("GROQ_API_KEY", "");

    const response = await GET(request("no-api-key"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.source).toBe("local");
    expect(body.scenarios).toHaveLength(5);
  });

  it("serves a local round when generated scenarios fail validation", async () => {
    const invalidRound = generatedRound();
    invalidRound.scenarios[4].topicId = "otp";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(groqResponse(invalidRound)));

    const response = await GET(request("invalid-round"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.source).toBe("local");
    expect(body.scenarios).toHaveLength(5);
  });

  it("serves a local round when Groq rejects the request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 401 })));

    const response = await GET(request("upstream-error"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.source).toBe("local");
    expect(body.scenarios).toHaveLength(5);
  });
});
