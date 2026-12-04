"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUp, Square } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ChatMessage } from "@/components/ChatMessage";
import { InlineNotice } from "@/components/InlineNotice";
import { LanguageToggle } from "@/components/LanguageToggle";
import VoicePill from "@/components/VoicePill";
import { SuggestionList } from "@/components/SuggestionList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAudioTranscription } from "@/hooks/useAudioTranscription";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { KNOWLEDGE_BASE, type AppLanguage } from "@/lib/kb";
import { detectLanguage } from "@/lib/language";
import type { AskResponse } from "@/lib/types";

interface Conversation {
  id: number;
  question: string;
  response: AskResponse;
}

const STATUS_COPY = {
  en: {
    ready: "Tap to speak",
    listening: "Listening…",
    thinking: "Thinking…",
    speaking: "Speaking…",
  },
  hi: {
    ready: "बोलने के लिए टैप करें",
    listening: "सुन रहे हैं…",
    thinking: "सोच रहे हैं…",
    speaking: "बोल रहे हैं…",
  },
} as const;

const PAGE_COPY = {
  en: {
    homeLabel: "YASHODA home",
    logoAlt: "YASHODA AI — Women's path to AI empowerment",
    sidebarEyebrow: "YOUR CYBER-SAFETY COMPANION",
    sidebarTitle: "Ask with confidence.",
    sidebarIntro:
      "Get simple, trusted guidance for everyday online safety questions. Speak or type in Hindi or English.",
    topicHeading: "I can help with",
    emergency: "Lost money to cyber fraud?",
    call1930: "Call 1930",
    assistantLabel: "YASHODA assistant",
    conversationLabel: "Conversation",
    workspaceTitle: "Cyber-safety assistant",
    workspaceKicker: "CYBER SAFETY GUIDE",
    welcomeTitle: "What would you like to know?",
    welcomeBody: "Ask a question to get started. Your answer will appear here.",
    voiceLabel: "Ask by voice",
    stop: "Stop",
    stopRecording: "Stop recording",
    transcribing: "Transcribing…",
    recordInstead: "Record question instead",
    inputLabel: "Type your cyber-safety question",
    inputPlaceholder: "Type your question…",
    sendQuestion: "Send question",
    unsupported:
      "Voice input is unavailable in this browser. You can type your question instead.",
    recorderAvailable: "Browser speech recognition is unavailable. Tap the mic to record a question.",
    hindiVoice: "Hindi speech is not available on this device. The answer is shown above.",
    unavailable: "The assistant is unavailable right now. You can try again or call 1930.",
    requestFailed: "The assistant could not answer right now. Please try again.",
    footerStart: "For cyber fraud, call ",
    footerEnd: " or visit ",
  },
  hi: {
    homeLabel: "याशोदा होम",
    logoAlt: "याशोदा एआई — महिलाओं के एआई सशक्तिकरण की राह",
    sidebarEyebrow: "आपका साइबर-सुरक्षा साथी",
    sidebarTitle: "पूरे भरोसे से पूछें।",
    sidebarIntro:
      "ऑनलाइन सुरक्षा से जुड़े रोज़मर्रा के सवालों के आसान और भरोसेमंद जवाब पाएं। हिंदी या अंग्रेज़ी में बोलें या लिखें।",
    topicHeading: "मैं इन विषयों में मदद कर सकती हूँ",
    emergency: "साइबर धोखाधड़ी में पैसे गए?",
    call1930: "1930 पर कॉल करें",
    assistantLabel: "याशोदा सहायक",
    conversationLabel: "बातचीत",
    workspaceTitle: "साइबर-सुरक्षा सहायक",
    workspaceKicker: "साइबर-सुरक्षा मार्गदर्शिका",
    welcomeTitle: "आप क्या जानना चाहेंगे?",
    welcomeBody: "शुरू करने के लिए अपना सवाल पूछें। जवाब यहाँ दिखाई देगा।",
    voiceLabel: "बोलकर पूछें",
    stop: "रोकें",
    stopRecording: "रिकॉर्डिंग रोकें",
    transcribing: "आवाज़ समझ रहे हैं…",
    recordInstead: "आवाज़ रिकॉर्ड करें",
    inputLabel: "साइबर-सुरक्षा का सवाल लिखें",
    inputPlaceholder: "अपना सवाल लिखें…",
    sendQuestion: "सवाल भेजें",
    unsupported:
      "इस ब्राउज़र में बोलकर सवाल पूछना उपलब्ध नहीं है। आप अपना सवाल लिख सकते हैं।",
    recorderAvailable:
      "ब्राउज़र की आवाज़ पहचान सेवा उपलब्ध नहीं है। सवाल रिकॉर्ड करने के लिए माइक दबाएँ।",
    hindiVoice: "इस डिवाइस पर हिंदी आवाज़ उपलब्ध नहीं है। जवाब ऊपर पढ़ें।",
    unavailable: "अभी जवाब नहीं मिल पा रहा है। फिर कोशिश करें या 1930 पर कॉल करें।",
    requestFailed: "अभी जवाब नहीं मिल पा रहा है। कृपया फिर कोशिश करें।",
    footerStart: "साइबर धोखाधड़ी के लिए ",
    footerEnd: " पर कॉल करें या ",
  },
} as const;

export default function AssistantPage() {
  const [language, setLanguage] = useState<AppLanguage>("en");
  const [input, setInput] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceHint, setVoiceHint] = useState(false);
  const speaker = useSpeaker();
  const copy = PAGE_COPY[language];

  useEffect(() => {
    document.title =
      language === "hi"
        ? "YASHODA | साइबर-सुरक्षा सहायक"
        : "YASHODA | Digital Safety Assistant";
  }, [language]);

  const submitQuestion = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question || isThinking) return;
      const questionLanguage = detectLanguage(question);
      setLanguage(questionLanguage);
      setError(null);
      setVoiceHint(false);
      setInput("");
      setIsThinking(true);
      try {
        const response = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: question, uiLanguage: questionLanguage }),
        });
        const payload: unknown = await response.json();
        if (!response.ok || !isAskResponse(payload)) {
          throw new Error(PAGE_COPY[questionLanguage].requestFailed);
        }
        const conversation = { id: Date.now(), question, response: payload };
        setConversations((previous) => [...previous, conversation]);
        setLanguage(payload.language);
        const started = speaker.speak(payload.answer, payload.language);
        if (!started && payload.language === "hi") setVoiceHint(true);
      } catch {
        setError(PAGE_COPY[questionLanguage].unavailable);
        setInput(question);
      } finally {
        setIsThinking(false);
      }
    },
    [isThinking, speaker],
  );

  const voiceInput = useVoiceInput(language, (transcript) => {
    void submitQuestion(transcript);
  });
  const audioTranscription = useAudioTranscription(language, (transcript) => {
    void submitQuestion(transcript);
  });

  useEffect(() => {
    if (voiceInput.error) setError(voiceInput.error);
  }, [voiceInput.error]);

  useEffect(() => {
    if (audioTranscription.error) setError(audioTranscription.error);
  }, [audioTranscription.error]);

  const statusText = useMemo(() => {
    const copy = STATUS_COPY[language];
    if (voiceInput.isListening || audioTranscription.isRecording) return copy.listening;
    if (isThinking || audioTranscription.isTranscribing) return copy.thinking;
    if (speaker.isSpeaking) return copy.speaking;
    return copy.ready;
  }, [
    audioTranscription.isRecording,
    audioTranscription.isTranscribing,
    isThinking,
    language,
    speaker.isSpeaking,
    voiceInput.isListening,
  ]);

  const sendInput = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuestion(input);
  };
  const handleSuggestion = (question: string) => {
    setInput(question);
    void submitQuestion(question);
  };

  return (
    <main className="assistant-page" lang={language}>
      <header className="assistant-header">
        <Link className="wordmark" href="/" aria-label={copy.homeLabel}>
          <Image
            alt={copy.logoAlt}
            className="assistant-logo"
            height={233}
            src="/yashoda-ai-logo.png"
            width={860}
          />
        </Link>
        <LanguageToggle
          language={language}
          onChange={(selectedLanguage) => {
            setLanguage(selectedLanguage);
            setError(null);
          }}
        />
      </header>

      <div className="assistant-grid">
        <aside className="assistant-sidebar">
          <p className="assistant-eyebrow">{copy.sidebarEyebrow}</p>
          <h1>{copy.sidebarTitle}</h1>
          <p className="assistant-sidebar-copy">{copy.sidebarIntro}</p>
          <div className="assistant-topic-panel">
            <p className="assistant-topic-heading">{copy.topicHeading}</p>
            <ul>
              {KNOWLEDGE_BASE.map((entry) => (
                <li key={entry.id}>
                  <span aria-hidden="true" />
                  {entry[language].question}
                </li>
              ))}
            </ul>
          </div>
          <div className="assistant-emergency">
            <span>{copy.emergency}</span>
            <a href="tel:1930">{copy.call1930}</a>
          </div>
        </aside>

        <section className="assistant-workspace" aria-label={copy.assistantLabel}>
          <header className="workspace-header">
            <div>
              <span className="workspace-kicker">{copy.workspaceKicker}</span>
              <span className="workspace-title">{copy.workspaceTitle}</span>
            </div>
          </header>

          <div className="workspace-content">
            {conversations.length === 0 ? (
              <div className="workspace-empty">
                <h2>{copy.welcomeTitle}</h2>
                <p>{copy.welcomeBody}</p>
              </div>
            ) : (
              <section
                className="conversation workspace-conversation"
                aria-label={copy.conversationLabel}
                data-lenis-prevent
              >
            {conversations.map(({ id, question, response }) => (
              <ChatMessage
                key={id}
                question={question}
                response={response}
                uiLanguage={language}
                onReplay={() => {
                  const started = speaker.speak(response.answer, response.language);
                  setVoiceHint(!started && response.language === "hi");
                }}
              />
            ))}
          </section>
        )}

        <section className="voice-area" aria-label={copy.voiceLabel}>
          <VoicePill
            active={voiceInput.isListening || audioTranscription.isRecording}
            accentColor="#ffffff"
            activeLabel={language === "hi" ? "सुन रहे हैं…" : "Listening…"}
            background="#2e63b4"
            cancelDistance={64}
            disabled={
              (!voiceInput.isSupported && !audioTranscription.isSupported) ||
              isThinking ||
              audioTranscription.isTranscribing ||
              speaker.isSpeaking
            }
            floor={0.1}
            holdAfter={300}
            iconColor="#ffffff"
            label={
              speaker.isSpeaking
                ? language === "hi"
                  ? "बोल रहे हैं…"
                  : "Speaking…"
                : language === "hi"
                  ? "बोलने के लिए टैप करें"
                  : "Tap to speak"
            }
            onStart={() => {
              if (
                (!voiceInput.isSupported || voiceInput.canUseAudioFallback) &&
                audioTranscription.isSupported
              ) {
                void audioTranscription.start();
              } else {
                voiceInput.start();
              }
            }}
            onStop={({ reason }) => {
              if (audioTranscription.isRecording) {
                if (reason === "cancel") audioTranscription.cancel();
                else audioTranscription.stop();
              } else if (reason === "cancel") {
                voiceInput.cancel();
              } else {
                voiceInput.stop();
              }
            }}
            openDuration={200}
            pressScale={0.95}
            reactive="simulated"
            reach={10}
            release={240}
            shape="pill"
            showTime
            size={52}
            slideToCancel
            sensitivity={1}
            waveform
          />
          <p className="voice-status" aria-live="polite">
            {statusText}
          </p>
          {voiceInput.interimTranscript && (
            <p className="interim-transcript" aria-live="polite">
              {voiceInput.interimTranscript}
            </p>
          )}
          {speaker.isSpeaking && (
            <Button className="stop-speaking" onClick={speaker.stop} variant="ghost">
              <Square aria-hidden="true" size={13} fill="currentColor" />
              {copy.stop}
            </Button>
          )}
          {voiceInput.isSupported && audioTranscription.isSupported && (
            <Button
              className="audio-fallback-button"
              disabled={audioTranscription.isTranscribing || speaker.isSpeaking}
              onClick={() => {
                if (audioTranscription.isRecording) {
                  audioTranscription.stop();
                } else {
                  voiceInput.cancel();
                  setError(null);
                  void audioTranscription.start();
                }
              }}
              variant="outline"
            >
              {audioTranscription.isRecording
                ? copy.stopRecording
                : audioTranscription.isTranscribing
                  ? copy.transcribing
                  : copy.recordInstead}
            </Button>
          )}
        </section>

        <form className="composer" onSubmit={sendInput}>
          <Input
            aria-label={copy.inputLabel}
            autoComplete="off"
            maxLength={300}
            onChange={(event) => setInput(event.target.value)}
            placeholder={copy.inputPlaceholder}
            value={input}
          />
          <Button
            aria-label={copy.sendQuestion}
            disabled={!input.trim() || isThinking}
            size="icon"
            type="submit"
          >
            <ArrowUp aria-hidden="true" size={19} />
          </Button>
        </form>

        {error && <InlineNotice tone="error">{error}</InlineNotice>}
        {!voiceInput.isSupported && (
          <InlineNotice>
            {audioTranscription.isSupported ? copy.recorderAvailable : copy.unsupported}
          </InlineNotice>
        )}
        {voiceHint && (
          <InlineNotice>{copy.hindiVoice}</InlineNotice>
        )}

        {conversations.length === 0 && (
          <SuggestionList
            entries={KNOWLEDGE_BASE}
            language={language}
            onSelect={handleSuggestion}
          />
        )}
          </div>
        </section>
      </div>

      <footer className="assistant-footer">
        {copy.footerStart}
        <a href="tel:1930">1930</a>
        {copy.footerEnd}
        <a href="https://cybercrime.gov.in" rel="noreferrer" target="_blank">
          cybercrime.gov.in
        </a>
      </footer>
    </main>
  );
}

function isAskResponse(value: unknown): value is AskResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Partial<AskResponse>;
  return (
    typeof response.answer === "string" &&
    (response.language === "hi" || response.language === "en") &&
    ["llm", "keyword", "fallback"].includes(response.matchedBy ?? "") &&
    (response.topicId === null ||
      ["otp", "phishing-link", "fake-call", "upi-qr", "strong-password"].includes(
        response.topicId ?? "",
      ))
  );
}
