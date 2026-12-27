import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LOCALE_COOKIE, defaultLocale, isLocale, type Locale } from "@/lib/i18n";
import { hasGreek } from "@/lib/greek-pages";

function parseAcceptLanguage(header: string): Locale {
  const tags = header
    .split(",")
    .map((part) => {
      const [tag, ...rest] = part.trim().split(";");
      const qPart = rest.find((s) => s.trim().startsWith("q="));
      const q = qPart ? parseFloat(qPart.split("=")[1]) : 1;
      return { tag: tag.toLowerCase(), q: isNaN(q) ? 1 : q };
    })
    .filter((t) => t.tag)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of tags) {
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
  }
  return defaultLocale;
}

/**
 * Crawlers such as Googlebot send no Accept-Language header. They get the Macedonian
 * version, because most searches for the city come from North Macedonia. A browser that
 * sends a header with no supported language (Serbian, German, ...) still gets English.
 */
function localeFromHeader(header: string | null): Locale {
  return header ? parseAcceptLanguage(header) : "mk";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Greek has only some of the pages (greek-pages.ts). Any other address under /el leads to the same page in English;
  // temporary, because more pages get a Greek version over time.
  if (pathname === "/el" || pathname.startsWith("/el/")) {
    const rest = pathname.slice(3);
    if (hasGreek(rest)) return;
    const url = request.nextUrl.clone();
    url.pathname = `/en${rest}`;
    return NextResponse.redirect(url, 307);
  }

  const hasLocale = ["mk", "en"].some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const cookieLocale = request.cookies.get(LOCALE_COOKIE.name)?.value;
  const header = request.headers.get("accept-language");
  const wanted: Locale = cookieLocale && isLocale(cookieLocale) ? cookieLocale : localeFromHeader(header);
  // A Greek visitor gets the Greek page where there is one, and the English one otherwise. The cookie keeps Greek.
  const locale: Locale = wanted === "el" && !hasGreek(pathname === "/" ? "" : pathname) ? "en" : wanted;
  // A visitor's language can change, so a browser gets a temporary redirect. A crawler (no cookie, no language header)
  // always gets Macedonian, and a permanent one tells the search engine that "/" and "/mk" are one page.
  const status = !cookieLocale && !header ? 308 : 307;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const response = NextResponse.redirect(url, status);
  response.cookies.set(LOCALE_COOKIE.name, wanted, {
    path: "/",
    maxAge: LOCALE_COOKIE.maxAge,
    sameSite: "lax",
  });
  return response;
}

// Paths that already start with /mk or /en are skipped: the proxy would only return, but every call bills CPU.
// Paths under /el are not skipped: those without a Greek version have to be sent to the English page.
export const config = {
  matcher: [
    "/((?!mk(?:/|$)|en(?:/|$)|_next|api|get-app|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|screens|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml)).*)",
  ],
};
