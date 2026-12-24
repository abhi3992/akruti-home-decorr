import { fabricMatches, normalizeFabric } from "@/lib/fabrics";
import { productSizes } from "@/lib/utils";

export type ShopSort = "popular" | "newest" | "price-asc" | "price-desc";

export type ShopFilters = {
  q: string;
  category: string;
  subcategory: string;
  fabric: string;
  size: string;
  min: string;
  max: string;
  stock: string;
  sort: ShopSort;
};

export type ShopListProduct = {
  id: string;
  name: string;
  slug: string;
  priceInPaise: number;
  images: string;
  fabric: string;
  sizes: string;
  category: string;
  subcategory: string;
  stock: number;
  featured: boolean;
  viewCount: number;
  createdAt: Date | string;
  description?: string;
};

export function parseShopFilters(
  input: Record<string, string | string[] | undefined>
): ShopFilters {
  const read = (key: string) => {
    const value = input[key];
    return Array.isArray(value) ? value[0] || "" : value || "";
  };
  const sortRaw = read("sort");
  const sort: ShopSort =
    sortRaw === "newest" ||
    sortRaw === "price-asc" ||
    sortRaw === "price-desc" ||
    sortRaw === "popular"
      ? sortRaw
      : "popular";
  return {
    q: read("q").trim(),
    category: read("category"),
    subcategory: read("subcategory"),
    fabric: read("fabric"),
    size: read("size"),
    min: read("min"),
    max: read("max"),
    stock: read("stock"),
    sort,
  };
}

export function filterAndSortProducts(
  products: ShopListProduct[],
  filters: ShopFilters
): ShopListProduct[] {
  const minPaise = filters.min ? Math.round(Number(filters.min) * 100) : null;
  const maxPaise = filters.max ? Math.round(Number(filters.max) * 100) : null;
  const query = filters.q.toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false;
    if (filters.subcategory && product.subcategory !== filters.subcategory) {
      return false;
    }
    if (!fabricMatches(product.fabric, filters.fabric)) return false;
    if (filters.size && !productSizes(product.sizes).includes(filters.size)) {
      return false;
    }
    if (filters.stock === "in" && product.stock < 1) return false;
    if (minPaise != null && Number.isFinite(minPaise) && product.priceInPaise < minPaise) {
      return false;
    }
    if (maxPaise != null && Number.isFinite(maxPaise) && product.priceInPaise > maxPaise) {
      return false;
    }
    if (query) {
      const haystack = `${product.name} ${product.fabric} ${product.category} ${product.subcategory}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (filters.sort === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (filters.sort === "price-asc") return a.priceInPaise - b.priceInPaise;
    if (filters.sort === "price-desc") return b.priceInPaise - a.priceInPaise;
    if (b.viewCount !== a.viewCount) return b.viewCount - a.viewCount;
    return a.name.localeCompare(b.name);
  });
}

export function uniqueFabrics(products: { fabric: string }[]): string[] {
  return Array.from(
    new Set(products.map((product) => normalizeFabric(product.fabric)).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));
}

export function shopQueryString(filters: Partial<ShopFilters>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value || (key === "sort" && value === "popular")) continue;
    params.set(key, String(value));
  }
  return params.toString();
}
