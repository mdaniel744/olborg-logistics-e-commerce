"use client";

import { Heart } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useSavedProducts } from "@/lib/SavedProductsContext";
import { cn } from "@/lib/utils";

const labels = {
  pl: { add: "Zapisz", remove: "Usuń z zapisanych" },
  de: { add: "Merken", remove: "Von Merkliste entfernen" },
};

export default function SaveProductButton({ product, className, showLabel = false }) {
  const { lang } = useLang();
  const { entries, ready, toggle } = useSavedProducts();
  if (!product?.id) return null;

  const saved = entries.some((entry) => entry.id === product.id);
  const { add, remove } = labels[lang];
  const title = saved ? remove : add;
  const productName = [product[`name_${lang}`] || product.name_pl, product[`color_label_${lang}`]].filter(Boolean).join(" · ");

  return (
    <button
      type="button"
      aria-label={productName ? `${add}: ${productName}` : add}
      aria-pressed={saved}
      title={title}
      disabled={!ready}
      onClick={() => toggle(product)}
      className={cn(
        "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#D7DADF] bg-white text-sm font-semibold leading-tight text-[#1A1C1E] transition-colors hover:border-[#1A1C1E] hover:bg-[#FFF5E1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#795207] disabled:opacity-60",
        saved && "border-[#CE8A12] bg-[#FFF5E1] text-[#795207]",
        showLabel && "px-3 py-2",
        className
      )}
    >
      <Heart className={cn("h-5 w-5 shrink-0", saved && "fill-[#F5A623]")} aria-hidden="true" />
      {showLabel && add}
    </button>
  );
}
