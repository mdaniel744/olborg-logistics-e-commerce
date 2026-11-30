"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/i18n";
import { GUIDES, GUIDE_CLUSTERS } from "@/i18n/guides";
import { pathFor } from "@/lib/routes";
import BuyingComparisons from "@/components/store/BuyingComparisons";

export default function GuidesPage() {
  const { lang } = useLang();
  const german = lang === "de";

  return (
    <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 md:py-14">
      <div className="mb-7 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#1A1C1E] md:text-5xl">{german ? "Seecontainer-Ratgeber" : "Poradnik o kontenerach morskich"}</h1>
        <p className="mt-3 text-base leading-7 text-[#4B5157]">{german
          ? "Vergleichen Sie Stellfläche, Türöffnung und Zustand. Prüfen Sie anschließend Ihre Gesamtkosten, die Anfahrt und die Anforderungen an die Lagerung."
          : "Porównaj miejsce ustawienia, otwór drzwiowy i stan kontenera. Następnie sprawdź całkowity koszt, warunki dojazdu i wymagania przechowywanego towaru."}</p>
      </div>
      <nav aria-label={german ? "Ratgeberthemen" : "Tematy poradnika"} className="mb-8 flex flex-wrap gap-2">
        {GUIDE_CLUSTERS.map((cluster) => (
          <a key={cluster.id} href={`#${cluster.id}`} className="inline-flex min-h-11 items-center rounded-lg border border-[#D7DADF] bg-white px-3 text-sm font-medium text-[#795207] hover:border-[#795207]">
            {cluster[lang]}
          </a>
        ))}
      </nav>
      <BuyingComparisons lang={lang} />
      {GUIDE_CLUSTERS.map((cluster) => (
        <section key={cluster.id} id={cluster.id} className="mt-10 scroll-mt-28 sm:mt-12">
          <h2 className="text-2xl font-bold md:text-3xl">{cluster[lang]}</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {GUIDES.filter((guide) => guide.cluster === cluster.id).map((guide) => (
              <Link
                key={guide.slug}
                href={`${pathFor("guides", lang)}/${german ? guide.slug_de : guide.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#D7DADF] bg-white transition-colors hover:border-[#795207]"
              >
                <div className="aspect-[16/7] overflow-hidden bg-[#E0E2E5]">
                  <Image src={guide.image} alt="" width={guide.imageWidth} height={guide.imageHeight} sizes="(min-width: 1280px) 605px, (min-width: 640px) 46vw, 95vw" className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 items-start gap-4 p-5">
                  <div>
                    <h3 className="font-heading font-bold leading-snug text-[#1A1C1E]">{guide[`title_${lang}`]}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#4B5157]">{guide[`summary_${lang}`]}</p>
                  </div>
                  <ArrowRight aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#795207]" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
