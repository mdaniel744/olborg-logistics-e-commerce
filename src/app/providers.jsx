"use client";

import ScrollToTop from "@/components/ScrollToTop";
import { CartProvider } from "@/lib/CartContext";
import { LanguageProvider } from "@/lib/i18n";
import { SavedProductsProvider } from "@/lib/SavedProductsContext";

export default function Providers({ children }) {
  return (
    <LanguageProvider>
      <CartProvider>
        <SavedProductsProvider>
          <ScrollToTop />
          {children}
        </SavedProductsProvider>
      </CartProvider>
    </LanguageProvider>
  );
}
