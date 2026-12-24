import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productImages } from "@/lib/utils";
import { normalizeFabric } from "@/lib/fabrics";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const products = await prisma.product.findMany({
    where: {
      active: true,
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { fabric: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
        { subcategory: { contains: q, mode: "insensitive" } },
      ],
    },
    take: 8,
    orderBy: [{ viewCount: "desc" }, { name: "asc" }],
    select: {
      name: true,
      slug: true,
      fabric: true,
      priceInPaise: true,
      images: true,
      stock: true,
    },
  });

  return NextResponse.json({
    results: products.map((product) => ({
      name: product.name,
      slug: product.slug,
      fabric: normalizeFabric(product.fabric),
      priceInPaise: product.priceInPaise,
      image: productImages(product.images)[0] || "",
      inStock: product.stock > 0,
    })),
  });
}
