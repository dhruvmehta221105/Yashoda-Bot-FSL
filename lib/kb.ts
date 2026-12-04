export type TopicId =
  | "otp"
  | "phishing-link"
  | "fake-call"
  | "upi-qr"
  | "strong-password";

export type AppLanguage = "hi" | "en";

export interface KnowledgeEntry {
  id: TopicId;
  en: { question: string; answer: string };
  hi: { question: string; answer: string };
  keywords: string[];
}

export const KNOWLEDGE_BASE: readonly KnowledgeEntry[] = [
  {
    id: "otp",
    en: {
      question: "Should I share my OTP?",
      answer:
        "No. Never share your OTP with anyone, even if they say they are from your bank. Banks never ask for it.",
    },
    hi: {
      question: "क्या मुझे अपना OTP साझा करना चाहिए?",
      answer:
        "नहीं। अपना OTP किसी के साथ साझा न करें, भले ही कोई खुद को बैंक का कर्मचारी बताए। बैंक कभी OTP नहीं मांगता।",
    },
    keywords: [
      "share my otp",
      "otp share",
      "tell anyone my otp",
      "otp kisi ko",
      "otp share kar du",
      "ओटीपी साझा",
      "otp किसी को बताऊं",
      "otp मांग",
      "otp maang",
      "otp dena",
    ],
  },
  {
    id: "phishing-link",
    en: {
      question: "What should I do if I get a suspicious link?",
      answer:
        "Don't click it and don't enter any details. Delete the message, and report it if it pretends to be your bank or a government office.",
    },
    hi: {
      question: "अगर मुझे कोई संदिग्ध लिंक मिले तो क्या करूं?",
      answer:
        "उस पर क्लिक न करें और कोई जानकारी न भरें। संदेश डिलीट कर दें, और अगर वह बैंक या सरकारी विभाग बनकर आया हो तो उसकी रिपोर्ट करें।",
    },
    keywords: [
      "suspicious link",
      "click link",
      "link pe click",
      "unknown link",
      "link kholun",
      "लिंक पर क्लिक",
      "संदिग्ध लिंक",
      "लिंक खोलूं",
      "message link",
      "fake link",
    ],
  },
  {
    id: "fake-call",
    en: {
      question:
        "Someone called saying they are from my bank and need my KYC or card details. What do I do?",
      answer:
        "Hang up. Banks never ask for card details, PIN or OTP over a call. If you are unsure, call the number printed on your bank card yourself. If you already lost money, call 1930 immediately.",
    },
    hi: {
      question: "बैंक से KYC या कार्ड की जानकारी मांगने वाली कॉल आए तो क्या करूं?",
      answer:
        "कॉल काट दें। बैंक फोन पर कार्ड की जानकारी, PIN या OTP कभी नहीं मांगता। शक हो तो अपने कार्ड पर छपे नंबर पर खुद कॉल करें। अगर पैसे कट चुके हैं तो तुरंत 1930 पर कॉल करें।",
    },
    keywords: [
      "bank call",
      "bank se call aaya",
      "kyc details",
      "card details call",
      "bank asking pin",
      "बैंक से कॉल",
      "केवाईसी कॉल",
      "bank asked for card details",
      "बैंक कर्मचारी फोन",
      "bank phone call",
    ],
  },
  {
    id: "upi-qr",
    en: {
      question:
        "Someone asked me to scan a QR code or approve a UPI request to receive money. Is it safe?",
      answer:
        "No, it is a scam. You never need to enter your UPI PIN or scan a QR code to receive money. If you already lost money, call 1930 immediately.",
    },
    hi: {
      question: "पैसे पाने के लिए QR स्कैन या UPI अनुरोध मंजूर करना सुरक्षित है?",
      answer:
        "नहीं, यह धोखा है। पैसे पाने के लिए UPI PIN डालने या QR स्कैन करने की ज़रूरत नहीं होती। अगर पैसे कट चुके हैं तो तुरंत 1930 पर कॉल करें।",
    },
    keywords: [
      "scan a qr code",
      "scan qr",
      "scan a qr code to receive money",
      "upi request to approve",
      "approve a upi request",
      "upi request to receive money",
      "qr scan",
      "upi pin to receive",
      "क्यूआर स्कैन",
      "qr स्कैन करना",
      "पैसे पाने qr",
      "यूपीआई अनुरोध",
      "upi paise receive",
    ],
  },
  {
    id: "strong-password",
    en: {
      question: "How do I make a strong password?",
      answer:
        "Use a long password of at least 12 characters mixing words, numbers and symbols, and never reuse it. Turn on two-step verification.",
    },
    hi: {
      question: "मजबूत पासवर्ड कैसे बनाएं?",
      answer:
        "कम से कम 12 अक्षरों का लंबा पासवर्ड रखें जिसमें शब्द, अंक और चिह्न हों, और उसे हर जगह दोबारा इस्तेमाल न करें। टू-स्टेप वेरिफिकेशन चालू रखें।",
    },
    keywords: [
      "strong password",
      "password secure",
      "password kaisa rakhe",
      "password kaise banaye",
      "password length",
      "मजबूत पासवर्ड",
      "पासवर्ड कैसा रखें",
      "पासवर्ड कैसे बनाएं",
      "password reuse",
      "secure password",
    ],
  },
] as const;

export const FALLBACK: Record<AppLanguage, string> = {
  en: "Please call 1930.",
  hi: "कृपया 1930 पर कॉल करें।",
};
