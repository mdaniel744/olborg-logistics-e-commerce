import Link from "next/link";
import { ArrowRight, Boxes, DoorOpen, Ruler } from "lucide-react";
import { catalogPath } from "@/lib/routes";

const groups = [
  {
    key: "size",
    guides: ["wymiary-kontenerow", "przygotowanie-miejsca"],
    icon: Ruler,
    heading: ["Rozmiar i miejsce ustawienia", "Größe und Stellfläche"],
    options: [
      { value: "10ft", names: ["10 stóp", "10 Fuß"], detail: ["Około 3 m długości. Na narzędzia i mniejszy teren.", "Etwa 3 m lang. Für Werkzeug und kleine Stellflächen."] },
      { value: "20ft", names: ["20 stóp", "20 Fuß"], detail: ["Około 6,06 m długości. Sprawdź miejsce na kontener i otwarcie drzwi.", "Etwa 6,06 m lang. Platz für den Container und das Öffnen der Türen einplanen."] },
      { value: "40ft", names: ["40 stóp", "40 Fuß"], detail: ["Około 12,19 m długości. Więcej miejsca na ładunek, ale też większy plac do manewrowania.", "Etwa 12,19 m lang. Mehr Stauraum, aber auch mehr Platz zum Rangieren."] },
    ],
  },
  {
    key: "type",
    guides: ["standard-czy-high-cube", "kontener-open-side"],
    icon: DoorOpen,
    heading: ["Typ i sposób załadunku", "Bauart und Beladung"],
    options: [
      { value: "standard", names: ["Standard", "Standard"], detail: ["Około 2,59 m wysokości zewnętrznej. Drzwi na krótszym boku.", "Etwa 2,59 m Außenhöhe. Türen an der Stirnseite."] },
      { value: "high_cube", names: ["High Cube", "High Cube"], detail: ["Około 2,90 m wysokości zewnętrznej. Do wysokich regałów lub ładunków. Zmierz też otwór drzwi.", "Etwa 2,90 m Außenhöhe. Für hohe Regale oder Güter. Auch die Türöffnung messen."] },
      { value: "open_side", names: ["Open Side", "Open Side"], detail: ["Drzwi wzdłuż dłuższego boku. Sprawdź zakres otwarcia i miejsce dla wózka.", "Türen an der Längsseite. Öffnungsbreite und Platz für den Stapler prüfen."] },
    ],
  },
  {
    key: "condition",
    guides: ["nowy-czy-uzywany"],
    icon: Boxes,
    heading: ["Stan nowy i używany", "Neu und gebraucht im Vergleich"],
    options: [
      { value: "new", names: ["Nowe / One Trip", "Neu / One Trip"], detail: ["One Trip oznacza jedną podróż transportową. Po przeładunkach mogą pozostać drobne ślady.", "One Trip bezeichnet eine Transportreise. Kleinere Umschlagspuren sind möglich."] },
      { value: "used", names: ["Używane", "Gebraucht"], detail: ["Porównaj zdjęcia i opis konkretnego wariantu. Sprawdź podłogę, drzwi i uszczelki.", "Fotos und Beschreibung der konkreten Variante vergleichen. Boden, Türen und Dichtungen prüfen."] },
    ],
  },
];

export default function BuyingComparisons({ lang, guideSlug }) {
  const german = lang === "de";
  const index = german ? 1 : 0;
  const displayed = guideSlug ? groups.filter((group) => group.guides.includes(guideSlug)) : groups;
  if (!displayed.length) return null;

  return (
    <div className="space-y-7">
      {displayed.map(({ key, icon: Icon, heading, options }) => (
        <section key={key} className="overflow-hidden rounded-xl border border-[#D7DADF] bg-white">
          <h2 className="flex items-center gap-3 bg-[#F3F4F5] px-4 py-4 text-lg font-bold sm:px-6 sm:text-xl">
            <Icon className="h-5 w-5 shrink-0 text-[#795207]" aria-hidden="true" />
            {heading[index]}
          </h2>
          <ul className={`grid divide-y divide-[#E0E2E5] sm:divide-x sm:divide-y-0 ${options.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {options.map(({ value, names, detail }) => (
              <li key={value} className="flex min-w-0 flex-col px-4 py-4 sm:px-6">
                <h3 className="font-bold">{names[index]}</h3>
                <p className="mb-2 mt-1 text-sm leading-6 text-[#4B5157]">{detail[index]}</p>
                <Link href={catalogPath(lang, { [key]: value })} className="mt-auto inline-flex min-h-10 items-center gap-2 self-start text-sm font-semibold text-[#795207] hover:underline">
                  {german ? `Angebote: ${names[index]}` : `Oferty: ${names[index]}`} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {displayed.some(({ key }) => key !== "condition") && (
        <p className="text-sm leading-6 text-[#535A61]">{german
          ? "Maße sind Richtwerte. Prüfen Sie die Außenmaße, die Türöffnung und die Innenmaße der ausgewählten Variante."
          : "Wymiary są orientacyjne. Sprawdź wymiary zewnętrzne, otwór drzwiowy i wymiary wnętrza wybranego wariantu."}</p>
      )}
    </div>
  );
}
