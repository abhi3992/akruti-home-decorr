"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatINR, isExternalImage } from "@/lib/utils";

export type RecentProduct = {
  slug: string;
  name: string;
  image: string;
  priceInPaise: number;
};

const KEY = "akruti-recent";

export function rememberProduct(product: RecentProduct) {
  try {
    const raw = localStorage.getItem(KEY);
    const current = raw ? (JSON.parse(raw) as RecentProduct[]) : [];
    const next = [product, ...current.filter((item) => item.slug !== product.slug)].slice(0, 8);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function RecentlyViewed({ excludeSlug }: { excludeSlug?: string }) {
  const [items, setItems] = useState<RecentProduct[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const current = raw ? (JSON.parse(raw) as RecentProduct[]) : [];
      setItems(current.filter((item) => item.slug !== excludeSlug).slice(0, 4));
    } catch {
      setItems([]);
    }
  }, [excludeSlug]);

  if (items.length === 0) return null;

  return (
    <section className="container-x border-t border-[var(--line)] py-12">
      <p className="eyebrow">Continue looking</p>
      <h2 className="section-title mt-2">Recently viewed</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((item) => (
          <Link key={item.slug} href={`/product/${item.slug}`} className="group">
            <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg)]">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="(max-width:768px) 50vw, 25vw"
                  unoptimized={isExternalImage(item.image)}
                />
              ) : null}
            </div>
            <p className="mt-2 line-clamp-2 font-[family-name:var(--font-display)] text-sm">
              {item.name}
            </p>
            <p className="mt-1 text-sm">{formatINR(item.priceInPaise)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function RememberProduct({
  slug,
  name,
  image,
  priceInPaise,
}: RecentProduct) {
  useEffect(() => {
    rememberProduct({ slug, name, image, priceInPaise });
  }, [slug, name, image, priceInPaise]);
  return null;
}
