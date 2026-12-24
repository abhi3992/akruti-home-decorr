"use client";

import { useState } from "react";
import Image from "next/image";
import { isExternalImage } from "@/lib/utils";

type Props = {
  name: string;
  images: string[];
};

export function ProductGallery({ name, images }: Props) {
  const list = images.length > 0 ? images : ["/products/sky-voyage.jpg"];
  const [active, setActive] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const main = list[Math.min(active, list.length - 1)];

  function go(delta: number) {
    setActive((current) => (current + delta + list.length) % list.length);
  }

  return (
    <div>
      <div
        className="relative aspect-[3/4] overflow-hidden bg-[var(--line)]"
        onTouchStart={(event) => setTouchX(event.changedTouches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchX == null) return;
          const dx = (event.changedTouches[0]?.clientX ?? touchX) - touchX;
          if (dx > 40) go(-1);
          if (dx < -40) go(1);
          setTouchX(null);
        }}
      >
        <Image
          src={main}
          alt={`${name} — photo ${active + 1} of ${list.length}`}
          fill
          priority
          quality={90}
          unoptimized={isExternalImage(main)}
          className="object-cover"
          sizes="(max-width:768px) 100vw, 50vw"
        />
        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-white/90 text-lg"
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-white/90 text-lg"
              aria-label="Next photo"
            >
              ›
            </button>
            <p className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white/90 px-2 py-1 text-[11px] tracking-[0.12em]">
              {active + 1} / {list.length}
            </p>
          </>
        )}
      </div>

      {list.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {list.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-16 w-14 shrink-0 overflow-hidden border-2 transition ${
                i === active
                  ? "border-[var(--ink)]"
                  : "border-transparent opacity-80 hover:opacity-100"
              }`}
              aria-label={`View photo ${i + 1} of ${name}`}
              aria-pressed={i === active}
            >
              <Image
                src={src}
                alt=""
                fill
                className="object-cover"
                sizes="56px"
                unoptimized={isExternalImage(src)}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
