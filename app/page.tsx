import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpenCheck, Languages, Mic2 } from "lucide-react";

const highlights = [
  {
    icon: BookOpenCheck,
    title: "Advice you can trust",
    description: "Clear answers selected from a carefully defined cyber-safety guide.",
  },
  {
    icon: Languages,
    title: "Made for your language",
    description: "Ask in English, Hindi, or everyday Hinglish.",
  },
  {
    icon: Mic2,
    title: "Speak or type",
    description: "Choose the way that feels easiest. Your question stays in control.",
  },
];

export default function HomePage() {
  return (
    <main className="home-page">
      <header className="home-header">
        <Link className="home-brand" href="/" aria-label="YASHODA home">
          <Image
            alt="YASHODA AI — Women's path to AI empowerment"
            className="home-logo"
            height={233}
            priority
            src="/yashoda-ai-logo.png"
            width={860}
          />
        </Link>
        <nav className="home-nav" aria-label="Main navigation">
          <a className="home-nav-link" href="#about">
            About
          </a>
          <Link className="home-nav-cta" href="/assistant">
            Try YASHODA Bot <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </nav>
      </header>

      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <p className="home-eyebrow">
            <span aria-hidden="true" />
            DIGITAL SAFETY, MADE SIMPLE
          </p>
          <h1 id="home-title">
            Feel safer online.
            <br />
            <span>Start with a question.</span>
          </h1>
          <p className="home-intro">
            A friendly cyber-safety assistant for everyday questions. Get clear,
            practical guidance in English or Hindi, by voice or text.
          </p>
          <div className="home-actions">
            <Link className="home-primary-button" href="/assistant">
              Try YASHODA Bot <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <a className="home-secondary-link" href="#about">
              Get to know YASHODA
            </a>
          </div>
          <p className="home-language-note">
            English <span aria-hidden="true">·</span> हिंदी{" "}
            <span aria-hidden="true">·</span> Voice and text
          </p>
        </div>

        <div className="home-visual" aria-hidden="true">
          <div className="home-visual-topline">
            <span className="home-visual-dot" />
            HERE WHEN YOU NEED A HAND
          </div>
          <div className="home-visual-card">
            <div className="home-chat-mark">Y</div>
            <p className="home-chat-label">YASHODA ASSISTANT</p>
            <p className="home-chat-question">Not sure about that message?</p>
            <p className="home-chat-answer">
              Ask first. Get a clear, safe answer in the language you prefer.
            </p>
            <div className="home-chat-footer">
              <span>English</span>
              <span>हिंदी</span>
              <span>Voice</span>
            </div>
          </div>
          <div className="home-visual-accent" />
          <span className="home-visual-spark home-spark-one" />
          <span className="home-visual-spark home-spark-two" />
        </div>
      </section>

      <section className="home-highlights" id="about" aria-labelledby="highlights-title">
        <div className="home-section-heading">
          <p className="home-eyebrow">
            <span aria-hidden="true" />
            SUPPORT THAT STARTS WITH LISTENING
          </p>
          <h2 id="highlights-title">A little more confidence, online.</h2>
          <p>Simple guidance for the digital moments that make you pause.</p>
        </div>
        <div className="home-highlight-grid">
          {highlights.map(({ icon: Icon, title, description }, index) => (
            <article
              className={`home-highlight-card${index === 1 ? " home-highlight-featured" : ""}`}
              key={title}
            >
              <span className="home-card-icon">
                <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-callout" aria-label="Start using YASHODA">
        <div>
          <p className="home-eyebrow">A QUESTION IS A GOOD PLACE TO START</p>
          <h2>Let&apos;s make your next click a confident one.</h2>
        </div>
        <Link className="home-primary-button" href="/assistant">
          Open the assistant <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </section>

      <footer className="home-footer">
        <Link className="home-brand" href="/" aria-label="YASHODA home">
          <Image
            alt="YASHODA AI — Women's path to AI empowerment"
            className="home-logo home-footer-logo"
            height={233}
            src="/yashoda-ai-logo.png"
            width={860}
          />
        </Link>
        <p>
          For cyber fraud in India, call <a href="tel:1930">1930</a> or visit{" "}
          <a href="https://cybercrime.gov.in" rel="noreferrer" target="_blank">
            cybercrime.gov.in
          </a>
          .
        </p>
      </footer>
    </main>
  );
}
