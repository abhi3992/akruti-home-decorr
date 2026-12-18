import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getSiteImages, getSiteContent } from "@/lib/site-settings";
import { isExternalImage } from "@/lib/utils";

export const metadata = { title: "Our Story" };
export const revalidate = 3600;

export default async function AboutPage() {
  const [images, content] = await Promise.all([
    getSiteImages(),
    getSiteContent(),
  ]);

  return (
    <>
      <section className="border-b border-[var(--line)] bg-[var(--surface)] py-12 md:py-16">
        <div className="container-x flex flex-col items-center px-1 text-center">
          <Logo href={null} size="lg" src={images.logoImage} />
          <span className="gold-rule mx-auto mt-6" />
          <p className="mt-5 max-w-xl font-[family-name:var(--font-display)] text-2xl font-medium italic leading-snug text-[var(--ink)] md:text-[1.85rem]">
            {content.aboutIntro}
          </p>
        </div>
      </section>

      <section className="container-x prose-story max-w-3xl space-y-4 py-14 md:space-y-5 md:py-20">
        <p className="eyebrow">{content.aboutEyebrow}</p>
        <h1 className="section-title">
          {content.aboutTitle}{" "}
          <span className="italic text-[var(--accent)]">
            {content.aboutTitleAccent}
          </span>
        </h1>
        <span className="gold-rule" />
        <p>{content.aboutP1}</p>
        <p className="pull">{content.aboutPull}</p>
        <p>{content.aboutP2}</p>
        <p>{content.aboutP3}</p>
        <p>{content.aboutP4}</p>
      </section>

      <section
        id="founder"
        className="scroll-mt-24 border-y border-[var(--line)] bg-[var(--bg)] py-12 md:py-16"
      >
        <div className="container-x grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div className="prose-story space-y-4 md:space-y-5">
            <p className="eyebrow">{content.founderEyebrow}</p>
            <h2 className="section-title">
              {content.founderTitle}{" "}
              <span className="italic text-[var(--accent)]">
                {content.founderTitleAccent}
              </span>
            </h2>
            <p>{content.founderP1}</p>
            <p>{content.founderP2}</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              {content.founderTagline}
            </p>
          </div>
          <div className="relative aspect-[3/4] overflow-hidden bg-[var(--line)]">
            <Image
              src={images.founderImage}
              alt="Shruti Koolwal, Founder of Akruti Home Decor"
              fill
              quality={94}
              className="object-contain object-center"
              sizes="(max-width:768px) 100vw, 50vw"
              unoptimized={isExternalImage(images.founderImage)}
            />
          </div>
        </div>
      </section>

      <section className="bg-[var(--ink)] py-16 text-center text-[var(--ivory)] md:py-20">
        <div className="container-x">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--gold)]">
            The collection
          </p>
          <h2 className="section-title mt-3 text-[var(--ivory)]">
            Bring the craft home
          </h2>
          <Link href="/shop" className="btn btn-ivory mt-8 w-full sm:w-auto">
            Shop the collection
          </Link>
        </div>
      </section>
    </>
  );
}
