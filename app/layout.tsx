import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

export const metadata: Metadata = {
  title: "YASHODA | Digital Safety Assistant",
  description:
    "Get practical cyber-safety guidance in English or Hindi with the YASHODA assistant.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
