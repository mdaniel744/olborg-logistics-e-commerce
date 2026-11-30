"use client";

import { Search } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { catalogPath } from "@/lib/routes";

export default function CatalogSearchForm({
  defaultValue = "",
  onSearch,
  id = "catalog-search",
  className = "",
}) {
  const { lang } = useLang();
  const german = lang === "de";
  const label = german ? "Container im Katalog suchen" : "Szukaj kontenerów w katalogu";

  return (
    <form
      role="search"
      aria-label={label}
      action={catalogPath(lang)}
      method="get"
      onSubmit={onSearch ? (event) => {
        event.preventDefault();
        onSearch(new FormData(event.currentTarget).get("q").trim());
      } : undefined}
      className={`flex min-w-0 overflow-hidden rounded-lg border border-[#9EA3A8] bg-white text-[#1A1C1E] shadow-sm focus-within:ring-2 focus-within:ring-[#ECA01D] ${className}`}
    >
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className="flex min-w-0 flex-1 items-center gap-2 pl-3 sm:gap-3 sm:pl-4">
        <Search className="h-5 w-5 shrink-0 text-[#565C63]" aria-hidden="true" />
        <input
          id={id}
          name="q"
          type="search"
          defaultValue={defaultValue}
          maxLength={120}
          autoComplete="off"
          placeholder={german ? "z. B. 20 Fuß High Cube" : "np. 20 stóp High Cube"}
          className="min-h-[54px] min-w-0 w-full scroll-mt-28 bg-transparent pr-2 text-base outline-none placeholder:text-[#5B6269]"
        />
      </div>
      <button type="submit" className="shrink-0 bg-[#F5A623] px-3 text-sm font-bold hover:bg-[#E39A17] focus-visible:outline focus-visible:-outline-offset-4 focus-visible:outline-[#1A1C1E] sm:px-6">
        {german ? "Suchen" : "Szukaj"}
      </button>
    </form>
  );
}
