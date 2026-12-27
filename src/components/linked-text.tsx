import Link from "next/link";
import { Fragment } from "react";
import { BORDER_CAMERAS_URL } from "@/lib/site";
import { GUIDE_SLUGS } from "@/lib/visitor-guide";

// No lookbehind here: iPhones before iOS 16.4 cannot read it, so what stands before a match is checked in code.
const PHONE = "(?:\\+389|0)[ /-]?\\d{2}[ /-]?\\d{3}[ /-]?\\d{3}(?!\\d)";
const EMERGENCY = "\\b(?:112|192|193|194)\\b(?![.,]?\\d)";
const SITE = "\\b(?:[a-z0-9-]+\\.)+(?:mk|com|org|gr|eu)\\b(?:/[^\\s,)]*)?";

/** Words in the guides that send the reader somewhere: below a computer they are the way there. `text`: what they say then, because the cameras stand above the questions there, not below. */
const PHRASES: Record<string, { href: string; text?: string }> = {
  "линкот подолу": { href: BORDER_CAMERAS_URL, text: "отвори ги камерите" },
  "link below": { href: BORDER_CAMERAS_URL, text: "open the cameras" },
  "водичот за богородица": { href: `/mk/blog/${GUIDE_SLUGS.border}` },
  "the bogorodica guide": { href: `/en/blog/${GUIDE_SLUGS.border}` },
};

/** With the country's code, so that a foreign phone can call it too. */
export const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "").replace(/^00/, "+").replace(/^0/, "+389")}`;

/**
 * A text from the dashboard in which the phone numbers can be called with a tap; with `guide` also the emergency numbers and the
 * web addresses (only there: in a deal "112" could be a price). A computer shows them like the text around them.
 */
export default function LinkedText({ children: text, guide = false }: { children: string; guide?: boolean }) {
  const out: React.ReactNode[] = [];
  let from = 0;
  for (const m of text.matchAll(new RegExp(guide ? `${PHONE}|${EMERGENCY}|${SITE}|${Object.keys(PHRASES).join("|")}` : PHONE, "gi"))) {
    if (/[\d.,/-]/.test(text[m.index - 1] ?? "")) continue;
    const phrase = PHRASES[m[0].toLowerCase()];
    if (phrase) {
      out.push(
        text.slice(from, m.index),
        <Fragment key={m.index}><span className="max-xl:hidden">{m[0]}</span><Link href={phrase.href} className="font-medium text-accent xl:hidden">{phrase.text ?? m[0]}</Link></Fragment>,
      );
      from = m.index + m[0].length;
      continue;
    }
    const site = /[a-z]/i.test(m[0]);
    // An emergency number that ends its line in a list ("Полиција: 192"): these lines stand apart, so that a finger hits only one.
    const listed = m[0].length === 3 && /^\s*(\n|$)/.test(text.slice(m.index + m[0].length));
    out.push(
      text.slice(from, m.index),
      <a key={m.index} href={site ? `https://${m[0]}` : tel(m[0])} rel={site ? "noopener" : undefined} className={`max-xl:whitespace-nowrap max-xl:font-medium max-xl:text-accent ${listed ? "max-xl:-mx-3 max-xl:inline-block max-xl:px-3 max-xl:py-2" : "max-xl:-mx-2 max-xl:px-2 max-xl:py-[3px]"}`}>{m[0]}</a>,
    );
    from = m.index + m[0].length;
  }
  return <>{out}{text.slice(from)}</>;
}
