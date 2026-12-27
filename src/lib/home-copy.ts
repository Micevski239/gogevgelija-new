/** Copy for the home page sections, per locale. */
import type { Locale } from "./i18n";

const mk = {
  metaTitle: "GoGevgelija: ресторани, настани и попусти во Гевгелија",
  metaDescription:
    "Сè во Гевгелија на едно место: што е отворено сега, ресторани, кафулиња, хотели, настани овој викенд и попусти со код. Бесплатна апликација за iOS и Android.",
  heroTitle: "Откриј го најдоброто од Гевгелија",
  heroBody: "Ресторани, кафулиња, сместување, настани и попусти во градот, со работно време и насоки.",
  borderLive: "Граница во живо",
  dealsTitle: "Попусти сега",
  closesIn: (m: number) => `затвора за ${m} мин`,
  until: (t: string) => `до ${t}`,
  allDay: "24 часа",
  openNoTime: "Отворено",
  appTitle: "Гевгелија во твојот џеб",
  appBody: "Зачувај омилени места, приклучи се на настани и користи попусти со код. На македонски и англиски, без реклами.",
  appScreensAlt: "Екрани од апликацијата GoGevgelija",
  appQr: "Скенирај со телефонот за да ја преземеш апликацијата",
  chipsLabel: "Популарни категории",
  categoriesShort: "Категории",
  upcomingTitle: "Претстојни настани",
  tourTitle: "Туристички водич",
  tourTitleCity: "за Гевгелија",
  tourBody: "Граница, престој, храна, стоматолози и што да се види.",
  tourStay: "Престој",
  tourFood: "Храна и кафе",
  tourDental: "Стоматолошки ординации",
  tourShop: "Шопинг",
  tourAll: "Целиот водич",
  tourOpen: "Отвори го водичот",
  tourCamerasSub: "Камери, Богородица",
  tourPracticalSub: "Пари, превоз, итни броеви",
};

type HomeCopy = typeof mk;

const en: HomeCopy = {
  metaTitle: "GoGevgelija: restaurants, events and deals in Gevgelija",
  metaDescription:
    "Everything in Gevgelija in one place: what's open now, restaurants, cafés, hotels, events this weekend and discount codes. Free app for iOS and Android.",
  heroTitle: "Discover the best of Gevgelija",
  heroBody: "Restaurants, cafés, places to stay, events and deals in town, with opening hours and directions.",
  borderLive: "Live border cameras",
  dealsTitle: "Deals right now",
  closesIn: (m: number) => `closes in ${m} min`,
  until: (t: string) => `until ${t}`,
  allDay: "24 hours",
  openNoTime: "Open",
  appTitle: "Gevgelija in your pocket",
  appBody: "Save favourite places, join events and use discount codes. In English and Macedonian, no ads.",
  appScreensAlt: "Screens from the GoGevgelija app",
  appQr: "Scan with your phone to get the app",
  chipsLabel: "Popular categories",
  categoriesShort: "Categories",
  upcomingTitle: "Upcoming events",
  tourTitle: "Tourist guide",
  tourTitleCity: "to Gevgelija",
  tourBody: "Border, places to stay, food, dentists and what to see.",
  tourStay: "Stay",
  tourFood: "Food & cafés",
  tourDental: "Dental clinics",
  tourShop: "Shopping",
  tourAll: "Full guide",
  tourOpen: "Open the guide",
  tourCamerasSub: "Cameras, Bogorodica",
  tourPracticalSub: "Money, transport, emergency numbers",
};

export function homeCopy(lang: Locale): HomeCopy {
  return lang === "mk" ? mk : en;
}
