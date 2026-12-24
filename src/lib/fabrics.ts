/** Collapse inconsistent catalogue spellings without changing stored product data. */
export function normalizeFabric(value: string | null | undefined): string {
  const raw = (value || "").replace(/\s+/g, " ").trim();
  if (!raw) return "";
  const key = raw.toLowerCase();
  if (key === "mul cotton" || key === "mulmul cotton") return "Mul Cotton";
  if (key === "percale cotton") return "Percale Cotton";
  if (key === "waffle cotton") return "Waffle Cotton";
  if (key === "pure cotton") return "Pure Cotton";
  return raw;
}

export function fabricMatches(
  productFabric: string,
  selected: string
): boolean {
  if (!selected) return true;
  return normalizeFabric(productFabric) === normalizeFabric(selected);
}
