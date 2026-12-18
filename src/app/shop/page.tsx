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
    <div className="container-x pb-16 pt-10 sm:pb-20 sm:pt-14 md:pt-16">
      <div className="mb-8 max-w-2xl sm:mb-10">
        <p className="eyebrow">The collection</p>
        <h1 className="section-title mt-3">Shop</h1>
        <span className="gold-rule mt-4" />
        <p className="mt-4 max-w-lg text-sm font-light leading-relaxed text-[var(--muted)] md:text-base">
          Handblock bedsheets, dohars, quilts and robes — printed in our workshop
          for the way a home is lived in.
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
