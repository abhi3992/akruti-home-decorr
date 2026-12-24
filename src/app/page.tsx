import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteImages, getSiteContent } from "@/lib/site-settings";
import { getCatalog } from "@/lib/catalog";
import { isExternalImage, productImages } from "@/lib/utils";
import { ProductCard } from "@/components/ProductCard";
import { NewYearSaleBanner } from "@/components/NewYearSaleBanner";
import { JsonLd } from "@/components/JsonLd";
import { RecentlyViewed } from "@/components/RecentlyViewed";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: "Akruti Home Decor · Handblock home textiles",
  },
  description:
    "Handblock bedsheets, dohars, quilts, robes and home textiles from Akruti Home Decor.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [products, images, content, catalog, reviews] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    }),
    getSiteImages(),
    getSiteContent(),
    getCatalog(),
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { product: { select: { name: true, slug: true } } },
    }),
  ]);

  const bestsellers = [...products]
    .sort((a, b) => b.viewCount - a.viewCount || a.name.localeCompare(b.name))
    .slice(0, 4);
  const newest = [...products]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 4);
  const gifting = products
    .filter((product) =>
      /gift/i.test(`${product.name} ${product.description}`)
    )
    .slice(0, 4);
  const categories = catalog
    .map((category) => {
      const match = products.find((product) => product.category === category.id);
      return match
        ? {
            id: category.id,
            label: category.label.replace(/\s+/g, " ").trim(),
            image: productImages(match.images)[0] || images.heroImage,
            name: match.name,
          }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Akruti Home Decor",
          url: "https://www.akrutihomedecor.com",
          logo: "https://www.akrutihomedecor.com/logo-transparent.png",
          sameAs: [content.instagramUrl],
        }}
      />

      <section className="bg-[var(--ink)]">
        <h1 className="sr-only">{content.heroTitle}</h1>
        <div className="relative">
          {/* Natural aspect so the painted AKRUTI mark on the right stays fully in view */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images.heroImage}
            alt="Akruti Home Decor handblock textiles with the painted brand mark"
            className="block h-auto w-full"
          />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-black/65 via-black/30 to-transparent md:block" />
          <div className="container-x absolute inset-0 z-10 hidden flex-col justify-center md:flex">
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/85">
                {content.heroEyebrow}
              </p>
              <p className="mt-4 font-[family-name:var(--font-display)] text-5xl leading-[1.12] text-white lg:text-6xl">
                {content.heroTitle}
              </p>
              <p className="mt-4 max-w-md text-base leading-relaxed text-white/90">
                {content.heroSubtitle}
              </p>
              <div className="mt-8 flex flex-row items-center gap-3">
                <Link
                  href="/shop"
                  className="btn btn-dark min-h-12 bg-white px-6 text-[0.8rem] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white"
                >
                  Shop collection
                </Link>
                <Link
                  href="/about"
                  className="btn min-h-12 border border-white/90 px-6 text-[0.8rem] text-white hover:bg-white hover:text-[var(--ink)]"
                >
                  Our story
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--surface)] px-5 pb-8 pt-6 md:hidden">
          <p className="text-center text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
            {content.heroEyebrow}
          </p>
          <p className="mt-2 text-center font-[family-name:var(--font-display)] text-[1.75rem] leading-[1.2] text-[var(--ink)]">
            {content.heroTitle}
          </p>
          <p className="mx-auto mt-2.5 max-w-sm text-center text-sm leading-relaxed text-[var(--muted)]">
            {content.heroSubtitle}
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link href="/shop" className="btn btn-dark min-h-12 w-full">
              Shop collection
            </Link>
            <Link href="/about" className="btn btn-outline min-h-12 w-full">
              Our story
            </Link>
          </div>
        </div>
      </section>

      <NewYearSaleBanner />

      <section className="container-x py-12 sm:py-14 md:py-20">
        <p className="eyebrow">The collection</p>
        <h2 className="section-title mt-2">Shop by category</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/shop?category=${encodeURIComponent(category.id)}`}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--line)]">
                <Image
                  src={category.image}
                  alt={`${category.label} — ${category.name}`}
                  fill
                  className="object-cover"
                  sizes="(max-width:768px) 50vw, 25vw"
                  unoptimized={isExternalImage(category.image)}
                />
              </div>
              <p className="mt-3 font-[family-name:var(--font-display)] text-lg">
                {category.label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[var(--surface)]">
        <div className="container-x py-12 sm:py-14 md:py-20">
          <div className="mb-6 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Most viewed</p>
              <h2 className="section-title mt-1.5">Bestsellers</h2>
            </div>
            <Link href="/shop?sort=popular" className="text-sm text-[var(--accent)]">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-12 sm:py-14 md:py-20">
        <div className="mb-6 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Just listed</p>
            <h2 className="section-title mt-1.5">New arrivals</h2>
          </div>
          <Link href="/shop?sort=newest" className="text-sm text-[var(--accent)]">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {newest.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>

      <section className="bg-[var(--bg)] py-10 sm:py-12 md:py-20">
        <div className="container-x grid items-center gap-6 md:grid-cols-2 md:gap-14">
          <div className="relative -mx-4 aspect-[4/5] overflow-hidden bg-[var(--line)] sm:mx-0 sm:aspect-[3/4]">
            <Image
              src={images.homeStoryImage}
              alt="Handblock printed textile from the Akruti workshop"
              fill
              quality={80}
              className="object-cover object-center"
              sizes="(max-width:768px) 100vw, 50vw"
              unoptimized={isExternalImage(images.homeStoryImage)}
            />
          </div>
          <div className="prose-story space-y-3.5 md:space-y-5">
            <p className="eyebrow">{content.homeStoryEyebrow}</p>
            <h2 className="section-title text-[1.55rem] sm:text-[1.75rem]">
              {content.homeStoryTitle}{" "}
              <span className="italic text-[var(--accent)]">
                {content.homeStoryTitleAccent}
              </span>
            </h2>
            <p>{content.homeStoryP1}</p>
            <p className="pull text-[1.1rem] md:text-[1.25rem]">
              {content.homeStoryPull}
            </p>
            <p className="hidden sm:block">{content.homeStoryP2}</p>
            <Link href="/about" className="btn btn-outline mt-2 w-full sm:w-auto">
              Read our full story
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--surface)] py-10 sm:py-12 md:py-20">
        <div className="container-x grid items-center gap-6 md:grid-cols-2 md:gap-14">
          <div className="relative -mx-4 order-1 aspect-[4/5] overflow-hidden bg-[var(--line)] sm:mx-0 sm:aspect-[3/4] md:order-2">
            <Image
              src={images.founderImage}
              alt="Shruti Koolwal, Founder of Akruti Home Decor"
              fill
              quality={90}
              className="object-cover object-[center_15%]"
              sizes="(max-width:768px) 100vw, 50vw"
              unoptimized={isExternalImage(images.founderImage)}
            />
          </div>
          <div className="prose-story order-2 space-y-3.5 md:order-1 md:space-y-5">
            <p className="eyebrow">{content.founderEyebrow}</p>
            <h2 className="section-title text-[1.55rem] sm:text-[1.75rem]">
              {content.founderTitle}{" "}
              <span className="italic text-[var(--accent)]">
                {content.founderTitleAccent}
              </span>
            </h2>
            <p>{content.founderP1}</p>
            <p className="hidden sm:block">{content.founderP2}</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              {content.founderTagline}
            </p>
            <Link
              href="/about#founder"
              className="btn btn-outline mt-1 w-full sm:w-auto"
            >
              Meet Shruti
            </Link>
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="container-x py-12 sm:py-14 md:py-20">
          <p className="eyebrow">From our customers</p>
          <h2 className="section-title mt-2">From our customers</h2>
          <p className="mt-3 max-w-xl text-sm text-[var(--muted)]">
            Reviews already published on the shop. Photographs appear only when
            a customer added one with the review.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="border border-[var(--line)] bg-[var(--surface)] p-4"
              >
                {review.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={review.image}
                    alt={`Customer photograph from ${review.author} for ${review.product.name}`}
                    className="mb-4 aspect-[4/3] w-full object-cover"
                  />
                ) : null}
                <p className="text-sm text-[var(--accent)]">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {review.body}
                </p>
                <p className="mt-3 text-sm font-medium">{review.author}</p>
                <Link
                  href={`/product/${review.product.slug}`}
                  className="mt-1 block text-xs text-[var(--accent)]"
                >
                  {review.product.name}
                </Link>
              </article>
            ))}
          </div>
          <Link href="/reviews" className="btn btn-outline mt-8 inline-flex">
            Read all reviews
          </Link>
        </section>
      )}

      {gifting.length > 0 && (
        <section className="bg-[var(--surface)]">
          <div className="container-x py-12 sm:py-14 md:py-20">
            <p className="eyebrow">Thoughtful gifting</p>
            <h2 className="section-title mt-2">Pieces described for gifting</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
              {content.ctaBody}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {gifting.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <RecentlyViewed />

      <section className="border-b border-[var(--line)] bg-[var(--bg)] py-10 text-center sm:py-12 md:py-14">
        <div className="container-x max-w-2xl">
          <h2 className="section-title text-[1.55rem] sm:text-[1.75rem]">
            {content.ctaTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] md:mt-4 md:text-base">
            {content.ctaBody}
          </p>
          <Link
            href="/shop"
            className="btn btn-dark mt-6 min-h-12 w-full sm:mt-8 sm:w-auto"
          >
            Shop now
          </Link>
        </div>
      </section>
    </>
  );
}
