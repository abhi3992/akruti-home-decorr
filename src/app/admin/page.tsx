import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated, clearAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { formatINR, productImages } from "@/lib/utils";
import { getSiteImages, getSiteContent, SITE_IMAGES } from "@/lib/site-settings";
import { AddProductForm } from "@/components/AddProductForm";
import { EditProductForm } from "@/components/EditProductForm";
import { SiteImageUploader } from "@/components/SiteImageUploader";
import { SiteContentForm } from "@/components/SiteContentForm";
import { AdminTabs } from "@/components/AdminTabs";
import { RestoreProductButton } from "@/components/RestoreProductButton";
import type { SiteImageKey } from "@/lib/site-content";
import { sendShippedEmail } from "@/lib/notify";
import { formatLineLabel } from "@/lib/name-print";
import { CatalogManager } from "@/components/CatalogManager";
import { TrafficInsights } from "@/components/TrafficInsights";
import { PruneBlobsButton } from "@/components/PruneBlobsButton";
import { OrderHistory } from "@/components/OrderHistory";
import { getCatalog, categoryLabelFromCatalog, subcategoryLabel } from "@/lib/catalog";

export const dynamic = "force-dynamic";

async function logout() {
  "use server";
  await clearAdminSession();
  redirect("/admin/login");
}

export default async function AdminDashboard() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const [products, orders, images, content, catalog] = await Promise.all([
    prisma.product.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: { include: { product: true } } },
    }),
    getSiteImages(),
    getSiteContent(),
    getCatalog(),
  ]);

  async function shareTracking(formData: FormData) {
    "use server";
    if (!(await isAdminAuthenticated())) redirect("/admin/login");
    const id = String(formData.get("id") || "");
    const trackingId = String(formData.get("trackingId") || "").trim();
    const trackingUrl = String(formData.get("trackingUrl") || "").trim();
    if (!id || !trackingId || !trackingUrl) redirect("/admin");

    const updated = await prisma.order.update({
      where: { id },
      data: {
        trackingId,
        trackingUrl,
        status: "shipped",
        shippedAt: new Date(),
      },
      include: { items: { include: { product: true } } },
    });

    await sendShippedEmail(
      updated,
      updated.items.map((item) =>
        formatLineLabel({
          name: item.product?.name || "Product",
          size: item.size,
          quantity: item.quantity,
          customName: item.customName,
          sheetFit: item.sheetFit,
          mattress: item.mattress,
        })
      )
    );

    redirect("/admin");
  }

  const imageKeys = Object.keys(SITE_IMAGES) as SiteImageKey[];
  const traffic = <TrafficInsights />;

  const site = (
    <>
      <section>
        <h2 className="font-[family-name:var(--font-display)] text-2xl">
          Site images
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Upload or replace any image used across the website. Replaced photos
          are deleted from storage. Unused leftovers can be cleared here.
        </p>
        <PruneBlobsButton />
        <div className="mt-6 grid gap-4">
          {imageKeys.map((id) => {
            const meta = SITE_IMAGES[id];
            return (
              <SiteImageUploader
                key={id}
                settingKey={meta.key}
                label={meta.label}
                help={meta.help}
                currentUrl={images[id]}
              />
            );
          })}
        </div>
      </section>
      <section className="mt-16">
        <h2 className="font-[family-name:var(--font-display)] text-2xl">
          Site text
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Announcement bar, homepage, About page, founder section, and footer.
        </p>
        <SiteContentForm initial={content} />
      </section>
    </>
  );

  const productsPanel = (
    <>
      <CatalogManager initial={catalog} />
      <section>
        <h2 className="font-[family-name:var(--font-display)] text-2xl">
          Products
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Edit details or remove from shop. Listings in past orders are hidden
          (not erased).
        </p>
        <ul className="mt-6 space-y-6">
          {products.map((p) => {
            const imgs = productImages(p.images);
            return (
              <li
                key={p.id}
                className="border border-[var(--line)] bg-[var(--surface)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/product/${p.slug}`}
                      className="font-medium hover:text-[var(--accent)]"
                    >
                      {p.name}
                    </Link>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {formatINR(p.priceInPaise)} · {categoryLabelFromCatalog(catalog, p.category)}
                      {p.subcategory
                        ? ` · ${subcategoryLabel(catalog, p.category, p.subcategory)}`
                        : ""}{" "}
                      ·
                      stock {p.stock}
                      {p.featured ? " · featured" : ""}
                      {!p.active ? " · hidden from shop" : ""}
                      {imgs.length > 0
                        ? ` · ${imgs.length} photo${imgs.length > 1 ? "s" : ""}`
                        : ""}
                    </p>
                  </div>
                  {!p.active && <RestoreProductButton id={p.id} />}
                </div>
                <EditProductForm
                  catalog={catalog}
                  product={{
                    id: p.id,
                    name: p.name,
                    slug: p.slug,
                    description: p.description,
                    priceInPaise: p.priceInPaise,
                    fabric: p.fabric,
                    sizes: p.sizes,
                    category: p.category,
                    subcategory: p.subcategory,
                    stock: p.stock,
                    featured: p.featured,
                    images: imgs,
                  }}
                />
              </li>
            );
          })}
          {products.length === 0 && (
            <p className="text-[var(--muted)]">No products yet.</p>
          )}
        </ul>
      </section>
      <section className="mt-16">
        <h2 className="font-[family-name:var(--font-display)] text-2xl">
          Add product
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Upload one or more photos (up to 5MB each), then save the product.
        </p>
        <AddProductForm catalog={catalog} />
      </section>
    </>
  );

  const ordersPanel = (
    <OrderHistory
      shareAction={shareTracking}
      orders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        customerPhone: o.customerPhone,
        addressLine1: o.addressLine1,
        addressLine2: o.addressLine2,
        city: o.city,
        state: o.state,
        pincode: o.pincode,
        status: o.status,
        totalInPaise: o.totalInPaise,
        trackingId: o.trackingId,
        trackingUrl: o.trackingUrl,
        createdAt: o.createdAt.toISOString(),
        items: o.items.map((item) => ({
          id: item.id,
          size: item.size,
          quantity: item.quantity,
          unitPricePaise: item.unitPricePaise,
          customName: item.customName,
          sheetFit: item.sheetFit,
          mattress: item.mattress,
          productName: item.product?.name || "Product",
        })),
      }))}
    />
  );

  return (
    <div className="container-x pb-20 pt-10 md:pt-12">
      <div className="flex items-center justify-between gap-4">
        <h1 className="section-title">Admin</h1>
        <form action={logout}>
          <button type="submit" className="text-sm text-[var(--muted)]">
            Log out
          </button>
        </form>
      </div>
      <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
        Traffic, site content, products, and orders — all in one place.
      </p>
      <AdminTabs
        traffic={traffic}
        site={site}
        products={productsPanel}
        orders={ordersPanel}
      />
    </div>
  );
}
