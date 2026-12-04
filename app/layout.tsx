import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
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
