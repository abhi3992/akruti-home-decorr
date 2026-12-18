import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteImages, getSiteContent } from "@/lib/site-settings";
import { isExternalImage } from "@/lib/utils";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 3600;

export default async function HomePage() {
  const [products, images, content] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      take: 12,
    }),
    getSiteImages(),
    getSiteContent(),
  ]);
  const edit = [
    ...products.filter((p) => p.featured),
    ...products.filter((p) => !p.featured),
  ].slice(0, 6);

  return (
    <>
      <section className="relative isolate bg-[var(--ink)]">
        {/* Full photograph, not a cover crop, so the mark on the right stays intact */}
        <div className="relative w-full">
          <img
            src={images.heroImage}
            alt="Akruti handblock textiles"
            className="block h-auto w-full"
            fetchPriority="high"
          />
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#1c1612]/72 via-[#1c1612]/28 to-transparent md:block" />
          <div className="pointer-events-none absolute inset-3 border border-[#eadcc4]/45 md:inset-6" />
          <div className="rise-in container-x absolute inset-0 z-10 hidden flex-col justify-center md:flex">
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.32em] text-[#eadcc4]">
                {content.heroEyebrow}
              </p>
              <span className="gold-rule mt-4" />
              <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl font-medium leading-[1.02] text-[var(--ivory)] lg:text-6xl">
                {content.heroTitle}
              </h1>
              <p className="mt-4 max-w-md text-base font-light leading-relaxed text-white/80">
                {content.heroSubtitle}
              </p>
              <div className="mt-7 flex flex-row items-center gap-3">
                <Link href="/shop" className="btn btn-ivory btn-hero">
                  Shop the collection
                </Link>
                <Link
                  href="/about"
                  className="btn btn-hero border border-white/75 text-[var(--ivory)] hover:bg-[var(--ivory)] hover:text-[var(--ink)]"
                >
                  Our story
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--surface)] px-5 py-8 md:hidden">
          <p className="eyebrow">{content.heroEyebrow}</p>
          <span className="gold-rule mt-3" />
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-[2.15rem] font-medium leading-[1.08] text-[var(--ink)]">
            {content.heroTitle}
          </h1>
          <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-[var(--muted)]">
            {content.heroSubtitle}
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link href="/shop" className="btn btn-dark w-full">
              Shop the collection
            </Link>
            <Link href="/about" className="btn btn-outline w-full">
              Our story
            </Link>
          </div>
        </div>
      </section>

      <div className="silk-marquee" aria-hidden="true">
        <div className="silk-track">
          {Array.from({ length: 2 }).map((_, loop) => (
            <p key={loop} className="flex">
              {[
                "Handblock",
                "Percale",
                "Waffle",
                "Dohar",
                "Quilt",
                "Robe",
                "The workshop",
                "For the home",
              ].map((word) => (
                <span key={`${loop}-${word}`}>
                  {word}
                  <span className="mx-1 text-[var(--gold)]"> · </span>
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      <section className="container-x py-14 sm:py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-3 md:mb-12">
          <div className="min-w-0">
            <p className="eyebrow">The edit</p>
            <h2 className="section-title mt-3">Six pieces for the home</h2>
            <span className="gold-rule mt-4" />
          </div>
          <Link
            href="/shop"
            className="shrink-0 pb-0.5 text-[11px] uppercase tracking-[0.2em] text-[var(--accent)] hover:text-[var(--ink)]"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-8">
          {edit.map((p) => (
            <ProductCard key={p.id} {...p} />
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[var(--bg)] py-14 md:py-24">
        <p className="watermark absolute -left-2 top-4 text-[22vw] md:top-8">Akruti</p>
        <div className="container-x relative grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div className="border border-[var(--gold)] bg-[var(--surface)] p-3 md:p-5">
            <img
              src={images.homeStoryImage}
              alt="Akruti handblock textile"
              className="mx-auto block max-h-[72vh] w-full object-contain"
            />
          </div>
          <div>
            <p className="eyebrow">{content.homeStoryEyebrow}</p>
            <h2 className="section-title mt-3">
              {content.homeStoryTitle}{" "}
              <span className="italic text-[var(--accent)]">
                {content.homeStoryTitleAccent}
              </span>
            </h2>
            <span className="gold-rule mt-4" />
            <div className="prose-story mt-5 space-y-4">
              <p>{content.homeStoryP1}</p>
              <p className="pull">{content.homeStoryPull}</p>
              <p>{content.homeStoryP2}</p>
            </div>
            <Link href="/about" className="btn btn-outline mt-8">
              Read our full story
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow">The making</p>
          <h2 className="section-title mt-3">From block to bed</h2>
          <span className="gold-rule mt-4" />
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["01", "The block", "Cut in wood, one motif at a time."],
              ["02", "The print", "Each impression placed by hand."],
              ["03", "The wash", "Cotton softened before it is finished."],
              ["04", "The bed", "Made for the home it lives in."],
            ].map(([num, title, note]) => (
              <li key={num} className="relative pt-8">
                <p className="watermark watermark-gold absolute left-0 top-0 text-7xl">
                  {num}
                </p>
                <p className="relative font-[family-name:var(--font-display)] text-3xl text-[var(--ink)]">
                  {title}
                </p>
                <p className="relative mt-2 text-sm font-light leading-relaxed text-[var(--muted)]">
                  {note}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--bg)] py-14 sm:py-16 md:py-24">
        <div className="container-x grid items-center gap-6 md:grid-cols-2 md:gap-14">
          <div className="relative -mx-4 order-1 aspect-[4/5] overflow-hidden bg-[var(--line)] sm:mx-0 sm:aspect-[3/4] md:order-2">
            <Image
              src={images.founderImage}
              alt="Shruti Koolwal, Founder of Akruti Home Decor"
              fill
              quality={90}
              className="object-contain object-center"
              sizes="(max-width:768px) 100vw, 50vw"
              unoptimized={isExternalImage(images.founderImage)}
            />
          </div>
          <div className="prose-story order-2 space-y-3.5 md:order-1 md:space-y-5">
            <p className="eyebrow">{content.founderEyebrow}</p>
            <h2 className="section-title">
              {content.founderTitle}{" "}
              <span className="italic text-[var(--accent)]">
                {content.founderTitleAccent}
              </span>
            </h2>
            <span className="gold-rule" />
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

      <section className="relative overflow-hidden bg-[var(--ink)] py-16 text-center text-[var(--ivory)] sm:py-20 md:py-28">
        <p className="watermark watermark-light absolute inset-x-0 top-6 text-center text-[18vw]">
          Home
        </p>
        <div className="container-x relative max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--gold)]">
            Akruti
          </p>
          <h2 className="section-title mt-4 text-[var(--ivory)]">
            {content.ctaTitle}
          </h2>
          <span className="gold-rule mx-auto mt-5" />
          <p className="mx-auto mt-5 max-w-lg text-sm font-light leading-relaxed text-white/70 md:text-base">
            {content.ctaBody}
          </p>
          <Link href="/shop" className="btn btn-ivory mt-8 w-full sm:w-auto">
            Enter the shop
          </Link>
        </div>
      </section>
    </>
  );
}
