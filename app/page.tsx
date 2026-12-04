import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KNOWLEDGE_BASE } from "@/lib/kb";
import RotatingText from "@/components/RotatingText";

const eyebrowPhrases = [
  "WITHOUT THE GUESSWORK",
  "IN YOUR LANGUAGE",
  "WITH A TRUSTED VOICE",
  "FOR EVERYDAY RISKS",
];
const otpGuidance = KNOWLEDGE_BASE.find((entry) => entry.id === "otp");
const productBenefits = [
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
          <a className="home-nav-link" href="#approach">
            How it works
          </a>
          <a className="home-nav-link" href="#topics">
            Topics
          </a>
          <Link className="home-nav-cta" href="/assistant">
            Ask YASHODA <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </nav>
      </header>

      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <p className="home-eyebrow">
            <span className="home-eyebrow-static">DIGITAL SAFETY,</span>
            <RotatingText
              rotationInterval={3000}
              staggerDuration={12}
              texts={eyebrowPhrases}
            />
          </p>
          <h1 id="home-title">
            A safer next step
            <br />
            <span className="home-hero-accent">starts with a question.</span>
          </h1>
          <p className="home-intro">
            Clear, practical cyber-safety guidance for the messages, calls, and
            payment requests that make you pause. Speak or type in English or Hindi.
          </p>
          <div className="home-actions">
            <Link className="home-primary-button" href="/assistant">
              Ask YASHODA <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <a className="home-secondary-link" href="#approach">
              See how it works
            </a>
          </div>
          <div className="home-capabilities" aria-label="Available in Hindi and English">
            <span>English</span>
            <span>हिंदी</span>
            <span>Voice and text</span>
          </div>
        </div>

        <aside className="home-answer-preview" aria-label="Example YASHODA answer">
          <div className="preview-heading">
            <span>EXAMPLE</span>
            <span>OTP SAFETY</span>
          </div>
          <p className="preview-question-label">A question you can ask</p>
          <h2>“Should I share my OTP?”</h2>
          <div className="preview-rule" />
          <p className="preview-answer-label">YASHODA&apos;S GUIDANCE</p>
          <p className="preview-answer">{otpGuidance?.en.answer}</p>
          <p className="preview-source">
            Fixed guidance from the cyber-safety knowledge base
          </p>
        </aside>
      </section>

      <section className="home-benefits" id="approach" aria-labelledby="benefits-title">
        <div className="home-section-heading">
          <p className="home-eyebrow">A MORE TRUSTWORTHY WAY TO ASK</p>
          <h2 id="benefits-title">Designed for clarity, not complexity.</h2>
          <p>
            Focused guidance that helps you understand a risk before you act.
          </p>
        </div>
        <div className="home-benefit-grid">
          {productBenefits.map(({ title, description }, index) => (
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
          <p className="home-eyebrow">PRACTICAL HELP FOR COMMON RISKS</p>
          <h2 id="topics-title">Start with the question on your mind.</h2>
        </div>
        <ul className="home-topic-list">
          {KNOWLEDGE_BASE.map((entry) => (
            <li key={entry.id}>{entry.en.question}</li>
          ))}
        </ul>
      </section>

      <section className="home-callout" aria-label="Open the YASHODA assistant">
        <div>
          <p className="home-eyebrow">WHEN SOMETHING DOESN&apos;T FEEL RIGHT</p>
          <h2>Pause. Ask. Then decide.</h2>
          <p>Get a clear answer before you share, click, scan, or pay.</p>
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
