import { KNOWLEDGE_BASE, type TopicId } from "./kb";

export interface ScamScenario {
  id: string;
  topicId: TopicId;
  en: { text: string };
  hi: { text: string };
  isScam: boolean;
}

export type ScamChoice = "scam" | "safe";

export const ROUND_SIZE = 5;

export const SCENARIOS: readonly ScamScenario[] = [
  {
    id: "otp-bank-call",
    topicId: "otp",
    en: {
      text: "An unexpected caller claiming to be from your bank asks you to read out an OTP to stop a payment.",
    },
    hi: {
      text: "बैंक का कर्मचारी बताकर एक अनजान व्यक्ति भुगतान रोकने के लिए आपसे OTP बताने को कहता है।",
    },
    isScam: true,
  },
  {
    id: "phishing-parcel",
    topicId: "phishing-link",
    en: {
      text: "A text says your parcel is held and asks you to open an unfamiliar link and enter your card details.",
    },
    hi: {
      text: "एक संदेश कहता है कि आपका पार्सल रुका हुआ है और उसे छुड़ाने के लिए अनजान लिंक पर कार्ड की जानकारी भरने को कहता है।",
    },
    isScam: true,
  },
  {
    id: "fake-call-screen-share",
    topicId: "fake-call",
    en: {
      text: "A caller claiming to be police says your bank account is at risk and asks you to install a screen-sharing app.",
    },
    hi: {
      text: "पुलिस बताकर एक कॉल करने वाला कहता है कि आपका बैंक खाता खतरे में है और स्क्रीन शेयर करने वाला ऐप इंस्टॉल करने को कहता है।",
    },
    isScam: true,
  },
  {
    id: "upi-qr-payment",
    topicId: "upi-qr",
    en: {
      text: "A buyer says you must scan a QR code and enter your UPI PIN to receive their payment.",
    },
    hi: {
      text: "एक खरीदार कहता है कि उसका भुगतान पाने के लिए आपको QR कोड स्कैन करके UPI PIN डालना होगा।",
    },
    isScam: true,
  },
  {
    id: "strong-unique-password",
    topicId: "strong-password",
    en: {
      text: "You use a long, unique password for your account and have turned on two-step verification.",
    },
    hi: {
      text: "आप अपने खाते के लिए लंबा और अलग पासवर्ड इस्तेमाल करते हैं और टू-स्टेप वेरिफिकेशन चालू रखते हैं।",
    },
    isScam: false,
  },
  {
    id: "otp-own-login",
    topicId: "otp",
    en: {
      text: "You request a login OTP yourself and enter it in the official app without telling anyone.",
    },
    hi: {
      text: "आप खुद लॉगिन के लिए OTP मंगाते हैं और उसे किसी को बताए बिना आधिकारिक ऐप में डालते हैं।",
    },
    isScam: false,
  },
  {
    id: "phishing-official-app",
    topicId: "phishing-link",
    en: {
      text: "A message urges you to click a bank link, but you ignore it and check your account in the official app.",
    },
    hi: {
      text: "एक संदेश बैंक का लिंक खोलने को कहता है, लेकिन आप उसे छोड़कर आधिकारिक ऐप में अपना खाता देखते हैं।",
    },
    isScam: true,
  },
  {
    id: "fake-call-hang-up",
    topicId: "fake-call",
    en: {
      text: "After a missed call about your account, you contact your bank using the number printed on your card.",
    },
    hi: {
      text: "खाते के बारे में एक मिस्ड कॉल आने पर आप बैंक कार्ड पर दिए नंबर से खुद बैंक से संपर्क करते हैं।",
    },
    isScam: false,
  },
  {
    id: "upi-refund-request",
    topicId: "upi-qr",
    en: {
      text: "Someone says you must approve a UPI collect request and enter your PIN to receive a refund.",
    },
    hi: {
      text: "कोई कहता है कि रिफंड पाने के लिए UPI कलेक्ट अनुरोध मंजूर करके PIN डालना होगा।",
    },
    isScam: true,
  },
  {
    id: "password-manager",
    topicId: "strong-password",
    en: {
      text: "You use a password manager to create a different long password for each account and keep two-step verification on.",
    },
    hi: {
      text: "आप हर खाते के लिए अलग और लंबा पासवर्ड बनाने को पासवर्ड मैनेजर इस्तेमाल करते हैं और टू-स्टेप वेरिफिकेशन चालू रखते हैं।",
    },
    isScam: false,
  },
  {
    id: "otp-delivery-request",
    topicId: "otp",
    en: {
      text: "A delivery caller asks you to share an OTP over the phone before they will hand over your package.",
    },
    hi: {
      text: "डिलीवरी के नाम पर कॉल करने वाला पैकेज देने से पहले फोन पर OTP बताने को कहता है।",
    },
    isScam: true,
  },
  {
    id: "phishing-prize-link",
    topicId: "phishing-link",
    en: {
      text: "A surprise-prize message sends you to an unknown page that asks for your bank login details.",
    },
    hi: {
      text: "इनाम का लालच देने वाला संदेश आपको अनजान पेज पर ले जाता है, जहां बैंक लॉगिन जानकारी मांगी जाती है।",
    },
    isScam: true,
  },
  {
    id: "fake-call-bank-kyc",
    topicId: "fake-call",
    en: {
      text: "A caller claiming to be from your bank asks for your card number and PIN to complete KYC.",
    },
    hi: {
      text: "बैंक से होने का दावा करने वाला कॉल KYC पूरा करने के लिए कार्ड नंबर और PIN मांगता है।",
    },
    isScam: true,
  },
  {
    id: "upi-shop-payment",
    topicId: "upi-qr",
    en: {
      text: "At a shop you know, you scan its payment QR, check the amount, and enter your UPI PIN to pay.",
    },
    hi: {
      text: "पहचानी हुई दुकान पर आप भुगतान QR स्कैन करते हैं, रकम जांचते हैं और पैसे भेजने के लिए UPI PIN डालते हैं।",
    },
    isScam: false,
  },
  {
    id: "password-unique-accounts",
    topicId: "strong-password",
    en: {
      text: "You choose a long password that is unique to your account and turn on two-step verification.",
    },
    hi: {
      text: "आप अपने खाते के लिए लंबा और अलग पासवर्ड चुनते हैं और टू-स्टेप वेरिफिकेशन चालू करते हैं।",
    },
    isScam: false,
  },
];

export function isCorrectAnswer(isScam: boolean, choice: ScamChoice): boolean {
  return isScam === (choice === "scam");
}

export function shuffleScenarios(
  scenarios: readonly ScamScenario[],
  random: () => number = Math.random,
): ScamScenario[] {
  const shuffled = [...scenarios];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function createFallbackRound(
  random: () => number = Math.random,
): ScamScenario[] {
  const round = KNOWLEDGE_BASE.map(({ id: topicId }) => {
    const topicScenarios = SCENARIOS.filter(
      (scenario) => scenario.topicId === topicId,
    );
    const selectedIndex = Math.min(
      topicScenarios.length - 1,
      Math.floor(random() * topicScenarios.length),
    );
    const selected = topicScenarios[selectedIndex];
    if (!selected) throw new Error(`Missing fallback scenario for ${topicId}`);
    return selected;
  });
  return shuffleScenarios(round, random);
}

export function createInitialFallbackRound(): ScamScenario[] {
  return KNOWLEDGE_BASE.map(({ id: topicId }) => {
    const scenario = SCENARIOS.find((candidate) => candidate.topicId === topicId);
    if (!scenario) throw new Error(`Missing fallback scenario for ${topicId}`);
    return scenario;
  });
}
