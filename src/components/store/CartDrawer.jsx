"use client";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import CartContents, { EmptyCart } from "@/components/store/CartContents";
import { useCart } from "@/lib/CartContext";
import { useLang } from "@/lib/i18n";

export default function CartDrawer() {
  const { items, count, hydrated, drawerOpen, setDrawerOpen, restoreCartFocus } = useCart();
  const { lang, t } = useLang();
  const close = () => setDrawerOpen(false);

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent
        className="flex w-full flex-col gap-0 rounded-none bg-[#F8F9FA] p-0 sm:max-w-[31rem]"
        closeLabel={lang === "de" ? "Warenkorb schließen" : "Zamknij koszyk"}
        onCloseAutoFocus={restoreCartFocus}
      >
        <SheetHeader className="border-b border-[#D7DADF] bg-white px-4 py-4 pr-16 text-left sm:px-5">
          <SheetTitle className="font-heading text-xl font-bold tracking-tight">
            {t("cart.title")}{hydrated && count > 0 && <span className="ml-2 text-base tabular-nums text-[#5F656B]">({count})</span>}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {lang === "de" ? "Prüfen Sie Ihre gewählten Varianten und Mengen vor der Bestellung." : "Sprawdź wybrane wersje i ilości przed złożeniem zamówienia."}
          </SheetDescription>
        </SheetHeader>
        {!hydrated ? (
          <p role="status" className="p-5 text-[#5F656B]">{t("common.loading")}</p>
        ) : items.length ? (
          <CartContents compact onNavigate={close} onContinue={close} />
        ) : (
          <EmptyCart onBrowse={close} />
        )}
      </SheetContent>
    </Sheet>
  );
}
