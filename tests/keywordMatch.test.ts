import { describe, expect, it } from "vitest";
import { matchByKeywords } from "../lib/keywordMatch";
import { detectLanguage } from "../lib/language";
import { FALLBACK } from "../lib/kb";

describe("offline keyword matching", () => {
  const examples = [
    ["Should I share my OTP?", "otp"],
    ["Can I tell anyone my OTP?", "otp"],
    ["otp share kar du kya", "otp"],
    ["क्या OTP किसी को बताऊं?", "otp"],
    ["What do I do with a suspicious link?", "phishing-link"],
    ["Should I click this unknown link?", "phishing-link"],
    ["link pe click karu kya", "phishing-link"],
    ["संदिग्ध लिंक खोलूं क्या", "phishing-link"],
    ["Bank called asking for my KYC details", "fake-call"],
    ["Someone from bank asked for card details", "fake-call"],
    ["bank se call aaya KYC maang rahe", "fake-call"],
    ["बैंक से कॉल आया कार्ड की जानकारी मांगी", "fake-call"],
    ["Should I scan a QR code to receive money?", "upi-qr"],
    [
      "Someone asked me to scan a QR code or approve a UPI request to receive money. Is it safe?",
      "upi-qr",
    ],
    ["Someone sent a UPI request to approve", "upi-qr"],
    ["paise receive karne ke liye qr scan karu", "upi-qr"],
    ["पैसे पाने के लिए QR स्कैन करना है", "upi-qr"],
    ["How do I make a strong password?", "strong-password"],
    ["How long should my secure password be?", "strong-password"],
    ["password kaisa rakhe", "strong-password"],
    ["मजबूत पासवर्ड कैसे बनाएं", "strong-password"],
  ] as const;

  it.each(examples)("matches %s to %s", (text, topicId) => {
    expect(matchByKeywords(text)?.topicId).toBe(topicId);
  });

  it.each([
    "What's the weather today?",
    "Who won the match?",
    "Tell me a joke",
    "How do I bake a cake?",
    "What time is it?",
    "Who is the prime minister?",
  ])("does not match unsupported question %s", (text) => {
    expect(matchByKeywords(text)).toBeNull();
    expect(FALLBACK.en).toBe("Please call 1930.");
  });

  it("detects Devanagari Hindi and Latin-script Hinglish", () => {
    expect(detectLanguage("मेरा पासवर्ड कैसा होना चाहिए")).toBe("hi");
    expect(detectLanguage("password kaisa rakhe")).toBe("hi");
    expect(detectLanguage("otp share kar du")).toBe("hi");
    expect(detectLanguage("What is a strong password?")).toBe("en");
  });
});
