"use client";

import Link from "next/link";
import { useState } from "react";
import {
  PUBLIC_NEW_YEAR_COUPON,
  couponRules,
  publicSaleIsLive,
  writeStoredCoupon,
} from "@/lib/coupons";

export function NewYearSaleBanner() {
  const [copied, setCopied] = useState(false);
  const code = PUBLIC_NEW_YEAR_COUPON.code;
  if (!publicSaleIsLive()) return null;
  const rules = couponRules(PUBLIC_NEW_YEAR_COUPON);

  async function saveCode() {
    writeStoredCoupon(code);
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard may be blocked */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="border-y border-[var(--line)] bg-[var(--surface)]">
      <div className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">The New Year edit</p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-[2.35rem] font-normal italic leading-[1.05] text-[var(--ink)] sm:text-[3.15rem]">
            Flat 10% on every order
          </h2>
          <span className="mx-auto mt-6 block h-px w-12 bg-[var(--accent)]" />
          <p className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
            Keep the code, then offer it when you checkout. Listed prices stay
            the same until the code is applied.
          </p>
          <ul className="mx-auto mt-4 max-w-sm space-y-1 text-left text-xs leading-relaxed text-[var(--muted)]">
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>

          <button
            type="button"
            onClick={saveCode}
            className="mx-auto mt-9 flex w-full max-w-[16rem] flex-col items-center gap-2 border border-[var(--ink)] bg-[var(--bg)] px-6 py-7 transition hover:border-[var(--accent)]"
            aria-label={`Copy coupon code ${code}`}
          >
            <span className="text-[10px] uppercase tracking-[0.28em] text-[var(--muted)]">
              {copied ? "Saved for checkout" : "Your code"}
            </span>
            <span className="font-[family-name:var(--font-display)] text-[1.65rem] tracking-[0.22em] text-[var(--ink)]">
              {code}
            </span>
          </button>
          <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
            Save for checkout
          </p>

          <div className="mt-8 flex items-center justify-center gap-8 text-[11px] uppercase tracking-[0.18em]">
            <Link
              href="/shop"
              className="border-b border-[var(--ink)] pb-1 text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Enter the shop
            </Link>
            <Link
              href="/cart"
              className="border-b border-[var(--line)] pb-1 text-[var(--muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              View the cart
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
