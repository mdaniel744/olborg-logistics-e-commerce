import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Heart, Menu, Search, X, ShoppingCart } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { useCart } from "@/lib/CartContext";
import { useSavedProducts } from "@/lib/SavedProductsContext";
import { pathFor, catalogPath, CATEGORY_LANDINGS } from "@/lib/routes";
import { Button } from "@/components/ui/button";

const CATEGORY_LABELS = {
  size10: { pl: "Kontenery 10-stopowe", de: "10-Fuß-Container" },
  size20: { pl: "Kontenery 20-stopowe", de: "20-Fuß-Container" },
  size40: { pl: "Kontenery 40-stopowe", de: "40-Fuß-Container" },
  standard: { pl: "Kontenery Standard", de: "Standardcontainer" },
  highCube: { pl: "Kontenery High Cube", de: "High-Cube-Container" },
  openSide: { pl: "Kontenery Open Side", de: "Open-Side-Container" },
  used: { pl: "Kontenery używane", de: "Gebrauchte Container" },
  new: { pl: "Nowe kontenery", de: "Neue Container" },
};

export default function Header() {
  const { lang, t, altPath } = useLang();
  const { count, setDrawerOpen } = useCart();
  const { count: savedCount } = useSavedProducts();
  const pathname = usePathname();
  const savedLabel = lang === "de" ? "Merkliste" : "Zapisane kontenery";
  const searchLabel = lang === "de" ? "Container suchen" : "Szukaj kontenerów";
  const searchPath = pathname === pathFor("home", lang) || pathname === pathFor("shop", lang)
    ? "#catalog-search"
    : `${pathFor("shop", lang)}#catalog-search`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  const primaryNavItems = [
    { label: t("nav.home"), to: pathFor("home", lang) },
    { label: t("nav.shop"), to: pathFor("shop", lang) },
    { label: t("nav.guides"), to: pathFor("guides", lang) },
  ];
  const aboutMenuItems = [
    { label: t("nav.delivery"), to: pathFor("delivery", lang) },
    { label: t("nav.faq"), to: pathFor("faq", lang) },
  ];
  const languageOptions = [
    { code: "pl", short: "PL", label: "Polski", flag: "/images/flags/poland.png" },
    { code: "de", short: "DE", label: "Deutsch", flag: "/images/flags/germany.png" },
  ];
  const currentLanguage = languageOptions.find((option) => option.code === lang) || languageOptions[0];

  const switchLang = (target) => {
    setLanguageOpen(false);
    setMobileOpen(false);
    if (target === lang) return;
    try {
      localStorage.setItem("olborg_lang", target);
    } catch {
      // Language routing still works when browser storage is unavailable.
    }
    // Browser translators rewrite text nodes outside React. A full document navigation
    // avoids reconciling that rewritten DOM when switching the site's own language.
    const destination = altPath(target);
    window.location.assign(pathname === pathFor("shop", lang)
      ? `${destination}${window.location.search}`
      : destination);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#E0E2E5]">
      <div className="mx-auto max-w-7xl px-3 min-[370px]:px-4 sm:px-6">
        <div className="flex min-w-0 items-center justify-between gap-1 h-[68px] md:h-20">
          <Link href={pathFor("home", lang)} className="flex items-center shrink-0" aria-label="Olborg Logistics">
            <span className="relative block h-10 w-[100px] min-[370px]:w-[134px] sm:h-12 sm:w-44 lg:w-40 xl:w-48">
              <Image
                src="/images/olborg-logo-header.png"
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 208px, (min-width: 768px) 192px, 176px"
                className="object-contain object-left"
              />
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-4 xl:gap-7" aria-label={lang === "de" ? "Hauptnavigation" : "Nawigacja główna"}>
            {primaryNavItems.map((item) => (
              <Link key={item.to} href={item.to} aria-current={pathname === item.to ? "page" : undefined} className="inline-flex min-h-11 items-center text-sm font-medium text-[#3A3E42] hover:text-[#795207] transition-colors">
                {item.label}
              </Link>
            ))}
            <div className="group relative">
              <Link
                href={pathFor("about", lang)}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#3A3E42] hover:text-[#795207] transition-colors"
                aria-haspopup="menu"
              >
                {t("nav.about")}
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
              </Link>
              <div className="invisible absolute left-1/2 top-full z-50 w-56 -translate-x-1/2 pt-3 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="rounded-lg border border-[#E0E2E5] bg-white p-2 shadow-xl" role="menu">
                  {aboutMenuItems.map((item) => (
                    <Link
                      key={item.to}
                      href={item.to}
                      role="menuitem"
                      className="flex min-h-11 items-center rounded-md px-3 py-2.5 text-sm font-medium text-[#3A3E42] hover:bg-[#FFF7E8] hover:text-[#795207] focus:bg-[#FFF7E8] focus:text-[#795207]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link href={pathFor("contact", lang)} className="hidden min-h-11 items-center text-sm font-medium text-[#3A3E42] hover:text-[#795207] xl:inline-flex">
              {t("nav.contact")}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-0 sm:gap-1 xl:gap-2">
            <Link
              href={searchPath}
              aria-label={searchLabel}
              title={searchLabel}
              onClick={() => {
                setMobileOpen(false);
                if (searchPath.startsWith("#")) {
                  window.requestAnimationFrame(() => document.getElementById("catalog-search")?.focus({ preventScroll: true }));
                }
              }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#1A1C1E] hover:bg-[#F3F4F5] focus-visible:outline-[#8A5D08]"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href={pathFor("saved", lang)}
              aria-current={pathname === pathFor("saved", lang) ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              aria-label={savedCount ? `${savedLabel} (${savedCount})` : savedLabel}
              title={savedLabel}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-md text-[#1A1C1E] hover:bg-[#F3F4F5] focus-visible:outline-[#8A5D08]"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {savedCount > 0 && <span aria-hidden="true" className="absolute right-0 top-0 min-w-[18px] rounded-full bg-[#F5A623] px-1 text-center text-[10px] font-bold text-[#1A1C1E]">{savedCount}</span>}
            </Link>
            <div
              className="relative hidden lg:block"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setLanguageOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => setLanguageOpen((open) => !open)}
                className="flex h-11 min-w-[76px] items-center justify-center gap-2 border border-transparent px-2 text-sm font-semibold text-[#343A40] transition-colors hover:border-[#D7DADF] hover:bg-[#F3F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623] focus-visible:ring-offset-2"
                aria-label={lang === "de" ? "Sprache wählen" : "Wybierz język"}
                aria-haspopup="menu"
                aria-expanded={languageOpen}
              >
                <Image src={currentLanguage.flag} alt="" width={26} height={26} className="h-6 w-6 object-contain" />
                <span>{currentLanguage.short}</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${languageOpen ? "rotate-180" : ""}`} />
              </button>
              {languageOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-44 border border-[#D7DADF] bg-white p-1.5 shadow-xl" role="menu">
                  {languageOptions.map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={lang === option.code}
                      onClick={() => switchLang(option.code)}
                      className={`flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left text-sm font-semibold transition-colors ${lang === option.code ? "bg-[#FFF0D2] text-[#1A1C1E]" : "text-[#4B5157] hover:bg-[#F3F4F5] hover:text-[#1A1C1E]"}`}
                    >
                      <Image src={option.flag} alt="" width={26} height={26} className="h-6 w-6 object-contain" />
                      <span className="flex-1">{option.label}</span>
                      {lang === option.code && <span className="h-2 w-2 bg-[#F5A623]" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative flex min-h-11 min-w-11 items-center justify-center p-2 text-[#1A1C1E] hover:text-[#795207] transition-colors"
              aria-label={t("nav.cart")}
            >
              <ShoppingCart className="w-5 h-5" />
              {count > 0 && (
                <span aria-hidden="true" className="absolute right-0 top-0 min-w-[18px] rounded-full bg-[#F5A623] px-1 text-center text-[10px] font-bold text-[#1A1C1E]">
                  {count}
                </span>
              )}
            </button>
            <Button asChild className="hidden md:inline-flex bg-[#F5A623] hover:bg-[#DB930D] text-[#1A1C1E] font-semibold">
              <Link href={pathFor("quote", lang)}>{t("nav.quoteCta")}</Link>
            </Button>
            <button
              className="flex min-h-11 min-w-11 items-center justify-center p-2 lg:hidden"
              onClick={() => {
                setMobileOpen((open) => !open);
                setLanguageOpen(false);
              }}
              aria-label="Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <nav className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-[#E0E2E5] bg-white lg:hidden" aria-label={lang === "de" ? "Mobile Navigation" : "Nawigacja mobilna"}>
          <div className="px-4 py-3 space-y-1">
            {primaryNavItems.map((item) => (
              <Link
                key={item.to}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center py-2.5 text-base font-medium text-[#1A1C1E] border-b border-[#F0F1F3]"
              >
                {item.label}
              </Link>
            ))}
            <div className="border-b border-[#F0F1F3]">
              <div className="flex items-center">
                <Link
                  href={pathFor("about", lang)}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 flex-1 items-center py-2.5 text-base font-medium text-[#1A1C1E]"
                >
                  {t("nav.about")}
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileAboutOpen((open) => !open)}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-[#343A40] hover:bg-[#F8F9FA]"
                  aria-label={lang === "de" ? "Menü Über uns öffnen" : "Otwórz menu O nas"}
                  aria-expanded={mobileAboutOpen}
                >
                  <ChevronDown className={`h-4 w-4 transition-transform ${mobileAboutOpen ? "rotate-180" : ""}`} />
                </button>
              </div>
              {mobileAboutOpen && (
                <div className="mb-2 rounded-lg bg-[#F8F9FA] p-2">
                  {aboutMenuItems.map((item) => (
                    <Link
                      key={item.to}
                      href={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-11 items-center rounded-md px-3 py-2 text-base text-[#343A40] hover:bg-white hover:text-[#795207]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link
              href={pathFor("contact", lang)}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 items-center py-2.5 text-base font-medium text-[#1A1C1E] border-b border-[#F0F1F3]"
            >
              {t("nav.contact")}
            </Link>
            <div className="border-b border-[#F0F1F3] py-2">
              <button
                type="button"
                onClick={() => setLanguageOpen((open) => !open)}
                className="flex min-h-12 w-full items-center gap-3 py-2 text-left font-semibold text-[#1A1C1E]"
                aria-haspopup="menu"
                aria-expanded={languageOpen}
              >
                <Image src={currentLanguage.flag} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                <span className="flex-1">{lang === "de" ? "Sprache" : "Język"}: {currentLanguage.label}</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${languageOpen ? "rotate-180" : ""}`} />
              </button>
              {languageOpen && (
                <div className="grid grid-cols-2 gap-2 pb-2" role="menu">
                  {languageOptions.map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={lang === option.code}
                      onClick={() => switchLang(option.code)}
                      className={`flex min-h-12 items-center gap-3 border px-3 py-2 text-sm font-semibold ${lang === option.code ? "border-[#F5A623] bg-[#FFF0D2] text-[#1A1C1E]" : "border-[#D7DADF] bg-white text-[#4B5157]"}`}
                    >
                      <Image src={option.flag} alt="" width={26} height={26} className="h-6 w-6 object-contain" />
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 pb-1">
              {CATEGORY_LANDINGS.slice(0, 4).map((c) => (
                <Link key={c.key} href={catalogPath(lang, c.filter)} onClick={() => setMobileOpen(false)} className="flex min-h-10 items-center text-sm text-[#5F656B] py-1">
                  → {CATEGORY_LABELS[c.key]?.[lang] || t("nav.shop")}
                </Link>
              ))}
            </div>
            <Button asChild className="w-full bg-[#F5A623] hover:bg-[#DB930D] text-[#1A1C1E] rounded-none font-semibold mt-2">
              <Link href={pathFor("quote", lang)} onClick={() => setMobileOpen(false)}>
                {t("nav.quoteCta")}
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
