import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import type { BlogCard } from "@/lib/content";
import { imageUrl } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { Container, HERO_SIZES, StoreButtons } from "./blocks";
import type { OpenRule } from "@/lib/hours";
import Fold from "./fold";
import { BookIcon } from "./icons";
import LinkedText from "./linked-text";
import { OpenBadge } from "./live-status";
import PhotoByDevice from "./photo-by-device";
import { OpenPhoto } from "./photo-viewer";
import { PAGE_TITLE, READING, SECTION_TITLE, SMALL_TITLE } from "./type";

/** Shared pieces of every inner page. */

export const BTN = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-bold transition";
export const BTN_ACCENT = `${BTN} bg-accent text-white hover:bg-accent-strong`;
/** Outline button on a photo. */
export const BTN_PHOTO = `${BTN} border border-white/55 bg-black/40 text-white hover:bg-white hover:text-foreground`;
export const BTN_LINE = `${BTN} border border-foreground/15 hover:border-foreground hover:bg-foreground hover:text-white`;
/** Directions of an event or a deal: black on a phone and a tablet, as on a place's own card. */
export const BTN_WAY = `${BTN_LINE} max-xl:border-foreground max-xl:bg-foreground max-xl:text-white max-xl:hover:bg-black`;

/**
 * The photo at the top of every inner page: the title, one line and whatever the page needs under it. One height everywhere,
 * lower where a tablet or a phone lies on its side.
 * `plainOnPhone`: no photo on a phone, where what the visitor came for would start below the first screen; the title is then on the left, as on every white page there.
 */
export function PageHero({ src, title, lead, leadClass = "", children, position = "50% 50%", plainOnPhone = false }: {
  src: string;
  title: string;
  lead?: React.ReactNode;
  leadClass?: string;
  children?: React.ReactNode;
  position?: string;
  plainOnPhone?: boolean;
}) {
  const plain = plainOnPhone ? "max-md:min-h-0 max-md:items-start max-md:rounded-none max-md:bg-transparent max-md:px-0 max-md:pb-2 max-md:pt-0 max-md:text-left max-md:text-foreground" : "";
  return (
    <div className={`relative isolate flex min-h-[230px] flex-col items-center justify-center gap-4 overflow-hidden rounded-card bg-foreground px-4 py-7 text-center text-white md:min-h-[380px] md:px-16 md:py-12 md:max-xl:landscape:min-h-[260px] md:max-xl:landscape:py-8 min-[1800px]:min-h-[440px] ${plain}`}>
      {plainOnPhone
        ? <PhotoByDevice src={src} phone={null} alt="" sizes={HERO_SIZES} className="-z-20 object-cover max-md:hidden" style={{ objectPosition: position }} />
        : <Image src={src} alt="" fill priority sizes={HERO_SIZES} className="-z-20 object-cover" style={{ objectPosition: position }} />}
      {/* Darkest behind the words, lighter towards the edges, so the text reads on any photo. */}
      <span aria-hidden="true" className={`absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_90%_at_center,rgba(0,0,0,0.64)_35%,rgba(0,0,0,0.38))] ${plainOnPhone ? "max-md:hidden" : ""}`} />
      <h1 className={`max-w-4xl ${PAGE_TITLE}`}>{title}</h1>
      {lead && <p className={`max-w-2xl text-base font-medium max-xl:text-balance md:text-lg ${plainOnPhone ? "max-md:text-muted" : ""} ${leadClass}`}>{lead}</p>}
      {children}
    </div>
  );
}

/**
 * The top of a page that has its own pictures right below (a category, search): the title and one line, no photo; on the left on
 * a phone, like the titles of its sections. `beside`: on a lying tablet it stands to the left of a picture.
 */
export function PageTitle({ title, lead, leadClass = "", children, beside = false }: { title: React.ReactNode; lead?: React.ReactNode; leadClass?: string; children?: React.ReactNode; beside?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-4 pb-2 pt-4 text-center max-md:items-start max-md:pt-0 max-md:text-left md:pb-4 md:pt-8 ${beside ? "lg:max-xl:items-start lg:max-xl:py-0 lg:max-xl:text-left" : ""}`}>
      <h1 className={`max-w-4xl max-md:[overflow-wrap:anywhere] ${PAGE_TITLE}`}>{title}</h1>
      {lead && <p className={`max-w-2xl text-base text-muted max-xl:text-balance md:text-lg ${leadClass}`}>{lead}</p>}
      {children}
    </div>
  );
}

/** Links to parts of a long page, under the hero's text. `on` is a class that shows a link only on some screens. */
export function JumpLinks({ links, label }: { links: { href: string; label: string; on?: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="mt-1 w-full">
      <ul className="flex flex-wrap justify-center gap-2 lg:max-xl:-mx-8">
        {links.map((l) => (
          <li key={l.href} className={`shrink-0 ${l.on ?? ""}`}>
            <a href={l.href} className="inline-flex min-h-11 items-center rounded-full border border-white/55 bg-black/40 px-4 max-md:px-3.5 text-sm font-medium transition hover:bg-white hover:text-foreground">{l.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Nothing to show: one sentence and one way on. */
export function EmptyState({ text, href, linkLabel, external = false }: { text: string; href: string; linkLabel: string; external?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-card bg-surface px-6 py-12 text-center md:py-14">
      <p className="max-w-md text-lg font-medium leading-snug">{text}</p>
      {external ? <a href={href} rel="noopener" className={BTN_LINE}>{linkLabel}</a> : <Link href={href} className={BTN_LINE}>{linkLabel}</Link>}
    </div>
  );
}

/** Questions as one list with a line between them; the first can start open. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary className="cursor-pointer py-4 font-bold leading-snug">{f.q}</summary>
          <p className="max-w-[70ch] pb-5 leading-relaxed text-foreground/85 max-xl:whitespace-pre-line"><LinkedText guide>{f.a}</LinkedText></p>
        </details>
      ))}
    </div>
  );
}

/**
 * Short texts side by side, each under a thin line: no boxes, no numbers. On a tablet the last one or two share the whole last row.
 * With `rest` (twoParts) the whole text is there below a computer; `fold`: on a phone it is a list of titles that open, like Faq.
 */
export function TextColumns({ items, columns = 3, fold = false }: { items: { title: string; text: string; rest?: string }[]; columns?: 2 | 3 | 4; fold?: boolean }) {
  const lg = { 2: "", 3: "lg:grid-cols-3", 4: "xl:grid-cols-4" }[columns];
  const lastTwo = columns === 3 && items.length % 3 === 2 ? "lg:max-xl:grid-cols-6 lg:max-xl:[&>li]:col-span-2 lg:max-xl:[&>li:nth-last-child(-n+2)]:col-span-3" : columns === 3 && items.length % 3 === 1 ? "lg:max-xl:[&>li:last-child]:col-span-3" : "";
  return (
    <ul className={`grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:gap-x-12 lg:gap-y-10 ${lg} sm:max-lg:[&>li:last-child:nth-child(odd)]:col-span-2 ${lastTwo} ${fold ? "max-md:block max-md:border-b max-md:border-border" : ""}`}>
      {items.map((s) => {
        const title = <h3 className={`text-lg font-bold leading-snug ${fold ? "max-md:text-base" : ""}`}>{s.title}</h3>;
        const text = (
          <p className={`max-w-[70ch] leading-relaxed text-foreground/75 xl:max-w-none ${s.rest == null ? "" : "max-xl:whitespace-pre-line"} ${fold ? "max-md:pb-4 max-md:text-foreground/85" : ""}`}>
            <LinkedText guide={fold}>{s.text}</LinkedText>
            {s.rest && <><span className="xl:hidden"><LinkedText guide={fold}>{s.rest}</LinkedText></span><span aria-hidden="true" className="max-xl:hidden">…</span></>}
          </p>
        );
        return (
          <li key={s.title} className={`border-t border-border pt-4 ${fold ? "max-md:py-1" : "flex flex-col gap-2"}`}>
            {fold ? <Fold title={title} className="flex flex-col gap-2 max-md:gap-0">{text}</Fold> : <>{title}{text}</>}
          </li>
        );
      })}
    </ul>
  );
}

const LIST_LINE = /^[•*+–-]/;

/** Text from the dashboard, one paragraph per line. Below a computer the lines of a list ("• 25.12, 21:00") stand close together. */
export function TextLines({ lines }: { lines: string[] }) {
  return (
    <div className={`prose-content flex flex-col xl:gap-4 ${READING} text-foreground/85`}>
      {lines.map((p, i) => <p key={i} className={i > 0 && LIST_LINE.test(p) && LIST_LINE.test(lines[i - 1]) ? "max-xl:mt-1.5!" : undefined}><LinkedText>{p.replaceAll("**", "")}</LinkedText></p>)}
    </div>
  );
}

/**
 * The facts of an event or a deal: what on the left, the answer on the right, a line between them. `beside`: on a phone they
 * stand in a narrow column next to the picture, each answer under its word.
 */
export function Facts({ children, beside = false }: { children: React.ReactNode; beside?: boolean }) {
  const narrow = "max-md:col-span-1! max-md:flex max-md:flex-col max-md:gap-3 max-md:border-y-0 max-md:[&>*]:block max-md:[&>*]:border-0! max-md:[&>*]:py-0 max-md:[&_dt]:text-sm";
  return <dl className={`border-y border-border empty:hidden max-md:order-2! [&>*]:border-border [&>*+*]:border-t ${beside ? narrow : ""}`}>{children}</dl>;
}

export function Fact({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 py-3.5 md:grid-cols-[8rem_minmax(0,1fr)] ${className}`}>
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium leading-snug">{children}</dd>
    </div>
  );
}

/** The places of an event or a deal: the whole name and address is one link, tall enough for a finger. With `open` a phone and a tablet say if it is open now. */
export function FactPlaces({ places, lang }: { places: { href: string; title: string; address?: string; open?: OpenRule | null }[]; lang: Locale }) {
  return (
    <span className="flex flex-col gap-2 max-xl:gap-5">
      {places.map((p) => (
        <Link key={p.href} href={p.href} className="group block max-xl:-my-2.5 max-xl:py-2.5">
          <span className="text-accent transition group-hover:text-accent-strong">{p.title}</span>
          {p.address && <span className="block font-normal text-muted max-md:mt-0.5 max-md:text-sm">{p.address}</span>}
          {p.open && <span className="mt-1.5 block xl:hidden"><OpenBadge open={p.open} lang={lang} /></span>}
        </Link>
      ))}
    </span>
  );
}

/** The buttons under the facts, as tall as on a place's own card; on a phone two share the row. */
export const DETAIL_ACTIONS = "flex flex-wrap gap-2.5 empty:hidden max-xl:[&>a]:min-h-[52px] max-md:order-3! max-md:[&>a]:flex-1 max-md:[&>a]:whitespace-nowrap max-md:[&>a]:px-4";

/**
 * An event or a deal: the picture on the left, everything else beside it. On a phone only its facts stand beside the picture, so
 * that when, where and the buttons are on the first screen; the text comes after them. `notice` says that it is over. Without a
 * picture there is no empty box: the text stands in the middle.
 */
export function DetailLayout({ title, notice, image, children }: { title: string; notice?: React.ReactNode; image?: React.ReactNode; children: React.ReactNode }) {
  const text = image ? "md:col-start-2 lg:max-w-[760px]" : "";
  return (
    <div className={image
      ? "grid grid-cols-2 items-start gap-x-4 gap-y-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-8 lg:gap-x-12 xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)] xl:gap-x-16"
      : "mx-auto flex w-full max-w-[760px] flex-col gap-6 md:gap-8"}
    >
      <div className={`col-span-full flex min-w-0 flex-col gap-2 md:gap-8 lg:pt-2 ${text}`}>
        <h1 className={PAGE_TITLE}>{title}</h1>
        {notice}
      </div>
      {image}
      <div className={`flex min-w-0 flex-col gap-6 md:gap-8 max-md:[&>*]:order-4 ${image ? "max-md:contents max-md:[&>*]:col-span-full" : ""} ${text}`}>{children}</div>
    </div>
  );
}

/**
 * The poster of an event (upright) or the picture of a deal (`square`), whole: nothing written on it is cut off. On a phone and
 * an upright tablet, where its column is narrow, it stands in its own shape instead of a box, and a tap shows it large. The
 * picture of a deal does that on a lying tablet too, up to the height of a poster: in a square an upright one would be small.
 */
export function DetailImage({ src, alt, lang, square = false, className = "" }: { src: string; alt: string; lang: Locale; square?: boolean; className?: string }) {
  return (
    <div className={`relative ${square ? "aspect-square lg:max-xl:aspect-auto" : "aspect-[4/5]"} w-full overflow-hidden rounded-card bg-surface-2 max-lg:aspect-auto max-md:order-1 md:sticky md:top-24 low:relative low:top-0 md:col-start-1 md:row-span-2 md:row-start-1 ${className}`}>
      <Image src={src} alt={alt} fill priority sizes="(min-width: 1280px) 560px, (min-width: 768px) 42vw, 50vw" className={`object-contain max-lg:static! max-lg:h-auto! ${square ? "lg:max-xl:static! lg:max-xl:h-auto! lg:max-xl:max-h-[calc(52vw-55px)]" : ""}`} />
      <OpenPhoto src={src} title={alt} lang={lang} />
    </div>
  );
}

/** A tile of what is over is grey; on a phone and a tablet only its picture, so that the words stay readable. */
export const OVER = "xl:opacity-60 xl:grayscale max-xl:[&_img]:opacity-60 max-xl:[&_img]:grayscale";

/** Says that an event or a deal is over, right under its name. */
export function OverNotice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-card bg-surface px-5 py-4 font-medium max-md:mt-2">{children}</p>;
}

/** One guide, large: the picture beside its title, one sentence and a button; stacked on a phone. */
export function FeaturedGuide({ post, lang, cta }: { post: BlogCard; lang: Locale; cta: string }) {
  const img = imageUrl(post.image ?? post.thumbnailImage);
  return (
    <Link href={localPath(lang, `/blog/${post.slug}`)} className="group grid items-center gap-6 md:grid-cols-2 md:gap-12 lg:gap-16">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-card bg-surface-2 max-md:aspect-[16/9]">
        {img ? <Image src={img} alt={post.title} fill priority sizes="(min-width: 768px) 48vw, 100vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" /> : <span className="absolute inset-0 flex items-center justify-center text-foreground/25"><BookIcon size={44} /></span>}
      </span>
      <span className="flex max-w-xl flex-col gap-4">
        <h2 className={SECTION_TITLE}>{post.title}</h2>
        {post.subtitle && <span className="text-base text-muted md:text-lg">{post.subtitle}</span>}
        <span className="text-muted">{ui(lang).readMin(post.readTimeMinutes)}</span>
        <span className={`${BTN_ACCENT} mt-2 w-fit group-hover:bg-accent-strong`}>{cta}</span>
      </span>
    </Link>
  );
}

/** One line for businesses at the end of a page; the big panel stays on the home page. */
export function PartnerStrip({ lang, title, body }: { lang: Locale; title?: string; body?: string }) {
  const t = ui(lang);
  return (
    <Container as="section">
      <div className="flex flex-col items-start gap-4 rounded-card bg-surface px-6 py-6 max-md:gap-5 max-md:py-7 md:flex-row md:items-center md:justify-between md:gap-8 md:px-10 md:py-8 md:max-xl:py-9">
        <div className="flex flex-col gap-1">
          <h2 className={SMALL_TITLE}>{title ?? t.partnerTitle}</h2>
          <p className="text-muted">{body ?? t.partnerBody}</p>
        </div>
        <Link href={localPath(lang, "/partneri")} className={`${BTN_ACCENT} shrink-0`}>{t.partnerCta}</Link>
      </div>
    </Container>
  );
}

/** The app in one red row at the end of a page: what it gives you here, and the two store buttons (one over the other on an upright tablet). */
export function AppStrip({ title, body }: { title: string; body: string }) {
  return (
    <Container as="section">
      <div className="flex flex-col items-start gap-5 rounded-card bg-accent px-6 py-7 text-white md:flex-row md:items-center md:justify-between md:gap-10 md:px-10 md:py-9">
        <div className="flex max-w-2xl flex-col gap-1.5">
          <h2 className={SMALL_TITLE}>{title}</h2>
          <p className="text-white/85">{body}</p>
        </div>
        <div className="shrink-0 max-sm:w-full"><StoreButtons tone="light" stack /></div>
      </div>
    </Container>
  );
}
