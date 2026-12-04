"use client";

import { useCallback, useEffect, useState } from "react";
import type { AppLanguage } from "@/lib/kb";

interface SpeakerState {
  isSpeaking: boolean;
  hasHindiVoice: boolean;
  speak: (text: string, language: AppLanguage) => boolean;
  stop: () => void;
}

export function useSpeaker(): SpeakerState {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synthesis = window.speechSynthesis;
    const updateVoices = () => setVoices(synthesis.getVoices());
    updateVoices();
    synthesis.addEventListener("voiceschanged", updateVoices);
    return () => {
      synthesis.removeEventListener("voiceschanged", updateVoices);
      synthesis.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, language: AppLanguage): boolean => {
      if (!("speechSynthesis" in window)) return false;
      const availableVoices = window.speechSynthesis.getVoices();
      const candidates = availableVoices.length ? availableVoices : voices;
      const prefix = language === "hi" ? "hi" : "en";
      const preferredLocale = language === "hi" ? "hi-IN" : "en-IN";
      const voice =
        candidates.find((candidate) => candidate.lang.toLowerCase() === preferredLocale.toLowerCase()) ??
        candidates.find((candidate) => candidate.lang.toLowerCase().startsWith(prefix));
      if (!voice && language === "hi") return false;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice?.lang ?? preferredLocale;
      if (voice) utterance.voice = voice;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
      return true;
    },
    [voices],
  );

  return {
    isSpeaking,
    hasHindiVoice: voices.some((voice) => voice.lang.toLowerCase().startsWith("hi")),
    speak,
    stop,
  };
}
