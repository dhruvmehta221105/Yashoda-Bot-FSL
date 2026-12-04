"use client";

import type { AppLanguage } from "@/lib/kb";
import * as ToggleGroup from "@radix-ui/react-toggle-group";

interface LanguageToggleProps {
  language: AppLanguage;
  onChange: (language: AppLanguage) => void;
}

export function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  return (
    <ToggleGroup.Root
      className="language-toggle"
      type="single"
      value={language}
      onValueChange={(value) => {
        if (value === "en" || value === "hi") onChange(value);
      }}
      aria-label={language === "hi" ? "भाषा चुनें" : "Choose language"}
    >
      <ToggleGroup.Item className="language-option" value="en">
        English
      </ToggleGroup.Item>
      <ToggleGroup.Item className="language-option" value="hi">
        हिंदी
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  );
}
