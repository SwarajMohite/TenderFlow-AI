const blockedPatterns = [
  /should\s+i\s+bid/i,
  /is\s+this\s+tender\s+good/i,
  /will\s+i\s+win/i,
  /who\s+will\s+win/i,
  /can\s+we\s+win/i,
  /recommend/i,
  /am\s+i\s+eligible/i,
  /are\s+we\s+eligible/i,
  /eligib(le|ility)/i,
  /can\s+we\s+qualify/i,
  /do\s+you\s+think\s+we\s+should\s+proceed/i,
];

export const BLOCK_RESPONSE =
  "I can help explain the tender, but I cannot advise on bidding decisions.";

export function violatesGuardrails(input: string): boolean {
  return blockedPatterns.some((pattern) => pattern.test(input));
}
