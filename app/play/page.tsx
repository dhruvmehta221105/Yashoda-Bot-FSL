import type { Metadata } from "next";
import { SpotTheScamGame } from "@/components/game/SpotTheScamGame";

export const metadata: Metadata = {
  title: "Spot the scam | YASHODA",
  description: "Practice spotting common cyber-safety scams with YASHODA.",
};

export default function PlayPage() {
  return <SpotTheScamGame />;
}
