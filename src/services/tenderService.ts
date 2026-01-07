const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }
  return (await response.json()) as T;
}

export interface CreateTenderRequest {
  tenderId: string;
  title: string;
  description: string;
  requirements?: string;
  deadline?: string;
  status?: string;
  createdBy?: string;
  fullText: string;
}

export interface TenderSummaryResponse {
  tenderId: string;
  title: string;
  description: string;
  requirements?: string;
  deadline?: string;
  status?: string;
  createdAt: string;
  createdBy?: string;
  sectionsExtracted: boolean;
  lastUpdated: string;
}

export interface TenderMetaResponse {
  tenderId: string;
  meta: {
    title: string;
    description: string;
    requirements?: string;
    deadline?: string;
    status: string;
    createdAt: string;
    createdBy?: string;
  };
  sectionsExtracted: boolean;
  sectionsExtractedAt: string | null;
}

export async function createTender(payload: CreateTenderRequest): Promise<TenderMetaResponse> {
  return handleResponse<TenderMetaResponse>(
    await fetch(`${API_BASE_URL}/api/tenders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
  );
}

export async function extractTenderSections(tenderId: string) {
  return handleResponse<{ tenderId: string; sections: string[]; extractedAt: string | null }>(
    await fetch(`${API_BASE_URL}/api/tenders/${tenderId}/sections/extract`, {
      method: "POST",
    })
  );
}

export async function fetchTenders(): Promise<TenderSummaryResponse[]> {
  return handleResponse<TenderSummaryResponse[]>(await fetch(`${API_BASE_URL}/api/tenders`));
}

export async function fetchTenderById(tenderId: string): Promise<TenderMetaResponse> {
  return handleResponse<TenderMetaResponse>(await fetch(`${API_BASE_URL}/api/tenders/${tenderId}`));
}

export async function fetchTenderSections(tenderId: string): Promise<string[]> {
  return handleResponse<string[]>(await fetch(`${API_BASE_URL}/api/tenders/${tenderId}/sections`));
}

export async function updateTenderMeta(
  tenderId: string,
  updates: Partial<{
    title: string;
    description: string;
    requirements: string;
    deadline: string;
    status: string;
  }>
): Promise<TenderMetaResponse> {
  return handleResponse<TenderMetaResponse>(
    await fetch(`${API_BASE_URL}/api/tenders/${tenderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    })
  );
}
