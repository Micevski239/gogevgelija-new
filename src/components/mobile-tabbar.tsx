"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import { ui } from "@/lib/ui";
import { CalendarIcon, ClockIcon, HomeIcon, SearchIcon, TagIcon } from "./icons";

/** The bottom bar on phones: five equal tabs, only the open one is red. */
export default function MobileTabbar({ lang }: { lang: Locale }) {
  const t = ui(lang);
  const pathname = usePathname() ?? "";
  const rest = pathname.slice(lang.length + 1);
  const tabs = [
    { href: "", label: t.home, icon: HomeIcon, active: rest === "" },
    { href: "/mesta", label: t.nav.places, icon: SearchIcon, active: rest.startsWith("/mesta") || rest.startsWith("/kategorija") },
    { href: "/nastani", label: t.nav.events, icon: CalendarIcon, active: rest.startsWith("/nastani") },
    { href: "/promocii", label: t.nav.promotions, icon: TagIcon, active: rest.startsWith("/promocii") },
    { href: "/otvoreno-sega", label: t.nav.openNow, icon: ClockIcon, active: rest.startsWith("/otvoreno-sega") },
  ];
  return (
    <nav aria-label={t.menu} className="fixed inset-x-0 bottom-0 z-40 grid h-(--tabbar) grid-cols-5 bg-white px-1 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_18px_rgba(0,0,0,0.08)] md:hidden">
      {tabs.map((tab) => (
        <Link key={tab.href} href={localPath(lang, tab.href)} aria-current={tab.active ? "page" : undefined} className={`flex flex-col items-center justify-center gap-0.5 whitespace-nowrap text-tab font-bold tracking-[-0.02em] ${tab.active ? "text-accent" : "text-muted"}`}>
          <tab.icon size={22} />
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
