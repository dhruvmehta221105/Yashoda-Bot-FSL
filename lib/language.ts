import type { AppLanguage } from "./kb";

const DEVANAGARI_RANGE = /[\u0900-\u097f]/u;
const HINGLISH_MARKERS =
  /\b(?:aaya|batao|batau|bataun|du|hai|kaise|kaisa|kar|karu|karo|kya|maang|mujhe|nahi|nahin|paise|rakhe|se|kisi|liye)\b/iu;

export function detectLanguage(text: string): AppLanguage {
  return DEVANAGARI_RANGE.test(text) || HINGLISH_MARKERS.test(text) ? "hi" : "en";
}
