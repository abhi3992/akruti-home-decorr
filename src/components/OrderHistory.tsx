"use client";

import { useMemo, useState } from "react";
import { ShipOrderForm } from "@/components/ShipOrderForm";
import { formatINR } from "@/lib/utils";

function displayOrderRef(order: { id: string; orderNumber?: string | null }) {
  return order.orderNumber || order.id;
}

export type AdminOrderItem = {
  id: string;
  size: string;
  quantity: number;
  unitPricePaise: number;
  customName: string;
  sheetFit: string;
  mattress: string;
  productName: string;
};

export type AdminOrder = {
  id: string;
  orderNumber: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  status: string;
  totalInPaise: number;
  trackingId: string;
  trackingUrl: string;
  createdAt: string;
  items: AdminOrderItem[];
};

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "shipped", label: "Shipped" },
  { id: "pending", label: "Pending" },
  { id: "demo_paid", label: "Demo" },
  { id: "payment_failed", label: "Failed" },
] as const;

type StatusFilter = (typeof STATUS_FILTERS)[number]["id"];

function sheetFitLabel(sheetFit: string) {
  if (sheetFit === "elastic") return " · Elastic fitted";
  if (sheetFit === "deep") return " · Deep Elastic Fitted";
  if (sheetFit === "flat") return " · Flat bedsheet";
  return "";
}

function statusLabel(status: string) {
  return status.replace(/_/g, " ");
}

export function OrderHistory({
  orders,
  shareAction,
}: {
  orders: AdminOrder[];
  shareAction: (formData: FormData) => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const o of orders) {
      map[o.status] = (map[o.status] || 0) + 1;
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (status !== "all" && o.status !== status) return false;
      if (!q) return true;
      const haystack = [
        o.orderNumber || "",
        o.id,
        o.customerName,
        o.customerEmail,
        o.customerPhone,
        o.city,
        o.pincode,
        o.trackingId,
        ...o.items.map((i) => i.productName),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, query, status]);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl">
            Order history
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {orders.length === 0
              ? "No orders yet."
              : `All ${orders.length} order${orders.length === 1 ? "" : "s"} from newest to oldest.`}
          </p>
        </div>
        {orders.length > 0 ? (
          <label className="block w-full max-w-xs text-xs text-[var(--muted)] sm:w-auto">
            Search
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, phone, order #…"
              className="mt-1 w-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        ) : null}
      </div>

      {orders.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => {
            const count = counts[f.id] || 0;
            if (f.id !== "all" && count === 0) return null;
            const active = status === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatus(f.id)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                  active
                    ? "bg-[var(--ink)] text-white"
                    : "border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {f.label}
                <span className={active ? "opacity-70" : "opacity-60"}>
                  {" "}
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <ul className="mt-6 space-y-4">
        {filtered.map((o) => (
          <li
            key={o.id}
            className="border border-[var(--line)] bg-[var(--surface)] p-4 text-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium tracking-wide text-[var(--accent)]">
                  {displayOrderRef(o)}
                </p>
                <p className="mt-1 font-medium">
                  {o.customerName}{" "}
                  <span className="font-normal text-[var(--muted)]">
                    · {formatINR(o.totalInPaise)} · {statusLabel(o.status)}
                  </span>
                </p>
                <p className="mt-1 text-[var(--muted)]">
                  <a
                    href={`tel:${o.customerPhone}`}
                    className="hover:text-[var(--accent)]"
                  >
                    {o.customerPhone}
                  </a>
                  {" · "}
                  <a
                    href={`mailto:${o.customerEmail}`}
                    className="hover:text-[var(--accent)]"
                  >
                    {o.customerEmail}
                  </a>
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {o.addressLine1}
                  {o.addressLine2 ? `, ${o.addressLine2}` : ""}, {o.city},{" "}
                  {o.state} {o.pincode}
                </p>
                <ul className="mt-2 space-y-0.5 text-xs text-[var(--muted)]">
                  {o.items.map((item) => (
                    <li key={item.id}>
                      {item.productName} · {item.size}
                      {sheetFitLabel(item.sheetFit)}
                      {item.mattress ? ` · Mattress ${item.mattress}` : ""}
                      {item.customName
                        ? ` · Name: “${item.customName}”`
                        : ""}{" "}
                      × {item.quantity} ·{" "}
                      {formatINR(item.unitPricePaise * item.quantity)}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[10px] text-[var(--muted)]">
                  {new Date(o.createdAt).toLocaleString("en-IN")}
                </p>
                {o.trackingId || o.trackingUrl ? (
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    Tracking:{" "}
                    <span className="text-[var(--ink)]">{o.trackingId}</span>
                    {o.trackingUrl ? (
                      <>
                        {" · "}
                        <a
                          href={o.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--accent)] hover:underline"
                        >
                          Open link
                        </a>
                      </>
                    ) : null}
                  </p>
                ) : null}
                <ShipOrderForm
                  orderId={o.id}
                  shareAction={shareAction}
                  initialTrackingId={o.trackingId || ""}
                  initialTrackingUrl={o.trackingUrl || ""}
                  alreadyShipped={o.status === "shipped"}
                />
              </div>
            </div>
          </li>
        ))}
        {orders.length > 0 && filtered.length === 0 && (
          <p className="text-[var(--muted)]">
            No orders match this search or filter.
          </p>
        )}
      </ul>
    </section>
  );
}
