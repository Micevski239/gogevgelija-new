import { safeJsonLd } from "@/lib/seo";

/** Renders one or more JSON-LD objects; null entries are skipped. */
export default function JsonLd({ data }: { data: unknown | unknown[] }) {
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean);
  return (
    <>
      {items.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(d) }} />
      ))}
    </>
  );
}
