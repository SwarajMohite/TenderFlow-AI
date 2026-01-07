export interface SectionContent {
  fullText: string;
  chunks: string[];
  condensed: string;
}

export function buildSectionExtracts(sections: Record<string, SectionContent>): Record<string, string> {
  const extracts: Record<string, string> = {};
  Object.entries(sections).forEach(([name, content]) => {
    extracts[name] = content.condensed;
  });
  return extracts;
}

export function buildSectionContentMap(rawSections: Record<string, string>): Record<string, SectionContent> {
  const entries: Record<string, SectionContent> = {};
  Object.entries(rawSections).forEach(([name, text]) => {
    const normalized = text.replace(/\s+/g, " ").trim();
    if (!normalized) {
      return;
    }
    entries[name] = {
      fullText: normalized,
      chunks: chunkSectionText(normalized),
      condensed: condenseSectionText(normalized),
    };
  });
  return entries;
}

export function normalizeTenderText(content: string): string {
  return content.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
}

export function extractSectionsFromText(text: string): Record<string, string> {
  const lines = text.split(/\n+/);
  const sections: Record<string, string> = {};
  let currentHeading = "";
  let buffer: string[] = [];
  const headingCounts = new Map<string, number>();

  const commitSection = () => {
    if (!currentHeading) {
      return;
    }
    const content = buffer.join("\n").trim();
    buffer = [];
    if (!content) {
      return;
    }
    const normalizedHeading = sanitizeHeading(currentHeading);
    const count = headingCounts.get(normalizedHeading) ?? 0;
    headingCounts.set(normalizedHeading, count + 1);
    const finalHeading = count === 0 ? normalizedHeading : `${normalizedHeading} (${count + 1})`;
    sections[finalHeading] = content;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      buffer.push("");
      continue;
    }
    if (looksLikeHeading(trimmed)) {
      if (currentHeading) {
        commitSection();
      }
      currentHeading = trimmed;
      buffer = [];
    } else {
      buffer.push(trimmed);
    }
  }

  if (currentHeading) {
    commitSection();
  } else if (buffer.join(" ").trim().length > 0) {
    sections["Full Tender"] = buffer.join("\n").trim();
  }

  return sections;
}

function looksLikeHeading(line: string): boolean {
  if (!line) {
    return false;
  }
  if (line.length > 140) {
    return false;
  }

  const numericHeading = /^(section|clause|chapter|part)\s+\d+/i;
  const enumeratedHeading = /^\d+(?:\.\d+)*\s+[A-Z]/;
  const uppercaseHeading = /^[A-Z0-9][A-Z0-9\s,&\-()\/]{4,}$/;
  const colonHeading = /^[A-Za-z0-9].+?:$/;

  const uppercaseRatio = line.replace(/[^A-Z]/g, "").length / Math.max(line.replace(/[^A-Za-z]/g, "").length, 1);

  return (
    numericHeading.test(line) ||
    enumeratedHeading.test(line) ||
    colonHeading.test(line) ||
    (uppercaseHeading.test(line) && uppercaseRatio > 0.6)
  );
}

function sanitizeHeading(raw: string): string {
  return raw.replace(/[:]+$/, "").replace(/\s+/g, " ").trim();
}

function condenseSectionText(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= 500) {
    return normalized;
  }
  const sentences = normalized.split(/(?<=[.!?])/).map((s) => s.trim()).filter(Boolean);
  const selected: string[] = [];
  for (const sentence of sentences) {
    selected.push(sentence);
    const joined = selected.join(" ");
    if (joined.length >= 450) {
      break;
    }
  }
  const summary = selected.join(" ");
  return summary.length ? summary : normalized.slice(0, 500);
}

function chunkSectionText(text: string, chunkSize = 1800, overlap = 200): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return [];
  }

  const chunks: string[] = [];
  let position = 0;

  while (position < normalized.length) {
    let end = Math.min(position + chunkSize, normalized.length);
    let chunk = normalized.slice(position, end);

    if (end < normalized.length) {
      const lastSpace = chunk.lastIndexOf(" ");
      if (lastSpace > chunkSize * 0.5) {
        chunk = chunk.slice(0, lastSpace);
        end = position + lastSpace;
      }
    }

    chunks.push(chunk.trim());

    if (end >= normalized.length) {
      break;
    }

    const nextStart = end - overlap;
    position = nextStart > position ? nextStart : end;
  }

  return chunks.filter(Boolean);
}
