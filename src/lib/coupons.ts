export type Coupon = {
  code: string;
  percentOff: number;
  label: string;
  /** public = safe to advertise; personal = share privately only */
  kind: "public" | "personal";
};

/** Public New Year sale — advertise on the homepage. */
export const PUBLIC_NEW_YEAR_COUPON: Coupon = {
  code: "NEWYEAR10",
  percentOff: 10,
  label: "New Year sale — 10% off",
  kind: "public",
};

/**
 * Personal gift code — share privately with a specific customer.
 * Do not put this on the homepage or in the announcement bar.
 */
export const PERSONAL_GIFT_COUPON: Coupon = {
  code: "AKRUTI1501",
  percentOff: 15,
  label: "Personal gift — 15% off",
  kind: "personal",
};

const COUPONS: Coupon[] = [PUBLIC_NEW_YEAR_COUPON, PERSONAL_GIFT_COUPON];

export function normalizeCouponCode(raw: string | null | undefined): string {
  return (raw || "").trim().toUpperCase().replace(/\s+/g, "");
}

export function findCoupon(raw: string | null | undefined): Coupon | null {
  const code = normalizeCouponCode(raw);
  if (!code) return null;
  return COUPONS.find((coupon) => coupon.code === code) || null;
}

/** Floor so the shop never under-discounts in the customer's favour wrongly. */
export function discountPaise(subtotalPaise: number, percentOff: number): number {
  if (subtotalPaise <= 0 || percentOff <= 0) return 0;
  return Math.floor((subtotalPaise * percentOff) / 100);
}

export function applyCoupon(
  subtotalPaise: number,
  rawCode: string | null | undefined
): {
  coupon: Coupon | null;
  couponCode: string;
  discountInPaise: number;
  totalInPaise: number;
} {
  const coupon = findCoupon(rawCode);
  if (!coupon) {
    if (normalizeCouponCode(rawCode)) {
      throw new Error("That coupon code is not valid.");
    }
    return {
      coupon: null,
      couponCode: "",
      discountInPaise: 0,
      totalInPaise: subtotalPaise,
    };
  }
  const discountInPaise = discountPaise(subtotalPaise, coupon.percentOff);
  return {
    coupon,
    couponCode: coupon.code,
    discountInPaise,
    totalInPaise: Math.max(0, subtotalPaise - discountInPaise),
  };
}

export function couponPreview(rawCode: string | null | undefined): {
  ok: boolean;
  code?: string;
  percentOff?: number;
  label?: string;
  error?: string;
} {
  const code = normalizeCouponCode(rawCode);
  if (!code) return { ok: false, error: "Enter a coupon code." };
  const coupon = findCoupon(code);
  if (!coupon) return { ok: false, error: "That coupon code is not valid." };
  return {
    ok: true,
    code: coupon.code,
    percentOff: coupon.percentOff,
    label: coupon.label,
  };
}

const STORAGE_KEY = "akruti-coupon";

export function readStoredCoupon(): string {
  if (typeof window === "undefined") return "";
  try {
    return normalizeCouponCode(localStorage.getItem(STORAGE_KEY) || "");
  } catch {
    return "";
  }
}

export function writeStoredCoupon(code: string) {
  try {
    const normalized = normalizeCouponCode(code);
    if (normalized) localStorage.setItem(STORAGE_KEY, normalized);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
