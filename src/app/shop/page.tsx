import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ShopCatalog } from "@/components/ShopCatalog";
import { getCatalog } from "@/lib/catalog";
import { parseShopFilters } from "@/lib/shop-query";
import { publicSaleIsLive, PUBLIC_NEW_YEAR_COUPON } from "@/lib/coupons";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop handblock bedsheets, dohars, quilts, towels, bathrobes and bedding from Akruti Home Decor.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseShopFilters(params);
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
        stock: true,
        featured: true,
        viewCount: true,
        createdAt: true,
      },
    }),
    getCatalog(),
  ]);

  return (
    <div className="container-x pb-16 pt-8 sm:pb-20 sm:pt-10 md:pt-12">
      <div className="mb-6 sm:mb-8">
        <p className="eyebrow">The collection</p>
        <h1 className="section-title mt-2">Shop all</h1>
        {publicSaleIsLive() ? (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
            Flat {PUBLIC_NEW_YEAR_COUPON.percentOff}% on every order this New
            Year. Use {PUBLIC_NEW_YEAR_COUPON.code} at checkout. Listed prices
            stay the same until the code is applied. No end date is recorded for
            this code.
          </p>
        ) : null}
      </div>

      <ShopCatalog
        products={products.map((product) => ({
          ...product,
          createdAt: product.createdAt.toISOString(),
        }))}
        catalog={catalog}
        filters={filters}
      />
    </div>
  );
}
