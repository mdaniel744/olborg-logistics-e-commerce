// Bilingual route map. Polish = root URLs, German = /de/ prefix.
export const R = {
  home: { pl: "/", de: "/de" },
  shop: { pl: "/kontenery", de: "/de/container" },
  delivery: { pl: "/dostawa", de: "/de/lieferung" },
  guides: { pl: "/poradnik", de: "/de/ratgeber" },
  about: { pl: "/o-nas", de: "/de/ueber-uns" },
  faq: { pl: "/faq", de: "/de/faq" },
  contact: { pl: "/kontakt", de: "/de/kontakt" },
  saved: { pl: "/zapisane", de: "/de/merkliste" },
  cart: { pl: "/koszyk", de: "/de/warenkorb" },
  checkout: { pl: "/zamowienie", de: "/de/kasse" },
  confirmation: { pl: "/potwierdzenie", de: "/de/bestellbestaetigung" },
  quote: { pl: "/wycena", de: "/de/angebot" },
  imprint: { pl: "/dane-prawne", de: "/de/impressum" },
  terms: { pl: "/regulamin", de: "/de/agb" },
  shippingPolicy: { pl: "/dostawa#versand-und-lieferung", de: "/de/lieferung#versand-und-lieferung" },
  returns: { pl: "/zwroty", de: "/de/rueckgabe" },
  withdrawal: { pl: "/odstapienie-od-umowy", de: "/de/widerruf" },
  complaints: { pl: "/zwroty#reklamationen", de: "/de/rueckgabe#reklamationen" },
  privacy: { pl: "/polityka-prywatnosci", de: "/de/datenschutz" },
  cookies: { pl: "/polityka-cookies", de: "/de/cookie-richtlinie" },
};

// Keep products in a translated URL namespace so catalogue slugs can never
// collide with content pages and future languages can define their own label.
export const PRODUCT_ROUTE_SEGMENTS = { pl: "produkt", de: "produkt" };

export function productRouteSegment(lang) {
  return PRODUCT_ROUTE_SEGMENTS[lang] || PRODUCT_ROUTE_SEGMENTS.pl;
}

export function productPath(product, lang) {
  const slug = lang === "de" ? product?.slug_de : product?.slug_pl;
  if (!slug) return pathFor("shop", lang);
  return `${lang === "de" ? "/de" : ""}/${productRouteSegment(lang)}/${slug}`;
}

export function productLanguagePaths(product) {
  return Object.fromEntries(["pl", "de"]
    .filter((lang) => product[`slug_${lang}`] && product.merchant_languages?.[lang] !== false)
    .map((lang) => [lang, productPath(product, lang)]));
}

export function productSlugFromPathname(pathname, lang) {
  const segments = pathname.split("/").filter(Boolean);
  const productSegmentIndex = lang === "de" ? 1 : 0;
  return segments[productSegmentIndex] === productRouteSegment(lang)
    ? segments[productSegmentIndex + 1] || null
    : null;
}

// SEO category landing pages → shop filters
export const CATEGORY_LANDINGS = [
  { key: "size10", pl: "/kontenery-10-stop", de: "/de/10-fuss-container", filter: { size: "10ft" } },
  { key: "size20", pl: "/kontenery-20-stop", de: "/de/20-fuss-container", filter: { size: "20ft" } },
  { key: "size40", pl: "/kontenery-40-stop", de: "/de/40-fuss-container", filter: { size: "40ft" } },
  { key: "standard", pl: "/kontenery-standard", de: "/de/standard-container", filter: { type: "standard" } },
  { key: "highCube", pl: "/kontenery-high-cube", de: "/de/high-cube-container", filter: { type: "high_cube" } },
  { key: "openSide", pl: "/kontenery-open-side", de: "/de/open-side-container", filter: { type: "open_side" } },
  { key: "used", pl: "/kontenery-uzywane", de: "/de/gebrauchte-container", filter: { condition: "used" } },
  { key: "new", pl: "/nowe-kontenery", de: "/de/neue-container", filter: { condition: "new" } },
];

export function pathFor(key, lang) {
  return R[key] ? R[key][lang] : lang === "de" ? "/de" : "/";
}

export function catalogPath(lang, { q, size, type, condition, stock, sort, page } = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ q, size, typ: type, condition, stock, sort, page })) {
    if (value) query.set(key, value);
  }
  return query.size ? `${pathFor("shop", lang)}?${query}` : pathFor("shop", lang);
}

// Static alternate-language path for the current pathname (dynamic pages set their own)
export function getStaticAltPath(pathname, targetLang) {
  const all = [...Object.values(R), ...CATEGORY_LANDINGS];
  for (const entry of all) {
    if (entry.pl === pathname || entry.de === pathname) return entry[targetLang];
  }
  return null;
}
