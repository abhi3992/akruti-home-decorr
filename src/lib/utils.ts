export function formatINR(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

export function parseJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function productImages(imagesJson: string): string[] {
  return parseJsonArray(imagesJson).map((src) =>
    src.startsWith("/products/") ? src.replace(/\.png$/i, ".jpg") : src
  );
}

export function productSizes(sizesJson: string): string[] {
  return parseJsonArray(sizesJson);
}

/** Card title: the collection name, without fabric and format. */
export function editorialName(name: string): string {
  const primary = name.split(/\s*[–—-]\s*/)[0]?.trim() || name;
  const cleaned = primary
    .replace(
      /\s+(block printed|hand\s*block(?:\s+printed)?|percale|waffle|mulmul|mul cotton|pure cotton|(kids\s+)?(bathrobe|towel|bedsheet|quilt|dohar|bedding set)).*/i,
      ""
    )
    .trim();
  return cleaned || primary;
}

export function quietLabel(value: string): string {
  const text = value.trim();
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/** Remote Blob URLs and data-URLs skip the Next image optimizer */
export function isExternalImage(src: string): boolean {
  return src.startsWith("http") || src.startsWith("data:");
}
