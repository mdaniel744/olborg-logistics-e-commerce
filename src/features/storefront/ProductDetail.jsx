"use client";

import React, { startTransition, useEffect, useOptimistic, useState } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { useProductRows, useSettings } from "@/lib/useSettings";
import { groupFamilies } from "@/lib/supabaseCatalog";
import { useCart } from "@/lib/CartContext";
import { formatMoney } from "@/lib/format";
import { variantGross, vatLabel } from "@/lib/vat";
import { CATEGORY_LANDINGS, pathFor, productPath } from "@/lib/routes";
import PageNotFound from "@/lib/PageNotFound";
import ProductGallery from "@/components/store/ProductGallery";
import ProductInfoTabs from "@/components/store/ProductInfoTabs";
import ProductBuyingDetails from "@/components/store/ProductBuyingDetails";
import ProductCard from "@/components/store/ProductCard";
import SaveProductButton from "@/components/store/SaveProductButton";
import { useBrowseReturn } from "@/lib/browseReturn";
import { productEditorial, productEditorialTitle } from "@/lib/productEditorial";
import { productBreadcrumbs } from "@/lib/seoStructuredData";

const colorLabel = (variant, lang) => {
  if (!variant?.color) return "";
  const label = lang === "de" ? variant.color_label_de : variant.color_label_pl;
  return [...new Set([label, variant.color_ral].filter(Boolean))].join(" · ");
};

const warmedVariantImages = new Set();
const warmingVariantImages = new Map();

function warmVariantImage(src) {
  if (!src || warmedVariantImages.has(src) || warmingVariantImages.has(src)) return;
  try {
    const { props } = getImageProps({
      src,
      alt: "",
      width: 1200,
      height: 900,
      sizes: "(max-width: 1023px) 100vw, 50vw",
    });
    const image = new window.Image();
    image.decoding = "async";
    image.fetchPriority = "low";
    image.onload = () => {
      warmingVariantImages.delete(src);
      warmedVariantImages.add(src);
    };
    image.onerror = () => warmingVariantImages.delete(src);
    warmingVariantImages.set(src, image);
    image.sizes = props.sizes;
    image.srcset = props.srcSet;
    image.src = props.src;
  } catch {
    // A future external image host may not yet be in the Next.js image allow-list.
  }
}

export default function ProductDetail({ slug, initialProducts }) {
  const { lang, market, currency, t, setDynamicAlt } = useLang();
  const { products, isLoading } = useProductRows(initialProducts);
  const { settings } = useSettings();
  const { addItem, hydrated } = useCart();
  const router = useRouter();
  const requestParams = useSearchParams();
  const returnTo = requestParams?.get("returnTo");
  const { returnHref, returnToResults } = useBrowseReturn(returnTo, lang);
  const [quantity, setQuantity] = useState(1);

  // Preview the variant from memory while Next navigates to its landing page
  // and replaces the server-rendered metadata and structured data.
  const routedProduct = products.find((p) => (lang === "de" ? p.slug_de : p.slug_pl) === slug);
  const [selection, selectVariant] = useOptimistic(routedProduct?.id);
  const product = products.find((entry) => entry.id === selection) || routedProduct;
  const siblings = product ? products.filter((p) => p.family_id === product.family_id) : [];
  const activeSiblings = siblings.filter((entry) => entry.active !== false);
  // Colour is the final level in the product hierarchy. Never leak a colour from
  // another condition into the current selection (for example, New into Used).
  const matchingConditionSiblings = activeSiblings.filter(
    (entry) =>
      entry.condition === product?.condition &&
      entry.size === product?.size &&
      entry.container_type === product?.container_type
  );
  const colorOptions = Array.from(
    new Set(matchingConditionSiblings.map((entry) => entry.color).filter(Boolean))
  ).map((color) => matchingConditionSiblings.find((entry) => entry.color === color));
  const conditionOptions = Array.from(
    new Set(activeSiblings.map((entry) => entry.condition).filter(Boolean))
  ).map(
    (condition) =>
      activeSiblings.find((entry) => entry.condition === condition && entry.color === product?.color) ||
      activeSiblings.find((entry) => entry.condition === condition)
  );

  useEffect(() => {
    if (product) {
      setDynamicAlt({ pl: productPath(product, "pl"), de: productPath(product, "de") });
    }
  }, [product, lang, setDynamicAlt]);

  useEffect(() => {
    if (!product) return undefined;

    const siblingImages = products
      .filter((entry) => entry.family_id === product.family_id && entry.id !== product.id)
      .map((entry) => entry.featured_image)
      .filter(Boolean);
    const warmImages = () => siblingImages.forEach(warmVariantImage);

    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(warmImages, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = window.setTimeout(warmImages, 250);
    return () => window.clearTimeout(timerId);
  }, [product, products]);

  if (isLoading) return <div role="status" className="py-32 text-center text-[#6B7075]">{t("common.loading")}</div>;
  if (!product) return <PageNotFound />;

  const price = product.active !== false ? variantGross(product, settings, market) : null;
  const editorial = productEditorial(product, lang);
  const comparison = editorial.comparisonSlug && products.find((item) =>
    item.slug_pl === editorial.comparisonSlug && item.id !== product.id && item.active !== false &&
    !item.is_demo && !item.size_needs_verification && item[`slug_${lang}`] && item.merchant_languages?.[lang] !== false
  );
  const breadcrumb = productBreadcrumbs(product, lang, { title: editorial.title, size: editorial.size });
  const typeCategory = product.container_type && CATEGORY_LANDINGS.find(({ filter }) => filter.type === product.container_type);
  const gallery = [...new Set([product.featured_image, ...(product.gallery || [])].filter(Boolean))];
  const image = gallery[0];
  const name = editorial.title;
  const availabilityKey =
    product.active === false ? "outOfStock" : product.availability === "in_stock" ? "inStock" : product.availability === "on_request" ? "onRequest" : "outOfStock";
  const canBuy = Boolean(price && !product.is_demo && availabilityKey === "inStock");
  const quoteHref = `${pathFor("quote", lang)}?${new URLSearchParams({ product: product.id, quantity: String(quantity) })}`;
  const variantHref = (variant) => {
    const href = productPath(variant, lang);
    return returnTo
      ? `${href}?${new URLSearchParams({ returnTo: returnHref })}`
      : href;
  };

  const handleAddToCart = () => {
    if (!canBuy || !hydrated) return;
    const colorPl = [product.color_label_pl, product.color_ral].filter(Boolean).join(" ");
    const colorDe = [product.color_label_de, product.color_ral].filter(Boolean).join(" ");
    const types = { standard: "Standard", high_cube: "High Cube", open_side: "Open Side" };
    const variantType = [product.size, types[product.container_type]].filter(Boolean).join(" · ");
    addItem({
      product_id: product.id,
      sku: product.sku,
      name_pl: productEditorialTitle(product, "pl"),
      name_de: productEditorialTitle(product, "de"),
      slug_pl: product.slug_pl,
      slug_de: product.slug_de,
      variant_label_pl: [variantType, product.condition && `Stan: ${product.condition === "new" ? "Nowy" : "Używany"}`, colorPl && `Kolor: ${colorPl}`].filter(Boolean).join(" · "),
      variant_label_de: [variantType, product.condition && `Zustand: ${product.condition === "new" ? "Neu" : "Gebraucht"}`, colorDe && `Farbe: ${colorDe}`].filter(Boolean).join(" · "),
      price_pln_net: product.price_pln_net,
      price_eur_net: product.price_eur_net,
      market_quotes: product.market_quotes,
      size: product.size,
      container_type: product.container_type,
      image,
      quantity,
    });
  };

  const handleVariantNavigation = (event, variant, href) => {
    event.preventDefault();
    if (variant.id === product.id) return;
    startTransition(() => {
      selectVariant(variant.id);
      router.push(href, { scroll: false });
    });
  };

  // ProductCard expects family-grouped objects (with a variants[] array), not flat rows.
  const related = groupFamilies(products.filter((entry) =>
    entry.family_id !== product.family_id && entry.active !== false && entry.merchant_languages?.[lang] !== false
  )).sort((a, b) => relevance(b, product, editorial.size) - relevance(a, product, editorial.size)).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-10">
      {product.is_demo && (
        <p className="mb-6 bg-[#FFF1D5] p-4 text-sm leading-6 text-[#573D12]" role="note">
          {lang === "de"
            ? "Demoprodukt: Preis, Farbe, Bilder und Verfügbarkeit sind Beispieldaten, kein Verkaufsangebot. Fragen Sie nach einem aktuellen Containerangebot."
            : "Produkt demonstracyjny: cena, kolor, zdjęcia i dostępność są przykładowe, nie stanowią oferty sprzedaży. Zapytaj o aktualną ofertę kontenera."}
        </p>
      )}
      <nav className="mb-2 text-xs leading-6 text-[#5F656B] sm:text-sm" aria-label={lang === "de" ? "Brotkrumennavigation" : "Ścieżka nawigacji"}>
        <ol className="flex flex-wrap items-center gap-x-2">
          {breadcrumb.map(({ name: crumb, path }, index) => (
            <li key={path} className="min-w-0">
              {index > 0 && <span className="mr-2 text-[#6B7075]" aria-hidden="true">/</span>}
              {index === breadcrumb.length - 1
                ? <span aria-current="page">{crumb}</span>
                : <Link href={path} className="underline underline-offset-4 hover:text-[#795207]">{crumb}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      {returnTo && <nav className="mb-4" aria-label={lang === "de" ? "Zurück zur Auswahl" : "Powrót do wyboru"}>
        <Link href={returnHref} onNavigate={returnToResults} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#5F656B] hover:text-[#795207] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A66B00]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {lang === "de" ? "Zurück zu den Ergebnissen" : "Wróć do wyników"}
        </Link>
      </nav>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,4fr)] lg:items-start lg:gap-x-10 lg:gap-y-5">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#795207]">
            {editorial.sizeLabel && <span>{editorial.sizeLabel}{editorial.type ? " · " : ""}</span>}
            {typeCategory
              ? <Link href={typeCategory[lang]} className="underline decoration-[#C7A449] underline-offset-4 hover:decoration-current">{editorial.type}</Link>
              : editorial.type}
          </p>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#1A1C1E] sm:text-3xl xl:text-4xl">{name}</h1>
          <p className="mt-3 max-w-prose text-sm leading-6 text-[#4B5157] sm:text-base">{editorial.summary}</p>
          {editorial.sizeNeedsVerification && (
            <p className="mt-3 rounded-md border border-[#DDCB9F] bg-[#FFF4DD] px-3 py-2 text-sm leading-6 text-[#573D12]">
              {lang === "de" ? "Größenangaben vor der Bestellung bestätigen." : "Potwierdź rozmiar przed złożeniem zamówienia."}{" "}
              <Link href={quoteHref} className="font-bold underline underline-offset-4">{lang === "de" ? "Maße anfragen" : "Zapytaj o wymiary"}</Link>
            </p>
          )}
          {product.sku && <p className="mt-2 text-sm text-[#5F656B]">{t("common.sku")}: {product.sku}</p>}
        </div>
        <div className="min-w-0 self-start lg:col-start-1 lg:row-start-1 lg:row-span-2">
          <ProductGallery
            key={product.id}
            images={gallery}
            productName={name}
          />
          {product.condition === "used" && <p className="mt-2 text-xs leading-5 text-[#5F656B]">{lang === "de"
            ? "Bei gebrauchten Containern bitten Sie vor der Bestellung um aktuelle Fotos der konkreten Einheit."
            : "Przed zamówieniem używanego kontenera poproś o aktualne zdjęcia wybranego egzemplarza."}</p>}
        </div>
        <div className="min-w-0 border border-[#D7DADF] bg-white p-4 sm:p-6 lg:col-start-2 lg:row-start-2">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2" aria-live="polite">
            {price ? (
              <div>
                <p className="font-heading text-2xl font-bold text-[#1A1C1E] sm:text-3xl">{formatMoney(price.gross, currency)}</p>
                <p className="mt-1 text-sm text-[#5F656B]">
                  {vatLabel(lang, price.rate, "std", settings)} · {formatMoney(price.net, currency)} {t("common.netto")}
                </p>
                <p className="mt-0.5 text-sm text-[#5F656B]">{t("product.deliveryNotIncluded")}</p>
              </div>
            ) : (
              <p className="font-heading text-xl font-bold text-[#1A1C1E]">{lang === "de" ? "Preis auf Anfrage" : "Cena na zapytanie"}</p>
            )}
            <p className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold ${
              product.is_demo ? "bg-[#F5F1E7] text-[#795207]" : availabilityKey === "inStock" ? "bg-[#E9F5EE] text-[#247148]" : availabilityKey === "onRequest" ? "bg-[#FFF1D5] text-[#795207]" : "bg-[#FAECEC] text-[#9F2929]"
            }`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
              {product.is_demo ? `${t("common.demoBadge")} · ${t(`common.${availabilityKey}`)}` : t(`common.${availabilityKey}`)}
            </p>
          </div>

          {conditionOptions.length > 1 && (
            <div className="mt-6">
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4B5157] mb-2">{t("common.condition")}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t("common.condition")}>
                {conditionOptions.map((conditionVariant) => {
                  const isCurrent = conditionVariant.condition === product.condition;
                  const href = variantHref(isCurrent ? product : conditionVariant);
                  return (
                    <Link
                      key={conditionVariant.condition}
                      href={href}
                      prefetch={false}
                      onNavigate={(event) => handleVariantNavigation(event, isCurrent ? product : conditionVariant, href)}
                      className={`px-5 py-3 border font-semibold text-sm transition-colors inline-flex items-center gap-2 ${
                        isCurrent
                          ? "border-[#1A1C1E] bg-[#1A1C1E] text-white"
                          : "border-[#E0E2E5] bg-white text-[#3A3E42] hover:border-[#1A1C1E]"
                      }`}
                      aria-current={isCurrent ? "page" : undefined}
                    >
                      {isCurrent && <Check className="w-4 h-4" />}
                      {t(`common.${conditionVariant.condition}`)}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
          {conditionOptions.length === 1 && product.condition && <p className="mt-5 text-sm text-[#5F656B]">{t("common.condition")} · <strong className="text-[#1A1C1E]">{t(`common.${product.condition}`)}</strong></p>}

          {/* Colour selectors — scoped to the selected product criteria and condition. */}
          {colorOptions.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4B5157] mb-3">
                {t("common.color")}
                <span className="ml-2 normal-case tracking-normal font-medium text-[#1A1C1E]">
                  {colorLabel(product, lang)}
                </span>
              </p>
              <div className="flex flex-wrap gap-3" role="group" aria-label={t("common.color")}>
                {colorOptions.map((colorVariant) => {
                  const selected = product.color === colorVariant.color;
                  const label = colorLabel(colorVariant, lang);
                  const href = variantHref(colorVariant);
                  const unavailable = colorVariant.availability === "out_of_stock";
                  return (
                    <Link
                      key={colorVariant.color}
                      href={href}
                      prefetch={false}
                      onNavigate={(event) => handleVariantNavigation(event, colorVariant, href)}
                      className={`relative h-12 w-12 border bg-white p-1.5 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623] focus-visible:ring-offset-2 ${
                        selected
                          ? "border-[#1A1C1E] shadow-[0_0_0_2px_#F5A623]"
                          : "border-[#C7CBCF] hover:border-[#1A1C1E]"
                      }`}
                      aria-current={selected ? "page" : undefined}
                      aria-label={`${t("common.color")}: ${label}${unavailable ? ` · ${t("common.outOfStock")}` : ""}`}
                      title={`${label}${unavailable ? ` · ${t("common.outOfStock")}` : ""}`}
                    >
                      <span
                        className="relative flex h-full w-full items-center justify-center overflow-hidden border border-black/10"
                        style={{ backgroundColor: colorVariant.color_hex, color: colorVariant.color_text }}
                        aria-hidden="true"
                      >
                        {selected && <Check className="h-4 w-4" strokeWidth={3} />}
                        {unavailable && !selected && <span className="absolute left-[-25%] top-1/2 w-[150%] -rotate-45 border-t-2 border-white/90" />}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {colorOptions.length > 0 && <p className="mt-3 text-xs leading-5 text-[#5F656B]">
            {lang === "de"
              ? "Bildschirmfarben dienen der Orientierung. Maßgeblich ist die vereinbarte RAL-Farbe; bei gebrauchten Containern können Ausbleichungen und Ausbesserungen auftreten."
              : "Kolory na ekranie są orientacyjne. Wiążący jest uzgodniony kolor RAL; kontenery używane mogą mieć wyblaknięcia i ślady napraw powłoki."}
          </p>}

          <div className="mt-6 border-t border-[#E0E2E5] pt-4">
            <div role="group" aria-label={t("common.quantity")} className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#1A1C1E]">{t("common.quantity")}</span>
              <div className="flex h-11 items-center border border-[#D7DADF] bg-white">
                <button type="button" className="flex h-11 w-11 items-center justify-center hover:bg-[#F3F3F4] disabled:opacity-40" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label={lang === "de" ? "Menge verringern" : "Zmniejsz ilość"}><Minus className="h-4 w-4" aria-hidden="true" /></button>
                <output className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</output>
                <button type="button" className="flex h-11 w-11 items-center justify-center hover:bg-[#F3F3F4] disabled:opacity-40" onClick={() => setQuantity(Math.min(100, quantity + 1))} disabled={quantity >= 100} aria-label={lang === "de" ? "Menge erhöhen" : "Zwiększ ilość"}><Plus className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            </div>
            {!canBuy && (
              <p className="mt-3 text-sm leading-6 text-[#5F656B]">
                {lang === "de" ? "Diese Auswahl ist nicht direkt bestellbar. Fragen Sie nach Verfügbarkeit und einem Angebot." : "Tej konfiguracji nie można zamówić bezpośrednio. Zapytaj o dostępność i wycenę."}
              </p>
            )}
            <div className="mt-4 flex gap-2">
              {canBuy ? (
                <Button type="button" onClick={handleAddToCart} disabled={!hydrated} className="h-12 flex-1 bg-[#F5A623] px-4 text-sm font-bold !text-[#1A1C1E] hover:bg-[#DB930D] sm:text-base">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" /> {hydrated ? t("common.addToCart") : t("common.loading")}
                </Button>
              ) : (
                <Button asChild className="h-12 flex-1 bg-[#F5A623] px-4 text-sm font-bold !text-[#1A1C1E] hover:bg-[#DB930D] sm:text-base">
                  <Link href={quoteHref}>{t("common.requestQuote")} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
                </Button>
              )}
              <SaveProductButton product={product} className="h-12 w-12 shrink-0" />
            </div>
            {canBuy && <Link href={quoteHref} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-[#795207] hover:underline">
              {t("common.requestQuote")} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>}
          </div>
          <Link href={pathFor("delivery", lang)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#5F656B] underline decoration-[#C7CBCF] underline-offset-4 hover:text-[#795207]">
            <Truck className="h-4 w-4 shrink-0" aria-hidden="true" /> {t("product.shippingCta")}
          </Link>
        </div>
      </div>

      <ProductInfoTabs product={product} editorial={editorial} />
      <ProductBuyingDetails product={product} editorial={editorial} lang={lang} quoteHref={quoteHref} comparison={comparison} />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-heading text-xl font-bold text-[#1A1C1E] mb-6">{lang === "de" ? "Passende Alternativen vergleichen" : "Porównaj podobne warianty"}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {related.map((p) => (
              <div key={p.id} className="flex min-w-0 flex-col">
                <p className="mb-2 text-sm font-medium text-[#4B5157]">{relatedReason(p, product, editorial.size, lang)}</p>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function relevance(item, selected, size) {
  return Number(Boolean(size && size === item.size)) * 4
    + Number(item.container_type === selected.container_type) * 3
    + Number(item.variants.some((variant) => variant.condition === selected.condition))
    + Number(item.variants.some((variant) => variant.availability === "in_stock"));
}

function relatedReason(item, selected, size, lang) {
  const de = lang === "de";
  if (size && size === item.size && item.container_type !== selected.container_type) {
    return de ? "Gleiche Längenklasse, andere Bauart" : "Ta sama klasa długości, inny typ";
  }
  if (item.container_type === selected.container_type) {
    return de ? "Gleiche Bauart, anderes Angebot" : "Ten sam typ, odrębna oferta";
  }
  return de ? "Weitere Option für Ihren Stellplatz" : "Inna konfiguracja do porównania";
}
