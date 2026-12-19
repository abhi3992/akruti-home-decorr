import { NextRequest, NextResponse } from "next/server";
import { couponPreview, discountPaise, normalizeCouponCode } from "@/lib/coupons";

export async function GET(req: NextRequest) {
  const code = normalizeCouponCode(req.nextUrl.searchParams.get("code"));
  const preview = couponPreview(code);
  if (!preview.ok) {
    return NextResponse.json({ error: preview.error }, { status: 400 });
  }

  const subtotalRaw = req.nextUrl.searchParams.get("subtotal");
  const subtotalInPaise = Number(subtotalRaw);
  const hasSubtotal =
    Number.isFinite(subtotalInPaise) && subtotalInPaise > 0 && preview.percentOff;

  return NextResponse.json({
    code: preview.code,
    percentOff: preview.percentOff,
    label: preview.label,
    ...(hasSubtotal
      ? {
          discountInPaise: discountPaise(subtotalInPaise, preview.percentOff!),
          totalInPaise: Math.max(
            0,
            subtotalInPaise - discountPaise(subtotalInPaise, preview.percentOff!)
          ),
        }
      : {}),
  });
}
