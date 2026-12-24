"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatINR } from "@/lib/utils";

type Suggestion = {
  name: string;
  slug: string;
  fabric: string;
  priceInPaise: number;
  inStock: boolean;
};

export function SearchBox({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Suggestion[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const handle = window.setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}`)
        .then((res) => res.json())
        .then((data) => setResults(Array.isArray(data.results) ? data.results : []))
        .catch(() => setResults([]));
    }, 180);
    return () => window.clearTimeout(handle);
  }, [q]);

  useEffect(() => {
    function onDoc(event: MouseEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function goShop() {
    const query = q.trim();
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
    setOpen(false);
  }

  return (
    <div ref={boxRef} className={`relative ${compact ? "w-full" : "w-44 xl:w-56"}`}>
      <label className="sr-only" htmlFor={listId}>
        Search products
      </label>
      <input
        id={listId}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            goShop();
          }
        }}
        placeholder="Search"
        className="min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-sm outline-none focus:border-[var(--ink)]"
        autoComplete="off"
      />
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-80 overflow-auto border border-[var(--line)] bg-[var(--surface)] shadow-sm">
          {results.length === 0 ? (
            <p className="px-3 py-3 text-sm text-[var(--muted)]">No matching pieces.</p>
          ) : (
            <ul>
              {results.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setOpen(false)}
                    className="block px-3 py-2.5 hover:bg-[var(--bg)]"
                  >
                    <span className="block text-sm">{item.name}</span>
                    <span className="mt-0.5 block text-xs text-[var(--muted)]">
                      {item.fabric} · {formatINR(item.priceInPaise)}
                      {item.inStock ? "" : " · Out of stock"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={goShop}
            className="w-full border-t border-[var(--line)] px-3 py-2.5 text-left text-xs uppercase tracking-[0.12em] text-[var(--accent)]"
          >
            See all results
          </button>
        </div>
      )}
    </div>
  );
}
