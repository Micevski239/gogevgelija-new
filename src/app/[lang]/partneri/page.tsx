import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale, type FullLocale } from "@/lib/i18n";
import { getAllListings } from "@/lib/content";
import { imageUrl, pageMetadata } from "@/lib/seo";
import { faqJsonLd } from "@/lib/schema";
import { ui } from "@/lib/ui";
import { CONTACT_EMAIL, CONTACT_PHONE, INSTAGRAM_URL } from "@/lib/site";
import { Breadcrumbs, Container, PanelPhoto, SectionHeading } from "@/components/blocks";
import { BTN_ACCENT, BTN_LINE, BTN_PHOTO, Faq, PageHero, TextColumns } from "@/components/page-ui";
import { CheckIcon, InstagramIcon, PhoneIcon } from "@/components/icons";
import JsonLd from "@/components/json-ld";
import Reveal from "@/components/reveal";
import { SECTION_TITLE } from "@/components/type";

export const revalidate = 86400;

const COPY = {
  mk: {
    metaTitle: "Рекламирање во Гевгелија: станете партнер на GoGevgelija",
    metaDescription: "Профил на сајтот и во апликацијата, прво место во вашата категорија, Instagram и Facebook приказни и месечен извештај. За бизниси во Гевгелија.",
    h1: "Бидете први кога некој бара во Гевгелија",
    lead: "Профил на сајтот и во апликацијата, вашите објави како приказни на нашиот Instagram, и извештај секој месец.",
    contactCta: "Побарај понуда",
    channelsTitle: "Еден партнер, четири места каде ве гледаат",
    channels: [
      { title: "Google и сајтот", body: "Сопствена страница со работно време, мени и насоки, прва во вашата категорија на gogevgelija.com." },
      { title: "Апликацијата", body: "Место меѓу издвоените, ознака „Отворено“, мени, промоции со код и настани на кои луѓето се приклучуваат." },
      { title: "Instagram и Facebook", body: "Вашите настани и промоции ги објавуваме како брендирани приказни, плус ваше промо видео во 15:00." },
      { title: "GoAI асистентот", body: "Кога некој ќе праша каде да јаде, да спие или да купи, GoAI одговара со места од нашата база." },
    ],
    stepsTitle: "Како работи",
    steps: [
      ["Средба и фотографии", "Доаѓаме кај вас, снимаме и ги собираме податоците."],
      ["Профил на два јазика", "Ние го пишуваме текстот на македонски и англиски."],
      ["Објави без работа од ваша страна", "Ги следиме вашите Instagram објави и ги претвораме во настани и промоции."],
      ["Месечен извештај", "Прегледи, повици, барања за насоки и позиција на Google."],
    ],
    plansTitle: "Пакети",
    plans: ["Профил", "Партнер", "Премиум"],
    planNote: "Бесплатно",
    planPlus: (name: string) => `Сè од ${name}, и уште:`,
    planYes: "да",
    planNo: "не",
    planRows: [
      ["Место на листата во категоријата", true, true, true],
      ["Адреса, работно време, контакт", true, true, true],
      ["Фотографии", "1", "до 6", "до 6"],
      ["Издвоено место во категоријата", false, true, true],
      ["Профил на два јазика", false, true, true],
      ["Мени, промоции со код, настани", false, true, true],
      ["Instagram и Facebook приказни", false, true, true],
      ["Месечен извештај", false, true, true],
      ["Месечно промо видео за приказна", false, false, true],
      ["Уредување на Google профилот", false, false, true],
    ],
    trustTitle: "Со нас веќе работат",
    faqTitle: "Прашања",
    faqs: [
      ["Гарантирате ли прво место на Google?", "Не. Гарантираме прво место на нашата листа и во апликацијата. Позицијата на Google ја мериме и ја прикажуваме во месечниот извештај."],
      ["Треба ли јас да објавувам нешто?", "Не. Ги следиме вашите објави на Instagram и ги објавуваме кај нас. Ако сакате нешто посебно, пишете ни."],
      ["Можам ли сам да ги менувам менито и работното време?", "Да. Добивате пристап за уредување на вашиот профил од апликацијата."],
    ],
    contactTitle: "Ајде да соработуваме",
    contactBody: "Пишете ни или јавете се. Одговараме во рок од 24 часа.",
  },
  en: {
    metaTitle: "Advertise in Gevgelija: become a GoGevgelija partner",
    metaDescription: "A profile on the website and in the app, first place in your category, Instagram and Facebook stories and a monthly report. For businesses in Gevgelija.",
    h1: "Be first when people search in Gevgelija",
    lead: "A profile on the website and in the app, your posts as stories on our Instagram, and a report every month.",
    contactCta: "Request an offer",
    channelsTitle: "One partnership, four places people see you",
    channels: [
      { title: "Google and the website", body: "Your own page with hours, menu and directions, first in your category on gogevgelija.com." },
      { title: "The app", body: "A featured spot, an “Open” badge, menu, discount codes and events people join." },
      { title: "Instagram and Facebook", body: "We post your events and deals as branded stories, plus your promo video at 15:00." },
      { title: "The GoAI assistant", body: "When someone asks where to eat, stay or shop, GoAI answers with places from our database." },
    ],
    stepsTitle: "How it works",
    steps: [
      ["Meeting and photos", "We visit, shoot and collect your details."],
      ["A profile in two languages", "We write it in English and Macedonian."],
      ["Posts without extra work", "We follow your Instagram and turn posts into events and deals."],
      ["Monthly report", "Views, calls, direction requests and your Google position."],
    ],
    plansTitle: "Plans",
    plans: ["Profile", "Partner", "Premium"],
    planNote: "Free",
    planPlus: (name: string) => `Everything in ${name}, plus:`,
    planYes: "yes",
    planNo: "no",
    planRows: [
      ["A place in your category list", true, true, true],
      ["Address, hours, contact", true, true, true],
      ["Photos", "1", "up to 6", "up to 6"],
      ["Featured in your category", false, true, true],
      ["Profile in two languages", false, true, true],
      ["Menu, discount codes, events", false, true, true],
      ["Instagram and Facebook stories", false, true, true],
      ["Monthly report", false, true, true],
      ["Monthly promo video story", false, false, true],
      ["Google Business Profile upkeep", false, false, true],
    ],
    trustTitle: "Already working with us",
    faqTitle: "Questions",
    faqs: [
      ["Do you guarantee first place on Google?", "No. We guarantee first place on our list and in the app. We measure your Google position and show it in the monthly report."],
      ["Do I need to post anything?", "No. We follow your Instagram and publish your posts on our channels. If you want something special, message us."],
      ["Can I edit my menu and hours myself?", "Yes. You get edit access to your profile in the app."],
    ],
    contactTitle: "Let’s work together",
    contactBody: "Email or call us. We reply within 24 hours.",
  },
} satisfies Record<FullLocale, unknown>;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  return pageMetadata({ lang, path: "/partneri", title: COPY[lang].metaTitle, description: COPY[lang].metaDescription });
}

export default async function PartnersPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const c = COPY[lang];
  const t = ui(lang);
  const mk = lang === "mk";
  const partners = (await getAllListings(lang)).filter((l) => l.featured).slice(0, 12);
  // Tablets: five partners in a row, or four when a sixth would stand alone under them. Phones: three, or two.
  const n = partners.length;
  const perRow = `${n % 3 === 1 && n > 1 ? "[&>li]:w-[calc((100%-0.75rem)/2)]" : "[&>li]:w-[calc((100%-1.5rem)/3)]"} ${n % 5 === 1 && n > 1 ? "md:max-xl:max-w-[43rem] md:max-xl:[&>li]:w-[calc((100%-4.5rem)/4-0.1px)]" : "md:max-xl:max-w-[56rem] md:max-xl:[&>li]:w-[calc((100%-6rem)/5-0.1px)]"}`;
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(mk ? "Партнерство со GoGevgelija" : "GoGevgelija partnership")}`;
  const freeMailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(mk ? "Бесплатен профил на GoGevgelija" : "Free listing on GoGevgelija")}`;
  const freeLabel = mk ? "Додај бизнис бесплатно" : "Add a business for free";

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={faqJsonLd(c.faqs.map(([q, a]) => ({ q, a })))} />

      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.business, path: "/partneri" }]} />
        <PageHero src="/city/zname.webp" position="50% 86%" title={c.h1} lead={c.lead}>
          <div className="mt-2 flex flex-wrap justify-center gap-3 max-md:w-full max-md:[&>a]:w-full">
            <a href={mailto} className={BTN_ACCENT}>{c.contactCta}</a>
            <a href={`tel:${CONTACT_PHONE}`} className={BTN_PHOTO}><PhoneIcon size={18} />{CONTACT_PHONE}</a>
          </div>
        </PageHero>
      </Container>

      <Reveal>
        <Container as="section" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={c.channelsTitle} />
          <div className="mx-auto grid w-full max-w-6xl lg:max-xl:max-w-none items-center gap-10 md:max-lg:grid-cols-[minmax(0,1fr)_230px] lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-20">
            <TextColumns columns={2} items={c.channels.map((ch) => ({ title: ch.title, text: ch.body }))} />
            {/* The whole phone from a tablet up; on a phone only its top half, standing on the edge of a grey panel. */}
            <div className="max-md:h-[300px] max-md:overflow-hidden max-md:rounded-card max-md:bg-surface max-md:pt-8">
              <div className="mx-auto w-full max-w-[280px] lg:max-xl:mr-0 rounded-[44px] bg-black p-2.5 max-md:max-w-[220px] max-md:rounded-[36px] max-md:p-2 md:max-lg:rounded-[36px] md:max-lg:p-2">
                <Image src="/screens/explore.webp" alt={mk ? "Истражи во апликацијата GoGevgelija" : "Explore in the GoGevgelija app"} width={1080} height={2340} sizes="300px" className="h-auto w-full rounded-[35px] max-lg:rounded-[29px]" />
              </div>
            </div>
          </div>
        </Container>
      </Reveal>

      <Reveal>
        <Container as="section" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={c.stepsTitle} />
          <TextColumns columns={4} items={c.steps.map(([title, text], i) => ({ title: `${i + 1}. ${title}`, text }))} />
        </Container>
      </Reveal>

      <Reveal>
        <Container as="section" className="flex flex-col gap-5 md:items-center md:gap-10">
          <SectionHeading title={c.plansTitle} />
          {/* A phone has no room for four columns: each plan is its own list, with what it adds to the one before. */}
          <div className="flex flex-col gap-8 md:hidden">
            {c.plans.map((name, i) => (
              <div key={name} className="flex flex-col gap-3 border-t border-border pt-4">
                <h3 className={`flex items-baseline justify-between text-lg font-bold leading-snug ${i === 1 ? "text-accent" : ""}`}>
                  {name}
                  {i === 0 && <span className="text-sm font-normal text-muted">{c.planNote}</span>}
                </h3>
                <ul className="flex flex-col gap-2">
                  {i > 0 && <li className="text-muted">{c.planPlus(c.plans[i - 1])}</li>}
                  {c.planRows.filter((row) => row[i + 1] && row[i + 1] !== row[i]).map((row) => (
                    <li key={String(row[0])} className="flex gap-2.5">
                      <CheckIcon size={20} className="mt-0.5 shrink-0 text-accent" />
                      <span>{row[0]}{typeof row[i + 1] === "string" && `: ${row[i + 1]}`}</span>
                    </li>
                  ))}
                </ul>
                {i === 0 && <a href={freeMailto} className={`${BTN_LINE} mt-1`}>{freeLabel}</a>}
              </div>
            ))}
          </div>
          <table className="hidden w-full max-w-4xl table-fixed text-base md:table">
            <thead>
              <tr className="border-b border-foreground/25 align-top">
                <td className="w-1/2" />
                {c.plans.map((name, i) => (
                  <th key={name} scope="col" className={`px-1 py-4 text-center text-lg font-bold ${i === 1 ? "text-accent" : ""}`}>
                    {name}
                    {i === 0 && <span className="block text-sm font-normal text-muted">{c.planNote}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.planRows.map(([label, ...cells]) => (
                <tr key={String(label)} className="border-b border-border">
                  <th scope="row" className="py-3.5 pr-3 text-left font-normal leading-snug">{label}</th>
                  {cells.map((v, i) => (
                    <td key={i} className="px-1 py-3.5 text-center font-bold">
                      {typeof v === "string" ? v : v ? (
                        <><CheckIcon size={20} className="mx-auto text-accent" /><span className="sr-only">{c.planYes}</span></>
                      ) : (
                        <><span aria-hidden="true" className="font-normal text-foreground/30">-</span><span className="sr-only">{c.planNo}</span></>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="contents md:max-xl:flex md:max-xl:gap-3">
            <a href={mailto} className={`${BTN_ACCENT} max-md:mt-3`}>{c.contactCta}</a>
            <a href={freeMailto} className={`${BTN_LINE} max-md:hidden xl:hidden`}>{freeLabel}</a>
          </div>
        </Container>
      </Reveal>

      {partners.length > 0 && (
        <Reveal>
          <Container as="section" className="flex flex-col gap-5 md:gap-10">
            <SectionHeading title={c.trustTitle} />
            <ul className={`mx-auto flex w-full flex-wrap justify-center gap-x-3 gap-y-6 md:gap-x-6 xl:[&>li]:w-[150px] ${perRow}`}>
              {partners.map((l) => {
                const img = imageUrl(l.thumbnailImage ?? l.image);
                return (
                  <li key={l.id}>
                    <Link href={`/${lang}/mesta/${l.slug}`} className="group flex flex-col gap-2">
                      <span className="relative block aspect-square overflow-hidden rounded-card bg-surface-2">
                        {img && <Image src={img} alt="" fill sizes="(min-width: 768px) 170px, 50vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" />}
                      </span>
                      <span className="text-sm font-bold leading-snug group-hover:text-accent md:text-base"><span className="max-xl:hidden">{l.title}</span><span className="xl:hidden">{l.title.split(/ [-–] /)[0]}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </Reveal>
      )}

      <Reveal>
        <Container as="section" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={c.faqTitle} />
          <div className="mx-auto w-full max-w-3xl md:max-lg:max-w-4xl"><Faq items={c.faqs.map(([q, a]) => ({ q, a }))} /></div>
        </Container>
      </Reveal>

      <Reveal>
        <Container as="section">
          <div className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-card bg-foreground px-6 py-12 text-center text-white md:gap-5 md:py-16">
            <PanelPhoto src="/city/postojka.webp" tone="dark" />
            <h2 className={SECTION_TITLE}>{c.contactTitle}</h2>
            <p className="max-w-xl text-white/75 md:text-lg">{c.contactBody}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3 max-md:w-full max-md:[&>a]:w-full">
              <a href={mailto} className={BTN_ACCENT}>{CONTACT_EMAIL}</a>
              <a href={`tel:${CONTACT_PHONE}`} className={BTN_PHOTO}><PhoneIcon size={18} />{CONTACT_PHONE}</a>
              <a href={INSTAGRAM_URL} rel="noopener" className={BTN_PHOTO}><InstagramIcon size={18} />Instagram</a>
            </div>
          </div>
        </Container>
      </Reveal>
    </main>
  );
}
