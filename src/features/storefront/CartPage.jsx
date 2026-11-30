"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CartContents, { EmptyCart } from "@/components/store/CartContents";
import { useLang } from "@/lib/i18n";
import { useCart } from "@/lib/CartContext";
import { pathFor } from "@/lib/routes";

export default function CartPage() {
  const { lang, t } = useLang();
  const { count, items, hydrated } = useCart();

  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 md:py-14">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#D7DADF] pb-5">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#1A1C1E] sm:text-4xl">
          {t("cart.title")}{hydrated && count > 0 && <span className="ml-2 text-xl tabular-nums text-[#5F656B]">({count})</span>}
        </h1>
        {hydrated && count > 0 && (
          <Link href={pathFor("shop", lang)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#795207] underline underline-offset-4">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />{t("common.continueShopping")}
          </Link>
        )}
      </header>
      {!hydrated ? <p role="status" className="py-10 text-[#5F656B]">{t("common.loading")}</p> : items.length ? <CartContents /> : <EmptyCart />}
    </section>
  );
}
