"use client";

import { Mic, MicOff } from "lucide-react";
import { Button } from "./ui/button";

interface MicButtonProps {
  listening: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function MicButton({ listening, disabled = false, onClick }: MicButtonProps) {
  return (
    <div className={`mic-wrap ${listening ? "is-listening" : ""}`}>
      <Button
        aria-label={listening ? "Stop listening" : "Start speaking"}
        aria-pressed={listening}
        className="mic-button"
        disabled={disabled}
        onClick={onClick}
        size="icon"
      >
        {listening ? <MicOff aria-hidden="true" size={25} /> : <Mic aria-hidden="true" size={25} />}
      </Button>
    </div>
  );
}
