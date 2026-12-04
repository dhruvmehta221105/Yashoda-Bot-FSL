"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AppLanguage } from "@/lib/kb";

interface AudioTranscriptionState {
  isSupported: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  error: string | null;
  start: () => Promise<void>;
  stop: () => void;
  cancel: () => void;
}

const MAX_RECORDING_MS = 30_000;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const RECORDING_MIME_TYPES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
  "audio/ogg",
];

function localized(language: AppLanguage, english: string, hindi: string): string {
  return language === "hi" ? hindi : english;
}

export function useAudioTranscription(
  language: AppLanguage,
  onTranscript: (transcript: string) => void,
): AudioTranscriptionState {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelledRef = useRef(false);
  const onTranscriptRef = useRef(onTranscript);
  const [isSupported, setIsSupported] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    setIsSupported(
      typeof MediaRecorder !== "undefined" &&
        typeof navigator !== "undefined" &&
        Boolean(navigator.mediaDevices?.getUserMedia),
    );
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const releaseStream = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const stop = useCallback(() => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    } else {
      chunksRef.current = [];
      releaseStream();
      setIsRecording(false);
    }
  }, [releaseStream]);

  const start = useCallback(async () => {
    if (!isSupported || isRecording || isTranscribing) return;
    setError(null);
    cancelledRef.current = false;
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType =
        typeof MediaRecorder.isTypeSupported === "function"
          ? RECORDING_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type))
          : undefined;
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        cancelledRef.current = true;
        releaseStream();
        setIsRecording(false);
        setError(
          localized(
            language,
            "Audio recording failed. Please try typing instead.",
            "आवाज़ रिकॉर्ड नहीं हो पाई। कृपया सवाल लिखें।",
          ),
        );
      };
      recorder.onstop = async () => {
        setIsRecording(false);
        if (cancelledRef.current) {
          cancelledRef.current = false;
          chunksRef.current = [];
          releaseStream();
          return;
        }
        const actualMimeType = recorder.mimeType || mimeType || "audio/webm";
        const audio = new Blob(chunksRef.current, { type: actualMimeType });
        chunksRef.current = [];
        releaseStream();

        if (!audio.size) {
          setError(
            localized(
              language,
              "No audio was recorded. Please try again or type your question.",
              "कोई आवाज़ रिकॉर्ड नहीं हुई। फिर कोशिश करें या सवाल लिखें।",
            ),
          );
          return;
        }
        if (audio.size > MAX_AUDIO_BYTES) {
          setError(
            localized(
              language,
              "That recording is too large. Please try a shorter question.",
              "रिकॉर्डिंग बहुत बड़ी है। कृपया छोटा सवाल पूछें।",
            ),
          );
          return;
        }

        const extension = actualMimeType.includes("ogg")
          ? "ogg"
          : actualMimeType.includes("mp4")
            ? "m4a"
            : actualMimeType.includes("wav")
              ? "wav"
              : "webm";
        const formData = new FormData();
        formData.set("audio", new File([audio], `question.${extension}`, { type: actualMimeType }));
        formData.set("language", language);
        setIsTranscribing(true);
        try {
          const response = await fetch("/api/transcribe", {
            method: "POST",
            body: formData,
          });
          const payload: unknown = await response.json();
          if (
            !response.ok ||
            typeof payload !== "object" ||
            payload === null ||
            !("text" in payload) ||
            typeof payload.text !== "string" ||
            !payload.text.trim()
          ) {
            const message =
              response.status === 404
                ? localized(
                    language,
                    "Recorded-audio transcription is not enabled. Please type your question.",
                    "रिकॉर्ड की गई आवाज़ से सवाल समझने की सुविधा चालू नहीं है। कृपया सवाल लिखें।",
                  )
                : localized(
                    language,
                    "Audio transcription failed. Please try typing instead.",
                    "आवाज़ से सवाल समझ नहीं आया। कृपया सवाल लिखें या फिर कोशिश करें।",
                  );
            throw new Error(message);
          }
          onTranscriptRef.current(payload.text.trim());
        } catch (transcriptionError) {
          setError(
            transcriptionError instanceof Error
              ? transcriptionError.message
              : localized(
                  language,
                  "Audio transcription failed. Please try typing instead.",
                  "आवाज़ से सवाल समझ नहीं आया। कृपया सवाल लिखें या फिर कोशिश करें।",
                ),
          );
        } finally {
          setIsTranscribing(false);
        }
      };
      recorder.start();
      setIsRecording(true);
      timeoutRef.current = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, MAX_RECORDING_MS);
    } catch {
      releaseStream();
      setIsRecording(false);
      setError(
        localized(
          language,
          "Microphone access is blocked. Allow microphone access or type instead.",
          "माइक्रोफ़ोन की अनुमति नहीं है। अनुमति दें या अपना सवाल लिखें।",
        ),
      );
    }
  }, [isRecording, isSupported, isTranscribing, language, releaseStream]);

  return { isSupported, isRecording, isTranscribing, error, start, stop, cancel };
}
