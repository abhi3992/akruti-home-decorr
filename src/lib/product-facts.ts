export type ProductFacts = {
  sizes: string[];
  fabric: string;
  colour: string;
  dimensions: string[];
  included: string[];
  care: string[];
};

function cleanLine(line: string): string {
  return line
    .trim()
    .replace(/^[-*•▪◦✨]\s*/, "")
    .replace(/^\d+[.)]\s*/, "")
    .trim();
}

function sectionAfter(text: string, labels: string[]): string[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((line) => {
    const trimmed = line.trim().replace(/:$/, "");
    return labels.some(
      (label) => trimmed.toLowerCase() === label.toLowerCase()
    );
  });
  if (start < 0) return [];
  const collected: string[] = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const raw = lines[i].trim();
    if (!raw) {
      if (collected.length) break;
      continue;
    }
    if (/^[A-Z][A-Za-z0-9 /'&+-]{1,40}:?\s*$/.test(raw) && collected.length) {
      break;
    }
    if (/^disclaimer/i.test(raw)) break;
    collected.push(cleanLine(raw));
  }
  return collected.filter(Boolean);
}

function labeledValue(text: string, labels: string[]): string {
  const pattern = new RegExp(
    `(?:^|\\n)\\s*(?:${labels.join("|")})\\s*:\\s*(.+)`,
    "i"
  );
  const match = text.match(pattern);
  return match?.[1]?.trim() || "";
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (!value || seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

/**
 * Pull only facts that already exist on the product record or in the
 * admin-written description. Missing fields stay empty.
 */
export function extractProductFacts(input: {
  fabric: string;
  sizes: string[];
  description: string;
}): ProductFacts {
  const description = input.description || "";
  const colour =
    labeledValue(description, ["Colour", "Color"]) ||
    "";
  const careFromLabel = labeledValue(description, [
    "Care",
    "Wash Care",
    "Wash care",
  ]);
  const careSection = sectionAfter(description, [
    "Wash Care Instructions",
    "Wash Care",
    "Care",
    "Care Instructions",
  ]);
  const includedSection = sectionAfter(description, [
    "What's Included (3 Pieces)",
    "What's Included",
    "Whats Included",
    "What is included",
  ]);
  const sizeSection = sectionAfter(description, ["Size", "Sizes"]);
  const dimensionLines = [
    ...sizeSection,
    ...description
      .split("\n")
      .map(cleanLine)
      .filter((line) =>
        /(king|queen|pillow|size)\b/i.test(line) &&
        /\d/.test(line) &&
        /(cm|inch|in\b|×|x)/i.test(line)
      ),
  ];

  const includedFromCopy = description
    .split("\n")
    .map(cleanLine)
    .filter((line) =>
      /pillow cover/i.test(line) &&
      /(includ|matching|with 2)/i.test(line)
    );

  return {
    sizes: input.sizes.filter(Boolean),
    fabric: (input.fabric || "").trim(),
    colour,
    dimensions: unique([...input.sizes, ...dimensionLines]).slice(0, 8),
    included: unique([...includedSection, ...includedFromCopy]).slice(0, 8),
    care: unique(
      [careFromLabel, ...careSection].filter(Boolean)
    ).slice(0, 8),
  };
}

export function shortDescription(text: string, max = 160): string {
  const plain = text.replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max - 1).trim()}…`;
}
