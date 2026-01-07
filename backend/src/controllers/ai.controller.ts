import { Request, Response } from "express";
import { detectConfusion } from "../services/confusion.service";
import { geminiService } from "../services/gemini.service";
import { recordAiUsage } from "../services/audit-log.service";
import { buildSectionExtracts } from "../services/section-extraction.service";
import { getAllSections, getSectionContent } from "../services/tender-store.service";
import { BLOCK_RESPONSE, violatesGuardrails } from "../utils/guardrails";

const AI_UNAVAILABLE_MESSAGE = "AI assistant is temporarily unavailable. Please try again shortly.";
const SECTION_NOT_FOUND_MESSAGE = "Section text is not available for this tender.";
const TENDER_NOT_FOUND_MESSAGE = "Tender sections are not available. Please ingest the tender text first.";

interface BaseRequest {
  tenderId?: string;
  sectionName?: string;
  bidderId?: string;
}

interface CompleteTenderRequest {
  tenderId?: string;
  bidderId?: string;
}

function resolveBidderId(bidderId?: string): string {
  return (bidderId || "anonymous").trim() || "anonymous";
}

export async function analyzeSection(req: Request, res: Response) {
  const { tenderId, sectionName, bidderId } = req.body as BaseRequest;

  if (!tenderId || !sectionName) {
    return res.status(400).json({ message: "tenderId and sectionName are required" });
  }

  const sectionContent = getSectionContent(tenderId, sectionName);
  if (!sectionContent || sectionContent.chunks.length === 0) {
    return res.status(404).json({ message: SECTION_NOT_FOUND_MESSAGE });
  }

  const resolvedBidderId = resolveBidderId(bidderId);

  try {
    const response = await geminiService.generateSectionGuidance({
      tenderId,
      sectionName,
      sectionText: sectionContent.chunks.join("\n\n"),
    });
    recordAiUsage({
      bidderId: resolvedBidderId,
      tenderId,
      sectionName,
      question: null,
      response,
      confused: false,
      blocked: false,
      mode: "SECTION_ANALYSIS",
    });
    return res.json(response);
  } catch (error) {
    console.error("Section analysis failed", error);
    return res.status(503).json({ message: AI_UNAVAILABLE_MESSAGE });
  }
}

export async function askQuestion(req: Request, res: Response) {
  const { tenderId, sectionName, question, bidderId } = req.body as BaseRequest & {
    question?: string;
  };

  if (!tenderId || !sectionName || !question) {
    return res.status(400).json({ message: "tenderId, sectionName, and question are required" });
  }

  const sectionContent = getSectionContent(tenderId, sectionName);
  if (!sectionContent || sectionContent.chunks.length === 0) {
    return res.status(404).json({ message: SECTION_NOT_FOUND_MESSAGE });
  }

  const resolvedBidderId = resolveBidderId(bidderId);
  const confusionDetected = detectConfusion(question);

  if (violatesGuardrails(question)) {
    const guardrailPayload = { blocked: true, message: BLOCK_RESPONSE };
    recordAiUsage({
      bidderId: resolvedBidderId,
      tenderId,
      sectionName,
      question,
      response: guardrailPayload.message,
      confused: confusionDetected,
      blocked: true,
      mode: "GUARDRAIL",
    });
    return res.json(guardrailPayload);
  }

  try {
    const response = await geminiService.generateSectionGuidance({
      tenderId,
      sectionName,
      sectionText: sectionContent.chunks.join("\n\n"),
      question,
      confused: confusionDetected,
    });

    recordAiUsage({
      bidderId: resolvedBidderId,
      tenderId,
      sectionName,
      question,
      response,
      confused: confusionDetected,
      blocked: false,
      mode: "SECTION_QA",
    });

    return res.json(response);
  } catch (error) {
    console.error("AI question failed", error);
    return res.status(503).json({ message: AI_UNAVAILABLE_MESSAGE });
  }
}

export async function analyzeCompleteTender(req: Request, res: Response) {
  const { tenderId, bidderId } = req.body as CompleteTenderRequest;

  if (!tenderId) {
    return res.status(400).json({ message: "tenderId is required" });
  }

  const sectionsRecord = getAllSections(tenderId);
  if (!sectionsRecord || !Object.keys(sectionsRecord).length) {
    return res.status(404).json({ message: TENDER_NOT_FOUND_MESSAGE });
  }

  const resolvedBidderId = resolveBidderId(bidderId);
  const condensedSections = buildSectionExtracts(sectionsRecord);

  try {
    const response = await geminiService.generateCompleteAnalysis({
      tenderId,
      sections: condensedSections,
    });

    recordAiUsage({
      bidderId: resolvedBidderId,
      tenderId,
      sectionName: null,
      question: null,
      response,
      confused: false,
      blocked: false,
      mode: "COMPLETE_TENDER_ANALYSIS",
    });

    return res.json(response);
  } catch (error) {
    console.error("Complete tender analysis failed", error);
    return res.status(503).json({ message: AI_UNAVAILABLE_MESSAGE });
  }
}
