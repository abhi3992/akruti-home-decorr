import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { OrderReviewLookup } from "@/components/OrderReviewLookup";
import { editorialName } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviews" };

export default async function ReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 120,
    include: { product: { select: { name: true, slug: true } } },
  });
  const count = await prisma.review.count();
  const average =
    count === 0
      ? 0
      : (
          await prisma.review.aggregate({ _avg: { rating: true } })
        )._avg.rating || 0;

  return (
    <div className="container-x pb-16 pt-10 sm:pb-20 sm:pt-14 md:pt-16">
      <p className="eyebrow">From our customers</p>
      <h1 className="section-title mt-3">Reviews</h1>
      <span className="gold-rule mt-4" />
      <p className="mt-4 max-w-xl text-sm font-light text-[var(--muted)]">
        {count} review{count === 1 ? "" : "s"}
        {count > 0 ? ` · ${average.toFixed(1)} average` : ""}
      </p>

      <div className="mt-8">
        <OrderReviewLookup />
      </div>

      <ul className="mx-auto mt-14 max-w-3xl space-y-14">
        {reviews.map((review) => (
          <li key={review.id} className="border-t border-[var(--line)] pt-10">
            <blockquote>
              <p className="font-[family-name:var(--font-display)] text-2xl font-medium italic leading-snug text-[var(--ink)] md:text-3xl">
                “{review.body}”
              </p>
              <footer className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">
                {review.author}
                <span className="mx-2 text-[var(--gold)]">·</span>
                <Link
                  href={`/product/${review.product.slug}#reviews`}
                  className="hover:text-[var(--accent)]"
                >
                  {editorialName(review.product.name)}
                </Link>
              </footer>
            </blockquote>
            {review.image ? (
              <img
                src={review.image}
                alt={`Photo from ${review.author}`}
                className="mt-6 max-h-80 w-full object-contain"
              />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
