import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { OrderReviewLookup } from "@/components/OrderReviewLookup";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Reviews",
  description:
    "Customer reviews for Akruti Home Decor handblock textiles. Reviews can be submitted with an order number and checkout email.",
  alternates: { canonical: "/reviews" },
};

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
    <div className="container-x pb-16 pt-8 sm:pb-20 sm:pt-10 md:pt-14">
      <p className="eyebrow">From our customers</p>
      <h1 className="section-title mt-2">Reviews</h1>
      <p className="mt-3 max-w-xl text-sm text-[var(--muted)]">
        {count} review{count === 1 ? "" : "s"}
        {count > 0 ? ` · ${average.toFixed(1)} average` : ""}
      </p>
      <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
        A verified purchase label appears only when the review is linked to a
        matching order.
      </p>

      <div className="mt-8">
        <OrderReviewLookup />
      </div>

      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <li
            key={review.id}
            className="border border-[var(--line)] bg-[var(--surface)] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{review.author}</p>
                {review.orderId ? (
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[var(--sage)]">
                    Verified purchase
                  </p>
                ) : null}
                <Link
                  href={`/product/${review.product.slug}#reviews`}
                  className="mt-1 block text-sm text-[var(--accent)] hover:underline"
                >
                  {review.product.name}
                </Link>
              </div>
              <p className="shrink-0 text-sm text-[var(--accent)]">
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              {review.body}
            </p>
            {review.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={review.image}
                alt={`Customer photograph from ${review.author} for ${review.product.name}`}
                className="mt-3 aspect-[4/3] w-full object-cover"
              />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
