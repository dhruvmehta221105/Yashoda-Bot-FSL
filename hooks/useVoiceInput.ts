"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AppLanguage } from "@/lib/kb";

interface RecognitionAlternativeLike {
  transcript: string;
}

interface RecognitionResultLike {
  isFinal: boolean;
  [index: number]: RecognitionAlternativeLike;
}

interface RecognitionEventLike extends Event {
  results: ArrayLike<RecognitionResultLike>;
}

interface RecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: RecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionConstructor = new () => SpeechRecognitionLike;

interface VoiceInputState {
  isListening: boolean;
  isSupported: boolean;
  interimTranscript: string;
  error: string | null;
  canUseAudioFallback: boolean;
  start: () => void;
  stop: () => void;
  cancel: () => void;
}

const ERROR_MESSAGES: Record<string, Record<AppLanguage, string>> = {
  "not-allowed": {
    en: "Microphone access is blocked. You can type instead.",
    hi: "माइक्रोफ़ोन की अनुमति नहीं है। आप सवाल लिख सकते हैं।",
  },
  "service-not-allowed": {
    en: "Speech recognition is unavailable. You can type instead.",
    hi: "आवाज़ पहचान सेवा उपलब्ध नहीं है। आप सवाल लिख सकते हैं।",
  },
  "audio-capture": {
    en: "No microphone was found. You can type instead.",
    hi: "माइक्रोफ़ोन नहीं मिला। आप सवाल लिख सकते हैं।",
  },
  "no-speech": {
    en: "No speech was heard. Please try again or type your question.",
    hi: "आपकी आवाज़ सुनाई नहीं दी। फिर कोशिश करें या सवाल लिखें।",
  },
  network: {
    en: "The browser could not connect to its speech recognition service. Try recorded audio or type instead.",
    hi: "ब्राउज़र की आवाज़ पहचान सेवा से संपर्क नहीं हो पाया। रिकॉर्ड की गई आवाज़ से पूछें या सवाल लिखें।",
  },
};

export function useVoiceInput(
  language: AppLanguage,
  onFinalTranscript: (transcript: string) => void,
): VoiceInputState {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onFinalRef = useRef(onFinalTranscript);
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [canUseAudioFallback, setCanUseAudioFallback] = useState(false);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    const browserWindow = window as Window & {
      SpeechRecognition?: RecognitionConstructor;
      webkitSpeechRecognition?: RecognitionConstructor;
    };
    setIsSupported(
      Boolean(browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition),
    );
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const cancel = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript("");
    setCanUseAudioFallback(false);
    setError(null);
  }, []);

  const start = useCallback(() => {
    const browserWindow = window as Window & {
      SpeechRecognition?: RecognitionConstructor;
      webkitSpeechRecognition?: RecognitionConstructor;
    };
    const Recognition =
      browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setIsSupported(false);
      return;
    }

    recognitionRef.current?.abort();
    const recognition = new Recognition();
    recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (!result) continue;
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) finalText += transcript;
        else interimText += transcript;
      }
      setInterimTranscript(interimText);
      if (finalText.trim()) {
        onFinalRef.current(finalText.trim());
        setIsListening(false);
      }
    };
    recognition.onerror = (event) => {
      setCanUseAudioFallback(
        event.error === "network" || event.error === "service-not-allowed",
      );
      setError(
        ERROR_MESSAGES[event.error]?.[language] ??
          (language === "hi"
            ? "आवाज़ पहचान रुक गई। आप अपना सवाल लिख सकते हैं।"
            : "Speech recognition stopped. You can type your question instead."),
      );
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setError(null);
    setCanUseAudioFallback(false);
    setInterimTranscript("");
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setError(
        language === "hi"
          ? "माइक्रोफ़ोन शुरू नहीं हो सका। आप अपना सवाल लिख सकते हैं।"
          : "Could not start the microphone. You can type your question instead.",
      );
    }
  }, [language]);

  return {
    isListening,
    isSupported,
    interimTranscript,
    error,
    canUseAudioFallback,
    start,
    stop,
    cancel,
  };
}
