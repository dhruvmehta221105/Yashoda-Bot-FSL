# YASHODA

A bilingual cyber-safety experience with a welcoming landing page and a voice-
and text-enabled assistant. Answers are selected from a fixed, reviewed
knowledge base; the language model is only used to classify topics and language.

The landing page is at `/`. Choose **Try YASHODA Bot** to open the assistant at
`/assistant`.

## Architecture

```mermaid
flowchart TD
  Person[User: voice or text] --> Browser[Next.js client]
  Browser -->|SpeechRecognition / typed question| AskAPI[POST /api/ask]
  AskAPI --> Validator[Zod validation and rate limit]
  Validator --> Router[Groq topic and language classifier]
  Router -->|valid supported topic| KB[Static bilingual knowledge base]
  Router -->|none, low confidence, or unavailable| Keywords[Offline keyword matcher]
  Keywords -->|match| KB
  Keywords -->|no match| Fallback[Fixed 1930 fallback]
  KB --> Answer[Fixed English or Hindi answer]
  Fallback --> Answer
  Answer --> Browser
  Browser -->|speechSynthesis| Person
  Browser -. optional recorded audio .-> Transcribe[POST /api/transcribe]
  Transcribe -. USE_GROQ_WHISPER=true .-> Whisper[Groq Whisper]
```

## Why constrained routing

Groq receives the question only to return a validated `{ topicId, language,
confidence }` classification. The server never uses model-generated prose.
Every supported response is read verbatim from `lib/kb.ts`; uncertain, unknown,
or unavailable classification uses the offline keyword matcher and then the
fixed “Please call 1930.” fallback. This sharply limits hallucination risk and
keeps the core answers available without an API key.

## Stack

- Next.js 15 App Router, React 19, TypeScript strict mode, Poppins typography
- Tailwind CSS with small local shadcn-style Button and Input primitives
- Zod request and model-output validation
- Groq's OpenAI-compatible chat completions API (server-side only)
- Browser Web Speech API for speech recognition and speech synthesis
- Lenis for smooth site-wide scrolling and reduced-motion-aware route transitions
- Vitest for unit and route tests

## Setup

Requirements: Node.js 20+ and npm.

```powershell
npm install
@'
GROQ_API_KEY=
GROQ_MODEL=llama-3.1-8b-instant
USE_GROQ_WHISPER=true
'@ | Set-Content -Encoding ascii .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No key is required; the
offline keyword matcher and fixed fallback work on their own.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `GROQ_API_KEY` | No | Server-only API key. Keep it out of client code and source control. |
| `GROQ_MODEL` | No | Chat model supporting JSON mode. Defaults to `llama-3.1-8b-instant`. |
| `USE_GROQ_WHISPER` | No | Set to `true` to enable the optional transcription endpoint. |

Model names and availability change. Check
[console.groq.com/docs/models](https://console.groq.com/docs/models) before
setting `GROQ_MODEL`. The router uses JSON mode, temperature 0, at most 100
tokens, and a five-second timeout. Missing keys, invalid responses, and errors
fall back to offline matching.

### Optional Groq Whisper transcription

The default microphone flow uses browser Web Speech recognition. If that
service returns a network error (common in privacy-focused browser setups), the
assistant offers recorded-audio transcription when both `GROQ_API_KEY` and
`USE_GROQ_WHISPER=true` are configured. Recordings are capped at 30 seconds and
10 MB; transcription uses `whisper-large-v3-turbo` through the server-only
`POST /api/transcribe` endpoint.

## Quality checks

```powershell
npm run test
npm run lint
npm run typecheck
npm run build
```

The test command runs Vitest once (no watch mode).

## Supported browsers and limitations

- Text input works in current browsers.
- Voice input uses Web Speech Recognition and works best in Chrome or Edge; it
  may be unavailable or require an internet connection in other browsers.
- Spoken Hindi depends on a Hindi voice being installed and exposed by the
  operating system/browser. Text answers remain available if it is not.
- The in-memory rate limit (20 requests per minute per IP) is per server
  process. Use a shared persistent rate limiter if deploying multiple
  serverless instances and needing a global quota.
- The offline keyword matcher intentionally covers a limited set of phrasings;
  unsupported questions receive the 1930 fallback.

## Deploy to Vercel

1. Push this project to a GitHub repository and import it in Vercel.
2. Select the Next.js framework preset. Vercel detects the build command and
   output automatically.
3. Add `GROQ_API_KEY` and optionally `GROQ_MODEL` in Project Settings → Environment
   Variables. Add `USE_GROQ_WHISPER=true` only if you intend to use its endpoint.
4. Deploy. Verify the production URL with a supported question, an unknown
   question, and text input on a browser without speech recognition.
5. Never expose `GROQ_API_KEY` with a `NEXT_PUBLIC_` prefix.

## One-minute demo

1. Ask by voice in English: “Should I share my OTP?”
2. Switch to Hindi and ask by voice: “मुझे संदिग्ध लिंक मिला है, क्या करूं?”
3. Ask another supported question, such as “How do I make a strong password?”
4. Ask an unrelated question such as “Who won the match?” and show the exact
   “Please call 1930.” response and the clickable phone link.
5. Show the project’s GitHub repository and explain that the LLM only classifies
   while all advice comes from the fixed knowledge base.
