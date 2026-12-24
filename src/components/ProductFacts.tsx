import type { ProductFacts as Facts } from "@/lib/product-facts";

function FactList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
        {title}
      </p>
      <ul className="mt-2 space-y-1 text-sm leading-relaxed text-[var(--ink)]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function ProductFacts({ facts }: { facts: Facts }) {
  const hasAny =
    facts.fabric ||
    facts.colour ||
    facts.sizes.length ||
    facts.dimensions.length ||
    facts.included.length ||
    facts.care.length;
  if (!hasAny) return null;

  return (
    <div className="mt-6 grid gap-5 border-t border-[var(--line)] pt-5 sm:grid-cols-2">
      {facts.fabric ? (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Fabric
          </p>
          <p className="mt-2 text-sm">{facts.fabric}</p>
        </div>
      ) : null}
      {facts.colour ? (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Colour
          </p>
          <p className="mt-2 text-sm">{facts.colour}</p>
        </div>
      ) : null}
      <FactList title="Size" items={facts.sizes} />
      <FactList
        title="Dimensions"
        items={facts.dimensions.filter((item) => !facts.sizes.includes(item))}
      />
      <FactList title="What's included" items={facts.included} />
      <FactList title="Care" items={facts.care} />
    </div>
  );
}
