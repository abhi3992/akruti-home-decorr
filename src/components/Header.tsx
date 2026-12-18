"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";
import { Logo } from "./Logo";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "Our Story" },
  { href: "/reviews", label: "Reviews" },
];

export function Header({ logoSrc }: { logoSrc?: string }) {
  const { itemCount } = useCart();
  const { count: wishCount } = useWishlist();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--ivory)]/95 ${open ? "" : "backdrop-blur-md"}`}>
      <div className="container-x flex items-center justify-between gap-3 py-3.5 sm:gap-4 sm:py-4">
        <Logo priority size="md" src={logoSrc} />

        {/* Desktop nav from lg up — tablets use the hamburger */}
        <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch
              className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/wishlist"
            prefetch
            className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            Wishlist{wishCount > 0 ? ` (${wishCount})` : ""}
          </Link>
          <Link
            href="/cart"
            prefetch
            className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            Bag{itemCount > 0 ? ` (${itemCount})` : ""}
          </Link>
        </nav>

        <div className="flex items-center gap-1 lg:hidden">
          <Link
            href="/wishlist"
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[11px] uppercase tracking-[0.12em] text-[var(--ink)]"
          >
            Wish{wishCount > 0 ? ` (${wishCount})` : ""}
          </Link>
          <Link
            href="/cart"
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[11px] uppercase tracking-[0.12em] text-[var(--ink)]"
          >
            Bag{itemCount > 0 ? ` (${itemCount})` : ""}
          </Link>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[11px] uppercase tracking-[0.12em]"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[var(--ivory)] lg:hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <Logo size="md" src={logoSrc} />
            <button
              type="button"
              className="text-[11px] uppercase tracking-[0.22em]"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>
          <nav className="flex flex-1 flex-col justify-center gap-7 px-8 pb-16">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="font-[family-name:var(--font-display)] text-5xl font-medium leading-none text-[var(--ink)]"
              >
                {l.label}
              </Link>
            ))}
            <span className="gold-rule mt-2" />
            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="text-[12px] uppercase tracking-[0.22em] text-[var(--muted)]"
            >
              Wishlist{wishCount > 0 ? ` (${wishCount})` : ""}
            </Link>
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="text-[12px] uppercase tracking-[0.22em] text-[var(--muted)]"
            >
              Bag{itemCount > 0 ? ` (${itemCount})` : ""}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
