import { notFound, permanentRedirect } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { gluedTopPage } from "@/lib/seo";

/**
 * Any unknown path under a language renders that language's designed 404 (`[lang]/not-found.tsx`) inside the site layout.
 * The exception is a first-level page crawled with a digit glued on ("/mk/vodic1"), which goes to the real page.
 */
export default async function UnknownPage({ params }: { params: Promise<{ lang: string; rest: string[] }> }) {
  const { lang, rest } = await params;
  const real = rest.length === 1 ? gluedTopPage(rest[0]) : null;
  if (real && isLocale(lang)) permanentRedirect(`/${lang}${real}`);
  notFound();
}
