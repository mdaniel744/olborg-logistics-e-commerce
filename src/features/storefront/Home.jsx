"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  FileText,
  PackageCheck,
  ShoppingCart,
  Truck,
  Warehouse,
  Wrench,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { useProducts } from "@/lib/useSettings";
import { catalogPath, pathFor, CATEGORY_LANDINGS } from "@/lib/routes";
import { IMAGES } from "@/lib/images";
import CatalogSearchForm from "@/components/store/CatalogSearchForm";
import ProductCard from "@/components/store/ProductCard";
import CompanySection from "@/components/store/CompanySection";

export default function Home({ initialProducts }) {
  const { lang, t } = useLang();
  const { products, isLoading } = useProducts(initialProducts);
  const german = lang === "de";
  const featured = products.filter((product) => product.featured);
  const discoveryProducts = (featured.length ? featured : products).slice(0, 4);
  const shortcuts = [
    { size: "10ft", label: german ? "10 Fuß" : "10 stóp", landing: "size10", guideLabel: german ? "10-Fuß-Container: Maße und Einsatz" : "Kontenery 10 stóp: wymiary i zastosowania" },
    { size: "20ft", label: german ? "20 Fuß" : "20 stóp", landing: "size20", guideLabel: german ? "20-Fuß-Container vergleichen" : "Porównaj kontenery 20 stóp" },
    { size: "40ft", label: german ? "40 Fuß" : "40 stóp", landing: "size40", guideLabel: german ? "40-Fuß-Container vergleichen" : "Porównaj kontenery 40 stóp" },
    { condition: "new", label: german ? "Neu" : "Nowe", landing: "new", guideLabel: german ? "Neue Container und One Trip" : "Nowe kontenery i One Trip" },
    { condition: "used", label: german ? "Gebraucht" : "Używane", landing: "used", guideLabel: german ? "Gebrauchte Container beurteilen" : "Jak ocenić używany kontener" },
  ];
  const typeCards = [
    { key: "standard", landing: "standard", img: "/images/standard-container-one-trip-blue.webp", desc: t("home.standardD") },
    { key: "high_cube", landing: "highCube", img: "/images/high-cube-container-one-trip-blue.webp", desc: t("home.highCubeD") },
    { key: "open_side", landing: "openSide", img: "/images/open-side-container-blue-open.webp", desc: t("home.openSideD") },
  ];
  const solutionItems = [
    { icon: Warehouse, title: t("home.solution1"), desc: t("home.solution1d") },
    { icon: Building2, title: t("home.solution2"), desc: t("home.solution2d") },
    { icon: Wrench, title: t("home.solution3"), desc: t("home.solution3d") },
  ];
  const whyItems = [
    { icon: FileText, title: t("home.why1"), desc: t("home.why1d") },
    { icon: PackageCheck, title: t("home.why2"), desc: t("home.why2d") },
    { icon: Truck, title: t("home.why3"), desc: t("home.why3d") },
    { icon: ShoppingCart, title: t("home.why4"), desc: t("home.why4d") },
    { icon: FileText, title: t("home.why5"), desc: t("home.why5d") },
  ];
  const steps = [t("home.how1"), t("home.how2"), t("home.how3"), t("home.how4"), t("home.how5"), t("home.how6"), t("home.how7")];

  return (
    <div>
      <section className="bg-[#1A1C1E] text-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[1fr_0.95fr]">
          <div className="min-w-0 px-4 pb-7 pt-9 sm:px-6 sm:pb-10 sm:pt-12 lg:py-16 lg:pr-10">
            <h1 className="max-w-xl text-[clamp(1.8rem,5.5vw,3.25rem)] font-bold leading-[1.12] tracking-tight text-white">
              {t("hero.h1")}
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/80 sm:text-base sm:leading-7">{t("hero.sub")}</p>
            <CatalogSearchForm className="mt-5 max-w-lg sm:mt-6" />
            <nav aria-label={german ? "Nach Größe oder Zustand einkaufen" : "Kupuj według rozmiaru lub stanu"} className="mt-4 flex max-w-lg flex-wrap gap-x-2 gap-y-2">
              {shortcuts.map(({ label, size, condition }) => (
                <Link key={label} href={catalogPath(lang, { size, condition })} className="inline-flex min-h-10 items-center rounded-md border border-white/35 px-3 text-xs font-semibold text-white hover:border-[#F5A623] hover:text-[#FFC965] sm:text-sm">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="relative min-h-[190px] overflow-hidden bg-[#2C3034] sm:min-h-[260px] lg:my-6 lg:mr-6 lg:rounded-xl">
            <Image
              src={IMAGES.hero}
              alt={t("hero.imageAlt")}
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="absolute inset-0 h-full w-full object-cover object-[53%_53%]"
            />
            <p className="absolute bottom-0 right-0 bg-black/65 px-3 py-1.5 text-xs text-white">{t("hero.imageCaption")}</p>
          </div>
        </div>
      </section>

      <section className="border-b border-[#E0E2E5] bg-[#F7F8F9]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{german ? "Containertypen entdecken" : "Wybierz typ kontenera"}</h2>
            <Link href={catalogPath(lang)} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#795207] hover:underline">
              {t("nav.allContainers")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {typeCards.map((c) => (
              <article key={c.key} className="grid min-w-0 grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)] overflow-hidden rounded-xl border border-[#D7DADF] bg-white sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] md:flex md:flex-col">
                <Link tabIndex={-1} aria-hidden="true" href={catalogPath(lang, { type: c.key })} className="group overflow-hidden bg-[#E0E2E5] md:aspect-[16/9]">
                  <Image src={c.img} alt="" sizes="(min-width: 768px) 33vw, 42vw" className="h-full min-h-[110px] w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-5">
                  <h3 className="text-lg font-bold md:text-xl">
                    <Link href={catalogPath(lang, { type: c.key })} className="inline-flex min-h-9 items-center gap-2 hover:underline">
                      {t(`common.${c.key}`)} <ArrowRight className="h-4 w-4 shrink-0 text-[#795207]" aria-hidden="true" />
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-[#4B5157]">{c.desc}</p>
                  <Link href={CATEGORY_LANDINGS.find((entry) => entry.key === c.landing)[lang]} className="mt-auto inline-flex min-h-10 items-center self-start pt-1 text-xs font-semibold text-[#795207] underline underline-offset-4 sm:text-sm" aria-label={`${t("common.seeDetails")}: ${t(`common.${c.key}`)}`}>
                    {german ? "Zum Typenratgeber" : "Przewodnik po typie"}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <nav aria-label={german ? "Container nach Länge und Zustand vergleichen" : "Porównanie kontenerów według długości i stanu"} className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
            {shortcuts.map(({ landing, guideLabel }) => (
              <Link key={landing} href={CATEGORY_LANDINGS.find((entry) => entry.key === landing)[lang]} className="inline-flex min-h-10 items-center text-sm font-semibold text-[#795207] underline underline-offset-4">
                {guideLabel}
              </Link>
            ))}
          </nav>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-xl bg-[#FFF0D2] px-4 py-3 sm:px-5">
            <p className="inline-flex items-center gap-3 text-sm font-semibold sm:text-base">
              <BookOpen className="h-5 w-5 shrink-0 text-[#795207]" aria-hidden="true" />
              {german ? "Noch unsicher bei Größe, Bauart oder Zustand?" : "Nie wiesz, jaki rozmiar, typ lub stan wybrać?"}
            </p>
            <Link href={pathFor("guides", lang)} className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[#795207] hover:underline">
              {german ? "Zum Kaufratgeber" : "Przejdź do poradnika zakupowego"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {(isLoading || discoveryProducts.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14" aria-busy={isLoading}>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-[#1A1C1E] sm:text-3xl">
              {featured.length ? t("home.featuredTitle") : german ? "Container aus dem Katalog" : "Kontenery z katalogu"}
            </h2>
            <Link href={catalogPath(lang)} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#795207] hover:underline">
              {t("nav.allContainers")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {discoveryProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {discoveryProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className="py-6 text-sm text-[#535A61]" role="status">{t("common.loading")}</p>
          )}
        </section>
      )}

      {/* Industrial applications */}
      <section className="bg-[#F8F9FA]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div className="relative aspect-[4/3] min-h-0 self-center overflow-hidden rounded-2xl bg-[#D9DDE1]">
            <Image
              src={IMAGES.industrialYard}
              alt={t("home.solutionsImageAlt")}
              className="h-full w-full object-cover"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1C1E]/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#F5A623]">{t("home.solutionsImageLabel")}</p>
              <p className="mt-2 max-w-md text-sm leading-6 text-white/80">{t("home.solutionsImageText")}</p>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#A9700A]">{t("home.solutionsEyebrow")}</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#1A1C1E] md:text-4xl">{t("home.solutionsTitle")}</h2>
            <p className="mt-5 max-w-xl leading-7 text-[#3A3E42]">{t("home.solutionsText")}</p>

            <div className="mt-8 space-y-3">
              {solutionItems.map((item) => (
                <div key={item.title} className="flex gap-4 rounded-xl border border-[#D7DADF] bg-white p-4 sm:p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0D2] text-[#A9700A]">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-heading font-bold text-[#1A1C1E]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#5F656B]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link href={pathFor("shop", lang)} className="mt-7 inline-flex items-center gap-2 self-start text-sm font-semibold text-[#8A5A05] hover:underline">
              {t("home.solutionsCta")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Company */}
      <CompanySection />

      {/* Why us */}
      <section className="bg-[#1A1C1E] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
          <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-white mb-10">{t("home.whyTitle")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {whyItems.map((item, i) => (
              <div key={i}>
                <item.icon className="w-6 h-6 text-[#F5A623] mb-3" />
                <h3 className="font-semibold text-sm text-white">{item.title}</h3>
                <p className="text-sm text-white/60 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] gap-10 lg:gap-14 items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#A9700A]">{t("home.deliveryEyebrow")}</p>
            <h2 className="mt-3 font-heading text-2xl md:text-3xl font-bold tracking-tight text-[#1A1C1E]">{t("home.deliveryTitle")}</h2>
            <p className="mt-4 text-[#3A3E42] leading-relaxed">{t("home.deliveryText")}</p>
            <ul className="mt-6 space-y-3">
              {[t("home.deliveryPoint1"), t("home.deliveryPoint2"), t("home.deliveryPoint3")].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-6 text-[#3A3E42]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A9700A]" />
                  {point}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-7 rounded-xl bg-[#1A1C1E] px-6 font-semibold text-white hover:bg-black">
              <Link href={pathFor("delivery", lang)}>
                <Truck className="w-4 h-4 mr-2" />
                {t("home.deliveryCta")}
              </Link>
            </Button>
          </div>
          <div className="bg-[#1A1C1E] p-6 sm:p-8 text-white shadow-sm">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#F5A623]">{t("delivery.timesTitle")}</p>
            <div className="mt-5 divide-y divide-white/15">
              <div className="pb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="font-semibold">{t("delivery.poland")}</p>
                  <p className="mt-1 text-sm text-white/65">1 380 PLN</p>
                </div>
                <p className="text-xl font-bold text-[#F5A623]">{t("delivery.polandTime")}</p>
              </div>
              <div className="pt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="font-semibold">{t("delivery.germany")}</p>
                  <p className="mt-1 text-sm text-white/65">530 EUR</p>
                </div>
                <p className="text-xl font-bold text-[#F5A623]">{t("delivery.germanyTime")}</p>
              </div>
            </div>
            <p className="mt-6 text-sm leading-6 text-white/65">{t("delivery.timesNote")}</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-t border-[#E0E2E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
          <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-[#1A1C1E] mb-10">{t("home.howTitle")}</h2>
          <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-6">
            {steps.map((step, i) => (
              <li key={i} className="relative">
                <span className="font-mono text-xs text-[#A9700A] font-bold">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-sm font-medium text-[#1A1C1E] mt-1.5 leading-snug">{step}</p>
                {i < steps.length - 1 && <div className="hidden lg:block absolute top-2 -right-3 w-2 h-px bg-[#E0E2E5]" />}
              </li>
            ))}
          </ol>
          <div className="mt-10 flex items-center gap-2 text-sm text-[#6B7075]">
            <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
            {lang === "de"
              ? "Direktbestellung oder unverbindliche Angebotsanfrage — Sie entscheiden."
              : "Zamówienie bezpośrednie lub niewiążące zapytanie o wycenę — Ty decydujesz."}
          </div>
        </div>
      </section>
    </div>
  );
}
