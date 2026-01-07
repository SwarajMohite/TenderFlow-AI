import crypto from "crypto";
import { SectionContent } from "./section-extraction.service";

type TenderSections = Record<string, SectionContent>;

export type TenderStatus = "draft" | "active" | "closed" | "approved";

export interface TenderMeta {
  title: string;
  description: string;
  requirements?: string;
  deadline?: string;
  status: TenderStatus;
  createdAt: string;
  createdBy?: string;
}

export interface TenderRecord {
  tenderId: string;
  meta: TenderMeta;
  fullText: string;
  sections: TenderSections;
  sectionsExtractedAt?: string;
  sourceHash?: string;
  updatedAt: string;
}

export interface TenderSummary extends TenderMeta {
  tenderId: string;
  sectionsExtracted: boolean;
  lastUpdated: string;
}

interface CreateTenderInput {
  tenderId: string;
  title: string;
  description: string;
  requirements?: string;
  deadline?: string;
  status?: TenderStatus;
  createdBy?: string;
  fullText: string;
}

interface UpdateTenderInput {
  title?: string;
  description?: string;
  requirements?: string;
  deadline?: string;
  status?: TenderStatus;
}

const tenderStore = new Map<string, TenderRecord>();

export function createOrUpdateTender(input: CreateTenderInput): { record: TenderRecord; created: boolean } {
  const now = new Date().toISOString();
  const existing = tenderStore.get(input.tenderId);
  const createdAt = existing?.meta.createdAt ?? now;
  const normalizedFullText = input.fullText.trim();
  const fullTextHash = crypto.createHash("sha1").update(normalizedFullText).digest("hex");

  const hasNewSource = existing?.sourceHash !== fullTextHash;

  const record: TenderRecord = {
    tenderId: input.tenderId,
    meta: {
      title: input.title.trim(),
      description: input.description.trim(),
      requirements: input.requirements?.trim() || existing?.meta.requirements,
      deadline: input.deadline?.trim() || existing?.meta.deadline,
      status: input.status ?? existing?.meta.status ?? "draft",
      createdAt,
      createdBy: input.createdBy ?? existing?.meta.createdBy,
    },
    fullText: normalizedFullText,
    sections: hasNewSource ? {} : existing?.sections ?? {},
    sectionsExtractedAt: hasNewSource ? undefined : existing?.sectionsExtractedAt,
    sourceHash: fullTextHash,
    updatedAt: now,
  };

  tenderStore.set(record.tenderId, record);
  return { record, created: !existing };
}

export function listTenders(): TenderSummary[] {
  return Array.from(tenderStore.values()).map((record) => ({
    tenderId: record.tenderId,
    title: record.meta.title,
    description: record.meta.description,
    requirements: record.meta.requirements,
    deadline: record.meta.deadline,
    status: record.meta.status,
    createdBy: record.meta.createdBy,
    createdAt: record.meta.createdAt,
    sectionsExtracted: Object.keys(record.sections).length > 0,
    lastUpdated: record.updatedAt,
  }));
}

export function getTenderById(tenderId: string): TenderRecord | undefined {
  return tenderStore.get(tenderId);
}

export function updateTenderSections(
  tenderId: string,
  sections: TenderSections,
  extractedAt: string
): TenderRecord {
  const record = tenderStore.get(tenderId);
  if (!record) {
    throw new Error("Tender not found");
  }
  const updated: TenderRecord = {
    ...record,
    sections,
    sectionsExtractedAt: extractedAt,
    updatedAt: extractedAt,
  };
  tenderStore.set(tenderId, updated);
  return updated;
}

export function listSectionNames(tenderId: string): string[] {
  const record = tenderStore.get(tenderId);
  if (!record) {
    return [];
  }
  return Object.keys(record.sections);
}

export function getSectionContent(tenderId: string, sectionName: string): SectionContent | null {
  const record = tenderStore.get(tenderId);
  if (!record) {
    return null;
  }
  return record.sections[sectionName] ?? null;
}

export function getAllSections(tenderId: string): TenderSections | null {
  const record = tenderStore.get(tenderId);
  if (!record || Object.keys(record.sections).length === 0) {
    return null;
  }
  return record.sections;
}

export function getFullText(tenderId: string): string | null {
  const record = tenderStore.get(tenderId);
  return record?.fullText ?? null;
}

export function hasTender(tenderId: string): boolean {
  return tenderStore.has(tenderId);
}

export function updateTenderMeta(tenderId: string, updates: UpdateTenderInput): TenderRecord {
  const record = tenderStore.get(tenderId);
  if (!record) {
    throw new Error("Tender not found");
  }

  const now = new Date().toISOString();
  const next: TenderRecord = {
    ...record,
    meta: {
      ...record.meta,
      title: updates.title?.trim() || record.meta.title,
      description: updates.description?.trim() || record.meta.description,
      requirements: updates.requirements?.trim() ?? record.meta.requirements,
      deadline: updates.deadline?.trim() || record.meta.deadline,
      status: updates.status ?? record.meta.status,
    },
    updatedAt: now,
  };

  tenderStore.set(tenderId, next);
  return next;
}
