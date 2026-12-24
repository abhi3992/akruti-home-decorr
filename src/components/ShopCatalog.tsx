"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "./ProductCard";
import type { CatalogCategory } from "@/lib/catalog";
import {
  filterAndSortProducts,
  shopQueryString,
  uniqueFabrics,
  type ShopFilters,
  type ShopListProduct,
} from "@/lib/shop-query";
import { productSizes } from "@/lib/utils";

export type ShopProduct = ShopListProduct;

export function ShopCatalog({
  products,
  catalog,
  filters,
}: {
  products: ShopProduct[];
  catalog: CatalogCategory[];
  filters: ShopFilters;
}) {
  const router = useRouter();
  const activeCategory = catalog.find((c) => c.id === filters.category);
  const activeSub = activeCategory?.subcategories.find(
    (s) => s.id === filters.subcategory
  );
  const fabrics = uniqueFabrics(products);
  const sizeOptions = activeSub?.sizes?.length
    ? activeSub.sizes
    : activeCategory
      ? activeCategory.sizes
      : Array.from(new Set(products.flatMap((p) => productSizes(p.sizes))));

  const filtered = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters]
  );

  function update(patch: Partial<ShopFilters>) {
    const next = { ...filters, ...patch };
    if (patch.category !== undefined) {
      next.subcategory = "";
    }
    const q = shopQueryString(next);
    router.replace(q ? `/shop?${q}` : "/shop", { scroll: false });
  }

  const hasFilters = Boolean(
    filters.q ||
      filters.category ||
      filters.subcategory ||
      filters.fabric ||
      filters.size ||
      filters.min ||
      filters.max ||
      filters.stock
  );

  return (
    <>
      <div className="border-y border-[var(--line)] py-4">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => update({ category: "", subcategory: "" })}
            className={`shrink-0 border px-3.5 py-2.5 text-xs uppercase tracking-[0.12em] ${
              !filters.category
                ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                : "border-[var(--line)] text-[var(--muted)]"
            }`}
          >
            All
          </button>
          {catalog.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => update({ category: c.id })}
              className={`shrink-0 border px-3.5 py-2.5 text-xs uppercase tracking-[0.12em] ${
                filters.category === c.id
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-[var(--line)] text-[var(--muted)]"
              }`}
            >
              {c.label.replace(/\s+/g, " ").trim()}
            </button>
          ))}
        </div>

        {activeCategory && activeCategory.subcategories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => update({ subcategory: "" })}
              className={`border px-3 py-2 text-xs ${
                !filters.subcategory
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-[var(--line)] text-[var(--muted)]"
              }`}
            >
              All {activeCategory.label.replace(/\s+/g, " ").trim()}
            </button>
            {activeCategory.subcategories.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => update({ subcategory: s.id })}
                className={`border px-3 py-2 text-xs ${
                  filters.subcategory === s.id
                    ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                    : "border-[var(--line)] text-[var(--muted)]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs text-[var(--muted)]">
            Search
            <input
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              className="mt-1 min-h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
              placeholder="Name, fabric, category"
            />
          </label>
          <label className="text-xs text-[var(--muted)]">
            Fabric
            <select
              value={filters.fabric}
              onChange={(e) => update({ fabric: e.target.value })}
              className="mt-1 min-h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
            >
              <option value="">All fabrics</option>
              {fabrics.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-[var(--muted)]">
            Size
            <select
              value={filters.size}
              onChange={(e) => update({ size: e.target.value })}
              className="mt-1 min-h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
            >
              <option value="">All sizes</option>
              {sizeOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-[var(--muted)]">
            Sort
            <select
              value={filters.sort}
              onChange={(e) =>
                update({ sort: e.target.value as ShopFilters["sort"] })
              }
              className="mt-1 min-h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
            >
              <option value="popular">Popularity</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
          <label className="text-xs text-[var(--muted)]">
            Min price (₹)
            <input
              type="number"
              min={0}
              value={filters.min}
              onChange={(e) => update({ min: e.target.value })}
              className="mt-1 min-h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
            />
          </label>
          <label className="text-xs text-[var(--muted)]">
            Max price (₹)
            <input
              type="number"
              min={0}
              value={filters.max}
              onChange={(e) => update({ max: e.target.value })}
              className="mt-1 min-h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
            />
          </label>
          <label className="text-xs text-[var(--muted)]">
            Availability
            <select
              value={filters.stock}
              onChange={(e) => update({ stock: e.target.value })}
              className="mt-1 min-h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
            >
              <option value="">All pieces</option>
              <option value="in">In stock</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--muted)]">
            {filtered.length} piece{filtered.length === 1 ? "" : "s"}
          </p>
          {hasFilters && (
            <Link href="/shop" className="min-h-11 px-2 py-2 text-sm text-[var(--accent)]">
              Reset filters
            </Link>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {filtered.map((p) => (
          <ProductCard key={p.id} {...p} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-16 text-center text-[var(--muted)]">
          No products match these filters.
        </p>
      )}
    </>
  );
}
