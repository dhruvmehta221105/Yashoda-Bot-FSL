"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { KNOWLEDGE_BASE, type AppLanguage } from "@/lib/kb";
import RotatingText from "@/components/RotatingText";
import { SpotTheScamGame } from "@/components/game/SpotTheScamGame";

const otpGuidance = KNOWLEDGE_BASE.find((entry) => entry.id === "otp");
const HOME_COPY = {
  en: {
    navHow: "How it works",
    navTopics: "Topics",
    navPlay: "Play",
    navAsk: "Ask YASHODA",
    navLabel: "Main navigation",
    homeLabel: "YASHODA home",
    capabilitiesLabel: "Available in English and Hindi, with voice and text",
    eyebrowStatic: "DIGITAL SAFETY,",
    rotatingPhrases: [
      "WITHOUT THE GUESSWORK",
      "IN YOUR LANGUAGE",
      "WITH A TRUSTED VOICE",
      "FOR EVERYDAY RISKS",
    ],
    heroTitle: "A safer next step",
    heroAccent: "starts with a question.",
    heroIntro:
      "Clear, practical cyber-safety guidance for the messages, calls, and payment requests that make you pause. Speak or type in English or Hindi.",
    askButton: "Ask YASHODA",
    howButton: "See how it works",
    capabilities: ["English", "हिंदी", "Voice and text"],
    previewLabel: "EXAMPLE",
    previewTopic: "OTP SAFETY",
    previewQuestion: "A question you can ask",
    previewAnswer: "YASHODA'S GUIDANCE",
    previewSource: "Fixed guidance from the cyber-safety knowledge base",
    gameKicker: "SCAM SPOTTER · LEVEL 01",
    gameTitle: "Spot the red flag. Save the shield.",
    gameIntro:
      "Five real-life moments. One sharp instinct. Build a streak and see how much of your shield you can power up.",
    gameScenarios: "5 real-life scenarios",
    gameLanguages: "English · हिंदी",
    gameBadge: "POWER-UP: +1",
    benefitsEyebrow: "A MORE TRUSTWORTHY WAY TO ASK",
    benefitsTitle: "Designed for clarity, not complexity.",
    benefitsIntro: "Focused guidance that helps you understand a risk before you act.",
    benefits: [
      {
        title: "Fixed, reviewed guidance",
        description:
          "Answers are selected from a focused cyber-safety knowledge base, not generated on the fly.",
      },
      {
        title: "English and Hindi",
        description:
          "Ask in the language that feels natural. Read the answer and hear it spoken aloud.",
      },
      {
        title: "Built for everyday decisions",
        description:
          "Get practical help with OTPs, suspicious links, bank calls, UPI requests, and passwords.",
      },
    ],
    topicsEyebrow: "PRACTICAL HELP FOR COMMON RISKS",
    topicsTitle: "Start with the question on your mind.",
    calloutEyebrow: "WHEN SOMETHING DOESN'T FEEL RIGHT",
    calloutTitle: "Pause. Ask. Then decide.",
    calloutIntro: "Get a clear answer before you share, click, scan, or pay.",
    calloutButton: "Open the assistant",
    footerStart: "For cyber fraud in India, call ",
    footerMiddle: " or visit ",
  },
  hi: {
    navHow: "कैसे काम करता है",
    navTopics: "विषय",
    navPlay: "खेलें",
    navAsk: "यशोदा से पूछें",
    navLabel: "मुख्य नेविगेशन",
    homeLabel: "यशोदा होम",
    capabilitiesLabel: "हिंदी और अंग्रेज़ी में आवाज़ या लिखकर पूछें",
    eyebrowStatic: "डिजिटल सुरक्षा,",
    rotatingPhrases: [
      "बिना उलझन के",
      "आपकी अपनी भाषा में",
      "भरोसेमंद सलाह के साथ",
      "रोज़मर्रा के जोखिमों के लिए",
    ],
    heroTitle: "सुरक्षा की ओर अगला कदम",
    heroAccent: "एक सवाल से शुरू होता है।",
    heroIntro:
      "ऑनलाइन संदेशों, कॉल और भुगतान अनुरोधों के लिए आसान और काम की साइबर-सुरक्षा सलाह पाएं। हिंदी या अंग्रेज़ी में बोलें या लिखें।",
    askButton: "यशोदा से पूछें",
    howButton: "जानें, यह कैसे काम करता है",
    capabilities: ["हिंदी", "English", "आवाज़ और लिखकर"],
    previewLabel: "उदाहरण",
    previewTopic: "OTP सुरक्षा",
    previewQuestion: "एक सवाल जो आप पूछ सकते हैं",
    previewAnswer: "यशोदा की सलाह",
    previewSource: "साइबर-सुरक्षा ज्ञानकोश से तय सलाह",
    gameKicker: "धोखाधड़ी पहचानें · स्तर 01",
    gameTitle: "खतरे का संकेत पहचानें। अपना शील्ड बचाएं।",
    gameIntro:
      "ज़िंदगी से जुड़ी पाँच स्थितियां। बस अपनी समझ पर भरोसा करें। लगातार सही जवाब देकर अपना शील्ड भरें।",
    gameScenarios: "5 असली स्थितियां",
    gameLanguages: "हिंदी · English",
    gameBadge: "पावर-अप: +1",
    benefitsEyebrow: "सवाल पूछने का भरोसेमंद तरीका",
    benefitsTitle: "बात साफ़, बिना उलझन के।",
    benefitsIntro: "किसी कदम से पहले जोखिम समझने में मददगार सलाह।",
    benefits: [
      {
        title: "समीक्षित और तय सलाह",
        description:
          "जवाब साइबर-सुरक्षा के चुने हुए ज्ञानकोश से आते हैं, मौके पर बनाए नहीं जाते।",
      },
      {
        title: "हिंदी और अंग्रेज़ी",
        description:
          "अपनी सहज भाषा में पूछें। जवाब पढ़ें या उसे बोलकर सुनें।",
      },
      {
        title: "रोज़मर्रा के फैसलों के लिए",
        description:
          "OTP, संदिग्ध लिंक, बैंक कॉल, UPI अनुरोध और पासवर्ड पर काम की सलाह पाएं।",
      },
    ],
    topicsEyebrow: "आम ऑनलाइन जोखिमों पर मदद",
    topicsTitle: "मन में जो सवाल है, वहीं से शुरू करें।",
    calloutEyebrow: "जब कुछ ठीक न लगे",
    calloutTitle: "रुकें। पूछें। फिर फैसला करें।",
    calloutIntro: "कुछ साझा, क्लिक, स्कैन या भुगतान करने से पहले सही सलाह पाएं।",
    calloutButton: "सहायक खोलें",
    footerStart: "भारत में साइबर धोखाधड़ी के लिए ",
    footerMiddle: " पर कॉल करें या ",
  },
} as const;

export default function HomePage() {
  const [language, setLanguage] = useState<AppLanguage>("en");
  const [gameLanguage, setGameLanguage] = useState<AppLanguage>("en");
  const copy = HOME_COPY[language];

  const changePageLanguage = (selectedLanguage: AppLanguage) => {
    setLanguage(selectedLanguage);
    setGameLanguage(selectedLanguage);
  };

  useEffect(() => {
    document.title =
      language === "hi"
        ? "यशोदा | डिजिटल सुरक्षा सहायक"
        : "YASHODA | Digital Safety Assistant";
  }, [language]);

  return (
    <main className="home-page" lang={language}>
      <header className="home-header">
        <Link className="home-brand" href="/" aria-label={copy.homeLabel}>
          <Image
            alt={
              language === "hi"
                ? "यशोदा एआई — महिलाओं के लिए एआई सशक्तिकरण"
                : "YASHODA AI — Women's path to AI empowerment"
            }
            className="home-logo"
            height={233}
            priority
            src="/yashoda-ai-logo.png"
            width={860}
          />
        </Link>
        <nav className="home-nav" aria-label={copy.navLabel}>
          <a className="home-nav-link" href="#approach">
            {copy.navHow}
          </a>
          <a className="home-nav-link" href="#topics">
            {copy.navTopics}
          </a>
          <a className="home-nav-link" href="#spot-the-scam">
            {copy.navPlay}
          </a>
          <LanguageToggle language={language} onChange={changePageLanguage} />
          <Link className="home-nav-cta" href="/assistant">
            {copy.navAsk} <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </nav>
      </header>

      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <p className="home-eyebrow">
            <span className="home-eyebrow-static">{copy.eyebrowStatic}</span>
            <RotatingText
              rotationInterval={3000}
              staggerDuration={12}
              texts={copy.rotatingPhrases}
            />
          </p>
          <h1 id="home-title">
            {copy.heroTitle}
            <br />
            <span className="home-hero-accent">{copy.heroAccent}</span>
          </h1>
          <p className="home-intro">{copy.heroIntro}</p>
          <div className="home-actions">
            <Link className="home-primary-button" href="/assistant">
              {copy.askButton} <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <a className="home-secondary-link" href="#approach">
              {copy.howButton}
            </a>
          </div>
          <div className="home-capabilities" aria-label={copy.capabilitiesLabel}>
            {copy.capabilities.map((capability) => (
              <span key={capability}>{capability}</span>
            ))}
          </div>
        </div>

        <aside className="home-answer-preview" aria-label={copy.previewAnswer}>
          <div className="preview-heading">
            <span>{copy.previewLabel}</span>
            <span>{copy.previewTopic}</span>
          </div>
          <p className="preview-question-label">{copy.previewQuestion}</p>
          <h2>“{otpGuidance?.[language].question}”</h2>
          <div className="preview-rule" />
          <p className="preview-answer-label">{copy.previewAnswer}</p>
          <p className="preview-answer">{otpGuidance?.[language].answer}</p>
          <p className="preview-source">{copy.previewSource}</p>
        </aside>
      </section>

      <section
        className="home-game"
        id="spot-the-scam"
        aria-labelledby="home-game-title"
      >
        <div className="home-game-promo">
          <div className="home-game-copy">
            <p className="home-game-kicker">
              <Sparkles aria-hidden="true" size={16} />
              {copy.gameKicker}
            </p>
            <h2 id="home-game-title">{copy.gameTitle}</h2>
            <p>{copy.gameIntro}</p>
            <div className="home-game-perks">
              <span>
                <ShieldCheck aria-hidden="true" size={18} />
                {copy.gameScenarios}
              </span>
              <span>{copy.gameLanguages}</span>
            </div>
            <div aria-hidden="true" className="home-game-decoration">
              <div className="home-game-mini-shield">
                {Array.from({ length: 5 }, (_, index) => (
                  <span key={index} />
                ))}
              </div>
              <span className="home-game-float-badge">{copy.gameBadge}</span>
            </div>
          </div>
          <div className="home-game-frame">
            <SpotTheScamGame
              embedded
              language={gameLanguage}
              onLanguageChange={setGameLanguage}
            />
          </div>
        </div>
      </section>

      <section className="home-benefits" id="approach" aria-labelledby="benefits-title">
        <div className="home-section-heading">
          <p className="home-eyebrow">{copy.benefitsEyebrow}</p>
          <h2 id="benefits-title">{copy.benefitsTitle}</h2>
          <p>{copy.benefitsIntro}</p>
        </div>
        <div className="home-benefit-grid">
          {copy.benefits.map(({ title, description }, index) => (
            <article className="home-benefit-card" key={title}>
              <span className="home-benefit-number">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-topics" id="topics" aria-labelledby="topics-title">
        <div>
          <p className="home-eyebrow">{copy.topicsEyebrow}</p>
          <h2 id="topics-title">{copy.topicsTitle}</h2>
        </div>
        <ul className="home-topic-list">
          {KNOWLEDGE_BASE.map((entry) => (
            <li key={entry.id}>{entry[language].question}</li>
          ))}
        </ul>
      </section>

      <section className="home-callout" aria-label={copy.calloutButton}>
        <div>
          <p className="home-eyebrow">{copy.calloutEyebrow}</p>
          <h2>{copy.calloutTitle}</h2>
          <p>{copy.calloutIntro}</p>
        </div>
        <Link className="home-primary-button" href="/assistant">
          {copy.calloutButton} <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </section>

      <footer className="home-footer">
        <Link className="home-brand" href="/" aria-label={copy.homeLabel}>
          <Image
            alt={
              language === "hi"
                ? "यशोदा एआई — महिलाओं के लिए एआई सशक्तिकरण"
                : "YASHODA AI — Women's path to AI empowerment"
            }
            className="home-logo home-footer-logo"
            height={233}
            src="/yashoda-ai-logo.png"
            width={860}
          />
        </Link>
        <p>
          {copy.footerStart}
          <a href="tel:1930">1930</a>
          {copy.footerMiddle}
          <a href="https://cybercrime.gov.in" rel="noreferrer" target="_blank">
            cybercrime.gov.in
          </a>
          .
        </p>
      </footer>
    </main>
  );
}
