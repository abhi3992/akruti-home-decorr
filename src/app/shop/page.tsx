import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ShopCatalog } from "@/components/ShopCatalog";
import { getCatalog } from "@/lib/catalog";

/** Long ISR window — served from CDN; admin edits still bust cache via revalidatePath */
export const revalidate = 3600;
export const metadata = { title: "Shop" };

export default async function ShopPage() {
  const [products, catalog] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        priceInPaise: true,
        images: true,
        fabric: true,
        sizes: true,
        category: true,
        subcategory: true,
      },
    }),
    getCatalog(),
  ]);

  return (
    <div className="container-x pb-16 pt-8 sm:pb-20 sm:pt-10 md:pt-12">
      <div className="mb-6 sm:mb-8">
        <p className="eyebrow">The collection</p>
        <h1 className="section-title mt-2">Shop all</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          Flat 10% on every order this New Year. Use{" "}
          <span className="font-[family-name:var(--font-display)] tracking-[0.08em] text-[var(--ink)]">
            NEWYEAR10
          </span>{" "}
          at checkout.
        </p>
      </div>

      <Suspense
        fallback={
          <p className="py-8 text-sm text-[var(--muted)]">Loading shop…</p>
        }
      >
        <ShopCatalog products={products} catalog={catalog} />
      </Suspense>
    </div>
  );
}
