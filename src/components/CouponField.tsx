"use client";

import { useEffect, useState } from "react";
import { formatINR } from "@/lib/utils";
import {
  discountPaise,
  PUBLIC_NEW_YEAR_COUPON,
  readStoredCoupon,
  writeStoredCoupon,
} from "@/lib/coupons";

export type AppliedCoupon = {
  code: string;
  percentOff: number;
  label: string;
};

export { readStoredCoupon, writeStoredCoupon };

export function CouponField({
  subtotalPaise,
  onApplied,
}: {
  subtotalPaise: number;
  onApplied: (coupon: AppliedCoupon | null) => void;
}) {
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<AppliedCoupon | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const stored = readStoredCoupon();
    if (!stored) return;
    setCode(stored);
    void applyCode(stored, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    onApplied(applied);
  }, [applied, onApplied]);

  async function applyCode(raw: string, silent = false) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        `/api/coupons?code=${encodeURIComponent(raw)}&subtotal=${subtotalPaise}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid coupon");
      const next: AppliedCoupon = {
        code: data.code,
        percentOff: data.percentOff,
        label: data.label,
      };
      setApplied(next);
      setCode(next.code);
      writeStoredCoupon(next.code);
    } catch (err) {
      setApplied(null);
      writeStoredCoupon("");
      if (!silent) {
        setError(err instanceof Error ? err.message : "Invalid coupon");
      }
    } finally {
      setBusy(false);
    }
  }

  function clearCoupon() {
    setApplied(null);
    setCode("");
    setError("");
    writeStoredCoupon("");
  }

  const discount = applied
    ? discountPaise(subtotalPaise, applied.percentOff)
    : 0;

  return (
    <div className="space-y-3">
      <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">
        The New Year edit
      </p>
      {!applied && (
        <p className="text-xs leading-relaxed text-[var(--muted)]">
          Flat 10% with{" "}
          <button
            type="button"
            className="font-[family-name:var(--font-display)] text-base tracking-[0.12em] text-[var(--ink)]"
            onClick={() => {
              setCode(PUBLIC_NEW_YEAR_COUPON.code);
              void applyCode(PUBLIC_NEW_YEAR_COUPON.code);
            }}
          >
            {PUBLIC_NEW_YEAR_COUPON.code}
          </button>
        </p>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          disabled={Boolean(applied) || busy}
          placeholder="Code"
          className="min-h-11 flex-1 border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm uppercase tracking-[0.14em] outline-none focus:border-[var(--ink)] disabled:opacity-70"
        />
        {applied ? (
          <button
            type="button"
            onClick={clearCoupon}
            className="btn btn-outline min-h-11 shrink-0 px-3 text-[11px]"
          >
            Remove
          </button>
        ) : (
          <button
            type="button"
            disabled={busy || !code.trim()}
            onClick={() => applyCode(code)}
            className="btn btn-dark min-h-11 shrink-0 px-3 text-[11px] disabled:opacity-50"
          >
            {busy ? "…" : "Apply"}
          </button>
        )}
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      {applied && (
        <p className="text-sm text-emerald-700">
          {applied.label} (−{formatINR(discount)})
        </p>
      )}
    </div>
  );
}
