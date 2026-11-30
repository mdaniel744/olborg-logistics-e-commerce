export const FILTER_OPTIONS = {
  size: ["10ft", "20ft", "40ft"],
  type: ["standard", "high_cube", "open_side"],
  condition: ["new", "used"],
  stock: ["in_stock"],
};

export const SORT_OPTIONS = ["recommended", "price_asc", "price_desc", "newest", "size"];
export const FILTER_PARAMS = { size: "size", type: "typ", condition: "condition", stock: "stock" };
export const PAGE_SIZE = 12;

export function catalogQuery(value) {
  return String(value || "").trim().slice(0, 120);
}

export function readCatalogSelection(params, preset = {}) {
  const filters = Object.fromEntries(Object.entries(FILTER_OPTIONS).map(([key, values]) => {
    const value = params.get(FILTER_PARAMS[key]);
    return [key, preset[key] || (values.includes(value) ? value : null)];
  }));
  const sort = params.get("sort");
  const pageParam = params.get("page");
  const page = /^\d{1,6}$/.test(pageParam ?? "") ? Number(pageParam) : 1;
  return {
    filters,
    query: catalogQuery(params.get("q")),
    sort: SORT_OPTIONS.includes(sort) ? sort : "recommended",
    page: Math.max(1, page),
  };
}

function searchText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ł", "l")
    .replaceAll("ß", "ss")
    .replace(/\b(\d+)\s*(?:ft|fus(?:s)?|stop(?:a|y)?|foot|feet)\b/g, "$1 ft")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function sizeKey(value) {
  const size = searchText(value).match(/^(10|20|40)(?:\s*ft)?$/)?.[1];
  return size ? `${size}ft` : value;
}

const CONDITION_WORDS = { new: "nowy nowe neu neuer neue one trip", used: "uzywany uzywane gebraucht used" };
const TYPE_WORDS = { standard: "dry van standard", high_cube: "high cube hc", open_side: "open side seitenoffnung otwierany bok" };

function matchesSearch(product, variant, tokens) {
  if (!tokens.length) return true;
  const text = [variant.name_pl || product.name_pl, variant.name_de || product.name_de, product.size, product.container_type,
    TYPE_WORDS[product.container_type], CONDITION_WORDS[variant.condition],
    variant.sku, variant.color_ral, variant.color_label_pl, variant.color_label_de, variant.color,
  ].map(searchText).join(" ").split(" ");
  return tokens.every((token) => text.some((word) => word === token || (token.length >= 3 && !/^\d+$/.test(token) && word.startsWith(token))));
}

export function filterCatalog(products, filters, query = "") {
  const tokens = searchText(query).split(" ").filter(Boolean);
  if (query && !tokens.length) return [];
  return products.flatMap((product) => {
    const allVariants = product.variants || [];
    const variants = allVariants.filter((variant) => (
      variant.active !== false &&
      (!filters.size || (!variant.size_needs_verification && sizeKey(variant.size || product.size) === filters.size)) &&
      (!filters.type || (variant.container_type || product.container_type) === filters.type) &&
      (!filters.condition || variant.condition === filters.condition) &&
      (!filters.stock || variant.availability === filters.stock) &&
      matchesSearch(product, variant, tokens)
    ));
    if (!variants.length) return [];
    if (variants.length === allVariants.length) return [product];
    const representative = variants.find((variant) => variant.condition === "new" && variant.availability === "in_stock")
      || variants.find((variant) => variant.availability === "in_stock") || variants[0];
    return [{
      ...product,
      slug_pl: representative.slug_pl,
      slug_de: representative.slug_de,
      featured_image: representative.featured_image,
      gallery: representative.gallery,
      variants,
    }];
  });
}

export function preferredCatalogVariants(variants) {
  const active = (variants || []).filter((variant) => variant.active !== false);
  const inStock = active.filter((variant) => variant.availability === "in_stock");
  if (inStock.length) return inStock;
  const onRequest = active.filter((variant) => variant.availability === "on_request");
  return onRequest.length ? onRequest : active;
}

export function sortCatalog(products, sort, grossFor) {
  const minimum = (product) => {
    const prices = preferredCatalogVariants(product.variants).map(grossFor).filter(Number.isFinite);
    return prices.length ? Math.min(...prices) : null;
  };
  if (sort === "price_asc" || sort === "price_desc") {
    return products.map((product) => ({ product, price: minimum(product) })).sort((a, b) => {
      if (a.price === null) return b.price === null ? 0 : 1;
      if (b.price === null) return -1;
      return sort === "price_asc" ? a.price - b.price : b.price - a.price;
    }).map(({ product }) => product);
  }
  if (sort === "newest") {
    const creationTime = (product) => Date.parse(product.created_date) || 0;
    return [...products].sort((a, b) => creationTime(b) - creationTime(a));
  }
  if (sort === "size") {
    const sizeNumber = (product) => Number.parseInt(product.size, 10) || Number.MAX_SAFE_INTEGER;
    return [...products].sort((a, b) => sizeNumber(a) - sizeNumber(b));
  }
  return [...products].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
}
