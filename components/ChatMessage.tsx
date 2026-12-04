"use client";

import { RotateCcw } from "lucide-react";
import type { AppLanguage } from "@/lib/kb";
import type { AskResponse } from "@/lib/types";
import { Button } from "./ui/button";

interface ChatMessageProps {
  question: string;
  response: AskResponse;
  uiLanguage: AppLanguage;
  onReplay: () => void;
}

export function ChatMessage({ question, response, uiLanguage, onReplay }: ChatMessageProps) {
  return (
    <article className="conversation-pair">
      <p className="user-bubble">{question}</p>
      <div className={`answer-block ${response.matchedBy === "fallback" ? "fallback-answer" : ""}`}>
        <div className="answer-heading">
          <span>YASHODA</span>
          <Button
            aria-label={uiLanguage === "hi" ? "जवाब फिर से सुनें" : "Replay answer"}
            className="replay-button"
            onClick={onReplay}
            size="icon"
            variant="ghost"
          >
            <RotateCcw aria-hidden="true" size={16} />
          </Button>
        </div>
        <p aria-live="polite">
          {response.matchedBy === "fallback" ? (
            <>
              {response.language === "en" ? "Please call " : "कृपया "}
              <a href="tel:1930">1930</a>
              {response.language === "hi" ? " पर कॉल करें।" : "."}
            </>
          ) : (
            response.answer
          )}
        </p>
        {response.topicId && (
          <small className="match-info">
            {uiLanguage === "hi"
              ? response.matchedBy === "llm"
                ? "विषय के आधार पर मिला"
                : "ऑफ़लाइन मिला"
              : response.matchedBy === "llm"
                ? "Matched by topic"
                : "Matched offline"}
          </small>
        )}
      </div>
    </article>
  );
}
