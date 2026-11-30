"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hasStoredResultsScroll } from "@/lib/browseReturn";

const getHashId = (hash) => {
  const rawId = hash.slice(1);

  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
};

export default function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      if (hasStoredResultsScroll()) return;
      const id = getHashId(hash);
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return () => window.clearTimeout(timer);
    }
  }, [pathname]);

  return null;
}
