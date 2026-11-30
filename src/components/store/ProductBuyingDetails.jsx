import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { pathFor, productPath } from "@/lib/routes";
import { productEditorialTitle, productGuidePath } from "@/lib/productEditorial";

const linkStyle = "inline-flex min-h-10 items-center gap-1.5 font-semibold text-[#795207] underline decoration-[#C7A449] underline-offset-4 hover:decoration-current";

export default function ProductBuyingDetails({ product, editorial, lang, quoteHref, comparison }) {
  const de = lang === "de";
  const { question, answer, familyGuidance, familyGuide, sizeNeedsVerification, marking } = editorial;
  const used = product.condition === "used";
  const cargoQuestion = de ? "Welche Nutzlast und Transportfreigabe gelten?" : "Jaka ładowność i dopuszczenie do przewozu obowiązują?";
  const cargoAnswer = de
    ? "Für schwere oder konzentrierte Lasten prüfen Sie die Angaben der konkreten Einheit und die zulässige Bodenbelastung. Für internationalen Transport lassen Sie sich die gültige CSC-Prüfung und die Eignung für die geplante Beförderung bestätigen."
    : "Przy ciężkich ładunkach i nacisku punktowym potwierdź parametry konkretnego egzemplarza oraz dopuszczalne obciążenie podłogi. Przed transportem międzynarodowym potwierdź aktualność badania CSC i dopuszczenie do planowanego przewozu.";
  return (
    <section className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10" aria-labelledby="product-buying-questions">
      <div className="min-w-0">
        <h2 id="product-buying-questions" className="text-xl font-bold text-[#1A1C1E] md:text-2xl">
          {de ? "Fragen zu dieser Ausführung" : "Pytania o ten wariant"}
        </h2>
        <div className="mt-4 divide-y divide-[#D7DADF] border-y border-[#D7DADF]">
          {sizeNeedsVerification && !question && (
            <BuyerQuestion title={de ? "Welche Stellfläche braucht dieser Container?" : "Ile miejsca potrzeba na ten kontener?"}>
              <p>{de
                ? "Die Größenangaben im Katalog sind widersprüchlich. Lassen Sie sich vor der Bestellung Außenmaße, Innenmaße und lichte Türöffnung für diese Ausführung bestätigen."
                : "Dane o rozmiarze w katalogu są rozbieżne. Przed zamówieniem poproś o potwierdzenie wymiarów zewnętrznych, wewnętrznych i światła drzwi tej wersji."}</p>
              <Link className={linkStyle} href={quoteHref}>{de ? "Maße für diese Ausführung anfragen" : "Zapytaj o wymiary tego wariantu"}</Link>
            </BuyerQuestion>
          )}
          {(question || familyGuidance) && (
            <BuyerQuestion title={question || familyGuidance[0]}>
              <p>{answer || familyGuidance?.[1]}</p>
              {sizeNeedsVerification && question && <Link className={linkStyle} href={quoteHref}>{de ? "Maße für diese Ausführung anfragen" : "Zapytaj o wymiary tego wariantu"}</Link>}
              {familyGuide && <Link className={linkStyle} href={productGuidePath(familyGuide, lang)}>
                {product.container_type === "open_side" ? (de ? "Seitentüren vergleichen" : "Porównaj warianty drzwi bocznych")
                  : product.container_type === "high_cube" ? (de ? "Standard und High Cube vergleichen" : "Porównaj Standard i High Cube")
                  : (de ? "Stellfläche, Innenmaße und Türen messen" : "Sprawdź miejsce ustawienia, wymiary wnętrza i drzwi")}
              </Link>}
            </BuyerQuestion>
          )}
          {used && !question && (
            <BuyerQuestion title={de ? "Was sollte ich bei dieser gebrauchten Ausführung prüfen?" : "Co sprawdzić w tym używanym kontenerze?"}>
              <p>{de
                ? "Bitten Sie um aktuelle Fotos der Einheit. Achten Sie auf Boden, Türfunktion, Dichtungen und mögliche Reparaturen."
                : "Poproś o aktualne zdjęcia egzemplarza. Zwróć uwagę na podłogę, działanie drzwi, uszczelki i ewentualne naprawy."}</p>
              <Link href={productGuidePath("condition", lang)} className={linkStyle}>{de ? "Gebrauchte Container beurteilen" : "Jak ocenić stan używanego kontenera"}</Link>
            </BuyerQuestion>
          )}
          <BuyerQuestion title={cargoQuestion}>
            <p>{cargoAnswer}</p>
            {used && marking === "WWT" && <p>{de
              ? "Die Katalogangabe WWT bezeichnet Wind- und Wasserdichtheit. Für den Transport sind die Zulassung und aktuelle Prüfung der Einheit gesondert zu prüfen."
              : "Oznaczenie katalogowe WWT dotyczy szczelności na wiatr i wodę. Dopuszczenie do transportu i aktualne badanie egzemplarza sprawdź osobno."}</p>}
            <Link href={productGuidePath("weight", lang)} className={linkStyle}>{de ? "Leergewicht, Nutzlast und Gesamtmasse einordnen" : "Sprawdź, czym różnią się masa własna, ładowność i masa całkowita"}</Link>
          </BuyerQuestion>
        </div>
      </div>
      <aside className="self-start border border-[#D7DADF] bg-[#F7F8F9] p-5 sm:p-6" aria-labelledby="product-buying-delivery">
        {comparison && (
          <div className="mb-4 border-b border-[#D7DADF] pb-4">
            <h2 className="font-semibold text-[#1A1C1E]">{de ? "Ausführungen vergleichen" : "Porównaj warianty"}</h2>
            <Link className={linkStyle} href={productPath(comparison, lang)}>{productEditorialTitle(comparison, lang)}</Link>
          </div>
        )}
        <h2 id="product-buying-delivery" className="font-semibold text-[#1A1C1E]">{de ? "Stellplatz und Anlieferung planen" : "Zaplanuj miejsce i dostawę"}</h2>
        <p className="mt-2 text-sm leading-6 text-[#4B5157]">{de
          ? "Prüfen Sie die Zufahrt, Rangierfläche und Tragfähigkeit des Untergrunds. Stimmen Sie besondere Entlade- oder Aufstellwünsche vorab ab."
          : "Sprawdź dojazd, plac do manewru i nośność podłoża. Uzgodnij z wyprzedzeniem szczególne wymagania dotyczące rozładunku i ustawienia."}</p>
        <ul className="mt-2 space-y-1 text-sm">
          <li><Link className={linkStyle} href={productGuidePath("site", lang)}>{de ? "Checkliste für den Stellplatz" : "Lista kontrolna miejsca ustawienia"}</Link></li>
          <li><Link className={linkStyle} href={pathFor("delivery", lang)}>{de ? "Lieferkosten und Liefergebiet" : "Koszty i obszar dostawy"}</Link></li>
          <li><Link className={linkStyle} href={quoteHref}>{de ? "Diese Ausführung anfragen" : "Zapytaj o ten wariant"} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link></li>
        </ul>
      </aside>
    </section>
  );
}

function BuyerQuestion({ title, children }) {
  return (
    <details className="group">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm font-semibold text-[#1A1C1E] marker:content-none sm:text-base">
        {title}
        <ChevronDown className="h-4 w-4 shrink-0 text-[#795207] group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-2 pb-3 text-sm leading-6 text-[#4B5157]">{children}</div>
    </details>
  );
}
