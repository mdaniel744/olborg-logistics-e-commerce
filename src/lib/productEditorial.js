import { offerCopy } from "./offerCopy.js";
import { pathFor } from "./routes.js";

const types = {
  standard: ["Standard", "Standard"],
  high_cube: ["High Cube", "High Cube"],
  open_side: ["Open Side", "Open Side"],
};

const guideSlugs = {
  size: ["wymiary-kontenerow", "container-masse"],
  height: ["standard-czy-high-cube", "standard-oder-high-cube"],
  condition: ["nowy-czy-uzywany", "neu-oder-gebraucht"],
  openSide: ["kontener-open-side", "open-side-container"],
  site: ["przygotowanie-miejsca", "stellplatz-vorbereiten"],
  weight: ["waga-i-ladownosc-kontenera", "seecontainer-gewicht-und-nutzlast"],
  condensation: ["kondensacja-w-kontenerze", "kondenswasser-im-seecontainer"],
};

const guidance = {
  standard: [
    ["Jak korzystać z drzwi czołowych?", "Zostaw przed krótszym bokiem miejsce na pełny ruch skrzydeł oraz wniesienie najdłuższego przedmiotu. Jeśli sięgasz często po rzeczy ustawione z tyłu, rozważ drzwi boczne."],
    ["Wie plane ich den Zugang über die Stirntüren?", "Lassen Sie vor der Stirnseite Platz zum Öffnen beider Flügel und zum Einbringen des längsten Gegenstands. Für regelmäßigen Zugriff entlang des Containers kann eine Seitenöffnung sinnvoll sein."],
  ],
  high_cube: [
    ["Co daje dodatkowa wysokość High Cube?", "Większa wysokość ułatwia rozplanowanie regałów i wysokiego ładunku. Przed zakupem sprawdź rzeczywistą wysokość światła drzwi. Jest ważna również wtedy, gdy przedmiot mieści się już we wnętrzu."],
    ["Was bringt die zusätzliche Höhe beim High Cube?", "Die zusätzliche Höhe schafft Raum für Regale und hohe Güter. Prüfen Sie die lichte Türhöhe der gewählten Einheit, auch wenn die Ware in den Innenraum passt."],
  ],
  open_side: [
    ["Ile miejsca potrzeba przy drzwiach bocznych?", "Uwzględnij ruch skrzydeł po stronie załadunku, szerokość wolnego otworu oraz miejsce na podejście z materiałem. Poproś o wymiary otworu w wybranej konfiguracji drzwi."],
    ["Wie viel Platz brauchen die Seitentüren?", "Planen Sie Schwenkraum für die Türflügel, die lichte Öffnungsbreite und Bewegungsraum für das Ladegut ein. Fragen Sie nach den Öffnungsmaßen der gewünschten Türstellung."],
  ],
};

const localized = (values, lang) => values?.[lang === "de" ? 1 : 0];
const isHighCubeOpenSide = (product) => product.slug_pl === "20-stopowy-kontener-typu-high-cube-z-otwartym-bokiem-kolor-antracytowo-szary";

function productType(product, lang) {
  return product.container_type === "open_side" && isHighCubeOpenSide(product) ? "High Cube Open Side" : localized(types[product.container_type], lang);
}

function productSize(product) {
  if (product.size_needs_verification) return null;
  return String(product.size ?? "").match(/^(\d+)\s*ft$/i)?.[1] || null;
}

function reviewedOffer(product) {
  const offer = offerCopy[product.slug_pl];
  if (!offer || product.is_demo || Boolean(offer.disputed) !== Boolean(product.size_needs_verification)) return null;
  if (offer.size && offer.size !== product.size) return null;
  if (offer.type !== product.container_type) return null;
  if (offer.condition && offer.condition !== product.condition) return null;
  if (offer.ral && offer.ral !== product.color_ral) return null;
  return offer;
}

export function productEditorialTitle(product, lang) {
  const copy = reviewedOffer(product)?.[lang];
  if (copy) return copy.title;
  const de = lang === "de";
  const size = productSize(product);
  const type = productType(product, lang);
  if (!type) {
    if (product.size_needs_verification) return de ? "Container mit ungeklärten Maßen" : "Kontener o wymiarach do potwierdzenia";
    return (product[`name_${lang}`] || product.name_pl || "")
      .replace(/\p{Dash_Punctuation}/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  const condition = product.condition === "new"
    ? de ? "neu" : "nowy"
    : product.condition === "used" ? de ? "gebraucht" : "używany" : null;
  const color = product.color_ral;
  const modelParts = de
    ? [size ? `${size} Fuß` : null, type, "Container"]
    : ["Kontener", type, size ? `${size} stóp` : null];
  const model = modelParts.filter(Boolean).join(" ");
  return [model, condition, color].filter(Boolean).join(", ");
}

function galleryTitle(product, lang) {
  const label = product[`color_label_${lang}`];
  const ral = product.color_ral;
  return [...new Set([label, ral].filter(Boolean))].join(" · ");
}

export function productGuidePath(key, lang) {
  const slug = localized(guideSlugs[key], lang);
  return slug ? `${pathFor("guides", lang)}/${slug}` : pathFor("guides", lang);
}

export function productEditorial(product, lang) {
  const de = lang === "de";
  const title = productEditorialTitle(product, lang);
  const size = productSize(product);
  const sizeNeedsVerification = Boolean(product.size_needs_verification);
  const offer = reviewedOffer(product);
  const copy = offer?.[lang];
  const familyGuidance = localized(guidance[product.container_type], lang);
  const familyGuide = { standard: "size", high_cube: "height", open_side: "openSide" }[product.container_type];
  const marking = (product.specs || []).find((spec) => spec.label_pl === "Certyfikaty")?.value;
  const color = galleryTitle(product, lang);
  const condition = product.condition === "new" ? (de ? "Neu" : "Nowy")
    : product.condition === "used" ? (de ? "Gebraucht" : "Używany") : null;
  const sizeLabel = size ? `${size} ${de ? "Fuß" : "stóp"}` : null;
  const widthVerification = (product.specs || []).some((spec) => spec.label_pl === "Szerokość zewnętrzna" && suspectedWidth(spec.value));
  const summary = copy?.summary || (de
    ? "Prüfen Sie Maße, Türöffnung und Zustand der gewählten Variante für Ihren Stellplatz."
    : "Sprawdź wymiary, otwór drzwiowy i stan wybranego wariantu pod kątem miejsca ustawienia.");
  return {
    title,
    summary,
    seoTitle: copy?.seoTitle || title,
    metaDescription: copy?.metaDescription || [title + ".", summary].join(" "),
    detail: copy?.detail,
    question: copy?.question,
    answer: copy?.answer,
    comparisonSlug: offer?.comparisonSlug,
    description: copy ? [summary, copy.detail].join(" ") : [title + ".", summary].join(" "),
    size: size ? `${size}ft` : null,
    sizeLabel,
    sizeNeedsVerification,
    widthVerification,
    condition,
    color,
    type: productType(product, lang),
    hasEditorial: Boolean(copy),
    familyGuidance,
    familyGuide,
    marking,
  };
}

function suspectedWidth(value) {
  // All current live widths have been entered in a column containing numerals
  // that match length classes. Don't guess the intended measurement or relabel.
  return /^(?:~|≈)?\s*(?:2[.,]99|6[.,]06|12[.,](?:2|20))\s*m$/i.test(String(value || "").trim());
}

const refinedSpecLabels = {
  "Waga własna": ["Masa własna", "Leergewicht"],
  Ładunek: ["Ładowność podana w katalogu", "Nutzlast laut Katalog"],
  "Według typu": ["Dostęp", "Zugang"],
};

const deSpecValues = {
  "Sklejka morska": "Sperrholzboden laut Katalog",
  "Stal Corten": "Cortenstahl",
  "Otwarta strona": "Seitenöffnung",
};

export function productEditorialSpecs(product, lang, editorial = productEditorial(product, lang)) {
  const de = lang === "de";
  const base = [
    [de ? "Bauart" : "Typ", editorial.type],
    [de ? "Größenklasse" : "Klasa długości", editorial.sizeLabel],
    [de ? "Zustand" : "Stan", editorial.condition],
    [de ? "Farbe" : "Kolor", editorial.color],
  ];
  const extra = (product.specs || []).flatMap((spec) => {
    const label = spec.label_pl;
    if (["Typ", "Rozmiar", "Certyfikaty"].includes(label)) return [];
    if (label === "Szerokość zewnętrzna" && suspectedWidth(spec.value)) return [];
    if (editorial.sizeNeedsVerification && /własna|Ładunek|Ładowność|Masa|Waga|zewnętrzn|wewnętrzn|wymiar|pojemność|otworu drzwiowego/i.test(label)) return [];
    const name = localized(refinedSpecLabels[label], lang) || (de ? spec.label_de || label : label);
    const raw = de ? deSpecValues[spec.value] || spec.value_de || spec.value : spec.value_pl || spec.value;
    const value = String(raw || "")
      .replace(/^(~|≈)\s*/, de ? "ca. " : "ok. ")
      .replace(/(\d)\.(\d)/g, "$1,$2")
      .replace(/(\d)\s*(kg|mm|cm|m³|m)(?=\s|$)/g, "$1 $2");
    return name && value ? [[name, value]] : [];
  });
  return [...base, ...extra].filter(([label, value]) => label && value);
}
