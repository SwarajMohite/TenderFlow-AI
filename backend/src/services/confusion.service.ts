const confusionPatterns = [
  /i['’`]?m\s+confused/i,
  /i\s+am\s+confused/i,
  /i\s+(do\s*not|don't)\s+understand/i,
  /i\s+need\s+help/i,
  /i\s+am\s+stuck/i,
  /this\s+is\s+confusing/i,
  /can\s+you\s+clarify/i,
  /lost\s+on/i,
];

const BASE_HINTS = [
  "Read each sentence in {section} slowly and restate it in your own words before moving forward.",
  "Underline only the obligations or conditions explicitly written in {section} to keep focus on the text.",
  "If a phrase feels unclear, compare it with nearby sentences in {section} to see how it is defined there.",
];

export function detectConfusion(input?: string): boolean {
  if (!input) {
    return false;
  }
  return confusionPatterns.some((pattern) => pattern.test(input));
}

export function buildConfusionHints(sectionName: string): string[] {
  const safeSection = sectionName || "this section";
  return BASE_HINTS.map((hint) => hint.replace("{section}", safeSection));
}
