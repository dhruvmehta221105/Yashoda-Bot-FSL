interface GameShieldProps {
  score: number;
  label: string;
}

export function GameShield({ score, label }: GameShieldProps) {
  return (
    <div
      aria-label={label}
      aria-valuemax={5}
      aria-valuemin={0}
      aria-valuenow={score}
      className="game-shield"
      role="progressbar"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          aria-hidden="true"
          className="game-shield-segment"
          data-filled={index < score}
          key={index}
        />
      ))}
    </div>
  );
}
