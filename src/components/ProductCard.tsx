"use client";

import Link from "next/link";
import Image from "next/image";
import {
  editorialName,
  formatINR,
  isExternalImage,
  productImages,
  quietLabel,
} from "@/lib/utils";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";

type ProductCardProps = {
  id: string;
  name: string;
  slug: string;
  priceInPaise: number;
  images: string;
  fabric: string;
  sizes: string;
};

export function ProductCard({
  id,
  name,
  slug,
  priceInPaise,
  images,
  fabric,
  sizes,
}: ProductCardProps) {
  const { addItem } = useCart();
  const { toggle, has } = useWishlist();
  const wished = has(id);
  const image = (
    productImages(images)[0] || "/products/sky-voyage.jpg"
  ).replace(/\.png$/i, ".jpg");
  let firstSize = "4-5Y";
  try {
    const parsed = JSON.parse(sizes);
    if (Array.isArray(parsed) && parsed[0]) firstSize = String(parsed[0]);
  } catch {
    /* ignore */
  }

  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-square overflow-hidden border border-transparent bg-[var(--bg)] transition-colors duration-300 group-hover:border-[var(--gold)]">
        <Link href={`/product/${slug}`} prefetch className="absolute inset-0 block">
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width:640px) 50vw, (max-width:768px) 45vw, 25vw"
            quality={75}
            unoptimized={isExternalImage(image)}
            className="object-contain object-center p-1.5 transition-transform duration-500 group-hover:scale-[1.03] sm:p-2"
          />
        </Link>
        <button
          type="button"
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--ivory)]/90 text-[var(--ink)] backdrop-blur-sm transition hover:border-[var(--accent)] sm:h-10 sm:w-10"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle({
              productId: id,
              slug,
              name,
              image,
              priceInPaise,
            });
          }}
        >
          <HeartIcon filled={wished} />
        </button>
      </div>
      <div className="flex flex-1 flex-col pt-3.5 sm:pt-4">
        <Link
          href={`/product/${slug}`}
          prefetch
          className="line-clamp-2 font-[family-name:var(--font-display)] text-[1.25rem] font-medium leading-snug decoration-[var(--gold)] decoration-1 underline-offset-4 transition group-hover:text-[var(--accent)] group-hover:underline sm:text-[1.45rem]"
        >
          {editorialName(name)}
        </Link>
        <p className="mt-1.5 truncate text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
          {[quietLabel(fabric), firstSize].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-2 font-[family-name:var(--font-display)] text-xl text-[var(--ink)]">
          {formatINR(priceInPaise)}
        </p>
        <button
          type="button"
          className="btn btn-outline mt-4 hidden w-full sm:mt-auto sm:inline-flex"
          onClick={() =>
            addItem({
              productId: id,
              slug,
              name,
              image,
              size: firstSize,
              priceInPaise,
            })
          }
        >
          Add to bag
        </button>
      </div>
    </article>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill={filled ? "var(--accent)" : "none"}
      stroke={filled ? "var(--accent)" : "currentColor"}
      strokeWidth="1.8"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
      />
    </svg>
  );
}
