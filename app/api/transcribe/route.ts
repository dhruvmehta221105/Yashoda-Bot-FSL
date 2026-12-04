import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const languageSchema = z.enum(["hi", "en"]).default("en");
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request): Promise<NextResponse> {
  if (process.env.USE_GROQ_WHISPER !== "true") {
    return NextResponse.json(
      { error: "Audio transcription is not enabled." },
      { status: 404 },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Audio transcription is not configured." },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid audio upload." }, { status: 400 });
  }

  const audio = form.get("audio");
  const language = languageSchema.safeParse(form.get("language") ?? "en");
  if (!(audio instanceof File) || !language.success) {
    return NextResponse.json(
      { error: "Provide an audio file and a supported language." },
      { status: 400 },
    );
  }
  if (
    audio.size === 0 ||
    audio.size > MAX_AUDIO_BYTES ||
    !audio.type.startsWith("audio/")
  ) {
    return NextResponse.json(
      { error: "Audio must be a non-empty audio file under 10 MB." },
      { status: 400 },
    );
  }

  const upstreamForm = new FormData();
  upstreamForm.set("file", audio, audio.name || "recording.webm");
  upstreamForm.set("model", "whisper-large-v3-turbo");
  upstreamForm.set("language", language.data);
  upstreamForm.set("response_format", "json");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: upstreamForm,
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      return NextResponse.json(
        { error: "Audio transcription failed. Please try typing instead." },
        { status: 502 },
      );
    }
    const result: unknown = await response.json();
    const validated = z.object({ text: z.string().trim().min(1) }).safeParse(result);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Audio transcription returned no text." },
        { status: 502 },
      );
    }
    return NextResponse.json({ text: validated.data.text });
  } catch {
    return NextResponse.json(
      { error: "Audio transcription is unavailable. Please try typing instead." },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
