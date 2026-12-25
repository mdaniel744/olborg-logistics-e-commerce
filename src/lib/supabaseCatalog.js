import { isSupabaseConfigured, supabase, STORE_ID } from "@/lib/supabaseClient";
import { fetchMarketPrices } from "@/lib/marketPricing";
import { PRODUCTS as DEMO_PRODUCTS } from "@/data/catalog";
import { listingSize } from "@/lib/catalogDimensions";

// Each products row is its own independently-crawlable page (Google Merchant requires a
// unique landing page per listing) — siblings sharing family_id are condition variants,
// not sub-rows of one page. attributes->>'Stan' ("Nowy"/"Używany") is the picker's source
// of truth; the `condition` column stays English for Merchant/schema.org output only.
const STAN_TO_CONDITION = { Nowy: "new", Używany: "used" };
const CONDITION_SUFFIX = /\s*[–-]\s*(Nowy|Używany|Neu|Gebraucht)\s*$/i;

const COLOR_REFERENCES = [
  { key: "ral_1007", ral: "RAL 1007", hex: "#E18A00", label_pl: "Żółty narcyzowy", label_de: "Narzissengelb" },
  { key: "ral_2004", ral: "RAL 2004", hex: "#E25303", label_pl: "Pomarańczowy czysty", label_de: "Reinorange" },
  { key: "ral_3009", ral: "RAL 3009", hex: "#6F352B", label_pl: "Czerwony tlenkowy", label_de: "Oxidrot" },
  { key: "ral_5010", ral: "RAL 5010", hex: "#0E4C86", label_pl: "Niebieski gencjanowy", label_de: "Enzianblau" },
  { key: "ral_5013", ral: "RAL 5013", hex: "#1E2D44", label_pl: "Niebieski kobaltowy", label_de: "Kobaltblau" },
  { key: "ral_6005", ral: "RAL 6005", hex: "#47744C", label_pl: "Zielony mchowy", label_de: "Moosgrün" },
  { key: "ral_7016", ral: "RAL 7016", hex: "#383E42", label_pl: "Szary antracytowy", label_de: "Anthrazitgrau" },
  { key: "ral_7035", ral: "RAL 7035", hex: "#CBD0D2", label_pl: "Jasnoszary", label_de: "Lichtgrau" },
  { key: "ral_8004", ral: "RAL 8004", hex: "#8D4931", label_pl: "Brąz miedziany", label_de: "Kupferbraun" },
  { key: "ral_9002", ral: "RAL 9002", hex: "#D7D5CB", label_pl: "Białoszary", label_de: "Grauweiß" },
  { key: "ral_9005", ral: "RAL 9005", hex: "#0A0A0D", label_pl: "Czarny głęboki", label_de: "Tiefschwarz" },
  { key: "ral_9010", ral: "RAL 9010", hex: "#F1ECE1", label_pl: "Biały czysty", label_de: "Reinweiß" },
];

const COLOR_KEYWORDS = [
  { pattern: /blue|blau|niebiesk/i, hex: "#0E4C86" },
  { pattern: /red|rot|czerwon/i, hex: "#8B3A32" },
  { pattern: /green|grün|zielon/i, hex: "#47744C" },
  { pattern: /grey|gray|grau|szar/i, hex: "#6B7075" },
  { pattern: /white|weiß|weiss|biał/i, hex: "#F1ECE1" },
  { pattern: /black|schwarz|czarn/i, hex: "#0A0A0D" },
  { pattern: /orange|pomarańcz/i, hex: "#E25303" },
  { pattern: /yellow|gelb|żół/i, hex: "#E1A100" },
  { pattern: /brown|braun|brąz/i, hex: "#8D4931" },
];

function attributeValue(attributes, keys) {
  if (!attributes || typeof attributes !== "object" || Array.isArray(attributes)) return null;
  const wanted = new Set(keys.map((key) => key.toLowerCase()));
  const match = Object.entries(attributes).find(([key]) => wanted.has(key.toLowerCase()));
  return match?.[1] ?? null;
}

function parseTranslatedAttributes(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

const NON_TECHNICAL_ATTRIBUTES = new Set([
  "stan",
  "condition",
  "zustand",
  "kolor",
  "ral kolor",
  "farbe",
  "ral farbe",
  "color",
  "colour",
]);

const TECHNICAL_ATTRIBUTE_LABELS = {
  rozmiar: { pl: "Rozmiar", de: "Größe" },
  size: { pl: "Rozmiar", de: "Größe" },
  typ: { pl: "Typ", de: "Typ" },
  type: { pl: "Typ", de: "Typ" },
  "dlugosc zewnetrzna": { pl: "Długość zewnętrzna", de: "Außenlänge" },
  "szerokosc zewnetrzna": { pl: "Szerokość zewnętrzna", de: "Außenbreite" },
  "wysokosc zewnetrzna": { pl: "Wysokość zewnętrzna", de: "Außenhöhe" },
  "wymiary zewnetrzne": { pl: "Wymiary zewnętrzne", de: "Außenmaße" },
  "wymiary wewnetrzne": { pl: "Wymiary wewnętrzne", de: "Innenmaße" },
  "szerokosc otworu drzwiowego": { pl: "Szerokość otworu drzwiowego", de: "Türöffnungsbreite" },
  "wysokosc otworu drzwiowego": { pl: "Wysokość otworu drzwiowego", de: "Türöffnungshöhe" },
  pojemnosc: { pl: "Pojemność", de: "Volumen" },
  objetosc: { pl: "Objętość", de: "Volumen" },
  "masa wlasna": { pl: "Masa własna", de: "Leergewicht" },
  ladownosc: { pl: "Ładowność", de: "Nutzlast" },
  "maksymalna masa calkowita": { pl: "Maksymalna masa całkowita", de: "Zulässiges Gesamtgewicht" },
  podloga: { pl: "Podłoga", de: "Boden" },
  material: { pl: "Materiał", de: "Material" },
  floor: { pl: "Podłoga", de: "Boden" },
  weight: { pl: "Masa własna", de: "Leergewicht" },
  eigengewicht: { pl: "Masa własna", de: "Leergewicht" },
  "insgesamt (leergewicht)": { pl: "Masa własna", de: "Leergewicht" },
  payload: { pl: "Ładowność", de: "Nutzlast" },
  "outer width": { pl: "Szerokość zewnętrzna", de: "Außenbreite" },
  "outer length": { pl: "Długość zewnętrzna", de: "Außenlänge" },
  "outer height": { pl: "Wysokość zewnętrzna", de: "Außenhöhe" },
  "container type": { pl: "Rodzaj kontenera", de: "Containertyp" },
};

const TECHNICAL_VALUES = {
  marinesperrholz: { pl: "Sklejka morska", de: "Marinesperrholz" },
  "corten-stahl": { pl: "Stal Corten", de: "Cortenstahl" },
  doppeltur: { pl: "Drzwi dwuskrzydłowe", de: "Doppeltür" },
};

function normalizedAttributeKey(value) {
  return String(value || "")
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

function displayAttributeValue(value) {
  if (value == null) return "";
  if (Array.isArray(value)) return value.map(displayAttributeValue).filter(Boolean).join(", ");
  if (["string", "number", "boolean"].includes(typeof value)) return String(value).trim();
  if (typeof value === "object") {
    const primary = value.value ?? value.name ?? value.label ?? value.text;
    if (primary == null) return "";
    return [displayAttributeValue(primary), displayAttributeValue(value.unit)].filter(Boolean).join(" ");
  }
  return "";
}

function technicalSpecifications(attributes, translatedAttributes) {
  if (!attributes || typeof attributes !== "object" || Array.isArray(attributes)) return [];
  const translated = parseTranslatedAttributes(translatedAttributes);
  const translatedEntries = translated && typeof translated === "object" && !Array.isArray(translated)
    ? Object.entries(translated)
    : [];

  return Object.entries(attributes).flatMap(([sourceLabel, sourceValue]) => {
    const normalizedLabel = normalizedAttributeKey(sourceLabel);
    let value = displayAttributeValue(sourceValue);
    if (!value || NON_TECHNICAL_ATTRIBUTES.has(normalizedLabel)) return [];

    const knownLabel = TECHNICAL_ATTRIBUTE_LABELS[normalizedLabel];
    // The importer uses both comma and dot thousands separators for container masses.
    if (knownLabel?.pl === "Masa własna" || knownLabel?.pl === "Ładowność") {
      value = value.replace(/^([~≈]?\s*\d{1,2})[.,](\d{3})\s*kg$/i, "$1 $2 kg");
    }
    if (normalizedLabel === "container type" && /\bHC\b/i.test(attributes.Size) && value === "Standard") {
      value = "High Cube";
    }
    const translatedEntry = translatedEntries.find(([label]) => {
      const translatedKey = normalizedAttributeKey(label);
      return translatedKey === normalizedLabel || translatedKey === normalizedAttributeKey(knownLabel?.de);
    });
    const translatedValue = displayAttributeValue(translatedEntry?.[1]);
    const localized = TECHNICAL_VALUES[normalizedAttributeKey(value)];

    return [{
      label_pl: knownLabel?.pl || sourceLabel,
      label_de: knownLabel?.de || (translatedEntry?.[0] !== sourceLabel ? translatedEntry?.[0] : sourceLabel),
      value,
      value_pl: localized?.pl || value,
      value_de: translatedValue || localized?.de || value,
    }];
  });
}

function scalarColorValue(value) {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  if (typeof value === "object") {
    return String(value.value || value.name || value.label || value.ral || "").trim();
  }
  return "";
}

function normalizeHex(value) {
  const match = String(value || "").match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);
  if (!match) return null;
  const raw = match[1];
  return `#${raw.length === 3 ? raw.split("").map((part) => part + part).join("") : raw}`.toUpperCase();
}

function textColor(hex) {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 170 ? "#1A1C1E" : "#FFFFFF";
}

function colorKey(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function normalizeColor(attributes, translatedAttributes) {
  const keys = ["Kolor", "RAL Kolor", "Farbe", "RAL Farbe", "Color", "Colour"];
  const raw = attributeValue(attributes, keys);
  const translatedRaw = attributeValue(parseTranslatedAttributes(translatedAttributes), keys);
  const rawLabel = scalarColorValue(raw);
  if (!rawLabel) return {};

  const translatedLabel = scalarColorValue(translatedRaw);
  const ralMatch = rawLabel.match(/RAL\s*([0-9]{4})/i);
  const reference = ralMatch
    ? COLOR_REFERENCES.find((entry) => entry.ral.endsWith(ralMatch[1]))
    : null;
  const explicitHex = normalizeHex(
    typeof raw === "object" ? raw.hex || raw.color || raw.swatch : rawLabel
  );
  const keywordHex = COLOR_KEYWORDS.find((entry) => entry.pattern.test(rawLabel))?.hex;
  const hex = explicitHex || reference?.hex || keywordHex || "#6B7075";
  const ral = reference?.ral || (ralMatch ? `RAL ${ralMatch[1]}` : "");

  return {
    color: reference?.key || colorKey(rawLabel),
    color_hex: hex,
    color_text: textColor(hex),
    color_ral: ral,
    color_label_pl: reference?.label_pl || rawLabel,
    color_label_de: reference?.label_de || translatedLabel || rawLabel,
  };
}

const DEMO_NEW_COLORS = {
  "container-10-standard": "RAL 7016",
  "container-20-standard": "RAL 5010",
  "container-40-standard": "RAL 7035",
  "container-40-high-cube": "RAL 6005",
  "container-20-open-side": "RAL 5010",
};

function demoProductRows() {
  return DEMO_PRODUCTS.flatMap((product) =>
    (product.variants || [])
      .filter((variant) => variant.active !== false)
      .map((variant, index) => {
        const isUsed = variant.condition === "used";
        const conditionPl = isUsed ? "Używany" : "Nowy";
        const conditionDe = isUsed ? "Gebraucht" : "Neu";
        const color = normalizeColor(
          { Kolor: isUsed ? "RAL 3009" : DEMO_NEW_COLORS[product.id] || "RAL 5010" },
          null
        );

        return {
          id: `demo-${variant.sku.toLowerCase()}`,
          family_id: product.id,
          sku: variant.sku,
          condition: variant.condition,
          slug_pl: isUsed ? `${product.slug_pl}-uzywany` : product.slug_pl,
          slug_de: isUsed ? `${product.slug_de}-gebraucht` : product.slug_de,
          name_pl: `${product.name_pl} – ${conditionPl}`,
          name_de: `${product.name_de} – ${conditionDe}`,
          short_description_pl: product.short_description_pl,
          short_description_de: product.short_description_de,
          description_pl: product.description_pl,
          description_de: product.description_de,
          price_pln_net: variant.price_pln_net,
          price_eur_net: variant.price_eur_net,
          availability: variant.availability,
          active: true,
          status: "active",
          merchant_eligible: false,
          featured: product.featured,
          featured_image: variant.image || product.featured_image,
          gallery: product.gallery || [],
          specs: product.specs || [],
          attributes: {},
          attributes_de: {},
          sort_order: (product.sort_order || 0) + index,
          created_date: null,
          size: product.size,
          container_type: product.container_type,
          is_demo: true,
          ...color,
        };
      })
  );
}

// Typ values are brand terminology used verbatim in PL/DE copy ("... High Cube", "... Open
// Side"), so normalize generically (lowercase, spaces -> underscores) rather than mapping a
// fixed list — matches the app's existing standard/high_cube/open_side enum without needing
// Ecom King to confirm exact casing for every value up front.
function normalizeTyp(value) {
  if (!value) return undefined;
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

async function fetchTranslations(productIds) {
  if (!isSupabaseConfigured || !supabase || productIds.length === 0) return [];
  const { data, error } = await supabase
    .from("translations")
    .select("entity_id,field_name,value")
    .eq("store_id", STORE_ID)
    .eq("entity_type", "product")
    .eq("locale", "de")
    .in("entity_id", productIds);
  if (error) {
    console.error("Failed to load product translations", error);
    return [];
  }
  return data;
}

// Ecom King sends regular and promotional prices separately. Both the storefront
// and the order route consume the same net amount before applying customer VAT.
function effectiveNet(regular, sale) {
  return Number.isFinite(sale) && sale > 0 && sale < regular ? sale : regular;
}

function applyMarketPrice(product, market, price) {
  const currency = market === "PL" ? "PLN" : "EUR";
  if (price?.currency !== currency || !Number.isFinite(price.net)) return;
  const net = effectiveNet(price.net, price.saleNet);
  const gross = net < price.net ? price.saleGross : price.gross;
  product[market === "PL" ? "price_pln_net" : "price_eur_net"] = net;
  if (Number.isFinite(gross) && gross > 0 && Number.isFinite(price.rate)) {
    product.market_quotes ??= {};
    product.market_quotes[market] = { net, gross, rate: price.rate };
  }
}

function normalize(row, translationsByEntity) {
  const de = translationsByEntity.get(row.id) || {};
  const translatedAttributes = parseTranslatedAttributes(de.attributes) || {};
  const condition = row.condition || STAN_TO_CONDITION[row.attributes?.Stan] || null;
  const color = normalizeColor(row.attributes, de.attributes);
  const dimensions = listingSize(row.attributes?.Rozmiar || row.attributes?.Size, [row.name, de.name]);
  const sourceNet = effectiveNet(row.price, row.sale_price);
  // Keep this listing on the quote path until the actual dimensions agree.
  const availability =
    row.stock_quantity > 0 && !dimensions.size_needs_verification ? "in_stock" : row.status === "active" ? "on_request" : "out_of_stock";
  return {
    id: row.id,
    family_id: row.family_id || row.id,
    sku: row.sku,
    condition,
    slug_pl: row.slug,
    slug_de: de.slug || row.slug,
    name_pl: row.name,
    name_de: de.name || row.name,
    short_description_pl: row.short_description,
    short_description_de: de.short_description || row.short_description,
    description_pl: row.description,
    description_de: de.description || row.description,
    // Single price + currency per row by design (Ecom King: dual-currency deferred, not a
    // gap) — EUR-market visitors correctly fall through to "on request" rather than a
    // guessed conversion when a row is priced in PLN only.
    price_pln_net: row.currency === "PLN" ? sourceNet : null,
    price_eur_net: row.currency === "EUR" ? sourceNet : null,
    availability,
    active: row.status === "active",
    status: row.status,
    merchant_eligible: Boolean(row.google_product_category),
    google_product_category: row.google_product_category,
    // Seller identity is not the container manufacturer. Preserve only supplied identifiers.
    brand: displayAttributeValue(row.brand || attributeValue(row.attributes, ["brand", "Marka", "Marke"])),
    gtin: displayAttributeValue(row.gtin || attributeValue(row.attributes, ["GTIN", "EAN"])),
    mpn: displayAttributeValue(row.mpn || attributeValue(row.attributes, ["MPN"])),
    identifier_exists: row.identifier_exists,
    merchant_languages: {
      pl: Boolean(row.name && (row.short_description || row.description)),
      de: Boolean(de.name && de.description && (de.slug || row.slug) && (!row.short_description || de.short_description)),
    },
    featured: Boolean(row.is_featured),
    featured_image: row.images?.[0] || null,
    gallery: (row.images || []).slice(1),
    specs: technicalSpecifications(row.attributes, translatedAttributes),
    attributes: row.attributes || {},
    attributes_de: translatedAttributes,
    sort_order: row.display_order ?? 0,
    created_date: row.created_at,
    ...dimensions,
    container_type: normalizeTyp(row.attributes?.Typ),
    ...color,
  };
}

// Flat list — one entry per real, independently-routable product row.
export async function getProducts({ strict = false } = {}) {
  const demoFlag = process.env.NEXT_PUBLIC_USE_DEMO_PRODUCTS;
  const demoEnabled = demoFlag === "true" || (
    demoFlag !== "false" && process.env.NODE_ENV !== "production" && !isSupabaseConfigured
  );
  if (!isSupabaseConfigured || !supabase) return demoEnabled ? demoProductRows() : [];

  const { data: rows, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", STORE_ID)
    .eq("status", "active");

  if (error) {
    console.error("Failed to load products from Supabase", error);
    if (strict && !demoEnabled) throw new Error("The product catalogue is temporarily unavailable", { cause: error });
    return demoEnabled ? demoProductRows() : [];
  }
  if (!rows || rows.length === 0) return demoEnabled ? demoProductRows() : [];

  const translations = await fetchTranslations(rows.map((r) => r.id));
  const translationsByEntity = new Map();
  for (const t of translations) {
    if (!translationsByEntity.has(t.entity_id)) translationsByEntity.set(t.entity_id, {});
    translationsByEntity.get(t.entity_id)[t.field_name] = t.value;
  }

  const products = rows.map((row) => normalize(row, translationsByEntity));

  // Overlay live per-market net prices (VAT-aware, ECB-converted) so a row priced in only
  // one currency still gets a real price in the other market, instead of permanently
  // falling back to "on request". Fetched for both markets unconditionally since this list
  // feeds server routes (order validation, merchant feed) that don't have a single "current
  // locale" to key off. Failure here degrades to the static per-row price — never breaks
  // the page or blocks an order.
  const productIds = products.map((p) => p.id);
  const [plPrices, dePrices] = await Promise.all([
    fetchMarketPrices(STORE_ID, "pl", productIds),
    fetchMarketPrices(STORE_ID, "de", productIds),
  ]);
  for (const product of products) {
    applyMarketPrice(product, "PL", plPrices.get(product.id));
    applyMarketPrice(product, "DE", dePrices.get(product.id));
  }

  return products;
}

// Family-level cards for listing/grid pages (Shop, Home, ProductCard) — one card per
// family, "from X" price and condition badges derived across its sibling variants. The
// representative variant (preferring "new") supplies the card's shared display fields.
export function groupFamilies(products) {
  const families = new Map();
  for (const product of products) {
    const key = product.family_id;
    if (!families.has(key)) families.set(key, []);
    families.get(key).push(product);
  }

  return Array.from(families.values()).map((variants) => {
    const representative = variants.find((v) => v.condition === "new") || variants[0];
    return {
      id: representative.family_id,
      slug_pl: representative.slug_pl,
      slug_de: representative.slug_de,
      name_pl: representative.name_pl.replace(CONDITION_SUFFIX, "").trim(),
      name_de: representative.name_de.replace(CONDITION_SUFFIX, "").trim(),
      short_description_pl: representative.short_description_pl,
      short_description_de: representative.short_description_de,
      description_pl: representative.description_pl,
      description_de: representative.description_de,
      size: representative.size,
      container_type: representative.container_type,
      status: representative.status,
      featured: representative.featured,
      featured_image: representative.featured_image,
      gallery: representative.gallery,
      sort_order: representative.sort_order,
      created_date: representative.created_date,
      is_demo: representative.is_demo,
      variants,
    };
  });
}

export async function getProductFamilies() {
  return groupFamilies(await getProducts());
}
