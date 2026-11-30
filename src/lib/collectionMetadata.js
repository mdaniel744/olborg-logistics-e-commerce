import { FILTER_PARAMS, PAGE_SIZE, filterCatalog } from "./catalogResults.js";

function hasValue(value) {
  return (Array.isArray(value) ? value : [value]).some((entry) => Boolean(entry?.trim()));
}

export function collectionMetadataState(params = {}, paths, lang, products) {
  const faceted = ["q", ...Object.values(FILTER_PARAMS)].some((key) => hasValue(params[key]));
  const customSort = hasValue(params.sort) && params.sort !== "recommended";
  const indexable = !faceted && !customSort;
  const page = typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1;
  const languages = Object.fromEntries(["pl", "de"].map((locale) => [
    locale, indexable && page > 1 ? `${paths[locale]}?page=${page}` : paths[locale],
  ]));
  const pageBeyondResults = Boolean(indexable && page > 1 && products?.length &&
    page > Math.max(1, Math.ceil(filterCatalog(products, paths.filter || {}).length / PAGE_SIZE)));
  return {
    canonical: languages[lang],
    languages: indexable ? languages : undefined,
    indexable,
    pageBeyondResults,
  };
}
