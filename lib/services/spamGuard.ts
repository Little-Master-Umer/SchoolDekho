export interface SpamAnalysisResult {
  spamScore: number;
  signals: string[];
  recommendedStatus: "APPROVED" | "PENDING" | "FLAGGED" | "SPAM";
  isBlocked: boolean;
}

const URL_REGEX = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|pk|xyz|io|info|biz)(\/|\b))/i;
const PHONE_REGEX = /(\+92[\s-]?\d{2,3}[\s-]?\d{7}|03\d{2}[\s-]?\d{7}|\b\d{10,12}\b)/;
const SPAM_KEYWORDS = [
  "whatsapp",
  "telegram",
  "click now",
  "limited offer",
  "discount",
  "guaranteed a*",
  "past papers",
  "buy now",
  "earn free",
  "free money",
  "casino",
  "crypto",
  "bitcoin",
  "passive income",
  "gift card",
  "dm me",
  "inbox me",
  "homework help",
  "essay writing service",
];

const PROFANITY_OR_ABUSE = [
  "scam",
  "fraud",
  "worst school ever",
  "fake grades",
  "idiot",
  "stupid",
];

/**
 * Evaluates a submitted parent review for commercial spam, external links,
 * solicitation, excessive uppercase/punctuation, and abuse signals.
 */
export function analyzeReviewForSpam(
  title: string,
  comment: string,
  authorName: string
): SpamAnalysisResult {
  const combined = `${title} ${comment}`.trim();
  const lower = combined.toLowerCase();
  const signals: string[] = [];
  let score = 0;

  // 1. External URLs or domain advertising
  if (URL_REGEX.test(combined)) {
    score += 45;
    signals.push("External URL detected");
  }

  // 2. Phone / WhatsApp solicitation
  if (PHONE_REGEX.test(combined)) {
    score += 35;
    signals.push("Phone / WhatsApp contact solicitation");
  }

  // 3. Commercial / promotional keywords
  const matchedSpam = SPAM_KEYWORDS.filter((kw) => lower.includes(kw));
  if (matchedSpam.length > 0) {
    score += Math.min(50, matchedSpam.length * 20);
    signals.push(`Promotional keywords (${matchedSpam.slice(0, 3).join(", ")})`);
  }

  // 4. Excessive uppercase shouting
  const letters = combined.replace(/[^a-zA-Z]/g, "");
  if (letters.length >= 15) {
    const upperCount = (combined.match(/[A-Z]/g) || []).length;
    const upperRatio = upperCount / letters.length;
    if (upperRatio > 0.55) {
      score += 25;
      signals.push("Excessive uppercase formatting");
    }
  }

  // 5. Excessive exclamation/punctuation flooding
  if (/!{3,}|\?{3,}/.test(combined)) {
    score += 15;
    signals.push("Excessive punctuation repetition");
  }

  // 6. Repeated character spam (e.g. "aaaaaa")
  if (/(.)\1{5,}/.test(combined)) {
    score += 20;
    signals.push("Repetitive character flooding");
  }

  // 7. Suspicious author naming
  if (/(bot|promo|academy pk|deals|seo|marketing)/i.test(authorName)) {
    score += 20;
    signals.push("Promotional author handle");
  }

  // 8. Abusive / unverified defamation markers
  const matchedAbuse = PROFANITY_OR_ABUSE.filter((w) => lower.includes(w));
  if (matchedAbuse.length > 0) {
    score += 25;
    signals.push("Hostile or unverified accusation markers");
  }

  const clampedScore = Math.min(100, score);

  if (clampedScore >= 70) {
    return {
      spamScore: clampedScore,
      signals,
      recommendedStatus: "SPAM",
      isBlocked: true,
    };
  }

  if (clampedScore >= 35) {
    return {
      spamScore: clampedScore,
      signals,
      recommendedStatus: "FLAGGED",
      isBlocked: true,
    };
  }

  if (clampedScore >= 15) {
    return {
      spamScore: clampedScore,
      signals,
      recommendedStatus: "PENDING",
      isBlocked: true,
    };
  }

  return {
    spamScore: clampedScore,
    signals,
    recommendedStatus: "APPROVED",
    isBlocked: false,
  };
}
