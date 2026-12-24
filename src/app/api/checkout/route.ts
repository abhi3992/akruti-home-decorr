import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";
import { sendOrderEmails } from "@/lib/notify";
import { formatINR } from "@/lib/utils";
import { allocateOrderNumber } from "@/lib/order-number";
import {
  formatLineLabel,
  lineUnitPaise,
  normalizeCustomName,
  supportsNamePrint,
} from "@/lib/name-print";
import {
  isBedsheet,
  normalizeMattress,
  sheetFitById,
  sheetFitExtraPaise,
} from "@/lib/sheet-fit";
import { applyCoupon } from "@/lib/coupons";
import { productSizes } from "@/lib/utils";

const schema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(8),
  addressLine1: z.string().min(3),
  addressLine2: z.string().optional().default(""),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(4),
  couponCode: z.string().optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string(),
        size: z.string(),
        quantity: z.number().int().positive(),
        customName: z.string().optional().default(""),
        sheetFit: z.string().optional().default(""),
        mattress: z.string().optional().default(""),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());

    const products = await prisma.product.findMany({
      where: { id: { in: body.items.map((i) => i.productId) } },
    });
    const byId = new Map(products.map((p) => [p.id, p]));

    const qtyByProduct = new Map<string, number>();
    for (const item of body.items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) || 0) + item.quantity
      );
    }

    let subtotalInPaise = 0;
    const lineItems = body.items.map((item) => {
      const product = byId.get(item.productId);
      if (!product || !product.active) {
        throw new Error(`Product not found: ${item.productId}`);
      }
      const needed = qtyByProduct.get(product.id) || item.quantity;
      if (product.stock < needed) {
        throw new Error(`${product.name} does not have enough stock.`);
      }
      const sizes = productSizes(product.sizes);
      if (sizes.length > 0 && !sizes.includes(item.size)) {
        throw new Error(`Choose a listed size for ${product.name}.`);
      }

      const customName = supportsNamePrint(product.category)
        ? normalizeCustomName(item.customName)
        : "";
      if (item.customName?.trim() && !supportsNamePrint(product.category)) {
        throw new Error(
          "Name customisation is only available on towels, bathrobes, baby dohars and baby quilts"
        );
      }

      const sheetFit = isBedsheet(product.category)
        ? sheetFitById(item.sheetFit).id
        : "";
      const mattress = normalizeMattress(item.mattress, sheetFit);
      const unitPricePaise =
        lineUnitPaise(product.priceInPaise, customName, product.category) +
        sheetFitExtraPaise(product.category, sheetFit);
      subtotalInPaise += unitPricePaise * item.quantity;
      return {
        productId: product.id,
        size: item.size,
        quantity: item.quantity,
        unitPricePaise,
        customName,
        sheetFit,
        mattress,
      };
    });

    if (subtotalInPaise < 100) {
      return NextResponse.json(
        { error: "Order total must be at least ₹1 (100 paise)" },
        { status: 400 }
      );
    }

    const priced = applyCoupon(subtotalInPaise, body.couponCode);
    const totalInPaise = priced.totalInPaise;
    if (totalInPaise < 100) {
      return NextResponse.json(
        { error: "Order total must be at least ₹1 after discount" },
        { status: 400 }
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    const demoMode = !keyId || !keySecret;

    const orderNumber = await allocateOrderNumber();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName: body.customerName,
        customerEmail: body.customerEmail,
        customerPhone: body.customerPhone,
        addressLine1: body.addressLine1,
        addressLine2: body.addressLine2 || "",
        city: body.city,
        state: body.state,
        pincode: body.pincode,
        status: demoMode ? "demo_paid" : "pending",
        totalInPaise,
        couponCode: priced.couponCode,
        discountInPaise: priced.discountInPaise,
        items: { create: lineItems },
      },
    });

    const publicOrderId = order.orderNumber || order.id;

    if (demoMode) {
      for (const item of lineItems) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const itemLines = lineItems.map((item) => {
        const product = byId.get(item.productId)!;
        return `${formatLineLabel({
          name: product.name,
          size: item.size,
          quantity: item.quantity,
          customName: item.customName,
          sheetFit: item.sheetFit,
          mattress: item.mattress,
        })} · ${formatINR(item.unitPricePaise * item.quantity)}`;
      });
      await sendOrderEmails(order, itemLines);

      return NextResponse.json({
        mode: "demo",
        orderId: publicOrderId,
      });
    }

    try {
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const rzOrder = await razorpay.orders.create({
        amount: totalInPaise,
        currency: "INR",
        receipt: (order.orderNumber || order.id).slice(0, 40),
      });

      await prisma.order.update({
        where: { id: order.id },
        data: { razorpayOrderId: rzOrder.id },
      });

      return NextResponse.json({
        mode: "razorpay",
        orderId: publicOrderId,
        order_id: rzOrder.id,
        razorpayOrderId: rzOrder.id,
        amount: totalInPaise,
        currency: "INR",
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || keyId,
      });
    } catch (rzErr) {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "payment_failed" },
      });
      const message =
        rzErr instanceof Error ? rzErr.message : "Razorpay order creation failed";
      const status =
        /auth|unauthor/i.test(message) || /401/.test(message) ? 401 : 500;
      return NextResponse.json({ error: message }, { status });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
