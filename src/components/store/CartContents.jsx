"use client";

import Link from "next/link";
import { ArrowRight, Box, Check, FileText, Info, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { DELIVERY_ZONES } from "@/data/catalog";
import { useCart } from "@/lib/CartContext";
import { cartItemKey } from "@/lib/cartItems";
import { checkoutReadiness } from "@/lib/checkoutReadiness";
import { flatRateDelivery } from "@/lib/deliveryClient";
import { formatMoney, round2 } from "@/lib/format";
import { useLang } from "@/lib/i18n";
import { calculateOrderTotals } from "@/lib/orderTotals";
import { pathFor, productPath } from "@/lib/routes";
import { useProductRows, useSettings } from "@/lib/useSettings";
import { cn } from "@/lib/utils";
import { computeVatTreatment } from "@/lib/vat";

const labels = {
  pl: {
    deliveryMarket: "Szacunek dla dostawy w Polsce",
    estimate: "Szacowana suma",
    products: "Kontenery w koszyku",
    product: "Kontener",
    added: "Dodano do koszyka",
    quantityLimit: "Maksymalnie 100 sztuk tej wersji w koszyku.",
    quantityAdded: "Dodana ilość",
    quantity: "Ilość",
    unitPrice: "Cena jedn. (brutto)",
    decrease: "Zmniejsz ilość",
    increase: "Zwiększ ilość",
    lineUnavailable: "Ta wersja jest obecnie niedostępna online.",
    catalogUnknown: "Nie można teraz sprawdzić dostępności. Odśwież stronę lub skontaktuj się z nami.",
    retry: "Odśwież",
    tooMany: "Jedno zamówienie online może zawierać do 20 pozycji. Usuń pozycje lub poproś o wycenę.",
    emptyHelp: "Znajdź kontener według rozmiaru, typu i stanu.",
    stay: "Wróć do poprzedniego widoku",
  },
  de: {
    deliveryMarket: "Schätzung für die Lieferung nach Deutschland",
    estimate: "Voraussichtliche Gesamtsumme",
    products: "Container im Warenkorb",
    product: "Container",
    added: "Zum Warenkorb hinzugefügt",
    quantityLimit: "Maximal 100 Stück dieser Variante pro Warenkorb.",
    quantityAdded: "Hinzugefügte Menge",
    quantity: "Menge",
    unitPrice: "Einzelpreis (brutto)",
    decrease: "Menge verringern",
    increase: "Menge erhöhen",
    lineUnavailable: "Diese Variante kann zurzeit nicht online bestellt werden.",
    catalogUnknown: "Die Verfügbarkeit lässt sich gerade nicht prüfen. Laden Sie die Seite neu oder kontaktieren Sie uns.",
    retry: "Neu laden",
    tooMany: "Eine Onlinebestellung kann bis zu 20 Positionen enthalten. Entfernen Sie Positionen oder fragen Sie ein Angebot an.",
    emptyHelp: "Finden Sie Container nach Größe, Typ und Zustand.",
    stay: "Zurück zur vorherigen Ansicht",
  },
};

function itemName(item, lang) {
  return item[`name_${lang}`] || item.name_pl || labels[lang].product;
}

function itemDetails(item, lang) {
  return [item[`variant_label_${lang}`], item.sku].filter(Boolean).join(" · ");
}

export function EmptyCart({ onBrowse }) {
  const { lang, t } = useLang();
  return (
    <div className="grid flex-1 content-center justify-items-center rounded-lg border border-[#D7DADF] bg-white px-5 py-12 text-center sm:py-16">
      <ShoppingCart aria-hidden="true" className="mb-5 h-8 w-8 text-[#795207]" />
      <p className="text-lg font-semibold text-[#1A1C1E]">{t("cart.empty")}</p>
      <p className="mt-2 text-sm text-[#5F656B]">{labels[lang].emptyHelp}</p>
      <Button asChild className="mt-6 bg-[#F5A623] !text-[#1A1C1E] hover:bg-[#DB930D]">
        <Link href={pathFor("shop", lang)} onNavigate={onBrowse}>{t("cart.emptyCta")}<ArrowRight aria-hidden="true" /></Link>
      </Button>
    </div>
  );
}

export function CartAddedNotice() {
  const { lang } = useLang();
  const { lastAdded } = useCart();
  if (!lastAdded) return null;
  const { item, added, requested } = lastAdded;
  const copy = labels[lang];
  const details = itemDetails(item, lang);
  return (
    <div role="status" className={cn("flex gap-3 rounded-lg border p-3 text-sm leading-5", added ? "border-[#C5DCC8] bg-[#EBF6ED] text-[#204A2C]" : "border-[#EBC984] bg-[#FFF5E1] text-[#48320C]")}>
      {added ? <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" /> : <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />}
      <div className="min-w-0">
        <p className="font-bold">{added ? copy.added : copy.quantityLimit}</p>
        <p className="mt-1 font-medium">{itemName(item, lang)}</p>
        {details && <p className="mt-0.5 break-words text-xs">{details}</p>}
        {added > 0 && <p className="mt-1">{copy.quantityAdded}: <span className="font-semibold tabular-nums">{added}</span></p>}
        {added > 0 && added < requested && <p className="mt-1">{copy.quantityLimit}</p>}
      </div>
    </div>
  );
}

function useCartReview() {
  const { lang, market } = useLang();
  const { items } = useCart();
  const { settings } = useSettings();
  const { products, isLoading, error } = useProductRows();
  const catalogUnknown = !isLoading && (Boolean(error) || products.length === 0);
  const byId = new Map(products.map((product) => [product.id, product]));
  const { rate } = computeVatTreatment(settings, { market, customerType: "private", vatValid: false, deliveryCountry: market });

  const lines = items.map((item) => {
    const product = byId.get(item.product_id);
    const unitNet = market === "DE" ? product?.price_eur_net : product?.price_pln_net;
    const unavailable = !isLoading && !catalogUnknown && (
      !product || product.is_demo || product.active === false || product.status !== "active" || product.availability !== "in_stock"
    );
    return { item, product, unitNet: Number.isFinite(unitNet) && unitNet > 0 ? unitNet : null, unavailable };
  });
  const pricesKnown = !isLoading && !catalogUnknown && lines.every((line) => line.unitNet !== null);
  const itemsNet = pricesKnown ? round2(lines.reduce((total, { item, unitNet }) => total + item.quantity * unitNet, 0)) : null;
  const delivery = flatRateDelivery(DELIVERY_ZONES, market);
  const readiness = checkoutReadiness({ delivery, settings, market, lang });
  const deliveryCharge = readiness.deliveryKnown ? delivery.customerCharge : null;
  const totals = pricesKnown && readiness.deliveryKnown ? calculateOrderTotals({ itemsNet, deliveryCharge, vatRate: rate }) : null;
  const unavailable = lines.some((line) => line.unavailable);
  const tooMany = items.length > 20;

  return { lines, isLoading, catalogUnknown, rate, pricesKnown, deliveryCharge, readiness, totals, unavailable, tooMany };
}

function CartLine({ line, rate, compact, onNavigate }) {
  const { lang, currency, t } = useLang();
  const { updateQuantity, removeItem } = useCart();
  const { item, product, unitNet, unavailable } = line;
  const copy = labels[lang];
  const itemKey = cartItemKey(item);
  const name = itemName(product || item, lang);
  const details = itemDetails(item, lang);
  const to = product?.[`slug_${lang}`] ? productPath(product, lang) : null;
  const image = product?.featured_image || item.image;
  const unitGross = unitNet === null ? null : round2(unitNet * (1 + rate / 100));
  const lineGross = unitNet === null ? null : round2(item.quantity * unitNet * (1 + rate / 100));

  return (
    <li className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-[#D7DADF] bg-white p-3", !compact && "sm:gap-4 sm:p-4")}>
      <div className={cn("aspect-square w-20 shrink-0 overflow-hidden rounded-md bg-[#EEF0F2]", !compact && "sm:w-28")}>
        {image ? (
          <Image src={image} alt="" sizes={compact ? "80px" : "(min-width: 640px) 112px, 80px"} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-[#646A70]"><Box aria-hidden="true" className="h-5 w-5" /></div>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 break-words">
            <h3 className={cn("font-semibold leading-snug text-[#1A1C1E]", compact && "text-sm")}>
              {to ? <Link href={to} className="hover:text-[#795207] hover:underline" onNavigate={onNavigate}>{name}</Link> : name}
            </h3>
            {details && <p className="mt-1 text-xs leading-5 text-[#5F656B]">{details}</p>}
          </div>
          <button type="button" onClick={() => removeItem(itemKey)} className="-mr-1 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded text-[#5F656B] hover:bg-red-50 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#795207]" aria-label={`${t("common.remove")}: ${name}`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
        {unavailable && <p className="mt-1 text-xs font-medium leading-5 text-red-800">{copy.lineUnavailable}</p>}
        {unitGross !== null && !unavailable && <p className="mt-1 text-xs text-[#5F656B]">{copy.unitPrice}: {formatMoney(unitGross, currency)}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-md border border-[#D7DADF]" role="group" aria-label={`${copy.quantity}: ${name}`}>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-l-md hover:bg-[#F6F7F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#795207] disabled:opacity-40" onClick={() => updateQuantity(itemKey, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={copy.decrease}>
              <Minus aria-hidden="true" className="h-4 w-4" />
            </button>
            <span className="min-w-5 text-center text-sm tabular-nums" aria-live="polite">{item.quantity}</span>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-r-md hover:bg-[#F6F7F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#795207] disabled:opacity-40" onClick={() => updateQuantity(itemKey, item.quantity + 1)} disabled={item.quantity >= 100 || unavailable} aria-label={copy.increase}>
              <Plus aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          {lineGross !== null && !unavailable && <p className="text-sm font-bold tabular-nums">{formatMoney(lineGross, currency)}</p>}
        </div>
      </div>
    </li>
  );
}

export default function CartContents({ compact = false, onNavigate, onContinue }) {
  const { lang, currency, t } = useLang();
  const copy = labels[lang];
  const { lines, isLoading, catalogUnknown, rate, pricesKnown, deliveryCharge, readiness, totals, unavailable, tooMany } = useCartReview();
  const ready = !isLoading && !catalogUnknown && !unavailable && pricesKnown && readiness.ready && !tooMany;
  const quoteFallback = !isLoading && !ready;
  const quotePath = pathFor("quote", lang);
  const singleLine = lines.length === 1 && lines[0].product ? lines[0].item : null;
  const quoteHref = singleLine
    ? `${quotePath}?${new URLSearchParams({ product: singleLine.product_id, quantity: String(singleLine.quantity) })}`
    : quotePath;

  return (
    <div className={cn(compact ? "flex min-h-0 flex-1 flex-col overflow-y-auto" : "grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,24rem)] lg:gap-8")}>
      <section className={cn("min-w-0", compact && "px-4 sm:px-5")}>
        {compact && <CartAddedNotice />}
        <h2 className={cn("mb-3 text-sm font-semibold text-[#5F656B]", compact && "mt-5")}>{copy.products}</h2>
        <ul className="space-y-3">
          {lines.map((line) => <CartLine key={cartItemKey(line.item)} line={line} rate={rate} compact={compact} onNavigate={onNavigate} />)}
        </ul>
      </section>
      <aside className={cn("bg-white p-4 sm:p-5", compact ? "mt-5 border-t border-[#D7DADF]" : "rounded-lg border border-[#D7DADF] lg:sticky lg:top-28")}>
        <h2 className="font-heading text-lg font-bold text-[#1A1C1E]">{t("checkout.orderSummary")}</h2>
        <p className="mt-1 text-xs leading-5 text-[#5F656B]">{copy.deliveryMarket}</p>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-[#5F656B]">{t("checkout.itemsSubtotal")}</dt><dd className="shrink-0 tabular-nums">{formatMoney(totals?.items_gross, currency)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-[#5F656B]">{t("checkout.flatRateShipping")}</dt><dd className="shrink-0 tabular-nums">{formatMoney(deliveryCharge, currency)}</dd></div>
          {totals && !unavailable && (
            <div className="flex justify-between gap-3 text-xs text-[#5F656B]"><dt>{t("checkout.includedVat")} ({rate}%)</dt><dd className="shrink-0 tabular-nums">{formatMoney(totals.vat_amount, currency)}</dd></div>
          )}
          <div className="flex justify-between gap-3 border-t border-[#D7DADF] pt-2 font-bold"><dt>{copy.estimate}</dt><dd className="shrink-0 tabular-nums">{!unavailable ? formatMoney(totals?.gross_total, currency) : "—"}</dd></div>
        </dl>
        {!compact && <p className="mt-2 flex items-center gap-2 text-xs leading-5 text-[#5F656B]"><FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-[#795207]" />{t("checkout.noOnlinePayment")}</p>}
        {isLoading && <p role="status" className="mt-3 text-sm text-[#5F656B]">{t("checkout.checkingProducts")}</p>}
        {catalogUnknown && (
          <div role="status" className="mt-3 rounded-md bg-[#FFF5E1] p-3 text-sm text-[#48320C]">
            <p>{copy.catalogUnknown}</p>
            <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={() => window.location.reload()}>{copy.retry}</button>
          </div>
        )}
        {unavailable && <p role="status" className="mt-3 text-sm text-red-800">{t("checkout.unavailableItems")}</p>}
        {!isLoading && !catalogUnknown && !unavailable && !pricesKnown && <p role="status" className="mt-3 text-sm text-red-800">{t("checkout.priceUnavailable")}</p>}
        {!readiness.ready && <p role="status" className="mt-3 text-sm text-red-800">{t("checkout.deliveryUnavailable")}</p>}
        {tooMany && <p role="status" className="mt-3 text-sm text-red-800">{copy.tooMany}</p>}
        {ready ? (
          <Button asChild className="mt-4 w-full bg-[#F5A623] !text-[#1A1C1E] hover:bg-[#DB930D]">
            <Link href={pathFor("checkout", lang)} onNavigate={onNavigate}>{t("common.goToCheckout")} <ArrowRight aria-hidden="true" /></Link>
          </Button>
        ) : quoteFallback ? (
          <Button asChild className="mt-4 w-full bg-[#F5A623] !text-[#1A1C1E] hover:bg-[#DB930D]">
            <Link href={quoteHref} onNavigate={onNavigate}>{t("common.requestQuote")} <ArrowRight aria-hidden="true" /></Link>
          </Button>
        ) : (
          <Button disabled type="button" className="mt-4 w-full bg-[#F5A623] !text-[#1A1C1E]">{t("common.goToCheckout")}</Button>
        )}
        {compact && (
          <Button asChild variant="outline" className="mt-2 w-full">
            <Link href={pathFor("cart", lang)} onNavigate={onNavigate}>{t("common.viewCart")}</Link>
          </Button>
        )}
        {compact ? (
          <Button type="button" variant="ghost" onClick={onContinue} className="mt-1 w-full text-sm">{copy.stay}</Button>
        ) : (
          <Button asChild variant="ghost" className="mt-1 w-full text-sm">
            <Link href={pathFor("shop", lang)}>{t("common.continueShopping")}</Link>
          </Button>
        )}
      </aside>
    </div>
  );
}
