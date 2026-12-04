import { describe, expect, it } from "vitest";
import { KNOWLEDGE_BASE } from "../lib/kb";
import {
  createFallbackRound,
  createInitialFallbackRound,
  isCorrectAnswer,
  SCENARIOS,
  shuffleScenarios,
} from "../lib/scenarios";

describe("Spot the scam scenarios", () => {
  it("scores Scam and Safe choices against the scenario answer", () => {
    expect(isCorrectAnswer(true, "scam")).toBe(true);
    expect(isCorrectAnswer(true, "safe")).toBe(false);
    expect(isCorrectAnswer(false, "safe")).toBe(true);
    expect(isCorrectAnswer(false, "scam")).toBe(false);
  });

  it("shuffles without losing or duplicating any scenario", () => {
    const round = createInitialFallbackRound();
    const shuffled = shuffleScenarios(round, () => 0);
    expect(shuffled).toHaveLength(5);
    expect(shuffled.map(({ id }) => id).sort()).toEqual(
      round.map(({ id }) => id).sort(),
    );
    expect(shuffled.map(({ id }) => id)).not.toEqual(round.map(({ id }) => id));
  });

  it("provides several scenarios while covering every knowledge-base topic", () => {
    expect(SCENARIOS.length).toBeGreaterThan(5);
    expect(
      SCENARIOS.every((scenario) =>
        KNOWLEDGE_BASE.some(({ id }) => id === scenario.topicId),
      ),
    ).toBe(true);
    expect(new Set(SCENARIOS.map(({ topicId }) => topicId))).toEqual(
      new Set(KNOWLEDGE_BASE.map(({ id }) => id)),
    );
  });

  it("selects one scenario per topic for every fallback round", () => {
    const firstRound = createFallbackRound(() => 0);
    const nextRound = createFallbackRound(() => 0.99);
    for (const round of [firstRound, nextRound]) {
      expect(round).toHaveLength(5);
      expect(round.map(({ topicId }) => topicId).sort()).toEqual(
        KNOWLEDGE_BASE.map(({ id }) => id).sort(),
      );
    }
    expect(firstRound.map(({ id }) => id)).not.toEqual(nextRound.map(({ id }) => id));
  });

  it("includes both scam and safe situations", () => {
    expect(SCENARIOS.some(({ isScam }) => isScam)).toBe(true);
    expect(SCENARIOS.some(({ isScam }) => !isScam)).toBe(true);
  });

  it("provides scenario text in English and Hindi", () => {
    for (const scenario of SCENARIOS) {
      expect(scenario.en.text.trim()).not.toBe("");
      expect(scenario.hi.text.trim()).not.toBe("");
    }
  });
});
