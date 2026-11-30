"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ClipboardList,
  FileText,
  MapPin,
  Truck,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { pathFor } from "@/lib/routes";
import { productEditorialSpecs, productGuidePath } from "@/lib/productEditorial";
import RichTextContent from "@/components/store/RichTextContent";

export default function ProductInfoTabs({ product, editorial }) {
  const { lang, t } = useLang();
  const de = lang === "de";
  const [activeTab, setActiveTab] = useState("specifications");
  const description = lang === "de" ? product.description_de : product.description_pl;
  const specs = productEditorialSpecs(product, lang, editorial);
  const tabs = [
    { id: "specifications", label: t("product.specifications"), icon: ClipboardList },
    { id: "description", label: t("product.description"), icon: FileText },
    { id: "shipping", label: t("product.shippingDelivery"), icon: Truck },
  ];

  const handleTabKeyDown = (event, index) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    setActiveTab(tabs[nextIndex].id);
    event.currentTarget.parentElement?.querySelectorAll('[role="tab"]')[nextIndex]?.focus();
  };

  return (
    <section className="mt-14" aria-label={t("product.details")}>
      <div
        className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin] [scrollbar-color:#F5A623_#E9EAEC]"
        role="tablist"
        aria-label={t("product.details")}
      >
        {tabs.map(({ id, label, icon: Icon }, index) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              id={`product-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`product-panel-${id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`inline-flex min-h-12 shrink-0 items-center gap-2 px-5 py-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623] focus-visible:ring-offset-2 md:text-base ${
                selected
                  ? "bg-[#1A1C1E] text-white shadow-[inset_0_-3px_0_#F5A623]"
                  : "bg-[#EFF0F1] text-[#444A50] hover:bg-[#E2E4E6] hover:text-[#1A1C1E]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 bg-[#F7F7F6] p-5 sm:p-7 lg:p-9">
          <div
            hidden={activeTab !== "specifications"}
            id="product-panel-specifications"
            role="tabpanel"
            aria-labelledby="product-tab-specifications"
          >
            <div className="mb-6 max-w-3xl">
              <h2 id="product-specifications-heading" className="font-heading text-xl font-bold text-[#1A1C1E] md:text-2xl">
                {t("product.specifications")}
              </h2>
              <p className="mt-2 leading-7 text-[#5F656B]">{de
                ? "Die Tabelle zeigt die Angaben für die gewählte Ausführung. Ungefähre Werte sind gekennzeichnet. Lassen Sie kritische Maße und Lasten vor Kauf oder Transport bestätigen."
                : "Tabela zawiera dane katalogowe wybranego wariantu. Wartości przybliżone oznaczono. Przed zakupem lub transportem potwierdź wymiary i obciążenia istotne dla Twojego zastosowania."}</p>
            </div>
            {specs.length > 0 ? (
              <table aria-labelledby="product-specifications-heading" className="w-full table-fixed border-collapse border border-[#D7DADF] text-left text-sm leading-6">
                <tbody className="divide-y divide-[#D7DADF]">
                  {specs.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="w-1/2 break-words bg-[#F2F3F4] px-3 py-2.5 align-top font-medium text-[#4B5157] sm:px-5">{label}</th>
                      <td className="break-words bg-white px-3 py-2.5 align-top font-semibold text-[#1A1C1E] sm:px-5">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="bg-white p-5 text-[#5F656B]">{t("product.noSpecifications")}</p>
            )}
            {editorial.widthVerification && (
              <p className="mt-4 text-sm leading-6 text-[#4B5157]">{de
                ? "Die Außenbreite dieser Ausführung muss bestätigt werden. Fragen Sie bei engem Stellplatz auch nach den Türmaßen."
                : "Szerokość zewnętrzna tej wersji wymaga potwierdzenia. Przy ciasnym miejscu ustawienia zapytaj również o wymiary drzwi."}</p>
            )}
            {editorial.marking === "CSC" && (
              <p className="mt-2 text-sm leading-6 text-[#4B5157]">{de
                ? "Bei geplantem internationalen Transport lassen Sie sich die gültige CSC-Prüfung für die konkrete Einheit bestätigen."
                : "Przy planowanym transporcie międzynarodowym poproś o potwierdzenie aktualnego badania CSC dla konkretnego egzemplarza."}</p>
            )}
          </div>
          <div
            hidden={activeTab !== "description"}
            id="product-panel-description"
            role="tabpanel"
            aria-labelledby="product-tab-description"
          >
            <h2 className="font-heading mb-5 text-xl font-bold text-[#1A1C1E] md:text-2xl">
              {t("product.description")}
            </h2>
            {editorial.hasEditorial ? <ProductOverview product={product} editorial={editorial} lang={lang} />
              : <RichTextContent content={description} className="max-w-4xl" />}
          </div>
          <div
            hidden={activeTab !== "shipping"}
            id="product-panel-shipping"
            role="tabpanel"
            aria-labelledby="product-tab-shipping"
          >
            <div className="max-w-3xl">
              <h2 className="font-heading text-xl font-bold text-[#1A1C1E] md:text-2xl">
                {t("product.shippingDelivery")}
              </h2>
              <p className="mt-2 leading-7 text-[#5F656B]">{t("product.shippingIntro")}</p>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                { icon: MapPin, title: t("product.shippingAreaTitle"), text: t("product.shippingAreaText") },
                { icon: Truck, title: t("product.shippingCostTitle"), text: t("product.shippingCostText") },
                { icon: BadgeCheck, title: t("product.deliveryPlanningTitle"), text: t("product.deliveryPlanningText") },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="bg-white p-5 shadow-sm">
                  <Icon className="h-6 w-6 text-[#A66700]" aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-base font-bold text-[#1A1C1E]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#5F656B]">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href={pathFor("shippingPolicy", lang)}
                className="inline-flex min-h-11 items-center bg-[#F5A623] px-5 py-2.5 text-sm font-bold text-[#1A1C1E] transition-colors hover:bg-[#DB930D]"
              >
                {t("product.shippingCta")}
              </Link>
              <Link href={pathFor("returns", lang)} className="text-sm font-semibold text-[#795207] underline-offset-4 hover:underline">
                {t("product.returnsLink")}
              </Link>
              <Link href={productGuidePath("site", lang)} className="text-sm font-semibold text-[#795207] underline-offset-4 hover:underline">
                {de ? "Stellplatz für die Lieferung vorbereiten" : "Jak przygotować miejsce dostawy"}
              </Link>
            </div>
          </div>
      </div>
    </section>
  );
}

const useNotes = {
  standard: [
    "Przy dostępie od krótszego boku trzymaj najczęściej używane rzeczy bliżej drzwi. Jeżeli cały bok ma służyć do odbioru towaru, porównaj układ z wersją Open Side.",
    "Bei Zugang über die Stirnseite lagern Sie häufig benötigte Gegenstände nahe den Türen. Soll die gesamte Längsseite zur Entnahme dienen, vergleichen Sie die Bauart mit Open Side.",
  ],
  high_cube: [
    "Wersja High Cube daje więcej miejsca w pionie. Do wymiarów ładunku dolicz paletę, podstawę lub opakowanie. Sprawdź też prześwit na trasie dostawy, zwłaszcza pod bramą, okapem i przewodami.",
    "Die High-Cube-Bauart bietet mehr Platz nach oben. Rechnen Sie Palette, Unterbau und Verpackung zur Ladehöhe hinzu. Prüfen Sie außerdem die freie Höhe entlang der Zufahrt, etwa unter Toren, Vordächern oder Leitungen.",
  ],
  open_side: [
    "Boczny dostęp pomaga przy długich elementach i towarze grupowanym według miejsca w kontenerze. Zdjęcia pokazują układ drzwi, a przed zakupem warto ustalić szerokość wolnego otworu przy potrzebnym ustawieniu skrzydeł.",
    "Der seitliche Zugang erleichtert die Entnahme von langen Teilen oder zonenweise gelagerter Ware. Die Fotos zeigen die Türanordnung. Lassen Sie sich die lichte Öffnung für die benötigte Flügelstellung bestätigen.",
  ],
};

function ProductOverview({ product, editorial, lang }) {
  const de = lang === "de";
  const note = useNotes[product.container_type]?.[de ? 1 : 0];
  return (
    <div className="max-w-3xl space-y-5 text-sm leading-7 text-[#4B5157] sm:text-base">
      {note && <p>{note}</p>}
      <section>
        <h3 className="font-bold text-[#1A1C1E]">{de ? "Boden und Lagerklima" : "Podłoga i warunki magazynowania"}</h3>
        <p className="mt-1">{de
          ? "Prüfen Sie vor der Einlagerung von schweren Geräten die Belastbarkeit des Bodens. Für feuchteempfindliche Ware planen Sie trockene Verpackung und passende Lüftung ein."
          : "Przed wstawieniem ciężkiego sprzętu potwierdź dopuszczalne obciążenie podłogi. W przypadku towaru wrażliwego na wilgoć zaplanuj suche opakowania i odpowiednią wentylację."}</p>
        <Link href={productGuidePath("condensation", lang)} className="mt-2 inline-block font-semibold text-[#795207] underline underline-offset-4">
          {de ? "Kondenswasser bei der Lagerung vermeiden" : "Jak ograniczyć kondensację w kontenerze"}
        </Link>
      </section>
      <section>
        <h3 className="font-bold text-[#1A1C1E]">{de ? "Zustand vor der Bestellung prüfen" : "Sprawdź stan przed zamówieniem"}</h3>
        <p className="mt-1">{product.condition === "used"
          ? de ? "Prüfen Sie die laufenden Türteile, Dichtungen und den Boden der Einheit. Mögliche Gebrauchsspuren beurteilen Sie anhand aktueller Fotos und der Angaben zum konkreten Container."
            : "Sprawdź ruchome elementy drzwi, uszczelki i podłogę. Ewentualne ślady użytkowania oceń na podstawie aktualnych zdjęć i opisu konkretnego egzemplarza."
          : de ? "Diese Ausführung ist als neu gelistet. Falls Sie eine Einheit mit bestätigter One-Trip-Historie benötigen, fragen Sie vor der Bestellung nach den Angaben zum konkreten Container."
            : "Ten wariant jest sprzedawany jako nowy. Jeżeli potrzebujesz egzemplarza z potwierdzoną historią One Trip, zapytaj o dane konkretnej sztuki przed zamówieniem."}</p>
        <Link href={productGuidePath("condition", lang)} className="mt-2 inline-block font-semibold text-[#795207] underline underline-offset-4">
          {de ? "Neu, One Trip und gebraucht vergleichen" : "Porównaj stan nowy, One Trip i używany"}
        </Link>
      </section>
      {editorial.color && <p>{de
        ? `Katalogfarbe: ${editorial.color}. Licht und Bildschirm beeinflussen die Farbwiedergabe.`
        : `Kolor katalogowy: ${editorial.color}. Oświetlenie i ustawienia ekranu wpływają na wygląd odcienia.`}</p>}
    </div>
  );
}
