"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Flame, ShieldCheck, Sparkles } from "lucide-react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { KNOWLEDGE_BASE, type AppLanguage } from "@/lib/kb";
import {
  createFallbackRound,
  createInitialFallbackRound,
  isCorrectAnswer,
  ROUND_SIZE,
  shuffleScenarios,
  type ScamChoice,
  type ScamScenario,
} from "@/lib/scenarios";
import { GameShield } from "./GameShield";

const BEST_SCORE_KEY = "yashoda-spot-the-scam-best-score";
let pendingScenarioRequest: Promise<ScenarioResponse> | null = null;

const COPY = {
  en: {
    eyebrow: "A QUICK SAFETY QUIZ",
    title: "Spot the scam",
    intro: "Read each situation and choose Scam or Safe.",
    scenario: (number: number) => `Scenario ${number} of 5`,
    challenge: "FIELD TEST",
    shield: (score: number) => `${score} of 5 protection points`,
    score: (score: number) => `Shield: ${score} / 5`,
    generating: "Deal the next hand…",
    fallback: "AI scenarios are unavailable. Playing from the local scenario deck.",
    streak: (count: number) => `${count} in a row!`,
    scam: "Scam",
    safe: "Safe",
    correct: "Correct!",
    incorrect: "Not quite.",
    guidance: "YASHODA's guidance",
    next: "Next scenario",
    seeScore: "See your score",
    fullyProtected: "Fully protected",
    resultScore: (score: number) => `Your score: ${score} / 5`,
    bestScore: (score: number) => `Best score: ${score} / 5`,
    playAgain: "Play again",
    backToAssistant: "Ask YASHODA",
    footerStart: "For cyber fraud, call ",
    footerMiddle: " or visit ",
    footerEnd: ".",
  },
  hi: {
    eyebrow: "साइबर-सुरक्षा की छोटी क्विज़",
    title: "धोखाधड़ी पहचानें",
    intro: "हर स्थिति पढ़ें और धोखा या सुरक्षित चुनें।",
    scenario: (number: number) => `स्थिति ${number} / 5`,
    challenge: "मैदानी चुनौती",
    shield: (score: number) => `5 में से ${score} सुरक्षा अंक`,
    score: (score: number) => `शील्ड: ${score} / 5`,
    generating: "अगले सवाल तैयार हो रहे हैं…",
    fallback: "एआई से नए सवाल नहीं बन पाए। स्थानीय सवालों के सेट से खेलें।",
    streak: (count: number) => `लगातार ${count} सही!`,
    scam: "धोखा",
    safe: "सुरक्षित",
    correct: "सही जवाब!",
    incorrect: "पूरी तरह सही नहीं।",
    guidance: "याशोदा की सलाह",
    next: "अगली स्थिति",
    seeScore: "अपना स्कोर देखें",
    fullyProtected: "आप पूरी तरह सुरक्षित हैं",
    resultScore: (score: number) => `आपका स्कोर: ${score} / 5`,
    bestScore: (score: number) => `सबसे अच्छा स्कोर: ${score} / 5`,
    playAgain: "फिर खेलें",
    backToAssistant: "याशोदा से पूछें",
    footerStart: "साइबर धोखाधड़ी के लिए ",
    footerMiddle: " पर कॉल करें या ",
    footerEnd: " पर जाएं।",
  },
} as const;

function getGuidance(scenario: ScamScenario, language: AppLanguage): string {
  const entry = KNOWLEDGE_BASE.find(({ id }) => id === scenario.topicId);
  if (!entry) throw new Error(`Missing knowledge-base topic: ${scenario.topicId}`);
  return entry[language].answer;
}

function readBestScore(): number {
  try {
    const savedScore = window.localStorage.getItem(BEST_SCORE_KEY);
    if (savedScore === null) return 0;
    const score = Number(savedScore);
    return Number.isInteger(score) && score >= 0 && score <= ROUND_SIZE
      ? score
      : 0;
  } catch {
    return 0;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isLocalizedScenario(value: unknown): value is { text: string } {
  return (
    isRecord(value) &&
    typeof value.text === "string" &&
    value.text.trim().length >= 12 &&
    value.text.length <= 280
  );
}

function isScenario(value: unknown): value is ScamScenario {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    KNOWLEDGE_BASE.some(({ id }) => id === value.topicId) &&
    isLocalizedScenario(value.en) &&
    isLocalizedScenario(value.hi) &&
    typeof value.isScam === "boolean"
  );
}

function isScenarioList(value: unknown): value is ScamScenario[] {
  if (!Array.isArray(value) || value.length !== ROUND_SIZE) return false;
  const scenarios = value.filter(isScenario);
  if (scenarios.length !== ROUND_SIZE) return false;
  const topics = new Set(scenarios.map(({ topicId }) => topicId));
  return (
    topics.size === ROUND_SIZE &&
    KNOWLEDGE_BASE.every(({ id }) => topics.has(id)) &&
    scenarios.some(({ isScam }) => isScam) &&
    scenarios.some(({ isScam }) => !isScam)
  );
}

interface ScenarioResponse {
  scenarios: ScamScenario[];
  source: "groq" | "local";
}

function isScenarioResponse(value: unknown): value is ScenarioResponse {
  return (
    isRecord(value) &&
    (value.source === "groq" || value.source === "local") &&
    isScenarioList(value.scenarios)
  );
}

function requestGeneratedScenarios(): Promise<ScenarioResponse> {
  if (pendingScenarioRequest) return pendingScenarioRequest;
  pendingScenarioRequest = fetch("/api/game/scenarios", { cache: "no-store" })
    .then(async (response) => {
      const payload: unknown = await response.json();
      if (!response.ok || !isScenarioResponse(payload)) {
        throw new Error("Generated game scenarios failed validation.");
      }
      return {
        scenarios: shuffleScenarios(payload.scenarios),
        source: payload.source,
      };
    })
    .finally(() => {
      pendingScenarioRequest = null;
    });
  return pendingScenarioRequest;
}

interface SpotTheScamGameProps {
  embedded?: boolean;
  language?: AppLanguage;
  onLanguageChange?: (language: AppLanguage) => void;
}

export function SpotTheScamGame({
  embedded = false,
  language: pageLanguage,
  onLanguageChange,
}: SpotTheScamGameProps) {
  const [localLanguage, setLocalLanguage] = useState<AppLanguage>("en");
  const [scenarios, setScenarios] = useState<ScamScenario[]>(
    createInitialFallbackRound,
  );
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [choice, setChoice] = useState<ScamChoice | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isLoadingScenarios, setIsLoadingScenarios] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const selectedLanguage = pageLanguage ?? localLanguage;
  const copy = COPY[selectedLanguage];
  const currentScenario = scenarios[scenarioIndex];

  const loadScenarios = useCallback(async () => {
    setIsLoadingScenarios(true);
    setIsComplete(false);
    setScenarioIndex(0);
    setChoice(null);
    setScore(0);
    setStreak(0);
    try {
      const round = await requestGeneratedScenarios();
      setScenarios(round.scenarios);
      setUsingFallback(round.source === "local");
    } catch {
      setScenarios(createFallbackRound());
      setUsingFallback(true);
    } finally {
      setIsLoadingScenarios(false);
    }
  }, []);

  useEffect(() => {
    setBestScore(readBestScore());
  }, []);

  useEffect(() => {
    void loadScenarios();
  }, [loadScenarios]);

  useEffect(() => {
    if (choice !== null && !isComplete) actionRef.current?.focus();
  }, [choice, isComplete]);

  useEffect(() => {
    if (isComplete) resultsHeadingRef.current?.focus();
  }, [isComplete]);

  const submitChoice = (nextChoice: ScamChoice) => {
    if (choice !== null) return;
    setChoice(nextChoice);
    if (isCorrectAnswer(currentScenario.isScam, nextChoice)) {
      setScore((previousScore) => previousScore + 1);
      setStreak((previousStreak) => previousStreak + 1);
    } else {
      setStreak(0);
    }
  };

  const advance = () => {
    if (scenarioIndex === scenarios.length - 1) {
      setIsComplete(true);
      const nextBestScore = Math.max(bestScore, score);
      setBestScore(nextBestScore);
      try {
        window.localStorage.setItem(BEST_SCORE_KEY, String(nextBestScore));
      } catch {
        // Best-score storage is optional.
      }
      return;
    }
    setScenarioIndex((index) => index + 1);
    setChoice(null);
  };

  const playAgain = () => {
    void loadScenarios();
  };

  const correct = choice !== null && isCorrectAnswer(currentScenario.isScam, choice);

  const Wrapper = embedded ? "div" : "main";
  return (
    <Wrapper className={embedded ? "game-embed" : "game-page"}>
      {!embedded && (
        <header className="game-header">
          <Link className="wordmark" href="/" aria-label="YASHODA home">
            <Image
              alt="YASHODA AI — Women's path to AI empowerment"
              className="assistant-logo"
              height={233}
              src="/yashoda-ai-logo.png"
              width={860}
            />
          </Link>
          <LanguageToggle
            language={selectedLanguage}
            onChange={(nextLanguage) => {
              if (onLanguageChange) onLanguageChange(nextLanguage);
              else setLocalLanguage(nextLanguage);
            }}
          />
        </header>
      )}

      <section
        className={`game-main${embedded ? " game-main-embedded" : ""}`}
        aria-labelledby="game-title"
      >
        <div className="game-intro">
          <div className="game-intro-topline">
            <p className="game-eyebrow">{copy.eyebrow}</p>
            {embedded && (
              <LanguageToggle
                language={selectedLanguage}
                onChange={(nextLanguage) => {
                  if (onLanguageChange) onLanguageChange(nextLanguage);
                  else setLocalLanguage(nextLanguage);
                }}
              />
            )}
          </div>
          {embedded ? (
            <h3 id="game-title">{copy.title}</h3>
          ) : (
            <h1 id="game-title">{copy.title}</h1>
          )}
          {!isComplete && <p>{copy.intro}</p>}
        </div>

        <GameShield score={score} label={copy.shield(score)} />
        {!isComplete && <p className="game-score">{copy.score(score)}</p>}
        {isLoadingScenarios && (
          <p aria-live="polite" className="game-loading" role="status">
            {copy.generating}
          </p>
        )}
        {streak > 0 && !isComplete && (
          <p aria-live="polite" className="game-streak">
            <Flame aria-hidden="true" size={17} />
            {copy.streak(streak)}
          </p>
        )}

        {!isComplete ? (
          <article className="game-card" aria-label={copy.scenario(scenarioIndex + 1)}>
            <div className="game-card-topline">
              <p className="game-scenario-count">{copy.scenario(scenarioIndex + 1)}</p>
              <span className="game-card-mode">{copy.challenge}</span>
            </div>
            <p className="game-scenario-text">
              {currentScenario[selectedLanguage].text}
            </p>

            {choice === null && !isLoadingScenarios ? (
              <div className="game-choices" aria-label={copy.intro}>
                <button
                  className="game-choice game-choice-scam"
                  onClick={() => submitChoice("scam")}
                  type="button"
                >
                  {copy.scam}
                </button>
                <button
                  className="game-choice game-choice-safe"
                  onClick={() => submitChoice("safe")}
                  type="button"
                >
                  {copy.safe}
                </button>
              </div>
            ) : choice !== null ? (
              <>
                <div aria-live="polite" className="game-feedback" role="status">
                  {correct && (
                    <Sparkles
                      aria-hidden="true"
                      className="game-feedback-sparkle"
                      size={22}
                    />
                  )}
                  <p className={correct ? "game-result-correct" : "game-result-incorrect"}>
                    {correct ? copy.correct : copy.incorrect}
                  </p>
                  <p className="game-guidance-label">{copy.guidance}</p>
                  <p>{getGuidance(currentScenario, selectedLanguage)}</p>
                </div>
                <button
                  className="game-next-button"
                  onClick={advance}
                  ref={actionRef}
                  type="button"
                >
                  {scenarioIndex === scenarios.length - 1 ? copy.seeScore : copy.next}
                </button>
              </>
            ) : null}
            {usingFallback && !isLoadingScenarios && (
              <p className="game-fallback-note" role="status">
                {copy.fallback}
              </p>
            )}
          </article>
        ) : (
          <section aria-live="polite" className="game-results" role="status">
            {score === ROUND_SIZE ? (
              <>
                <div aria-hidden="true" className="game-complete-icon">
                  <ShieldCheck size={44} strokeWidth={2.2} />
                  <Sparkles size={20} />
                </div>
                <h2 ref={resultsHeadingRef} tabIndex={-1}>
                  {copy.fullyProtected}
                </h2>
                <p>{copy.resultScore(score)}</p>
                <Link className="game-next-button" href="/assistant">
                  {copy.backToAssistant}
                </Link>
              </>
            ) : (
              <>
                <h2 ref={resultsHeadingRef} tabIndex={-1}>
                  {copy.resultScore(score)}
                </h2>
                {bestScore > 0 && <p>{copy.bestScore(bestScore)}</p>}
                <button
                  className="game-next-button"
                  disabled={isLoadingScenarios}
                  onClick={playAgain}
                  type="button"
                >
                  {isLoadingScenarios ? copy.generating : copy.playAgain}
                </button>
              </>
            )}
            <footer className="game-footer">
              {copy.footerStart}
              <a href="tel:1930">1930</a>
              {copy.footerMiddle}
              <a href="https://cybercrime.gov.in" rel="noreferrer" target="_blank">
                cybercrime.gov.in
              </a>
              {copy.footerEnd}
            </footer>
          </section>
        )}
      </section>
    </Wrapper>
  );
}
