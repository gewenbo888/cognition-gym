import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk, Spectral } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { LangProvider } from "@/i18n/LangProvider";
import { CognitiveStateProvider } from "@/state/CognitiveStateProvider";

const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });
const serif = Spectral({ variable: "--font-serif", subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://cognition-gym.psyverse.fun"),
  title: "Cognition Gym | 思维健身房",
  description:
    "A training system for human thinking. Diagnose, train, and improve reasoning across logic, memory, attention, abstraction, probability, and bias awareness. 一套用于训练人类思维的系统：诊断推理弱点、训练逻辑、抽象、记忆、注意力、概率与偏见识别。",
  keywords: [
    "cognition", "reasoning training", "critical thinking", "rationality",
    "Bayesian thinking", "cognitive bias", "psychometrics",
    "思维训练", "理性思考", "认知偏见", "贝叶斯推理"
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: {
    canonical: "/",
    languages: { en: "/", "zh-CN": "/", "x-default": "/" },
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Cognition Gym · 思维健身房" }],
    title: "Cognition Gym — A training system for human thinking",
    description: "Diagnose, train, and improve human reasoning. Logic, abstraction, memory, attention, probability, bias.",
    url: "https://cognition-gym.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: "Cognition Gym",
    description: "A training system for human thinking, reasoning, and intelligence.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#07080b" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Script src="https://analytics-dashboard-two-blue.vercel.app/tracker.js" strategy="afterInteractive" />
        <LangProvider>
          <CognitiveStateProvider>{children}</CognitiveStateProvider>
        </LangProvider>
      </body>
    </html>
  );
}
