"use client";

import Link from "next/link";
import { ArrowRight, Heart, PackageSearch } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { pathFor } from "@/lib/routes";
import { useSavedProducts } from "@/lib/SavedProductsContext";
import { useProductRows } from "@/lib/useSettings";

const labels = {
  pl: {
    title: "Zapisane kontenery",
    empty: "Nie masz jeszcze zapisanych kontenerów.",
    emptyHelp: "Wybierz serce przy kontenerze, aby wrócić do tej wersji później.",
    load: "Wczytujemy zapisane kontenery…",
    catalogError: "Nie możemy teraz potwierdzić dostępności zapisanych kontenerów.",
    retry: "Spróbuj ponownie",
    unavailable: "Tej wersji nie ma w aktualnym katalogu.",
    variant: "Zapisana wersja",
    remove: "Usuń z listy",
    browse: "Przeglądaj kontenery",
    local: "Lista jest przechowywana w tej przeglądarce.",
    support: "Skontaktuj się z nami",
  },
  de: {
    title: "Merkliste",
    empty: "Sie haben noch keine Container gespeichert.",
    emptyHelp: "Tippen oder klicken Sie auf das Herz, um genau diese Variante später wiederzufinden.",
    load: "Gespeicherte Container werden geladen …",
    catalogError: "Die Verfügbarkeit der gemerkten Container lässt sich gerade nicht bestätigen.",
    retry: "Erneut versuchen",
    unavailable: "Diese Variante ist nicht mehr im aktuellen Katalog.",
    variant: "Gemerkte Variante",
    remove: "Von der Liste entfernen",
    browse: "Container ansehen",
    local: "Die Liste wird in diesem Browser gespeichert.",
    support: "Kontakt aufnehmen",
  },
};

function SavedProductsGrid({ entries, copy, toggle }) {
  const { lang, t } = useLang();
  const { products, isLoading, error } = useProductRows();
  const catalogUnknown = Boolean(error) || products.length === 0;

  if (isLoading) return <p role="status" className="py-10 text-[#5F656B]">{copy.load}</p>;

  const byId = new Map(products.map((product) => [product.id, product]));
  return (
    <>
      {catalogUnknown && (
        <div role="status" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#EBC984] bg-[#FFF5E1] p-4 text-sm text-[#48320C]">
          <span>{copy.catalogError}</span>
          <button type="button" onClick={() => window.location.reload()} className="min-h-11 px-2 font-semibold underline underline-offset-4">{copy.retry}</button>
        </div>
      )}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {entries.map((entry) => {
          const product = byId.get(entry.id);
          const name = entry[`name_${lang}`] || entry.name_pl || copy.variant;
          const meta = [
            entry.size,
            entry.container_type && t(`common.${entry.container_type}`),
            entry.condition && t(`common.${entry.condition}`),
            entry[`color_label_${lang}`],
          ].filter(Boolean).join(" · ");

          return (
            <li key={entry.id} className="h-full min-w-0 [&>article]:h-full">
              {product ? (
                <ProductCard product={product} />
              ) : (
                <article className="flex h-full flex-col overflow-hidden rounded-lg border border-[#D7DADF] bg-white">
                  <div className="grid aspect-[4/3] place-items-center bg-[#EDEFF1] text-[#646A70]">
                    <PackageSearch aria-hidden="true" className="h-9 w-9" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="font-heading font-semibold leading-snug text-[#1A1C1E]">{name}</h2>
                    {meta && <p className="mt-1 text-sm text-[#5F656B]">{meta}</p>}
                    {!catalogUnknown && <p className="mt-3 text-sm font-medium text-[#795207]">{copy.unavailable}</p>}
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 pt-3">
                      {!catalogUnknown && <Link href={pathFor("contact", lang)} className="inline-flex min-h-11 items-center text-sm font-semibold text-[#795207] underline underline-offset-4">{copy.support}</Link>}
                      <button type="button" onClick={() => toggle(entry)} aria-label={`${copy.remove}: ${name}`} className="min-h-11 text-sm font-semibold text-[#5F656B] underline underline-offset-4 hover:text-[#1A1C1E]">{copy.remove}</button>
                    </div>
                  </div>
                </article>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function SavedPage() {
  const { lang } = useLang();
  const { entries, count, ready, toggle } = useSavedProducts();
  const copy = labels[lang];

  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 md:py-14">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#D7DADF] pb-5">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#1A1C1E] sm:text-4xl">
            {copy.title}{ready && count > 0 && <span className="ml-2 text-xl tabular-nums text-[#5F656B]">({count})</span>}
          </h1>
          <p className="mt-2 text-sm text-[#5F656B]">{copy.local}</p>
        </div>
        {ready && count > 0 && (
          <Link href={pathFor("shop", lang)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#795207] underline underline-offset-4">
            {copy.browse}<ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        )}
      </header>
      {!ready && <p role="status" className="py-10 text-[#5F656B]">{copy.load}</p>}
      {ready && count === 0 && (
        <div className="grid justify-items-center rounded-lg border border-[#D7DADF] bg-white px-5 py-12 text-center sm:py-16">
          <Heart aria-hidden="true" className="mb-5 h-8 w-8 text-[#795207]" />
          <h2 className="text-lg font-semibold text-[#1A1C1E]">{copy.empty}</h2>
          <p className="mt-2 max-w-sm text-sm text-[#5F656B]">{copy.emptyHelp}</p>
          <Button asChild className="mt-6 bg-[#F5A623] !text-[#1A1C1E] hover:bg-[#DB930D]">
            <Link href={pathFor("shop", lang)}>{copy.browse}<ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      )}
      {ready && count > 0 && <SavedProductsGrid entries={entries} copy={copy} toggle={toggle} />}
    </section>
  );
}
