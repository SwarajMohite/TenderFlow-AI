const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface GuidancePayload {
  explanation: string;
  guidance: string;
  risks: string[];
  disclaimer: string;
  confused?: boolean;
}

export interface CompleteAnalysisPayload {
  tenderOverview: string;
  keyRequirements: string;
  importantDates: string;
  paymentAndFinancialTerms: string;
  penaltiesAndConditions: string;
  disclaimer: string;
}

export type QuestionPayload =
  | (GuidancePayload & { blocked?: false })
  | { blocked: true; message: string; disclaimer?: string };

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }
  return response.json() as Promise<T>;
}

export async function analyzeTenderSection(tenderId: string, sectionName: string, bidderId: string) {
  return handleResponse<GuidancePayload>(
    await fetch(`${API_BASE_URL}/api/ai/section-analysis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenderId, sectionName, bidderId }),
    })
  );
}

export async function askTenderQuestion(
  tenderId: string,
  sectionName: string,
  question: string,
  bidderId: string
) {
  return handleResponse<QuestionPayload>(
    await fetch(`${API_BASE_URL}/api/ai/question`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenderId, sectionName, question, bidderId }),
    })
  );
}

export async function analyzeCompleteTender(tenderId: string, bidderId: string) {
  return handleResponse<CompleteAnalysisPayload>(
    await fetch(`${API_BASE_URL}/api/ai/complete-analysis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenderId, bidderId }),
    })
  );
}
