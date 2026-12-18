import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { editorialName, productImages, productSizes, quietLabel } from "@/lib/utils";
import { AddToCart } from "@/components/AddToCart";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductDescription } from "@/components/ProductDescription";
import { ProductActions } from "@/components/ProductActions";
import { ProductReviews } from "@/components/ProductReviews";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const products = await prisma.product.findMany({
      where: { active: true },
      select: { slug: true },
      take: 100,
    });
    return products.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  return { title: product?.name || "Product" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, active: true },
  });
  if (!product) notFound();

  const images = productImages(product.images);
  const sizes = productSizes(product.sizes);
  const main = images[0] || "/products/sky-voyage.jpg";
  const reviews = await prisma.review.findMany({
    where: { productId: product.id },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  return (
    <>
    <div className="container-x grid gap-8 pb-10 pt-8 sm:gap-10 sm:pt-10 md:grid-cols-2 md:gap-12 md:pt-12 lg:gap-14">
      <ProductGallery name={product.name} images={images} />

      <div className="flex flex-col justify-center">
        <p className="eyebrow">{quietLabel(product.fabric)}</p>
        <h1 className="section-title mt-3">{editorialName(product.name)}</h1>
        <div className="mt-6 sm:mt-8">
          <AddToCart product={product} image={main} sizes={sizes} />
          <ProductActions
            productId={product.id}
            slug={product.slug}
            name={product.name}
            image={main}
            priceInPaise={product.priceInPaise}
          />
        </div>
      </div>
    </div>
    <details className="container-x group border-t border-[var(--line)] py-6">
      <summary className="cursor-pointer list-none text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
        <span className="group-open:hidden">Details</span>
        <span className="hidden group-open:inline">Hide details</span>
      </summary>
      <div className="max-w-2xl pt-6">
        <p className="text-sm text-[var(--muted)]">{product.name}</p>
        <ProductDescription text={product.description} />
      </div>
    </details>
    <ProductReviews
      productId={product.id}
      initial={reviews.map((review) => ({
        id: review.id,
        author: review.author,
        rating: review.rating,
        body: review.body,
        image: review.image || "",
        createdAt: review.createdAt.toISOString(),
      }))}
    />
    </>
  );
}
