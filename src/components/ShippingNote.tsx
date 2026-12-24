export function ShippingNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-[var(--muted)] ${className}`}>
      Shipping is confirmed when we pack your order. For dispatch questions,
      message us on WhatsApp.
    </p>
  );
}
