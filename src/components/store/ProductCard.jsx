"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import ProductGallery from "@/components/store/ProductGallery";
import SaveProductButton from "@/components/store/SaveProductButton";
import { useLang } from "@/lib/i18n";
import { useSettings } from "@/lib/useSettings";
import { formatMoney } from "@/lib/format";
import { variantGross, vatLabel } from "@/lib/vat";
import { productPath } from "@/lib/routes";
import { preferredCatalogVariants } from "@/lib/catalogResults";
import { productEditorialTitle } from "@/lib/productEditorial";
import { CARD_PREVIEW_PHOTOS } from "@/lib/images";

export default function ProductCard({ product, eager = false, returnTo, onOpen, showAvailability = true }) {
  const { lang, market, currency, t } = useLang();
  const router = useRouter();
  const { settings } = useSettings();
  const variants = (product.variants?.length ? product.variants : [product]).filter((v) => v.active !== false);
  const priceCandidates = preferredCatalogVariants(variants);
  const priced = priceCandidates
    .map((variant) => ({ variant, value: variantGross(variant, settings, market) }))
    .filter(({ value }) => value)
    .sort((a, b) => a.value.gross - b.value.gross);
  const price = priced[0]?.value;
  const representative = priced[0]?.variant || priceCandidates[0] || product;
  const baseHref = productPath(representative, lang);
  function openSelected(event) {
    onOpen?.();
    if (!returnTo) return;
    event.preventDefault();
    router.push(`${baseHref}?${new URLSearchParams({ returnTo })}`);
  }
  const name = product[`name_${lang}`] || product.name_pl;
  const selectedName = productEditorialTitle(representative, lang) || name;
  const images = [...new Set([representative.featured_image, ...(representative.gallery || [])].filter(Boolean))].slice(0, CARD_PREVIEW_PHOTOS);
  const priceVaries = priced.at(-1)?.value.gross > price?.gross;
  const availability = representative.active === false ? "outOfStock" : representative.availability === "in_stock" ? "inStock" : representative.availability === "on_request" ? "onRequest" : "outOfStock";
  const availabilityLabel = representative.is_demo
    ? t("common.demoBadge")
    : representative.size_needs_verification
      ? lang === "de" ? "Größe bitte bestätigen" : "Rozmiar do potwierdzenia"
      : showAvailability ? t(`common.${availability}`) : null;
  const color = representative[`color_label_${lang}`] || representative.color_ral;
  const specLine = [representative.size, representative.container_type && t(`common.${representative.container_type}`), representative.condition && t(`common.${representative.condition}`), color].filter(Boolean).join(" · ");

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden border border-[#D7DADF] bg-white transition-colors hover:border-[#B98A38]">
      <ProductGallery
        key={representative.id}
        images={images}
        productName={selectedName}
        compact
        href={baseHref}
        onOpen={openSelected}
        eager={eager}
        overlay={<SaveProductButton product={representative} className="absolute right-2 top-2 z-20 sm:right-3 sm:top-3" />}
      />
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        {availabilityLabel && (
          <p className={`flex items-center gap-1.5 text-xs font-semibold ${availability === "inStock" && !representative.is_demo && !representative.size_needs_verification ? "text-[#247148]" : "text-[#5F656B]"}`}>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />{availabilityLabel}
          </p>
        )}
        <h3 className="font-heading text-sm font-bold leading-snug text-[#1A1C1E] sm:text-base">
          <Link href={baseHref} onNavigate={openSelected} prefetch={false} className="flex items-start justify-between gap-2 hover:text-[#795207] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A66B00]">
            <span>{selectedName}</span>
            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#795207]" aria-hidden="true" />
          </Link>
        </h3>
        {specLine && <p className="text-xs leading-5 text-[#5F656B] sm:text-sm">{specLine}</p>}
        <div className="mt-auto pt-1">
          {price ? (
            <>
              <p className="font-heading text-base font-bold leading-tight text-[#1A1C1E] sm:text-xl">
                {priceVaries && `${t("common.from")} `}{formatMoney(price.gross, currency)}
              </p>
              <p className="mt-0.5 text-xs leading-5 text-[#5F656B]">{vatLabel(lang, price.rate, "std", settings)}</p>
            </>
          ) : (
            <p className="text-sm font-semibold text-[#1A1C1E]">{lang === "de" ? "Preis auf Anfrage" : "Cena na zapytanie"}</p>
          )}
        </div>
      </div>
    </article>
  );
}
