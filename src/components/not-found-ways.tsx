"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchForm } from "./blocks";
import { BTN_LINE } from "./page-ui";

// The page itself is bilingual, because not-found has no params; its links stay in the language of the address that was not found.
const useLang = () => (/^\/en(\/|$)/.test(usePathname() ?? "") ? "en" : "mk");

const LINKS = [
  { path: "/mesta", mk: "Места", en: "Places" },
  { path: "/nastani", mk: "Настани", en: "Events" },
  { path: "/promocii", mk: "Промоции", en: "Deals" },
  { path: "/vodic", mk: "Водич", en: "Visitor guide" },
];

export function NotFoundSearch() {
  return <SearchForm lang={useLang()} idSuffix="-404" />;
}

/** On a phone three in the first row and two in the second, edge to edge. */
export function NotFoundLinks() {
  const lang = useLang();
  const button = `${BTN_LINE} max-xl:flex-col max-xl:gap-0 max-xl:leading-tight max-md:w-full max-md:px-2`;
  return (
    <ul className="grid grid-cols-6 gap-2.5 md:flex md:flex-wrap md:justify-center">
      {LINKS.map((l, i) => (
        <li key={l.path} className={i < 3 ? "col-span-2" : "col-span-3"}>
          <Link href={`/${lang}${l.path}`} className={button}>{l.mk}<span lang="en" className="text-xs font-medium opacity-70 xl:hidden">{l.en}</span></Link>
        </li>
      ))}
      <li className="col-span-3"><Link href="/en" className={button}>English version</Link></li>
    </ul>
  );
}
