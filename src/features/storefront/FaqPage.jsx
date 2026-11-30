"use client";

import React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { FAQ } from "@/i18n/faq";
import { pathFor } from "@/lib/routes";

export default function FaqPage() {
  const { lang, t } = useLang();
  const german = lang === "de";
  const guideBase = pathFor("guides", lang);
  const resources = [
    [`${guideBase}/${german ? "container-masse" : "wymiary-kontenerow"}`, german ? "Containermaße vergleichen" : "Porównaj wymiary kontenerów"],
    [`${guideBase}/${german ? "was-kostet-ein-seecontainer" : "ile-kosztuje-kontener-morski"}`, german ? "Containerpreise und Gesamtkosten verstehen" : "Jak porównać ceny i całkowity koszt"],
    [pathFor("delivery", lang), german ? "Liefergebiet und Zufahrt prüfen" : "Sprawdź obszar dostawy i warunki dojazdu"],
    [pathFor("terms", lang), german ? "Bestell- und Zahlungsbedingungen" : "Warunki zamówienia i płatności"],
    [pathFor("returns", lang), german ? "Rückgabe und Reklamationen" : "Zwroty i reklamacje"],
  ];

  return (
    <div className="reading-page">
      <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-[#1A1C1E]">
        {german ? "Häufige Fragen zu Kauf und Lieferung von Containern" : "Najczęstsze pytania o zakup i dostawę kontenerów"}
      </h1>

      {FAQ.map((group, gi) => (
        <section key={gi} className="mt-10">
          <h2 className="text-sm uppercase tracking-[0.14em] text-[#795207] mb-3">
            {lang === "de" ? group.category_de : group.category_pl}
          </h2>
          <div className="divide-y divide-[#E0E2E5] rounded-xl bg-white border border-[#D7DADF] px-5 sm:px-6">
            {group.items.map((item) => (
              <details key={item.q_pl} className="group">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-4 text-left text-base font-semibold leading-6 text-[#1A1C1E] [&::-webkit-details-marker]:hidden">
                  {lang === "de" ? item.q_de : item.q_pl}
                  <ChevronDown className="h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-5 text-base text-[#343A40] leading-[1.75]">
                  {lang === "de" ? item.a_de : item.a_pl}
                </p>
              </details>
            ))}
          </div>
          {resources[gi] && (
            <Link href={resources[gi][0]} className="mt-2 inline-flex min-h-10 items-center text-sm font-semibold text-[#795207] underline underline-offset-4">{resources[gi][1]}</Link>
          )}
        </section>
      ))}

      <div className="mt-12 rounded-xl bg-[#1A1C1E] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="font-semibold text-lg">
          {lang === "de" ? "Ihre Frage ist nicht dabei?" : "Nie znalazłeś odpowiedzi?"}
        </p>
        <Button asChild className="h-11 bg-[#F5A623] hover:bg-[#E39A17] font-semibold text-[#1A1C1E] shrink-0">
          <Link href={pathFor("contact", lang)}>{t("nav.contact")}</Link>
        </Button>
      </div>
    </div>
  );
}
