function whatsappHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

export function WhatsAppSupport({ phone }: { phone: string }) {
  if (!phone.trim()) return null;
  return (
    <a
      href={whatsappHref(phone)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-40 inline-flex min-h-12 items-center gap-2 border border-[var(--ink)] bg-[var(--surface)] px-4 text-[11px] uppercase tracking-[0.14em] text-[var(--ink)] shadow-sm hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      WhatsApp
    </a>
  );
}
