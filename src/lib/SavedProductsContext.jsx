"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Check, Info } from "lucide-react";
import { useLang } from "@/lib/i18n";

const STORAGE_KEY = "olborg_saved_products_v1";
const SavedProductsContext = createContext(null);
const cleanText = (value) => (typeof value === "string" ? value.slice(0, 300) : "");

function normalizeRecord(product) {
  const id = cleanText(product?.id).trim();
  if (!id) return null;

  return {
    id,
    name_pl: cleanText(product.name_pl),
    name_de: cleanText(product.name_de),
    size: cleanText(product.size),
    container_type: cleanText(product.container_type),
    condition: cleanText(product.condition),
    color_label_pl: cleanText(product.color_label_pl),
    color_label_de: cleanText(product.color_label_de),
  };
}

function readRecords(value) {
  try {
    const parsed = JSON.parse(value);
    const entries = new Map();
    if (Array.isArray(parsed)) {
      for (const value of parsed) {
        const record = normalizeRecord(value);
        if (record && !entries.has(record.id)) entries.set(record.id, record);
      }
    }
    return [...entries.values()];
  } catch {
    return [];
  }
}

const messages = {
  pl: {
    added: "Zapisano na liście.",
    removed: "Usunięto z listy.",
    temporary: "Przeglądarka nie pozwala zapisać listy na później.",
  },
  de: {
    added: "Auf der Merkliste gespeichert.",
    removed: "Von der Merkliste entfernt.",
    temporary: "Der Browser konnte die Merkliste nicht dauerhaft speichern.",
  },
};

export function SavedProductsProvider({ children }) {
  const { lang } = useLang();
  const [entries, setEntries] = useState([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState(null);
  const entriesRef = useRef(entries);
  const noticeTimeout = useRef(null);

  useEffect(() => {
    const replaceEntries = (value) => {
      const next = readRecords(value);
      entriesRef.current = next;
      setEntries(next);
    };
    try {
      replaceEntries(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      // Keep the current list usable in memory when storage is unavailable.
    }
    setReady(true);
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) replaceEntries(event.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.clearTimeout(noticeTimeout.current);
    };
  }, []);

  function toggle(product) {
    const record = normalizeRecord(product);
    if (!ready || !record) return;
    const current = entriesRef.current;
    const saved = current.some((entry) => entry.id === record.id);
    const next = saved ? current.filter((entry) => entry.id !== record.id) : [record, ...current];
    entriesRef.current = next;
    setEntries(next);
    let temporary = false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      temporary = true;
    }
    setNotice({ key: saved ? "removed" : "added", record, temporary });
    window.clearTimeout(noticeTimeout.current);
    noticeTimeout.current = window.setTimeout(() => setNotice(null), 4500);
  }

  const copy = messages[lang];
  return (
    <SavedProductsContext.Provider value={{ entries, count: entries.length, ready, toggle }}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-5 z-40 flex justify-center sm:justify-end" role="status" aria-atomic="true">
        {notice && (
          <div className="flex max-w-sm items-start gap-3 rounded-lg bg-[#1A1C1E] px-4 py-3 text-sm leading-5 text-white shadow-lg">
            {notice.temporary ? <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" /> : <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" />}
            <div>
              {copy[notice.key]}
              {notice.record[`name_${lang}`] && <span className="block text-white/80">{notice.record[`name_${lang}`]}</span>}
              {notice.temporary && <span className="mt-1 block text-white/80">{copy.temporary}</span>}
            </div>
          </div>
        )}
      </div>
    </SavedProductsContext.Provider>
  );
}

export function useSavedProducts() {
  return useContext(SavedProductsContext);
}
