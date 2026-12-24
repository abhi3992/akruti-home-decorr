import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { productImages, productSizes } from "@/lib/utils";
import { extractProductFacts, shortDescription } from "@/lib/product-facts";
import { AddToCart } from "@/components/AddToCart";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductDescription } from "@/components/ProductDescription";
import { ProductActions } from "@/components/ProductActions";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductFacts } from "@/components/ProductFacts";
import { ProductCard } from "@/components/ProductCard";
import { ShippingNote } from "@/components/ShippingNote";
import { JsonLd } from "@/components/JsonLd";
import { RecentlyViewed, RememberProduct } from "@/components/RecentlyViewed";
import { categoryLabelFromCatalog, getCatalog } from "@/lib/catalog";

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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Product" };
  const image = productImages(product.images)[0];
  const description = shortDescription(product.description);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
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
  const facts = extractProductFacts({
    fabric: product.fabric,
    sizes,
    description: product.description,
  });
  const [reviews, related, catalog] = await Promise.all([
    prisma.review.findMany({
      where: { productId: product.id },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    prisma.product.findMany({
      where: {
        active: true,
        id: { not: product.id },
        OR: [
          { category: product.category },
          {
            name: {
              contains: product.name.split(/[-–]/)[0]?.trim() || product.name,
              mode: "insensitive",
            },
          },
        ],
      },
      take: 4,
      orderBy: { viewCount: "desc" },
    }),
    getCatalog(),
  ]);

  const average =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: shortDescription(product.description, 300),
          image: images,
          sku: product.slug,
          brand: { "@type": "Brand", name: "Akruti Home Decor" },
          material: product.fabric || undefined,
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: (product.priceInPaise / 100).toFixed(2),
            availability:
              product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            url: `https://www.akrutihomedecor.com/product/${product.slug}`,
          },
          ...(reviews.length
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: average.toFixed(1),
                  reviewCount: reviews.length,
                },
              }
            : {}),
        }}
      />
      <RememberProduct
        slug={product.slug}
        name={product.name}
        image={main}
        priceInPaise={product.priceInPaise}
      />
      <div className="container-x pt-6 text-xs text-[var(--muted)]">
        <Link href="/shop">Shop</Link>
        <span> / </span>
        <Link href={`/shop?category=${encodeURIComponent(product.category)}`}>
          {categoryLabelFromCatalog(catalog, product.category)}
        </Link>
      </div>
      <div className="container-x grid gap-8 pb-10 pt-4 sm:gap-10 md:grid-cols-2 md:gap-12 lg:gap-14">
        <ProductGallery name={product.name} images={images} />

        <div className="flex flex-col justify-center">
          <p className="eyebrow">{product.fabric}</p>
          <h1 className="section-title mt-2">{product.name}</h1>
          <ProductDescription text={product.description} />
          <ProductFacts facts={facts} />
          <div className="mt-6 sm:mt-8">
            <AddToCart product={product} image={main} sizes={sizes} />
            <ProductActions
              productId={product.id}
              slug={product.slug}
              name={product.name}
              image={main}
              priceInPaise={product.priceInPaise}
            />
            <ShippingNote className="mt-4" />
          </div>
        </div>
      </div>
      <ProductReviews
        productId={product.id}
        initial={reviews.map((review) => ({
          id: review.id,
          author: review.author,
          rating: review.rating,
          body: review.body,
          image: review.image || "",
          createdAt: review.createdAt.toISOString(),
          verified: Boolean(review.orderId),
        }))}
      />
      {related.length > 0 && (
        <section className="container-x border-t border-[var(--line)] py-12">
          <p className="eyebrow">From the same collection</p>
          <h2 className="section-title mt-2">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} {...item} />
            ))}
          </div>
        </section>
      )}
      <RecentlyViewed excludeSlug={product.slug} />
    </>
  );
}
