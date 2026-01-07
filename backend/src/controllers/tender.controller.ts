import { Request, Response } from "express";
import {
  TenderStatus,
  createOrUpdateTender,
  getTenderById,
  listSectionNames,
  listTenders,
  updateTenderMeta,
  updateTenderSections,
} from "../services/tender-store.service";
import {
  buildSectionContentMap,
  extractSectionsFromText,
  normalizeTenderText,
} from "../services/section-extraction.service";

export function createTender(req: Request, res: Response) {
  const { tenderId, title, description, requirements, deadline, status, createdBy, fullText } = req.body as {
    tenderId?: string;
    title?: string;
    description?: string;
    requirements?: string;
    deadline?: string;
    status?: string;
    createdBy?: string;
    fullText?: string;
  };

  if (!tenderId || !title || !description || !fullText) {
    return res.status(400).json({ message: "tenderId, title, description, and fullText are required" });
  }

  const allowedStatuses: TenderStatus[] = ["draft", "active", "closed", "approved"];
  const normalizedStatus =
    status && allowedStatuses.includes(status as TenderStatus)
      ? (status as TenderStatus)
      : undefined;

  const normalizedText = normalizeTenderText(fullText);
  const { record, created } = createOrUpdateTender({
    tenderId: tenderId.trim(),
    title,
    description,
    requirements,
    deadline,
    status: normalizedStatus,
    createdBy,
    fullText: normalizedText,
  });

  return res.status(created ? 201 : 200).json({
    tenderId: record.tenderId,
    meta: record.meta,
    sectionsExtracted: Object.keys(record.sections).length > 0,
    sectionsExtractedAt: record.sectionsExtractedAt ?? null,
  });
}

export function listTenderSummaries(_req: Request, res: Response) {
  const summaries = listTenders();
  return res.json(summaries);
}

export function getTenderMeta(req: Request, res: Response) {
  const { tenderId } = req.params;
  const record = getTenderById(tenderId);
  if (!record) {
    return res.status(404).json({ message: "Tender not found" });
  }
  return res.json({
    tenderId: record.tenderId,
    meta: record.meta,
    sectionsExtracted: Object.keys(record.sections).length > 0,
    sectionsExtractedAt: record.sectionsExtractedAt ?? null,
  });
}

export function getTenderSections(req: Request, res: Response) {
  const { tenderId } = req.params;
  const record = getTenderById(tenderId);
  if (!record) {
    return res.status(404).json({ message: "Tender not found" });
  }
  const sections = listSectionNames(tenderId);
  return res.json(sections);
}

export function extractTenderSections(req: Request, res: Response) {
  const { tenderId } = req.params;
  const record = getTenderById(tenderId);
  if (!record) {
    return res.status(404).json({ message: "Tender not found" });
  }
  if (!record.fullText || !record.fullText.trim()) {
    return res.status(400).json({ message: "Tender fullText is not available for extraction" });
  }

  const rawSections = extractSectionsFromText(record.fullText);
  const sectionContent = buildSectionContentMap(rawSections);
  if (Object.keys(sectionContent).length === 0) {
    return res.status(422).json({ message: "No sections could be detected in this tender." });
  }
  const extractedAt = new Date().toISOString();
  const updated = updateTenderSections(tenderId, sectionContent, extractedAt);

  return res.json({
    tenderId: updated.tenderId,
    sections: Object.keys(updated.sections),
    extractedAt: updated.sectionsExtractedAt,
  });
}

export function updateTender(req: Request, res: Response) {
  const { tenderId } = req.params;
  const record = getTenderById(tenderId);
  if (!record) {
    return res.status(404).json({ message: "Tender not found" });
  }

  const { title, description, requirements, deadline, status } = req.body as {
    title?: string;
    description?: string;
    requirements?: string;
    deadline?: string;
    status?: string;
  };

  if (!title && !description && !requirements && !deadline && !status) {
    return res.status(400).json({ message: "At least one field must be provided for update." });
  }

  try {
    const allowedStatuses: TenderStatus[] = ["draft", "active", "closed", "approved"];
    const normalizedStatus =
      status && allowedStatuses.includes(status as TenderStatus)
        ? (status as TenderStatus)
        : undefined;

    const updated = updateTenderMeta(tenderId, {
      title,
      description,
      requirements,
      deadline,
      status: normalizedStatus,
    });

    return res.json({
      tenderId: updated.tenderId,
      meta: updated.meta,
      sectionsExtracted: Object.keys(updated.sections).length > 0,
      sectionsExtractedAt: updated.sectionsExtractedAt ?? null,
    });
  } catch (error) {
    console.error("Failed to update tender", error);
    return res.status(500).json({ message: "Failed to update tender" });
  }
}
