# YASHODA Bot

YASHODA is a small cyber-safety assistant for everyday questions like "Should I share my OTP?" You can ask by voice or by typing, in English, Hindi, or Hinglish. It replies in the same language, as text and out loud. If it isn't sure about a question, it replies "Please call 1930."

## What it does

- Answers five common cyber-safety questions in English and Hindi: OTP sharing, suspicious links, fake bank calls, UPI and QR scams, and strong passwords
- Accepts voice or text input and speaks the answer back
- Replies "Please call 1930." to anything outside those topics
- Includes a small game, "Spot the scam," where you judge five scenarios and fill a shield as you get them right

## How it works

Safety advice has to be correct, so an AI model never writes the assistant's answers. The model only picks the topic and the language of the question. The answer itself comes from a fixed, reviewed set of answers.

1. The question is sent to a Groq model, which returns the topic and language.
2. The answer for that topic is read from the fixed set in `lib/kb.ts`.
3. If the model is unsure, fails, or no API key is set, a keyword matcher takes over.
4. If nothing matches, the app replies "Please call 1930."

Because of this, the assistant can't invent advice, and it still works without an API key.

```mermaid
flowchart LR
  A[Voice or text] --> B[Groq picks topic + language]
  B -->|confident| C[Fixed reviewed answer]
  B -->|unsure or fails| D[Keyword matcher]
  D -->|match| C
  D -->|no match| E[Please call 1930]
  C --> F[Shown and spoken]
  E --> F
```

## Spot the scam (mini-game)

Each round has five short scenarios, one for each assistant topic. After you answer, the explanation comes from the same fixed answers the assistant uses. Correct answers fill a shield and build a streak, and only your best score is saved, in your own browser. With a Groq key configured, Groq writes a fresh set of scenarios each round. Without one, the game uses a built-in set.

## Tech stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS, Poppins
- **AI:** Groq (OpenAI-compatible API, server-side only) for topic and language classification, and optionally Whisper for transcribing recorded audio
- **Voice:** Browser Web Speech API for speech recognition and speech synthesis, with a recorded-audio fallback for browsers without it
- **Validation:** Zod
- **Testing:** Vitest
- **Other:** Lenis for smooth scrolling

The project was built with the help of AI coding tools.

## Run locally

Requires Node.js 20 or newer.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000. It works without a Groq key by using the keyword matcher. To use Groq, set `GROQ_API_KEY` and `GROQ_MODEL` in `.env.local`. Run the checks with `npm run test`, `npm run lint`, `npm run typecheck`, and `npm run build`.

## Known limits

- Voice input works best in Chrome and Edge. Elsewhere, typing always works, and recorded-audio transcription is available when it's enabled.
- Spoken Hindi needs a Hindi voice installed on the device. Without one, the text answer still shows.
- The keyword matcher covers a limited set of phrasings, so unusual questions get the 1930 reply.
