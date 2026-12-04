import { KNOWLEDGE_BASE, type AppLanguage, type TopicId } from "./kb";
import { detectLanguage } from "./language";

export interface KeywordMatch {
  topicId: TopicId;
  language: AppLanguage;
  confidence: number;
}

export function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchByKeywords(text: string): KeywordMatch | null {
  const normalizedText = normalize(text);
  if (!normalizedText) return null;

  let best: { topicId: TopicId; hits: number } | null = null;
  for (const entry of KNOWLEDGE_BASE) {
    const hits = entry.keywords.reduce((count, keyword) => {
      const normalizedKeyword = normalize(keyword);
      return normalizedText.includes(normalizedKeyword) ? count + 1 : count;
    }, 0);

    if (hits > (best?.hits ?? 0)) best = { topicId: entry.id, hits };
  }

  if (!best) return null;
  return {
    topicId: best.topicId,
    language: detectLanguage(text),
    confidence: Math.min(0.95, 0.65 + best.hits * 0.1),
  };
}
