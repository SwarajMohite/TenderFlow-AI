import { CompleteAnalysisResponse, GuidanceResponse } from "./gemini.service";

export interface AiAuditEntry {
  bidderId: string;
  tenderId: string;
  sectionName?: string | null;
  mode: "SECTION_ANALYSIS" | "SECTION_QA" | "COMPLETE_TENDER_ANALYSIS" | "GUARDRAIL";
  question?: string | null;
  response: GuidanceResponse | CompleteAnalysisResponse | string;
  confused: boolean;
  blocked: boolean;
  timestamp: string;
}

const auditLog: AiAuditEntry[] = [];

export function recordAiUsage(entry: Omit<AiAuditEntry, "timestamp">) {
  const timestamp = new Date().toISOString();
  const payload: AiAuditEntry = { ...entry, timestamp };
  auditLog.push(payload);

  // Basic console logging for observability
  const summary = [
    `AI AUDIT :: bidder=${payload.bidderId}`,
    `tender=${payload.tenderId}`,
    `section=${payload.sectionName ?? "n/a"}`,
    `mode=${payload.mode}`,
    `blocked=${payload.blocked}`,
    `confused=${payload.confused}`,
    `timestamp=${payload.timestamp}`,
  ].join(" | ");
  console.log(summary);
}

export function getAuditLog(): AiAuditEntry[] {
  return [...auditLog];
}
