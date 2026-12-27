import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import type { CategoryWithCount } from "@/lib/content";
import { ui } from "@/lib/ui";
import { APP_STORE_URL, BORDER_CAMERAS_URL, CONTACT_EMAIL, CONTACT_PHONE, FACEBOOK_URL, INSTAGRAM_URL, PLAY_STORE_URL } from "@/lib/site";

/** Footer doubles as the site's internal-link hub: every category is one click from every page. */
export default function SiteFooter({ lang, categories }: { lang: Locale; categories: CategoryWithCount[] }) {
  const t = ui(lang);
  return (
    <footer className="mt-14 bg-surface pb-28 md:mt-24 md:pb-0">
      <div className="mx-auto grid max-w-[1920px] grid-cols-2 gap-x-4 gap-y-8 px-4 py-10 md:gap-10 md:px-8 md:py-14 md:max-lg:grid-cols-[2fr_1fr_1fr] lg:grid-cols-[1.3fr_2fr_1fr_1fr]">
        <div className="flex flex-col gap-4 max-md:col-span-2 md:max-lg:col-span-3 md:max-lg:flex-row md:max-lg:items-center md:max-lg:justify-between">
          <Link href={`/${lang}`} className="flex items-center gap-2.5 text-lg font-bold">
            <Image src="/logo.png" alt="GoGevgelija" width={69} height={60} />
            GoGevgelija
          </Link>
          <p className="max-w-xs text-muted">{t.footerBlurb}</p>
          <ul className="flex flex-wrap gap-x-5 text-base">
            <li><a href={APP_STORE_URL} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5" rel="noopener">App Store</a></li>
            <li><a href={PLAY_STORE_URL} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5" rel="noopener">Google Play</a></li>
          </ul>
        </div>

        <div className="max-md:col-span-2">
          <p className="mb-3 font-bold max-md:mb-1">{t.footerPlaces}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-0 text-base max-md:gap-x-4">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={localPath(lang, `/kategorija/${c.slug}`)} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 font-bold max-md:mb-1">{t.footerCity}</p>
          <ul className="flex flex-col gap-0 text-base">
            <li><Link href={localPath(lang, "/otvoreno-sega")} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{t.nav.openNow}</Link></li>
            <li><Link href={localPath(lang, "/nastani")} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{t.nav.events}</Link></li>
            <li><Link href={localPath(lang, "/promocii")} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{t.nav.promotions}</Link></li>
            <li><Link href={localPath(lang, "/vodic")} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{{ mk: "Водич за Гевгелија", en: "Visitor guide", el: "Οδηγός επισκέπτη" }[lang]}</Link></li>
            <li><Link href={localPath(lang, "/blog")} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{t.nav.guides}</Link></li>
            <li><a href={BORDER_CAMERAS_URL} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5" rel="noopener">{t.borderCams}</a></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 font-bold max-md:mb-1">{t.contact}</p>
          <ul className="flex flex-col gap-0 text-base">
            <li><Link href={localPath(lang, "/partneri")} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{t.partnerCta}</Link></li>
            <li><a href={`mailto:${CONTACT_EMAIL}`} className={`inline-block break-all py-1.5 text-muted hover:text-foreground max-xl:py-2.5 ${lang === "mk" ? "" : "max-[399px]:text-sm"}`}>{CONTACT_EMAIL}</a></li>
            <li><a href={`tel:${CONTACT_PHONE}`} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5">{CONTACT_PHONE}</a></li>
            <li><a href={INSTAGRAM_URL} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5" rel="noopener">Instagram</a></li>
            <li><a href={FACEBOOK_URL} className="inline-block py-1.5 text-muted hover:text-foreground max-xl:py-2.5" rel="noopener">Facebook</a></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-[1920px] border-t border-border px-4 py-6 text-sm text-muted max-xl:flex max-xl:flex-wrap max-xl:items-center max-xl:justify-between max-xl:gap-x-6 max-xl:py-3.5 md:px-8">
        <span>© {new Date().getFullYear()} GoGevgelija. {t.rights}</span>
        <Link href={localPath(lang, "/privacy-policy")} className="inline-block py-3 hover:text-foreground xl:hidden">{t.privacy}</Link>
      </div>
    </footer>
  );
}
