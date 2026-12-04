"use client";

import type { KnowledgeEntry } from "@/lib/kb";

interface SuggestionListProps {
  entries: readonly KnowledgeEntry[];
  language: "hi" | "en";
  onSelect: (question: string) => void;
}

export function SuggestionList({ entries, language, onSelect }: SuggestionListProps) {
  return (
    <ul
      className="suggestion-list"
      aria-label={language === "hi" ? "ये सवाल पूछकर देखें" : "Try asking"}
    >
      {entries.map((entry) => (
        <li key={entry.id}>
          <button type="button" onClick={() => onSelect(entry[language].question)}>
            {entry[language].question}
          </button>
        </li>
      ))}
    </ul>
  );
}
