"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/i18n";
import { productPhotoMetadata } from "@/lib/productPhotoLabels";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A66B00] focus-visible:ring-offset-2";

export default function ProductGallery({ images, productName, compact = false, href, onOpen, eager = true, overlay }) {
  const { lang, t } = useLang();
  const viewport = useRef(null);
  const thumbnails = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedSources, setFailedSources] = useState(() => new Set());
  const hasMultiple = images.length > 1;
  const imageCount = t("product.imageCount", { current: activeIndex + 1, total: images.length });
  const label = compact ? `${t("product.galleryLabel")} · ${productName}` : t("product.galleryLabel");
  const sizes = compact ? "(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 33vw" : "(max-width: 1023px) 100vw, 50vw";
  const photoUnavailable = lang === "de" ? "Produktfoto nicht verfügbar" : "Zdjęcie produktu niedostępne";

  const goToImage = (index) => {
    const rail = viewport.current;
    if (!rail || !hasMultiple) return;
    const target = (index + images.length) % images.length;
    rail.scrollTo({ left: target * rail.clientWidth, behavior: "instant" });
    setActiveIndex(target);
  };

  const handleScroll = () => {
    const rail = viewport.current;
    if (!rail?.clientWidth) return;
    const current = Math.min(images.length - 1, Math.max(0, Math.round(rail.scrollLeft / rail.clientWidth)));
    setActiveIndex(current);
    const strip = thumbnails.current;
    const thumbnail = strip?.children[current];
    if (thumbnail) {
      const frame = strip.getBoundingClientRect();
      const item = thumbnail.getBoundingClientRect();
      if (item.left < frame.left) strip.scrollBy({ left: item.left - frame.left - 3 });
      if (item.right > frame.right) strip.scrollBy({ left: item.right - frame.right + 3 });
    }
  };

  const handleKeyDown = (event) => {
    const index = { ArrowLeft: activeIndex - 1, ArrowRight: activeIndex + 1, Home: 0, End: images.length - 1 }[event.key];
    if (!hasMultiple || index === undefined) return;
    event.preventDefault();
    goToImage(index);
  };

  const photos = images.map((src, index) => ({ src, ...productPhotoMetadata(src, index, productName, lang) }));
  const slides = photos.map(({ src, title, alt, description }, index) => (
    <figure key={src} className="m-0 w-full shrink-0 snap-start snap-always" aria-hidden={index !== activeIndex}>
      <div className="aspect-[4/3] w-full bg-[#E9EAEC]">
        {failedSources.has(src) ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-xs text-[#5F656B]">
            <ImageOff className="h-6 w-6" aria-hidden="true" />
            {photoUnavailable}
          </div>
        ) : (
          <Image
            src={src}
            title={title}
            alt={alt}
            loading={index === 0 && eager ? "eager" : "lazy"}
            fetchPriority={!compact && index === 0 && eager ? "high" : undefined}
            sizes={sizes}
            className="h-full w-full select-none object-cover"
            draggable={false}
            onError={() => setFailedSources((current) => new Set(current).add(src))}
          />
        )}
      </div>
      {!compact && description && !failedSources.has(src) && (
        <figcaption className="pt-2 text-sm leading-5 text-[#545B61]">{description}</figcaption>
      )}
    </figure>
  ));

  return (
    <div role={compact ? "group" : "region"} aria-label={label}>
      <div className="relative">
        {images.length === 0 ? (
          <div className="aspect-[4/3] flex flex-col items-center justify-center gap-2 bg-[#E9EAEC] p-3 text-center text-xs text-[#5F656B]">
            <ImageOff className="h-6 w-6" aria-hidden="true" />
            {lang === "de" ? "Keine Produktfotos verfügbar" : "Zdjęcia produktu niedostępne"}
          </div>
        ) : (
          <div
            ref={viewport}
            className={`flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${compact ? "aspect-[4/3]" : ""} ${focus} ${href ? "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-[#A66B00]" : ""}`}
            onScroll={hasMultiple ? handleScroll : undefined}
            onKeyDown={handleKeyDown}
            tabIndex={!href && hasMultiple ? 0 : undefined}
          >
            {href ? (
              <Link
                href={href}
                onNavigate={onOpen}
                prefetch={false}
                draggable={false}
                aria-label={lang === "de" ? `${productName} ansehen` : `Zobacz: ${productName}`}
                className="flex h-full w-full shrink-0 focus-visible:outline-none"
              >
                {slides}
              </Link>
            ) : slides}
          </div>
        )}
        {overlay}
        {hasMultiple && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-[4/3] items-end justify-between gap-1 p-1.5 sm:p-3">
            <span role="status" className={`bg-[#1A1C1E]/90 px-1.5 py-1 text-xs font-semibold tabular-nums text-white ${compact ? "self-start" : ""}`}>
              <span className="sr-only">{imageCount}</span>
              <span aria-hidden="true">{activeIndex + 1} / {images.length}</span>
            </span>
            <div className="pointer-events-auto flex gap-px bg-[#D7DADF]">
              <button type="button" aria-label={t("product.previousImage")} onClick={() => goToImage(activeIndex - 1)}
                className={`relative z-10 flex h-11 w-11 items-center justify-center bg-white text-[#1A1C1E] hover:bg-[#F5A623] ${focus}`}>
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button type="button" aria-label={t("product.nextImage")} onClick={() => goToImage(activeIndex + 1)}
                className={`relative z-10 flex h-11 w-11 items-center justify-center bg-white text-[#1A1C1E] hover:bg-[#F5A623] ${focus}`}>
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
      {!compact && hasMultiple && (
        <div ref={thumbnails} className="mt-3 flex gap-2 overflow-x-auto p-1 [scrollbar-width:thin]" aria-label={t("product.thumbnailLabel")}>
          {photos.map(({ src, alt }, index) => (
            <button
              key={src}
              type="button"
              onClick={() => goToImage(index)}
              className={`aspect-[4/3] w-20 shrink-0 bg-[#E9EAEC] sm:w-24 ${focus} ${index === activeIndex ? "ring-2 ring-[#A66B00] ring-offset-2" : "opacity-75 hover:opacity-100"}`}
              aria-label={`${t("product.chooseImage", { number: index + 1 })}: ${alt}`}
              aria-current={index === activeIndex ? "true" : undefined}
            >
              {failedSources.has(src) ? <ImageOff className="m-auto h-5 w-5 text-[#5F656B]" aria-hidden="true" />
                : <Image src={src} alt="" width={224} height={168} sizes="96px" className="h-full w-full object-cover" draggable={false} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
