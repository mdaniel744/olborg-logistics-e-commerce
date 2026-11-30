"use client";

import { useCallback } from "react";
import { CATEGORY_LANDINGS, pathFor } from "./routes.js";

const STORAGE_KEY = "olborg-results-scroll-v1";
const HISTORY_KEY = "olborgResultsEntry";

function safeResultsHref(href, lang) {
  if (typeof href !== "string" || !href.startsWith("/") || href.startsWith("//")) return null;

  const base = "https://local.olborg.invalid";
  try {
    const url = new URL(href, base);
    const allowed = [pathFor("shop", lang), ...CATEGORY_LANDINGS.map((category) => category[lang])];
    if (url.origin !== base || !allowed.includes(url.pathname)) return null;
    const params = url.searchParams.toString();
    return `${url.pathname}${params ? `?${params}` : ""}`;
  } catch {
    return null;
  }
}

function currentResultsHref() {
  const { pathname, searchParams } = new URL(window.location.href);
  const params = searchParams.toString();
  return `${pathname}${params ? `?${params}` : ""}`;
}

function readScroll() {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY));
    return Number.isFinite(value?.position) ? value : null;
  } catch {
    return null;
  }
}

function setScroll(value) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Next and the browser still provide normal history restoration.
  }
}

export function rememberResultsScroll() {
  const entry = Date.now().toString();
  try {
    window.history.replaceState({ ...window.history.state, [HISTORY_KEY]: entry }, "");
  } catch {
    // The explicit product-to-results link still uses session storage when present.
  }
  setScroll({ href: currentResultsHref(), entry, position: window.scrollY, explicitReturn: false });
}

function pendingResultsScroll() {
  const saved = readScroll();
  if (!saved || saved.href !== currentResultsHref()) return null;
  return saved.explicitReturn || window.history.state?.[HISTORY_KEY] === saved.entry ? saved : null;
}

export function hasStoredResultsScroll() {
  return pendingResultsScroll() !== null;
}

export function restoreResultsScroll() {
  const saved = pendingResultsScroll();
  if (!saved) return;
  window.scrollTo({ top: saved.position, left: 0, behavior: "instant" });
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be disabled by the browser.
  }
}

export function useBrowseReturn(href, lang) {
  const returnHref = safeResultsHref(href, lang) || pathFor("shop", lang);
  const returnToResults = useCallback(() => {
    const saved = readScroll();
    if (saved?.href === returnHref) setScroll({ ...saved, explicitReturn: true });
  }, [returnHref]);
  return { returnHref, returnToResults };
}
