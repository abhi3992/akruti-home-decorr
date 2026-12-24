import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-20 text-center">
      <p className="eyebrow">Akruti Home Decor</p>
      <h1 className="section-title mt-3">This page is not in the shop</h1>
      <p className="mx-auto mt-4 max-w-md text-sm text-[var(--muted)]">
        The link may be old, or the piece may no longer be listed.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/shop" className="btn btn-dark min-h-12 w-full sm:w-auto">
          Shop the collection
        </Link>
        <Link href="/" className="btn btn-outline min-h-12 w-full sm:w-auto">
          Back home
        </Link>
      </div>
    </div>
  );
}
