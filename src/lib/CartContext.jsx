"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { applyCartPriceUpdates, cartItemKey, normalizeStoredCart } from "./cartItems";

const CartContext = createContext(null);
const STORAGE_KEY = "olborg_cart_v1";

export function CartProvider({ children }) {
  const [{ items, lastAdded }, setCart] = useState({ items: [], lastAdded: null });
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setOpen] = useState(false);
  const drawerOpener = useRef(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      setCart({ items: normalizeStoredCart(stored), lastAdded: null });
    } catch {
      // An inaccessible cart can still be used for the rest of this visit.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Browsers can deny storage. The current cart must still work in memory.
    }
  }, [items, hydrated]);

  const setDrawerOpen = useCallback((open) => {
    if (open) drawerOpener.current = document.activeElement;
    else setCart((current) => current.lastAdded ? { ...current, lastAdded: null } : current);
    setOpen(open);
  }, []);

  const restoreCartFocus = useCallback((event) => {
    const target = drawerOpener.current;
    if (!target?.isConnected || typeof target.focus !== "function") return;
    event.preventDefault();
    target.focus({ preventScroll: true });
  }, []);

  const addItem = useCallback((item) => {
    const key = cartItemKey(item);
    if (!key) return;
    const requested = Number.isInteger(item.quantity) ? Math.min(100, Math.max(1, item.quantity)) : 1;
    setCart((current) => {
      const existing = current.items.find((entry) => cartItemKey(entry) === key);
      const added = Math.min(100 - (existing?.quantity || 0), requested);
      const lastAdded = { item, added, requested };
      if (!added) return { ...current, lastAdded };

      const updated = { ...item, quantity: (existing?.quantity || 0) + added };
      if (existing) {
        return { items: current.items.map((entry) => cartItemKey(entry) === key ? { ...entry, ...updated } : entry), lastAdded };
      }
      return { items: [...current.items, updated], lastAdded };
    });
    setDrawerOpen(true);
  }, [setDrawerOpen]);

  const updateQuantity = useCallback((key, quantity) => {
    setCart((current) => ({
      ...current,
      items: quantity <= 0
        ? current.items.filter((item) => cartItemKey(item) !== key)
        : current.items.map((item) => cartItemKey(item) === key ? { ...item, quantity: Math.min(100, quantity) } : item),
    }));
  }, []);

  const removeItem = useCallback((key) => {
    setCart((current) => ({
      items: current.items.filter((item) => cartItemKey(item) !== key),
      lastAdded: cartItemKey(current.lastAdded?.item) === key ? null : current.lastAdded,
    }));
  }, []);

  const clearCart = useCallback(() => setCart({ items: [], lastAdded: null }), []);

  const applyPriceUpdates = useCallback((updates, market) => {
    setCart((current) => ({ ...current, items: applyCartPriceUpdates(current.items, updates, market) }));
  }, []);

  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, hydrated, addItem, updateQuantity, removeItem, clearCart, applyPriceUpdates, count, lastAdded, drawerOpen, setDrawerOpen, restoreCartFocus }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
