import { R } from "./routes.js";
import { imageUrl } from "./seoMedia.js";
import { publicIndexingEnabled, siteOrigin } from "./siteUrl.js";

const DEFAULT_IMAGE = "/images/standard-container-one-trip-blue.webp";
const defaultImageAlt = {
  pl: "Niebieski kontener Standard widziany od strony drzwi czołowych",
  de: "Blauer Standardcontainer mit Blick auf die Stirntüren",
};
const pageImages = {
  home: {
    url: "/images/industrial-container-trucks.webp",
    pl: "Samochód ciężarowy z kontenerem na placu przeładunkowym",
    de: "Lastwagen mit Seecontainer auf einem Umschlagplatz",
  },
  delivery: {
    url: "/images/olborg-container-crane-delivery.webp",
    pl: "Ilustracja rozładunku kontenera za pomocą żurawia samochodowego",
    de: "Illustration einer Containerentladung mit einem Lkw-Ladekran",
  },
  about: {
    url: "/images/about-olborg-container-truck.webp",
    pl: "Ilustracja ciężarówki z kontenerem w barwach Olborg Logistics",
    de: "Illustration eines Container-Lkw in den Farben von Olborg Logistics",
  },
};

const content = {
  home: [
    ["Sprzedaż i transport kontenerów morskich", "Olborg Logistics sprzedaje kontenery morskie i organizuje ich dostawę w Polsce oraz do Niemiec. Sprawdź ofertę dla firm i klientów prywatnych."],
    ["Seecontainer kaufen und liefern lassen", "Olborg Logistics verkauft Seecontainer an Firmen und Privatkunden und organisiert die Lieferung nach Deutschland und Polen. Lernen Sie unser Angebot kennen."],
  ],
  shop: [["Katalog nowych i używanych kontenerów", "Porównaj oferty kontenerów 10, 20 i 40 stóp. Filtruj według rozmiaru, typu i stanu, a następnie sprawdź cenę i dostępność wybranego wariantu."], ["Containerkatalog mit Preisen und Varianten", "Vergleichen Sie neue und gebrauchte Container in 10, 20 und 40 Fuß. Filtern Sie nach Größe, Bauart und Zustand und prüfen Sie Preise und Verfügbarkeit."]],
  delivery: [["Dostawa kontenerów w Polsce i do Niemiec", "Stała stawka oraz przewidywany czas dostawy: około 3–7 dni w Polsce i 4–9 dni do Niemiec. Sprawdź warunki dojazdu i przygotowania miejsca."], ["Container-Lieferung in Polen und Deutschland", "Feste Versandkosten und voraussichtliche Lieferzeit: etwa 3–7 Tage in Polen und 4–9 Tage nach Deutschland. Zufahrt und Standort richtig vorbereiten."]],
  guides: [["Poradnik kontenerowy", "Praktyczne poradniki: wymiary kontenerów, Standard a High Cube, stan One Trip i używany oraz przygotowanie terenu do dostawy."], ["Container-Ratgeber", "Praktische Informationen zu Containermaßen, Standard und High Cube, One Trip und gebrauchten Containern sowie zur Vorbereitung der Lieferung."]],
  about: [["O Olborg Logistics", "Poznaj Olborg Logistics — polską firmę oferującą kontenery i organizację dostaw dla klientów w Polsce i Niemczech."], ["Über Olborg Logistics", "Olborg Logistics: ein Unternehmen aus Polen für Containerangebote und die Organisation von Lieferungen nach Polen und Deutschland."]],
  faq: [["Pytania o zakup i dostawę kontenera", "Odpowiedzi na pytania o wybór kontenera, stan, cenę, transport, rozładunek, płatność i prawa po zakupie."], ["Häufige Fragen zu Containern", "Antworten zu Containerauswahl, Zustand, Preis, Transport, Entladung, Zahlung und Rechten nach dem Kauf."]],
  contact: [["Kontakt i dane sprzedawcy", "Skontaktuj się z Olborg Logistics w sprawie kontenera lub transportu. Telefon, e-mail i dane identyfikacyjne polskiego sprzedawcy."], ["Kontakt und Verkäuferangaben", "Kontaktieren Sie Olborg Logistics zu Containern und Transport. Telefon, E-Mail und Angaben zum polnischen Verkäufer."]],
  quote: [["Wycena kontenera i transportu", "Prześlij rozmiar, typ, stan i kolor kontenera oraz miejsce dostawy, aby zapytać o ofertę i koszty transportu."], ["Container- und Transportangebot anfragen", "Größe, Bauart, Zustand und Farbe des Containers sowie den Lieferort angeben und ein Angebot mit Transportkosten anfragen."]],
  imprint: [["Dane prawne Olborg Logistics", "Pełne dane sprzedawcy Olborg Logistics: nazwa prawna, dane rejestrowe, numery podatkowe oraz adres i dane kontaktowe."], ["Impressum von Olborg Logistics", "Anbieterkennzeichnung von Olborg Logistics mit Firmenname, Register- und Steuerangaben sowie Kontakt- und Korrespondenzanschrift."]],
  terms: [["Regulamin sprzedaży", "Dane sprzedawcy, zasady zamawiania kontenerów, płatności przelewem, dostawy i ustawowych praw klienta."], ["Allgemeine Geschäftsbedingungen", "Verkäuferangaben, Bestellung von Containern, Zahlung per Überweisung, Lieferung und gesetzliche Kundenrechte."]],
  returns: [["Zwroty, reklamacje i zwrot płatności", "Zasady odstąpienia od umowy, transport zwrotny kontenera, reklamacje oraz rozliczenie zwracanych płatności."], ["Rückgabe, Reklamationen und Erstattung", "Widerruf, Rücktransport von Containern, Reklamationen und Erstattung von Zahlungen bei Olborg Logistics."]],
  withdrawal: [["Prawo odstąpienia od umowy", "Informacje o odstąpieniu od umowy konsumenckiej, złożeniu oświadczenia i zwrocie kontenera."], ["Widerrufsrecht", "Informationen zum Verbraucherwiderruf, zur Widerrufserklärung und zur Rückgabe eines Containers."]],
  privacy: [["Polityka prywatności", "Jak przetwarzane są dane kontaktowe, zapytania, zamówienia i przesłane pliki oraz jak korzystać ze swoich praw dotyczących danych."], ["Datenschutzerklärung", "Informationen zur Verarbeitung von Kontaktdaten, Anfragen, Bestellungen und hochgeladenen Dateien sowie zu Ihren Datenschutzrechten."]],
  cookies: [["Polityka cookies i pamięci przeglądarki", "Informacje o niezbędnej pamięci przeglądarki używanej przez koszyk i ustawienia prywatności sklepu."], ["Cookies und Browserspeicher", "Informationen zum notwendigen Browserspeicher für den Warenkorb und die Datenschutzeinstellungen des Shops."]],
};

export const PUBLIC_PAGE_KEYS = Object.keys(content);

export function localizedMetadata({
  lang, title, description, canonical, languages, image, imageAlt,
  type = "website", indexable = true,
}) {
  const socialImage = imageUrl(image || DEFAULT_IMAGE, siteOrigin || "http://localhost:3001");
  const socialAlt = image ? imageAlt || title : defaultImageAlt[lang];
  const socialTitle = `${title} | Olborg Logistics`;
  return {
    title,
    description,
    alternates: { canonical, ...(languages && Object.keys(languages).length ? { languages } : {}) },
    robots: publicIndexingEnabled
      ? { index: indexable, follow: true, ...(indexable ? { "max-image-preview": "large" } : {}) }
      : { index: false, follow: false },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      siteName: "Olborg Logistics",
      locale: lang === "de" ? "de_DE" : "pl_PL",
      ...(languages?.[lang === "de" ? "pl" : "de"] ? { alternateLocale: lang === "de" ? "pl_PL" : "de_DE" } : {}),
      type,
      ...(socialImage ? { images: [{ url: socialImage, alt: socialAlt }] } : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, ...(socialImage ? { images: [{ url: socialImage, alt: socialAlt }] } : {}) },
  };
}

export function publicPageMetadata(path, lang) {
  const key = PUBLIC_PAGE_KEYS.find((key) => R[key][lang] === path);
  if (!key) return null;
  const [title, description] = content[key][lang === "de" ? 1 : 0];
  const image = pageImages[key];
  return localizedMetadata({ lang, title, description, canonical: R[key][lang], languages: R[key], image: image?.url, imageAlt: image?.[lang] });
}
