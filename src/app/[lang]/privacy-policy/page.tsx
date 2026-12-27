import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/ui";
import { CONTACT_EMAIL } from "@/lib/site";
import { Breadcrumbs, Container } from "@/components/blocks";
import { PageTitle } from "@/components/page-ui";
import { READING, SMALL_TITLE } from "@/components/type";

export const revalidate = 86400;

const UPDATED = "2026-12-25";

type Section = { h: string; p?: string[]; li?: string[] };

const COPY: Record<"mk" | "en", { title: string; description: string; updated: string; intro: string; sections: Section[]; contactH: string; contactP: string }> = {
  en: {
    title: "Privacy Policy",
    description: "How the GoGevgelija app and website collect, use and protect data.",
    updated: "Last updated",
    intro:
      "This policy covers the GoGevgelija mobile app (iOS and Android) and the website gogevgelija.com. GoGevgelija is a local guide to Gevgelija: places, events, promotions and articles.",
    sections: [
      {
        h: "1. What we collect",
        li: [
          "Account (optional): your email address, used to sign in with a one-time code, plus your language and the avatar you pick. You can use the app without an account.",
          "Saved items and joined events: the places, events, promotions and articles you save or join, so they stay on your account.",
          "Anonymous usage counts: a random identifier created on your device when you install the app (it is not your name, email or advertising ID) and the events the app records with it: opening the app, viewing a place, event, promotion or article, and tapping actions such as call, directions or website. On the website we record page visits with a random identifier that lasts until you close the tab.",
          "Support messages: the name, email and message you send us through Help & Support.",
          "Technical data: app version, device type and operating system, and crash reports (sent to Sentry) so we can fix errors.",
        ],
      },
      {
        h: "2. Photos (business editors only)",
        p: [
          "If a business owner or editor is given access to edit their listing, the app can ask for access to your photo library so you can choose one picture for that business. The app reads only the picture you select and uploads it to our servers. It never reads other photos, does not use the camera, and the picture is shown publicly as part of that business's page. Other users are never asked for this permission.",
        ],
      },
      {
        h: "3. Calendar (optional)",
        p: [
          "If you tap “Add to calendar” on an event, the app asks for calendar access to create that entry on your device. Calendar data stays on your device and is not sent to us.",
        ],
      },
      {
        h: "4. What we do not collect",
        li: [
          "Your GPS location. Addresses in listings are text written by businesses.",
          "Contacts, SMS, call logs, microphone or camera recordings.",
          "Advertising identifiers. We do not show third-party ads or sell data.",
        ],
      },
      {
        h: "5. How we use it",
        li: [
          "To run the app and website, sign you in and keep your saved items.",
          "To count how many people view each business, event and promotion, and to give businesses a monthly report of those totals. Reports contain counts only, never individual people.",
          "To understand overall use of the app and improve it.",
          "To answer your messages and to find and fix errors and abuse.",
        ],
      },
      {
        h: "6. Who processes the data",
        p: [
          "We do not sell your data. Providers that process it for us: Supabase (database, sign-in and server functions), Cloudflare (image storage and delivery), Vercel (website hosting), Google Cloud (the Gemini model that answers in the app's AI assistant), Sentry (crash reports), and Expo (app updates). Data is sent over encrypted connections (HTTPS).",
        ],
      },
      {
        h: "7. How long we keep it",
        li: [
          "Account data: while your account exists.",
          "Usage events (app opens, views, actions): up to 25 months, after which they are deleted. Monthly totals without any identifier may be kept.",
          "Support messages: as long as needed to answer and follow up.",
        ],
      },
      {
        h: "8. Your choices and rights",
        p: [
          "You can ask us to access, correct or delete your account and its data, or to delete the usage records tied to your device. Write to the email below and we will answer within 30 days. You can remove the app at any time, and revoke photo or calendar permission in your device settings.",
        ],
      },
      {
        h: "9. Children",
        p: ["The app is for a general audience and is not directed to children under 13. We do not knowingly collect their personal data. If you believe a child has sent us data, contact us and we will delete it."],
      },
      {
        h: "10. Changes",
        p: ["If we change this policy we update the date at the top of this page. For significant changes we also tell you in the app."],
      },
    ],
    contactH: "11. Contact",
    contactP: "Questions or requests about your data:",
  },
  mk: {
    title: "Политика за приватност",
    description: "Како апликацијата и сајтот GoGevgelija собираат, користат и штитат податоци.",
    updated: "Последно ажурирано",
    intro:
      "Оваа политика ја опфаќа мобилната апликација GoGevgelija (iOS и Android) и веб-сајтот gogevgelija.com. GoGevgelija е локален водич за Гевгелија: места, настани, промоции и написи.",
    sections: [
      {
        h: "1. Што собираме",
        li: [
          "Сметка (по избор): вашата е-пошта, за најава со еднократен код, плус јазикот и аватарот што го избирате. Апликацијата може да се користи и без сметка.",
          "Зачувани ставки и настани: места, настани, промоции и написи што ги зачувувате или на кои се приклучувате, за да останат на вашата сметка.",
          "Анонимно броење на користењето: случаен идентификатор создаден на вашиот уред при инсталација (тоа не е име, е-пошта или рекламен ID) и настаните што апликацијата ги бележи со него: отворање на апликацијата, преглед на место, настан, промоција или напис, и допири на акции како повик, насоки или веб-сајт. На сајтот бележиме посети на страници со случаен идентификатор што трае додека не го затворите табот.",
          "Пораки до поддршката: името, е-поштата и пораката што ни ги праќате преку Помош и поддршка.",
          "Технички податоци: верзија на апликацијата, тип на уред и оперативен систем, и извештаи за падови (до Sentry) за да ги поправаме грешките.",
        ],
      },
      {
        h: "2. Фотографии (само за уредници на бизниси)",
        p: [
          "Ако сопственик или уредник на бизнис има пристап да го уредува својот профил, апликацијата може да побара пристап до вашата галерија за да изберете една слика за тој бизнис. Апликацијата ја чита само сликата што ќе ја изберете и ја качува на нашите сервери. Не чита други фотографии, не ја користи камерата, а сликата се прикажува јавно на страницата на тој бизнис. Другите корисници никогаш не се прашуваат за оваа дозвола.",
        ],
      },
      {
        h: "3. Календар (по избор)",
        p: [
          "Ако допрете „Додај во календар“ кај настан, апликацијата бара пристап до календарот за да го создаде записот на вашиот уред. Податоците од календарот остануваат на уредот и не ни се праќаат.",
        ],
      },
      {
        h: "4. Што не собираме",
        li: [
          "Вашата GPS локација. Адресите во листите се текст што го пишуваат бизнисите.",
          "Контакти, SMS, евиденција на повици, снимки од микрофон или камера.",
          "Рекламни идентификатори. Не прикажуваме туѓи реклами и не продаваме податоци.",
        ],
      },
      {
        h: "5. Како ги користиме",
        li: [
          "За работа на апликацијата и сајтот, за најава и за чување на зачуваните ставки.",
          "За броење колку луѓе гледаат секој бизнис, настан и промоција, и за месечен извештај до бизнисите со тие вкупни бројки. Извештаите содржат само бројки, никогаш поединечни луѓе.",
          "За да разбереме колку се користи апликацијата и да ја подобруваме.",
          "За одговор на вашите пораки и за откривање и поправање грешки и злоупотреби.",
        ],
      },
      {
        h: "6. Кој ги обработува податоците",
        p: [
          "Не ги продаваме вашите податоци. Даватели што ги обработуваат за нас: Supabase (база, најава и серверски функции), Cloudflare (чување и испорака на слики), Vercel (хостинг на сајтот), Google Cloud (моделот Gemini што одговара во AI асистентот на апликацијата), Sentry (извештаи за падови) и Expo (ажурирања на апликацијата). Податоците се праќаат преку шифрирани врски (HTTPS).",
        ],
      },
      {
        h: "7. Колку долго ги чуваме",
        li: [
          "Податоци од сметка: додека сметката постои.",
          "Настани од користење (отворања, прегледи, акции): до 25 месеци, потоа се бришат. Месечни збирови без идентификатор може да се задржат.",
          "Пораки до поддршката: колку што е потребно за одговор и следење.",
        ],
      },
      {
        h: "8. Вашите избори и права",
        p: [
          "Можете да побарате пристап, исправка или бришење на вашата сметка и нејзините податоци, или бришење на записите за користење врзани за вашиот уред. Пишете на е-поштата подолу и ќе одговориме во рок од 30 дена. Апликацијата можете да ја избришете во секое време, а дозволата за фотографии или календар да ја повлечете во поставките на уредот.",
        ],
      },
      {
        h: "9. Деца",
        p: ["Апликацијата е за општа публика и не е наменета за деца под 13 години. Свесно не собираме нивни лични податоци. Ако мислите дека дете ни испратило податоци, јавете ни се и ќе ги избришеме."],
      },
      {
        h: "10. Промени",
        p: ["Ако ја променуваме политиката, го ажурираме датумот на врвот од оваа страница. За позначајни промени ве известуваме и во апликацијата."],
      },
    ],
    contactH: "11. Контакт",
    contactP: "Прашања или барања за вашите податоци:",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  return pageMetadata({ lang, path: "/privacy-policy", title: COPY[lang].title, description: COPY[lang].description });
}

export default async function PrivacyPolicyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const c = COPY[lang];
  const mk = lang === "mk";
  const toc = [...c.sections.map((s, i) => ({ id: `s${i + 1}`, h: s.h })), { id: "kontakt", h: c.contactH }];
  const tocLabel = mk ? "Содржина" : "Contents";
  const updated = formatDate(UPDATED, lang);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24 xl:pb-16">
      <Container className="flex flex-col gap-5 pt-3 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: c.title, path: "/privacy-policy" }]} />
        <PageTitle title={c.title} lead={c.intro}>
          <p className="text-sm text-muted">
            {c.updated}: <time dateTime={UPDATED}>{updated}</time>
          </p>
        </PageTitle>
      </Container>

      <Container>
        <div className="mx-auto grid w-full max-w-6xl items-start gap-8 max-lg:max-w-[660px] lg:max-xl:max-w-[971px] lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label={tocLabel} className="hidden lg:sticky lg:top-28 lg:block">
            <p className="mb-3 font-bold">{tocLabel}</p>
            <ol className="flex flex-col border-l border-border">
              {toc.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm font-medium text-foreground/75 transition max-xl:py-2.5 max-xl:text-base hover:border-accent hover:text-foreground">{s.h}</a>
                </li>
              ))}
            </ol>
          </nav>

          <details className="rounded-card border border-border bg-surface px-5 lg:hidden">
            <summary className="cursor-pointer py-4 font-bold">{tocLabel}</summary>
            <ol className="flex flex-col gap-0.5 pb-4 md:grid md:grid-flow-col md:grid-rows-6 md:gap-x-5">
              {toc.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="block py-2.5 text-base font-medium text-foreground/80">{s.h}</a></li>
              ))}
            </ol>
          </details>

          <div className={`flex max-w-[68ch] flex-col max-lg:max-w-none ${READING} text-foreground/85`}>
            {c.sections.map((s, i) => (
              <section key={s.h} id={`s${i + 1}`} className={`flex flex-col gap-4 py-8 md:py-10 ${i === 0 ? "pt-0 md:pt-0" : "border-t border-border"}`}>
                <h2 className={`${SMALL_TITLE} text-foreground`}>{s.h}</h2>
                {s.p?.map((t) => <p key={t}>{t}</p>)}
                {s.li && (
                  <ul className="flex list-disc flex-col gap-2.5 pl-6 marker:text-accent">
                    {s.li.map((t) => <li key={t} className="pl-1">{t}</li>)}
                  </ul>
                )}
              </section>
            ))}
            <section id="kontakt" className="flex flex-col gap-4 border-t border-border pt-8 md:pt-10">
              <h2 className={`${SMALL_TITLE} text-foreground`}>{c.contactH}</h2>
              <p>{c.contactP}</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-12 w-fit items-center rounded-full bg-accent px-6 text-base font-bold text-white transition hover:bg-accent-strong">{CONTACT_EMAIL}</a>
            </section>
          </div>
        </div>
      </Container>
    </main>
  );
}
