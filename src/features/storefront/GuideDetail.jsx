"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/i18n";
import { GUIDES } from "@/i18n/guides";
import { DELIVERY_ZONES } from "@/data/catalog";
import { flatRateDelivery } from "@/lib/deliveryClient";
import { pathFor } from "@/lib/routes";
import PageNotFound from "@/lib/PageNotFound";
import BuyingComparisons from "@/components/store/BuyingComparisons";

const DIMENSION_EXAMPLES = [
  { size: "20", type: "Standard", inside: "5 900 × 2 352 × 2 395", door: "2 340 × 2 292", volume: "33,2" },
  { size: "40", type: "Standard", inside: "12 032 × 2 352 × 2 395", door: "2 340 × 2 292", volume: "67,7" },
  { size: "40", type: "High Cube", inside: "12 032 × 2 350 × 2 700", door: "2 340 × 2 597", volume: "76,3" },
];

const NEXT_STEPS = {
  dimensions: { route: "shop", pl: "Porównaj rozmiary w katalogu", de: "Größen im Katalog vergleichen" },
  types: { route: "shop", pl: "Porównaj dostępne typy kontenerów", de: "Containertypen im Katalog vergleichen" },
  buying: { route: "shop", pl: "Sprawdź warianty i aktualne ceny", de: "Varianten und aktuelle Preise ansehen" },
  delivery: { route: "quote", pl: "Przekaż adres i warunki dojazdu", de: "Lieferadresse und Zufahrt angeben" },
  care: { route: "quote", pl: "Zapytaj o kontener do Twojego towaru", de: "Container für Ihr Lagergut anfragen" },
};

function LocalizedDimensionsTable({ german }) {
  return (
    <div className="my-7">
      <div className="overflow-x-auto rounded-lg border border-[#D7DADF] bg-white" tabIndex={0} role="region" aria-label={german ? "Beispielmaße von Seecontainern" : "Przykładowe wymiary kontenerów"}>
        <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="px-4 py-3 text-left font-semibold text-[#1A1C1E]">
            {german ? "Beispielmaße aus der Hapag-Lloyd-Flotte" : "Przykładowe wymiary z floty Hapag-Lloyd"}
          </caption>
          <thead className="border-y border-[#D7DADF] bg-[#F3F4F5]">
            <tr>
              <th scope="col" className="px-4 py-3">{german ? "Bauart" : "Typ"}</th>
              <th scope="col" className="px-4 py-3">{german ? "Innen (L × B × H, mm)" : "Wnętrze (dł. × szer. × wys., mm)"}</th>
              <th scope="col" className="px-4 py-3">{german ? "Tür (B × H, mm)" : "Drzwi (szer. × wys., mm)"}</th>
              <th scope="col" className="px-4 py-3">{german ? "Volumen" : "Pojemność"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E0E2E5]">
            {DIMENSION_EXAMPLES.map(({ size, type, inside, door, volume }) => (
              <tr key={`${size}-${type}`}>
                <th scope="row" className="px-4 py-3">{size} {german ? "Fuß" : "stóp"} {type}</th>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">{inside}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">{door}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">{volume} m³</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-[#5F656B]">
        {german ? "Prüfen Sie bei Ihrem Angebot die Maße der konkreten Einheit. 10-Fuß-Modelle können je nach Bauart unterschiedlich ausfallen."
          : "Sprawdź wymiary oferowanej sztuki. Modele 10-stopowe mają różne konstrukcje, dlatego ich dane trzeba potwierdzić osobno."}
      </p>
    </div>
  );
}

function DeliveryBudget({ german }) {
  const rates = [
    { country: "PL", name: german ? "Polen" : "Polska", currency: "PLN" },
    { country: "DE", name: german ? "Deutschland" : "Niemcy", currency: "EUR" },
  ].flatMap(({ country, name, currency }) => {
    const rate = flatRateDelivery(DELIVERY_ZONES, country);
    return rate ? [{ name, currency, amount: rate.customerCharge }] : [];
  });
  if (!rates.length) return null;

  return (
    <dl className="my-6 grid gap-3 sm:grid-cols-2">
      {rates.map(({ name, currency, amount }) => (
        <div key={currency} className="rounded-lg border border-[#D7DADF] bg-white p-4">
          <dt className="font-semibold">{name}</dt>
          <dd>
            {new Intl.NumberFormat(german ? "de-DE" : "pl-PL", {
              style: "currency", currency, currencyDisplay: "code", minimumFractionDigits: 0,
            }).format(amount)}
            <span className="block text-sm text-[#5F656B]">
              {german ? "Standardlieferung je Bestellung, inkl. MwSt." : "Standardowa dostawa za zamówienie, z VAT"}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function GuideDetail({ slug }) {
  const { lang, t, setDynamicAlt } = useLang();
  const guide = GUIDES.find((g) => (lang === "de" ? g.slug_de : g.slug) === slug);

  useEffect(() => {
    if (guide) {
      setDynamicAlt({
        pl: `${pathFor("guides", "pl")}/${guide.slug}`,
        de: `${pathFor("guides", "de")}/${guide.slug_de}`,
      });
    }
  }, [guide, setDynamicAlt]);

  if (!guide) return <PageNotFound />;

  const german = lang === "de";
  const title = guide[`title_${lang}`];
  const summary = guide[`summary_${lang}`];
  const [introduction, ...sectionParts] = guide[`body_${lang}`].split(/^## /m);
  const sections = sectionParts.map((part, index) => {
    const [heading, ...body] = part.trim().split("\n");
    return { heading, body: body.join("\n").trim(), id: `part-${index + 1}` };
  });
  const sources = guide.sources || [];
  const related = guide.related.map((relatedSlug) => GUIDES.find((entry) => entry.slug === relatedSlug)).filter(Boolean);
  const nextStep = NEXT_STEPS[guide.cluster];
  const date = new Intl.DateTimeFormat(german ? "de-DE" : "pl-PL", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(guide.reviewedAt));

  return (
    <article className="reading-page">
      <nav className="mb-6 text-sm text-[#5F656B]" aria-label={german ? "Brotkrümelnavigation" : "Ścieżka nawigacji"}>
        <Link href={pathFor("home", lang)} className="font-semibold hover:text-[#795207]">{t("nav.home")}</Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <Link href={pathFor("guides", lang)} className="font-semibold hover:text-[#795207]">{t("nav.guides")}</Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span className="text-[#1A1C1E]" aria-current="page">{title}</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-[#1A1C1E]">{title}</h1>
      <p className="mt-4 text-base leading-7 text-[#4B5157] sm:text-lg">{summary}</p>
      <p className="mt-3 text-sm text-[#5F656B]">
        <Link href={pathFor("about", lang)} className="font-semibold underline underline-offset-2">Olborg Logistics</Link>
        <span> · {german ? "Geprüft am " : "Zweryfikowano "}</span><time dateTime={guide.reviewedAt}>{date}</time>
      </p>
      <div className="mt-6 aspect-[16/9] overflow-hidden rounded-xl border border-[#D7DADF]">
        <Image src={guide.image} alt={guide[`alt_${lang}`]} width={guide.imageWidth} height={guide.imageHeight} sizes="(min-width: 900px) 860px, 95vw" loading="eager" fetchPriority="high" className="h-full w-full object-cover" />
      </div>
      <nav aria-label={german ? "Inhalt dieses Ratgebers" : "Treść poradnika"} className="mt-6 rounded-lg border border-[#D7DADF] bg-white p-4 sm:px-6">
        <p className="font-semibold">{german ? "In diesem Ratgeber" : "W tym poradniku"}</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6">
          {sections.map(({ id, heading }) => (
            <li key={id}><a href={`#${id}`} className="inline-block py-1 text-[#795207] underline underline-offset-2">{heading}</a></li>
          ))}
        </ol>
      </nav>
      <div className="prose max-w-none long-form-content mt-7 [&_strong]:text-[#1A1C1E] [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-2xl [&_h3]:mt-8 [&_li]:my-2">
        {introduction.trim() && <ReactMarkdown>{introduction.trim()}</ReactMarkdown>}
        {sections.map(({ id, heading, body }, index) => (
          <section key={id} aria-labelledby={id} className="mt-8">
            <h2 id={id} className="scroll-mt-28">{heading}</h2>
            {guide.slug === "wymiary-kontenerow" && index === 1 && <LocalizedDimensionsTable german={german} />}
            <ReactMarkdown>{body}</ReactMarkdown>
            {guide.slug === "ile-kosztuje-kontener-morski" && index === 1 && <DeliveryBudget german={german} />}
          </section>
        ))}
      </div>
      {sources.length > 0 && (
        <section className="mt-8 border-t border-[#D7DADF] pt-5" aria-labelledby="guide-sources">
          <h2 id="guide-sources" className="text-lg font-semibold">{german ? "Quellen und technische Referenzen" : "Źródła i dokumentacja techniczna"}</h2>
          <ul className="mt-2 space-y-2 text-sm leading-6">
            {sources.map(({ name, url }) => <li key={name}><a href={url} className="text-[#795207] underline underline-offset-2">{name}</a></li>)}
          </ul>
        </section>
      )}
      <div className="mt-10"><BuyingComparisons lang={lang} guideSlug={guide.slug} /></div>
      <section className="mt-8 border-t border-[#D7DADF] pt-6" aria-labelledby="related-guides">
        <h2 id="related-guides" className="text-xl font-semibold">{german ? "Passende Ratgeber" : "Przeczytaj też"}</h2>
        <ul className="mt-3 space-y-2 text-sm leading-6">
          {related.map((entry) => (
            <li key={entry.slug}>
              <Link href={`${pathFor("guides", lang)}/${german ? entry.slug_de : entry.slug}`} className="font-semibold text-[#795207] underline underline-offset-2">{entry[`title_${lang}`]}</Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-8">
        <Link href={pathFor(nextStep.route, lang)} className="inline-flex min-h-11 items-center rounded-md bg-[#F5A623] px-4 py-2 text-base font-semibold text-[#1A1C1E] hover:bg-[#E39A17]">
          {nextStep[lang]}
        </Link>
      </div>
    </article>
  );
}
