"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, KeyboardEvent } from "react";
import { Mic, X } from "lucide-react";

export type VoiceInputSource = "pointer" | "key";
export type VoiceStopReason = "toggle" | "released" | "cancel";

export interface VoicePillProps {
  active?: boolean;
  accentColor?: string;
  iconColor?: string;
  background?: string;
  size?: number;
  shape?: "pill" | "circle";
  reach?: number;
  showTime?: boolean;
  waveform?: boolean;
  slideToCancel?: boolean;
  cancelDistance?: number;
  attack?: number;
  release?: number;
  sensitivity?: number;
  floor?: number;
  openDuration?: number;
  pressScale?: number;
  mode?: "auto";
  holdAfter?: number;
  reactive?: "simulated" | "none";
  disabled?: boolean;
  label?: string;
  activeLabel?: string;
  onStart: (event: { source: VoiceInputSource }) => void;
  onStop: (event: { reason: VoiceStopReason; duration: number }) => void;
}

interface Gesture {
  pointerId: number;
  startX: number;
  heldToTalk: boolean;
}

type VoicePillStyle = CSSProperties & {
  "--vp-accent": string;
  "--vp-icon": string;
  "--vp-bg": string;
  "--vp-size": string;
  "--vp-width": string;
  "--vp-radius": string;
  "--vp-reach": string;
  "--vp-extra": string;
  "--vp-clock-w": string;
  "--vp-wave-w": string;
  "--vp-slide": string;
  "--vp-cancel": string;
  "--vp-stop": string;
  "--vp-open": string;
  "--vp-press": string;
  "--vp-hit": string;
  "--vp-attack": string;
  "--vp-release": string;
  "--vp-wave-floor": string;
  "--vp-wave-peak": string;
};

const WAVE_HEIGHTS = [0.35, 0.62, 0.9, 0.48, 0.78, 0.4, 0.68, 0.95, 0.5];

export default function VoicePill({
  active,
  accentColor = "#ffffff",
  iconColor = "#ffffff",
  background = "#2e63b4",
  size = 52,
  shape = "pill",
  reach = 10,
  showTime = true,
  waveform = true,
  slideToCancel = true,
  cancelDistance = 64,
  attack = 40,
  release = 240,
  sensitivity = 1,
  floor = 0.1,
  openDuration = 200,
  pressScale = 0.95,
  mode = "auto",
  holdAfter = 300,
  reactive = "simulated",
  disabled = false,
  label = "Tap to speak",
  activeLabel = "Listening",
  onStart,
  onStop,
}: VoicePillProps) {
  const [localActive, setLocalActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [dragDistance, setDragDistance] = useState(0);
  const gestureRef = useRef<Gesture | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isActive = active ?? localActive;
  const isCancelling = slideToCancel && dragDistance >= cancelDistance;
  const safeCancelDistance = Math.max(1, cancelDistance);
  const cancelProgress = isCancelling
    ? 1
    : Math.min(1, dragDistance / safeCancelDistance);

  useEffect(() => {
    if (active !== undefined) setLocalActive(active);
  }, [active]);

  useEffect(() => {
    if (isActive) {
      startTimeRef.current ??= Date.now();
      const interval = setInterval(() => {
        if (startTimeRef.current !== null) {
          setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
        }
      }, 250);
      return () => clearInterval(interval);
    }

    startTimeRef.current = null;
    setElapsed(0);
    return undefined;
  }, [isActive]);

  useEffect(
    () => () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    },
    [],
  );

  const begin = (source: VoiceInputSource) => {
    if (disabled || isActive) return;
    startTimeRef.current = Date.now();
    setLocalActive(true);
    onStart({ source });
  };

  const finish = (reason: VoiceStopReason) => {
    if (!isActive) return;
    const duration = startTimeRef.current ? Date.now() - startTimeRef.current : 0;
    startTimeRef.current = null;
    setLocalActive(false);
    onStop({ reason, duration });
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      heldToTalk: false,
    };

    if (mode === "auto" && !isActive && holdAfter > 0) {
      holdTimerRef.current = setTimeout(() => {
        const gesture = gestureRef.current;
        if (!gesture || isActive) return;
        gesture.heldToTalk = true;
        begin("pointer");
      }, holdAfter);
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId || !slideToCancel) return;
    const distance = Math.max(0, gesture.startX - event.clientX);
    setDragDistance(distance);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    event.preventDefault();
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = null;
    gestureRef.current = null;

    const draggedDistance = Math.max(0, gesture.startX - event.clientX);
    const cancelled = slideToCancel && draggedDistance >= cancelDistance;
    setDragDistance(0);

    if (gesture.heldToTalk) {
      finish(cancelled ? "cancel" : "released");
    } else if (isActive) {
      finish(cancelled ? "cancel" : "toggle");
    } else if (!cancelled) {
      begin("pointer");
    }
  };

  const onPointerCancel = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = null;
    gestureRef.current = null;
    setDragDistance(0);
    finish("cancel");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.repeat || (event.key !== " " && event.key !== "Enter")) return;
    event.preventDefault();
    if (isActive) finish("toggle");
    else begin("key");
  };

  const style: VoicePillStyle = {
    "--vp-accent": accentColor,
    "--vp-icon": iconColor,
    "--vp-bg": background,
    "--vp-size": `${size}px`,
    "--vp-width": `${size * (isActive ? 5.3 : 3.65)}px`,
    "--vp-radius": shape === "pill" ? `${size / 2}px` : `${Math.max(8, size * 0.28)}px`,
    "--vp-reach": `${reach}px`,
    "--vp-extra": `${Math.min(dragDistance, safeCancelDistance)}px`,
    "--vp-clock-w": showTime ? "44px" : "0px",
    "--vp-wave-w": waveform ? "50px" : "0px",
    "--vp-slide": `${-Math.min(dragDistance, safeCancelDistance)}px`,
    "--vp-cancel": `${cancelProgress}`,
    "--vp-stop": `${Math.max(8, size * 0.2)}px`,
    "--vp-open": `${openDuration}ms`,
    "--vp-press": `${pressScale}`,
    "--vp-hit": `${Math.max(8, reach)}px`,
    "--vp-attack": `${attack}ms`,
    "--vp-release": `${release}ms`,
    "--vp-wave-floor": `${Math.max(3, floor * 20)}px`,
    "--vp-wave-peak": `${Math.max(7, sensitivity * 18)}px`,
  };
  const timeLabel = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(
    elapsed % 60,
  ).padStart(2, "0")}`;

  return (
    <button
      aria-label={isActive ? "Stop listening" : "Start speaking"}
      aria-pressed={isActive}
      className="voice-pill"
      data-input={gestureRef.current ? "pointer" : "idle"}
      data-reactive={reactive}
      data-sliding={dragDistance > 0 || undefined}
      data-cancel-ready={isCancelling || undefined}
      data-state={isActive ? "listening" : "idle"}
      disabled={disabled}
      onKeyDown={onKeyDown}
      onPointerCancel={onPointerCancel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={style}
      type="button"
    >
      <span className="voice-pill__capsule" aria-hidden="true" />
      <span className="voice-pill__glyph" aria-hidden="true">
        <Mic className="voice-pill__mic" size={Math.max(17, size * 0.43)} />
        <span className="voice-pill__stop" />
      </span>
      <span className="voice-pill__label">
        {isCancelling ? "Release to cancel" : isActive ? activeLabel : label}
      </span>
      {showTime && isActive && (
        <span className="voice-pill__time" aria-hidden="true">
          {timeLabel}
        </span>
      )}
      {slideToCancel && isActive && (
        <span className="voice-pill__cancel" aria-hidden="true">
          <X size={12} /> Cancel
        </span>
      )}
      {waveform && isActive && (
        <span className="voice-pill__wave" aria-hidden="true">
          {WAVE_HEIGHTS.map((height, index) => (
            <i
              key={index}
              style={{
                "--wave-height": `${
                  Math.max(3, floor * 20 + sensitivity * 18 * height)
                }px`,
              } as CSSProperties}
            />
          ))}
        </span>
      )}
    </button>
  );
}
