import type { Metadata } from "next";
import { getSiteContent } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Message Akruti Home Decor on WhatsApp or Instagram for orders and wholesale enquiries.",
};

export const revalidate = 3600;

export default async function ContactPage() {
  const content = await getSiteContent();
  const digits = content.whatsappNumber.replace(/\D/g, "");

  return (
    <div className="container-x max-w-2xl pb-16 pt-10 md:pt-14">
      <p className="eyebrow">Support</p>
      <h1 className="section-title mt-2">Contact</h1>
      <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
        {content.footerContact}
      </p>
      <div className="mt-8 grid gap-4">
        <a
          href={`https://wa.me/${digits}`}
          target="_blank"
          rel="noopener noreferrer"
          className="border border-[var(--line)] bg-[var(--surface)] p-5 hover:border-[var(--ink)]"
        >
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
            WhatsApp
          </p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl">
            {content.whatsappNumber}
          </p>
        </a>
        <a
          href={content.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="border border-[var(--line)] bg-[var(--surface)] p-5 hover:border-[var(--ink)]"
        >
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
            Instagram
          </p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl">
            Message the workshop
          </p>
        </a>
      </div>
    </div>
  );
}
