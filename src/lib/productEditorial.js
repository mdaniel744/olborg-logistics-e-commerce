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

// Uses stay specific to the geometry and condition of the listed offer. A RAL
// number distinguishes paint colour; it supplies no structural specification.
const offerUses = {
  "kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-7016-20ft-nowy": [
    "Rozważ ten wariant do wysokich regałów. Zmierz regał wraz z opakowaniem i porównaj go ze światłem drzwi.",
    "Diese Variante kommt für hohe Regale infrage. Vergleichen Sie die verpackte Höhe des Regals mit der lichten Türöffnung.",
  ],
  "kontener-20-stopowy-ral-5010-20ft-nowy": [
    "Do składowania narzędzi i materiałów z dojściem od krótszego boku. Przy regałach zostaw przejście do końca kontenera.",
    "Für Werkzeuge und Material mit Zugang an der Stirnseite. Bei Regalen sollte der Gang bis zur Rückwand frei bleiben.",
  ],
  "20-fu-high-cube-container-verkehrsgrau": [
    "Do magazynu, w którym liczy się wysokość nad regałami. Zmierz też miejsce nad kontenerem na całej trasie dojazdu.",
    "Für ein Lager mit Bedarf an Regalhöhe. Prüfen Sie auch die Durchfahrtshöhe auf der gesamten Zufahrt.",
  ],
  "kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-5013-20ft-nowy": [
    "Dodatkowa wysokość przydaje się przy wysokich opakowaniach. Przy załadunku zmierz towar razem z paletą.",
    "Die zusätzliche Höhe hilft bei hohen Packstücken. Messen Sie die Ware für die Beladung samt Palette.",
  ],
  "20-stopowy-kontener-typu-high-cube-z-otwartym-bokiem-kolor-antracytowo-szary": [
    "Z bocznych drzwi sięgniesz do materiałów w kilku miejscach. Sprawdź wolny otwór i miejsce na skrzydła.",
    "Über die Seitentüren erreichen Sie Material an mehreren Stellen. Prüfen Sie Öffnung und Schwenkraum.",
  ],
  "kontener-20-stopowy-ral-5010-20ft-u-ywany": [
    "Używana opcja do magazynowania. Przed zakupem obejrzyj podłogę, uszczelki i zdjęcia konkretnego egzemplarza.",
    "Eine gebrauchte Option zur Lagerung. Prüfen Sie Boden, Dichtungen und Fotos der konkreten Einheit.",
  ],
  "kontener-20-stopowy-ral-5013-20ft-nowy": [
    "Do zapasów obsługiwanych od przodu. Przy regularnym wydawaniu towaru wyznacz stałą strefę przy wejściu.",
    "Für Bestände, die von der Stirnseite aus entnommen werden. Planen Sie für häufig benötigte Ware eine Zone am Eingang.",
  ],
  "kontener-20-stopowy-ral-7016-20ft-nowy": [
    "Do składowania wyposażenia przy warsztacie. Zostaw przed drzwiami miejsce na ich pełne otwarcie i załadunek.",
    "Für die Lagerung von Ausrüstung an der Werkstatt. Halten Sie vor dem Container Platz zum Öffnen und Beladen frei.",
  ],
  "kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-7042-20ft-nowy": [
    "Do skrzyń i lekkich towarów o większej objętości. Sprawdź, czy wysokość drzwi odpowiada wymiarom ładunku.",
    "Für sperrige Kisten und leichte Güter mit viel Volumen. Vergleichen Sie die Höhe der Ware mit der lichten Türhöhe.",
  ],
  "10-fus-high-cube-container": [
    "Biały wariant High Cube. Przed wyborem potwierdź długość, szerokość i wymiary drzwi, żeby zaplanować miejsce ustawienia.",
    "Weiße High-Cube-Ausführung. Lassen Sie Länge, Breite und Türmaße bestätigen, bevor Sie den Stellplatz einplanen.",
  ],
  "10-fus-container": [
    "Kompaktowa opcja na narzędzia i sprzęt sezonowy. Oprócz miejsca na kontener zaplanuj dojście od strony drzwi.",
    "Eine kompakte Option für Werkzeuge und Saisonausrüstung. Planen Sie am Stellplatz auch den Zugang auf der Türseite ein.",
  ],
  "40-stopowy-kontener-high-cube-w-kolorze-niebieskim": [
    "Długi wariant do zapasów i większych partii materiału. Sprawdź miejsce na manewr samochodu i dojście wzdłuż regałów.",
    "Die lange Ausführung bietet Platz für größere Bestände. Prüfen Sie die Rangierfläche und den Zugang entlang der Regale.",
  ],
  "kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-5010-20ft-nowy": [
    "Do przechowywania wyższych przedmiotów bez zajmowania miejsca przez dłuższy kontener. Sprawdź prześwit drzwi.",
    "Für hohe Gegenstände bei begrenzter Stellplatzlänge. Prüfen Sie die Höhe der Türöffnung vor der Auswahl.",
  ],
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
  return isHighCubeOpenSide(product) ? "High Cube Open Side" : localized(types[product.container_type], lang);
}

function productSize(product) {
  if (product.size_needs_verification || product.slug_pl === "10-fus-high-cube-container") return null;
  return String(product.size ?? "").match(/^(\d+)\s*ft$/i)?.[1] || null;
}

export function productEditorialTitle(product, lang) {
  const de = lang === "de";
  const size = productSize(product);
  const type = productType(product, lang);
  if (!type) {
    return (product[`name_${lang}`] || product.name_pl || "")
      .replace(/\p{Dash_Punctuation}/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  const condition = product.condition === "new"
    ? de ? "neu" : "nowy"
    : product.condition === "used" ? de ? "gebraucht" : "używany" : null;
  const greyListing = product.slug_pl === "20-fu-high-cube-container-verkehrsgrau";
  const color = greyListing ? (de ? "Verkehrsgrau A (RAL 7042)" : "szary drogowy A (RAL 7042)") : product.color_ral;
  const modelParts = de
    ? [size ? `${size} Fuß` : null, type, "Container"]
    : [greyListing ? "Kontener magazynowy" : "Kontener", type, size ? `${size} stóp` : null];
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
  const sizeNeedsVerification = product.size_needs_verification || product.slug_pl === "10-fus-high-cube-container";
  const use = localized(offerUses[product.slug_pl], lang);
  const familyGuidance = localized(guidance[product.container_type], lang);
  const familyGuide = { standard: "size", high_cube: "height", open_side: "openSide" }[product.container_type];
  const marking = (product.specs || []).find((spec) => spec.label_pl === "Certyfikaty")?.value;
  const color = galleryTitle(product, lang);
  const condition = product.condition === "new" ? (de ? "Neu" : "Nowy")
    : product.condition === "used" ? (de ? "Gebraucht" : "Używany") : null;
  const sizeLabel = size ? `${size} ${de ? "Fuß" : "stóp"}` : null;
  const widthVerification = (product.specs || []).some((spec) => spec.label_pl === "Szerokość zewnętrzna" && suspectedWidth(spec.value));
  const summary = use || (de
    ? "Prüfen Sie Maße, Türöffnung und Zustand der gewählten Variante für Ihren Stellplatz."
    : "Sprawdź wymiary, otwór drzwiowy i stan wybranego wariantu pod kątem miejsca ustawienia.");
  return {
    title,
    summary,
    description: [title + ".", summary].join(" "),
    size: size ? `${size}ft` : null,
    sizeLabel,
    sizeNeedsVerification,
    widthVerification,
    condition,
    color,
    type: productType(product, lang),
    hasEditorial: Boolean(use),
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
