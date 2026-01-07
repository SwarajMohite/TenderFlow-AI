import "../config/env";
import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import { buildConfusionHints } from "./confusion.service";

export interface GuidanceResponse {
  explanation: string;
  guidance: string;
  risks: string[];
  disclaimer: string;
  confused: boolean;
}

export interface CompleteAnalysisResponse {
  tenderOverview: string;
  keyRequirements: string;
  importantDates: string;
  paymentAndFinancialTerms: string;
  penaltiesAndConditions: string;
  disclaimer: string;
}

interface SectionPromptInput {
  tenderId: string;
  sectionName: string;
  sectionText: string;
  question?: string;
  confused?: boolean;
}

interface CompleteAnalysisInput {
  tenderId: string;
  sections: Record<string, string>;
}

export const GUIDANCE_DISCLAIMER =
  "This analysis is for understanding only. Final decisions remain with the bidder.";

const SECTION_SYSTEM_PROMPT = `You are an internal tender comprehension assistant.
- You may only use content from the provided tender section.
- Never recommend bidding, assess eligibility, or add outside knowledge.
- If the section does not contain the answer, explicitly state "This information is not specified in this tender section."
- Provide structured JSON with keys: explanation (string), guidance (string), risks (array of strings).
- Guidance must only clarify how to understand the provided section.
- Risks must list only penalties/consequences stated in the section. If none exist, set risks to ["No explicit risks are stated in this tender section."].
- Keep outputs concise and neutral.`;

const COMPLETE_SYSTEM_PROMPT = `You summarize entire tenders strictly from supplied section extracts.
- Use only the extracts provided. If information is missing state "Not specified in the tender."
- Respond with JSON keys: tenderOverview, keyRequirements, importantDates, paymentAndFinancialTerms, penaltiesAndConditions.
- Keep each field short (1-2 sentences).`;

class GeminiService {
  private readonly sectionModel: GenerativeModel;
  private readonly summaryModel: GenerativeModel;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const client = new GoogleGenerativeAI(apiKey);
    this.sectionModel = client.getGenerativeModel({
      model: "models/gemini-2.5-flash",
      systemInstruction: SECTION_SYSTEM_PROMPT,
    });
    this.summaryModel = client.getGenerativeModel({
      model: "models/gemini-2.5-flash",
      systemInstruction: COMPLETE_SYSTEM_PROMPT,
    });
  }

  async generateSectionGuidance(input: SectionPromptInput): Promise<GuidanceResponse> {
    const prompt = this.buildSectionPrompt(input);
    try {
      const result = await this.sectionModel.generateContent(prompt);
      const rawText = result.response.text() ?? "";
      return this.parseSectionResponse(rawText, input);
    } catch (error) {
      console.error("Gemini section guidance failed", error);
      return this.buildSectionFallback(input);
    }
  }

  async generateCompleteAnalysis(input: CompleteAnalysisInput): Promise<CompleteAnalysisResponse> {
    const prompt = this.buildCompletePrompt(input);
    try {
      const result = await this.summaryModel.generateContent(prompt);
      const rawText = result.response.text() ?? "";
      return this.parseCompleteResponse(rawText);
    } catch (error) {
      console.error("Gemini complete analysis failed", error);
      return this.buildCompleteFallback();
    }
  }

  private buildSectionPrompt({ tenderId, sectionName, sectionText, question, confused }: SectionPromptInput): string {
    const cues = confused
      ? "The bidder is confused. Provide clearer explanation but remain within the section text."
      : "Bidder is not confused. Keep guidance concise.";
    return [
      `Tender ID: ${tenderId}`,
      `Mode: SECTION_ANALYSIS`,
      `Section Name: ${sectionName}`,
      cues,
      question ? `Bidder question: ${question}` : "Provide the structured summary without extra assumptions.",
      "Section Text:",
      sectionText,
      "Respond ONLY as JSON: {\"explanation\": string, \"guidance\": string, \"risks\": string[]}.",
      "If information is absent, write 'This information is not specified in this tender section.'",
    ].join("\n\n");
  }

  private buildCompletePrompt({ tenderId, sections }: CompleteAnalysisInput): string {
    const sectionLines = Object.entries(sections).map(
      ([name, text]) => `SECTION ${name}: ${text}`
    );
    return [
      `Tender ID: ${tenderId}`,
      "Mode: COMPLETE_TENDER_ANALYSIS",
      "Use only the extracts below.",
      ...sectionLines,
      "Respond ONLY with JSON keys: tenderOverview, keyRequirements, importantDates, paymentAndFinancialTerms, penaltiesAndConditions.",
      "If a field is missing in the extracts, write 'Not specified in the tender.'",
    ].join("\n\n");
  }

  private parseSectionResponse(rawText: string, input: SectionPromptInput): GuidanceResponse {
    const cleaned = rawText.replace(/```json|```/gi, "").trim();
    try {
      const parsed = JSON.parse(cleaned);
      const explanation = this.normalizeField(parsed.explanation, input.sectionName, true);
      const guidance = this.normalizeField(parsed.guidance, input.sectionName, false);
      let risks = Array.isArray(parsed.risks) ? parsed.risks.filter(Boolean) : [];
      if (!risks.length) {
        risks = ["No explicit risks are stated in this tender section."];
      }
      return {
        explanation,
        guidance,
        risks,
        disclaimer: GUIDANCE_DISCLAIMER,
        confused: Boolean(input.confused),
      };
    } catch (error) {
      console.error("Failed to parse section response", error, rawText);
      return this.buildSectionFallback(input);
    }
  }

  private parseCompleteResponse(rawText: string): CompleteAnalysisResponse {
    const cleaned = rawText.replace(/```json|```/gi, "").trim();
    try {
      const parsed = JSON.parse(cleaned);
      return {
        tenderOverview: this.normalizeSummaryField(parsed.tenderOverview),
        keyRequirements: this.normalizeSummaryField(parsed.keyRequirements),
        importantDates: this.normalizeSummaryField(parsed.importantDates),
        paymentAndFinancialTerms: this.normalizeSummaryField(parsed.paymentAndFinancialTerms),
        penaltiesAndConditions: this.normalizeSummaryField(parsed.penaltiesAndConditions),
        disclaimer: GUIDANCE_DISCLAIMER,
      };
    } catch (error) {
      console.error("Failed to parse complete analysis", error, rawText);
      return this.buildCompleteFallback();
    }
  }

  private buildSectionFallback(input: SectionPromptInput): GuidanceResponse {
    const detail = input.confused ? buildConfusionHints(input.sectionName).join(" ") : "";
    const guidance = detail
      ? `${this.baseSectionGuidance(input.sectionName)} ${detail}`.trim()
      : this.baseSectionGuidance(input.sectionName);
    return {
      explanation: this.baseSectionExplanation(input.sectionName),
      guidance,
      risks: ["No explicit risks are stated in this tender section."],
      disclaimer: GUIDANCE_DISCLAIMER,
      confused: Boolean(input.confused),
    };
  }

  private buildCompleteFallback(): CompleteAnalysisResponse {
    const fallback = "Not specified in the tender.";
    return {
      tenderOverview: fallback,
      keyRequirements: fallback,
      importantDates: fallback,
      paymentAndFinancialTerms: fallback,
      penaltiesAndConditions: fallback,
      disclaimer: GUIDANCE_DISCLAIMER,
    };
  }

  private normalizeField(value: unknown, sectionName: string, explanation: boolean): string {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
    return explanation
      ? this.baseSectionExplanation(sectionName)
      : this.baseSectionGuidance(sectionName);
  }

  private normalizeSummaryField(value: unknown): string {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
    return "Not specified in the tender.";
  }

  private baseSectionExplanation(sectionName: string): string {
    return `This section describes the requirements stated for ${sectionName}.`;
  }

  private baseSectionGuidance(sectionName: string): string {
    return `Focus on the language written in ${sectionName} and interpret it exactly as presented in the tender.`;
  }
}

export const geminiService = new GeminiService();
