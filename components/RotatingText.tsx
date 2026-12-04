"use client";

import { useEffect, useState } from "react";

interface RotatingTextProps {
  texts: readonly string[];
  rotationInterval?: number;
  staggerDuration?: number;
}

export default function RotatingText({
  texts,
  rotationInterval = 2400,
  staggerDuration = 25,
}: RotatingTextProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeText = texts[activeIndex] ?? texts[0] ?? "";

  useEffect(() => {
    if (texts.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % texts.length);
    }, rotationInterval);

    return () => window.clearInterval(intervalId);
  }, [rotationInterval, texts.length]);

  if (texts.length === 0) {
    return null;
  }

  return (
    <span className="rotating-text-highlight" aria-label={activeText}>
      <span className="rotating-text-characters" aria-hidden="true" key={activeIndex}>
        {Array.from(activeText).map((character, index) => (
          <span
            className="rotating-text-character"
            key={`${activeIndex}-${index}`}
            style={{ animationDelay: `${(activeText.length - index - 1) * staggerDuration}ms` }}
          >
            {character === " " ? "\u00a0" : character}
          </span>
        ))}
      </span>
    </span>
  );
}
