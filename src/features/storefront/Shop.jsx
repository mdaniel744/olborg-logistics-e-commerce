"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight, PackageSearch, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useProducts, useSettings } from "@/lib/useSettings";
import { pathFor } from "@/lib/routes";
import { variantGross } from "@/lib/vat";
import { FILTER_PARAMS, PAGE_SIZE, catalogQuery, filterCatalog, readCatalogSelection, sortCatalog } from "@/lib/catalogResults";
import { rememberResultsScroll, restoreResultsScroll } from "@/lib/browseReturn";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import CatalogSearchForm from "@/components/store/CatalogSearchForm";
import FilterChips, { filterLabel } from "@/components/store/FilterChips";
import ProductCard from "@/components/store/ProductCard";
import ShopEditorialContent from "@/components/store/ShopEditorialContent";

const polishResultsPlural = new Intl.PluralRules("pl");
const polishResultsNoun = { one: "wynik", few: "wyniki", many: "wyników", other: "wyniku" };

const LABELS = {
  pl: {
    filters: "Filtry", sort: "Sortuj", clear: "Wyczyść filtry", clearSearch: "Wyczyść wyszukiwanie",
    stock: "Tylko w magazynie", filterHelp: "Wybierz rozmiar, typ i stan kontenera.",
    count: (count) => `${count} ${polishResultsNoun[polishResultsPlural.select(count)]}`,
    queryCount: (count, query) => `${count} dla „${query}”`,
    show: (count) => `Pokaż wyniki (${count})`,
    remove: (value) => `Usuń filtr: ${value}`,
    apply: "Zastosuj filtry", close: "Zamknij filtry",
    emptyTitle: "Nie znaleźliśmy pasujących kontenerów",
    emptyText: "Zmień wyszukiwanie lub usuń część filtrów, aby zobaczyć więcej kontenerów.",
    unavailableTitle: "Nie można teraz wyświetlić oferty",
    unavailableText: "Spróbuj ponownie lub skontaktuj się z nami w sprawie dostępności.",
    retry: "Spróbuj ponownie", contact: "Skontaktuj się z nami",
    guide: "Jak wybrać kontener?", pages: "Strony wyników", previous: "Poprzednia strona", next: "Następna strona",
    page: (page, total) => `Strona ${page} z ${total}`,
    sortOptions: { recommended: "Polecane", price_asc: "Cena rosnąco", price_desc: "Cena malejąco", newest: "Najnowsze", size: "Rozmiar" },
  },
  de: {
    filters: "Filter", sort: "Sortieren", clear: "Filter zurücksetzen", clearSearch: "Suche löschen",
    stock: "Nur auf Lager", filterHelp: "Wählen Sie Größe, Typ und Zustand des Containers.",
    count: (count) => `${count} ${count === 1 ? "Ergebnis" : "Ergebnisse"}`,
    queryCount: (count, query) => `${count} für „${query}“`,
    show: (count) => `Ergebnisse anzeigen (${count})`,
    remove: (value) => `Filter entfernen: ${value}`,
    apply: "Filter anwenden", close: "Filter schließen",
    emptyTitle: "Keine passenden Container gefunden",
    emptyText: "Ändern Sie die Suche oder entfernen Sie Filter, um mehr Container zu sehen.",
    unavailableTitle: "Das Sortiment kann gerade nicht angezeigt werden",
    unavailableText: "Versuchen Sie es erneut oder fragen Sie uns nach der Verfügbarkeit.",
    retry: "Erneut versuchen", contact: "Kontakt aufnehmen",
    guide: "Welcher Container passt?", pages: "Ergebnisseiten", previous: "Vorherige Seite", next: "Nächste Seite",
    page: (page, total) => `Seite ${page} von ${total}`,
    sortOptions: { recommended: "Empfohlen", price_asc: "Preis aufsteigend", price_desc: "Preis absteigend", newest: "Neueste", size: "Größe" },
  },
};

function StockFilter({ checked, onChange, label, disabled }) {
  return (
    <label className="inline-flex min-h-10 w-fit items-center gap-2.5 text-sm font-semibold text-[#36383B]">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange("stock", event.currentTarget.checked ? "in_stock" : null)}
        className="h-4 w-4 shrink-0 accent-[#A76400]"
      />
      {label}
    </label>
  );
}

export default function Shop({ initialProducts, presetFilter, title, description, embedded = false }) {
  const { lang, market, t } = useLang();
  const { products, isLoading, error, retry } = useProducts(initialProducts);
  const { settings } = useSettings();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { filters, query, sort, page } = readCatalogSelection(searchParams, presetFilter);
  const { size, type, condition, stock } = filters;
  const labels = LABELS[lang];
  const resultsHeading = useRef(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState(filters);
  const resultSearch = searchParams.toString();
  const returnTo = `${pathname}${resultSearch ? `?${resultSearch}` : ""}`;

  const filtered = useMemo(() => {
    const matching = filterCatalog(products, { size, type, condition, stock }, query);
    return sortCatalog(matching, sort, (variant) => variantGross(variant, settings, market)?.gross);
  }, [products, size, type, condition, stock, query, sort, settings, market]);
  const resultCount = filtered.length;
  const pageCount = Math.max(1, Math.ceil(resultCount / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const catalogueUnavailable = Boolean(error) || (!isLoading && products.length === 0);
  const appliedFilters = Object.entries(filters).filter(([, value]) => Boolean(value));
  const editableFilters = appliedFilters.filter(([key]) => !presetFilter?.[key]);
  const countText = labels.count(resultCount);

  useEffect(() => {
    if (isLoading) return;
    const frame = window.requestAnimationFrame(restoreResultsScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [returnTo, isLoading]);

  function updateResults(changes) {
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value && !(key === "page" && value === 1) && !(key === "sort" && value === "recommended")) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    if (!Object.hasOwn(changes, "page")) params.delete("page");
    const search = params.toString();
    const url = `${pathname}${search ? `?${search}` : ""}`;
    if (url !== returnTo) window.history.pushState(null, "", url);
  }

  function setFilter(key, value) {
    updateResults({ [FILTER_PARAMS[key]]: value });
  }

  function clearFilters() {
    updateResults(Object.fromEntries(Object.entries(FILTER_PARAMS)
      .filter(([key]) => !presetFilter?.[key])
      .map(([, param]) => [param, null])));
  }

  function openDrawer(open) {
    if (open) setDraftFilters(filters);
    setFilterOpen(open);
  }

  function applyDraft() {
    updateResults(Object.fromEntries(Object.entries(FILTER_PARAMS)
      .filter(([key]) => !presetFilter?.[key])
      .map(([key, param]) => [param, draftFilters[key]])));
  }

  function changePage(next) {
    updateResults({ page: next });
    resultsHeading.current?.focus({ preventScroll: true });
    resultsHeading.current?.scrollIntoView({ block: "start" });
  }

  function pageHref(next) {
    const params = new URLSearchParams(resultSearch);
    if (next === 1) params.delete("page");
    else params.set("page", String(next));
    return params.size ? `${pathname}?${params}` : pathname;
  }

  function searchCatalog(value) {
    updateResults({ q: catalogQuery(value) });
    resultsHeading.current?.focus();
  }

  const pageTitle = title || (lang === "de" ? "Container kaufen" : "Kontenery na sprzedaż");
  const pageDescription = description || (lang === "de"
    ? "Vergleichen Sie neue und gebrauchte Seecontainer nach Größe, Bauart und Zustand."
    : "Porównaj nowe i używane kontenery morskie według rozmiaru, typu i stanu.");
  const filterHeadingId = embedded ? "collection-filters" : "catalog-filters";
  const resultsHeadingId = embedded ? "collection-results" : "catalog-results";
  const pendingText = t("common.loading");

  return (
    <div className={embedded ? "pt-5" : "mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 md:pb-16 md:pt-12"}>
      {!embedded && (
        <header className="mb-6 md:mb-8">
          <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-[#1A1C1E] sm:text-4xl lg:text-5xl">{pageTitle}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#52565A] sm:text-base">{pageDescription}</p>
        </header>
      )}

      <div className="border border-[#DEDCD6] bg-white">
        <div className="px-4 py-4 md:px-6 md:py-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <CatalogSearchForm
              key={query}
              id={embedded ? "collection-search" : "results-search"}
              defaultValue={query}
              onSearch={searchCatalog}
              className="w-full lg:max-w-xl"
            />
            <Link href={pathFor("guides", lang)} className="inline-flex min-h-9 w-fit items-center gap-2 text-sm font-semibold text-[#795207] underline-offset-4 hover:underline">
              {labels.guide} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="hidden border-t border-[#E8E5DF] px-6 pb-4 pt-5 lg:block">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id={filterHeadingId} className="flex items-center gap-2 text-sm font-bold text-[#1A1C1E]">
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4 text-[#8E5C08]" /> {labels.filters}
            </h2>
            <StockFilter checked={Boolean(stock)} label={labels.stock} onChange={setFilter} disabled={Boolean(presetFilter?.stock)} />
          </div>
          <FilterChips filters={filters} onChange={setFilter} locked={presetFilter} />
        </div>
      </div>

      <section aria-labelledby={resultsHeadingId} aria-busy={isLoading} className="mt-6 md:mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#DEDCD6] pb-3">
          <h2 id={resultsHeadingId} ref={resultsHeading} tabIndex={-1} className="w-full scroll-mt-32 break-words font-heading text-xl font-bold text-[#1A1C1E] focus:outline-none sm:w-auto">
            <span aria-live="polite" aria-atomic="true">
              {isLoading ? pendingText : catalogueUnavailable ? labels.unavailableTitle : query ? labels.queryCount(countText, query) : countText}
            </span>
          </h2>
          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <Sheet open={filterOpen} onOpenChange={openDrawer}>
              <SheetTrigger asChild>
                <button type="button" className="inline-flex min-h-11 items-center gap-2 border border-[#D7D5CF] bg-white px-3 text-sm font-semibold text-[#1A1C1E] lg:hidden">
                  <SlidersHorizontal aria-hidden="true" className="h-4 w-4" /> {labels.filters}
                  {editableFilters.length > 0 && <span className="min-w-5 rounded-full bg-[#FFE4AF] px-1.5 text-center text-xs leading-5">{editableFilters.length}</span>}
                </button>
              </SheetTrigger>
              <SheetContent side="right" closeLabel={labels.close} className="flex !w-[min(100%,27rem)] !max-w-none flex-col gap-0 overflow-hidden bg-white px-0 pb-0 pt-0 lg:hidden">
                <div className="border-b border-[#E8E5DF] px-5 pb-4 pt-5 sm:px-6">
                  <SheetTitle>{labels.filters}</SheetTitle>
                  <SheetDescription>{labels.filterHelp}</SheetDescription>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                  <FilterChips
                    filters={draftFilters}
                    onChange={(key, value) => setDraftFilters((previous) => ({ ...previous, [key]: value }))}
                    locked={presetFilter}
                    compact
                  />
                  <div className="mt-6 border-t border-[#E8E5DF] pt-3">
                    <StockFilter
                      checked={Boolean(draftFilters.stock)}
                      label={labels.stock}
                      onChange={(key, value) => setDraftFilters((previous) => ({ ...previous, [key]: value }))}
                      disabled={Boolean(presetFilter?.stock)}
                    />
                  </div>
                </div>
                <div className="grid shrink-0 grid-cols-[auto_1fr] gap-2 border-t border-[#E8E5DF] px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
                  <button type="button" onClick={() => setDraftFilters(presetFilter || {})} className="min-h-11 px-2 text-sm font-semibold text-[#795207]">
                    {labels.clear}
                  </button>
                  <SheetClose asChild>
                    <button type="button" onClick={applyDraft} className="min-h-11 bg-[#F5A623] px-3 py-2 text-sm font-bold text-[#1A1C1E] hover:bg-[#E59A18]">
                      <span aria-live="polite">
                        {isLoading || catalogueUnavailable ? labels.apply : labels.show(filterOpen ? filterCatalog(products, draftFilters, query).length : resultCount)}
                      </span>
                    </button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <label className="flex min-h-11 items-center gap-2 bg-white pl-3 text-sm text-[#3F4246]">
              <span className="font-semibold">{labels.sort}</span>
              <select value={sort} onChange={(event) => updateResults({ sort: event.currentTarget.value })} className="h-11 min-w-0 max-w-[9.5rem] border border-[#D7D5CF] bg-white px-2 text-sm font-semibold text-[#1A1C1E] sm:max-w-none">
                {Object.entries(labels.sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </div>

        {(query || appliedFilters.length > 0) && (
          <div className="mb-1 mt-3 flex flex-wrap items-center gap-2">
            {query && (
              <button type="button" aria-label={labels.clearSearch} onClick={() => updateResults({ q: null })} className="inline-flex min-h-9 max-w-full items-center gap-2 rounded-sm bg-[#EFEDE8] px-2.5 text-sm font-semibold text-[#1A1C1E]">
                <span className="truncate">{query}</span><X aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              </button>
            )}
            {appliedFilters.map(([key, value]) => {
              const label = filterLabel(key, value, t, lang);
              const chipClass = "inline-flex min-h-9 items-center gap-2 rounded-sm bg-[#FFF0D4] px-2.5 text-sm font-semibold text-[#483209]";
              return presetFilter?.[key] ? (
                <span key={key} className={chipClass}>{label}</span>
              ) : (
                <button key={key} type="button" aria-label={labels.remove(label)} onClick={() => setFilter(key, null)} className={chipClass}>
                  {label}<X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              );
            })}
            {editableFilters.length > 1 && (
              <button type="button" onClick={clearFilters} className="min-h-9 px-1 text-sm font-semibold text-[#795207] underline-offset-4 hover:underline">{labels.clear}</button>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="border border-[#E8E5DF] bg-white">
                <div className="aspect-[4/3] bg-[#E8E5DF] motion-safe:animate-pulse" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 bg-[#E8E5DF] motion-safe:animate-pulse" />
                  <div className="h-4 w-1/2 bg-[#E8E5DF] motion-safe:animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : catalogueUnavailable || resultCount === 0 ? (
          <div className="mt-5 flex flex-col items-center border border-[#E8E5DF] bg-white px-5 py-12 text-center">
            <PackageSearch aria-hidden="true" className="mb-3 h-9 w-9 text-[#8E5C08]" />
            <p className="font-heading text-lg font-bold text-[#1A1C1E]">{catalogueUnavailable ? labels.unavailableTitle : labels.emptyTitle}</p>
            <p className="mb-5 mt-2 max-w-md text-sm text-[#52565A]">{catalogueUnavailable ? labels.unavailableText : labels.emptyText}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {catalogueUnavailable ? (
                <>
                  <button type="button" onClick={() => retry ? retry() : window.location.reload()} className="inline-flex min-h-11 items-center gap-2 border border-[#D7D5CF] px-4 text-sm font-semibold">
                    <RotateCcw aria-hidden="true" className="h-4 w-4" /> {labels.retry}
                  </button>
                  <Link href={pathFor("contact", lang)} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[#795207]">{labels.contact}</Link>
                </>
              ) : (
                <>
                  {editableFilters.length > 0 && <button type="button" onClick={clearFilters} className="min-h-11 bg-[#F5A623] px-4 text-sm font-bold text-[#1A1C1E]">{labels.clear}</button>}
                  {query && <button type="button" onClick={() => updateResults({ q: null })} className="min-h-11 border border-[#D7D5CF] px-4 text-sm font-semibold">{labels.clearSearch}</button>}
                  {!query && !editableFilters.length && <Link href={pathFor("shop", lang)} className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-[#795207]">{t("nav.shop")}</Link>}
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  eager={index < 2}
                  returnTo={returnTo}
                  onOpen={rememberResultsScroll}
                  showAvailability={embedded}
                />
              ))}
            </div>
            {pageCount > 1 && (
              <nav aria-label={labels.pages} className="mt-7 flex items-center justify-center gap-4">
                {currentPage > 1 ? (
                  <Link href={pageHref(currentPage - 1)} prefetch={false} aria-label={labels.previous} onNavigate={(event) => { event.preventDefault(); changePage(currentPage - 1); }} className="grid h-11 w-11 place-items-center border border-[#D7D5CF] bg-white">
                    <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                  </Link>
                ) : <span className="w-11" aria-hidden="true" />}
                <span className="text-sm font-semibold">{labels.page(currentPage, pageCount)}</span>
                {currentPage < pageCount ? (
                  <Link href={pageHref(currentPage + 1)} prefetch={false} aria-label={labels.next} onNavigate={(event) => { event.preventDefault(); changePage(currentPage + 1); }} className="grid h-11 w-11 place-items-center border border-[#D7D5CF] bg-white">
                    <ChevronRight aria-hidden="true" className="h-5 w-5" />
                  </Link>
                ) : <span className="w-11" aria-hidden="true" />}
              </nav>
            )}
          </>
        )}
      </section>

      {!embedded && <ShopEditorialContent filters={filters} />}
    </div>
  );
}
