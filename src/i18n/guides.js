import { IMAGES } from "@/lib/images";

const hapag = (type) => ({
  name: `Hapag-Lloyd · ${type.replace("-standard", "′ Standard").replace("-high-cube", " High Cube")}`,
  url: `https://www.hapag-lloyd.com/en/services-information/cargo-fleet/container/${type}.html`,
});
const maerskSizes = {
  name: "Maersk · Standard Equipment Information",
  url: "https://www.maersk.com/~/media_sc9/maersk/local-information/files/north-america/canada/overview/saving-you-time-and-effort-v5.pdf",
};
const csc = {
  name: "IMO · International Convention for Safe Containers (CSC)",
  url: "https://www.imo.org/en/ourwork/safety/pages/containers-default.aspx",
};
const acep = { name: "BIC · Approved Continuous Examination Program (ACEP)", url: "https://www.bic-code.org/acep/" };
const ctu = (section) => ({
  name: `IMO / ILO / UNECE · CTU Code, ${section}`,
  url: "https://unece.org/sites/default/files/2023-09/CTU_Code_English.pdf",
});

export const GUIDE_CLUSTERS = [
  { id: "dimensions", pl: "Wymiary i ładowność", de: "Maße und Nutzlast" },
  { id: "types", pl: "Typy i drzwi", de: "Bauarten und Türen" },
  { id: "buying", pl: "Cena i stan kontenera", de: "Preis und Zustand" },
  { id: "delivery", pl: "Dostawa i ustawienie", de: "Lieferung und Aufstellung" },
  { id: "care", pl: "Użytkowanie i konserwacja", de: "Nutzung und Pflege" },
];

// Bilingual buying guides. General dimensions are examples, not unit specifications.
export const GUIDES = [
  {
    slug: "wymiary-kontenerow",
    slug_de: "container-masse",
    title_pl: "Wymiary kontenerów morskich — 10, 20 i 40 stóp",
    title_de: "Maße von Seecontainern — 10, 20 und 40 Fuß",
    image: IMAGES.container40ft,
    imageWidth: 1200,
    imageHeight: 896,
    alt_pl: "Szary kontener na placu, widok wzdłuż dłuższego boku",
    alt_de: "Grauer Container auf einem Hof, Ansicht der Längsseite",
    summary_pl: "Porównaj długość zewnętrzną, wnętrze, otwór drzwi i pojemność kontenerów 10, 20 i 40 stóp przed wyborem miejsca lub ładunku.",
    summary_de: "Außenlänge, Innenmaß, Türöffnung und Volumen von Seecontainern mit 10, 20 und 40 Fuß im Vergleich. So planen Sie Stellfläche und Beladung.",
    cluster: "dimensions",
    related: ["waga-i-ladownosc-kontenera", "standard-czy-high-cube", "przygotowanie-miejsca"],
    sources: [hapag("20-standard"), hapag("40-standard"), hapag("40-standard-high-cube"), maerskSizes],
    body_pl: `Rozmiar w stopach opisuje klasę długości kontenera. Do planowania potrzebujesz jednak trzech pomiarów: wymiarów zewnętrznych, przestrzeni wewnątrz oraz otworu drzwiowego.

## Ile miejsca zajmuje kontener?

- **10 stóp:** długość zwykle około 3 m. W tej grupie występują różne konstrukcje, dlatego wymiar trzeba potwierdzić dla wybranego produktu.
- **20 stóp:** typowa długość zewnętrzna około 6,06 m.
- **40 stóp:** typowa długość zewnętrzna około 12,19 m.

Typowy kontener Standard ma około 2,44 m szerokości i 2,59 m wysokości zewnętrznej. High Cube zwiększa wysokość do około 2,90 m. To wartości orientacyjne — nie zastępują danych konkretnej sztuki.

## Kubatura a przestrzeń użytkowa

Regały, przejście robocze i opakowania zmniejszają przestrzeń dostępną na towar. Przy paletach rozrysuj rzędy według wymiaru podstawy i orientacji palety, dodaj luz na załadunek, a potem sprawdź wysokość opakowanego ładunku. Z objętości w m³ nie obliczysz liczby palet ani dopuszczalnego ciężaru.

Przy wysokiej maszynie najpierw zmierz otwór drzwiowy: jest niższy i węższy od wnętrza. Uwzględnij opakowanie, paletę i zapas do manewrowania. Masę własną, dopuszczalną masę całkowitą oraz obciążenie podłogi sprawdź oddzielnie.

Zacznij od porównania [kontenerów 10-stopowych](/kontenery-10-stop), [20-stopowych](/kontenery-20-stop) lub [40-stopowych](/kontenery-40-stop). Przed wyborem konkretnego wariantu sprawdź też, [jak ocenić masę i ładowność](/poradnik/waga-i-ladownosc-kontenera).`,
    body_de: `Die Fußangabe bezeichnet die Längenklasse eines Containers. Für die Planung brauchen Sie jedoch drei Maße: die Außenabmessungen, den Innenraum und die Türöffnung.

## Wie viel Stellfläche braucht ein Container?

- **10 Fuß:** meist etwa 3 m Außenlänge. In dieser Gruppe gibt es unterschiedliche Bauformen; lassen Sie das Maß für das gewählte Produkt bestätigen.
- **20 Fuß:** üblicherweise etwa 6,06 m Außenlänge.
- **40 Fuß:** üblicherweise etwa 12,19 m Außenlänge.

Ein typischer Standardcontainer ist außen etwa 2,44 m breit und 2,59 m hoch. Beim High Cube steigt die Höhe auf etwa 2,90 m. Diese Richtwerte ersetzen keine Angaben zur konkreten Einheit.

## Volumen und nutzbarer Lagerraum

Regale, Arbeitsgänge und Verpackungen beanspruchen Lagerfläche. Skizzieren Sie bei Paletten die Reihen mit tatsächlichen Palettenmaßen, Ausrichtung und Bewegungsraum für die Beladung. Prüfen Sie anschließend die Höhe der verpackten Ladung. Aus dem Volumen allein lassen sich weder Palettenzahl noch zulässiges Ladungsgewicht ableiten.

Bei einer hohen Maschine prüfen Sie zuerst die Türöffnung: Sie ist niedriger und schmaler als der Innenraum. Rechnen Sie Verpackung, Palette und Bewegungsspielraum hinzu. Eigengewicht, zulässiges Gesamtgewicht und Bodenbelastbarkeit müssen getrennt geprüft werden.

Vergleichen Sie zunächst [10-Fuß-Container](/de/10-fuss-container), [20-Fuß-Container](/de/20-fuss-container) oder [40-Fuß-Container](/de/40-fuss-container). Für die konkrete Variante erfahren Sie hier, [wie Sie Gewicht und Nutzlast prüfen](/de/ratgeber/seecontainer-gewicht-und-nutzlast).`,
  },
  {
    slug: "standard-czy-high-cube",
    slug_de: "standard-oder-high-cube",
    title_pl: "Standard czy High Cube — który kontener wybrać?",
    title_de: "Standard oder High Cube — welcher Container passt?",
    image: "/images/high-cube-container-one-trip-blue.webp",
    imageWidth: 1600,
    imageHeight: 1200,
    alt_pl: "Niebieski kontener z oznaczeniem wysokości 9′6″ przy drzwiach czołowych",
    alt_de: "Blauer Container mit der Höhenkennzeichnung 9′6″ neben den Stirntüren",
    summary_pl: "Sprawdź, kiedy dodatkowe 30 cm wysokości High Cube przydaje się przy regałach i załadunku oraz dlaczego liczy się wysokość drzwi.",
    summary_de: "Wann sich rund 30 cm mehr Höhe beim High Cube lohnen. Vergleichen Sie Stirntür, Lagerhöhe und Platzbedarf vor der Auswahl.",
    cluster: "types",
    related: ["wymiary-kontenerow", "kontener-open-side", "waga-i-ladownosc-kontenera"],
    sources: [maerskSizes, hapag("40-standard"), hapag("40-standard-high-cube")],
    body_pl: `Decyzję zacznij od najwyższego przedmiotu i sposobu jego załadunku. Dodatkowa wysokość ma wartość wtedy, gdy rzeczywiście można ją wykorzystać.

## Co daje High Cube?

Typowa wysokość zewnętrzna High Cube wynosi 9 stóp i 6 cali, a Standard 8 stóp i 6 cali — różnica to około 30 cm. Przy tej samej klasie długości zajmowana powierzchnia jest zwykle zbliżona. Wyższy kontener nie jest automatycznie przystosowany do cięższego ładunku.

High Cube warto rozważyć przy wysokich regałach, lekkich towarach o dużej objętości lub zabudowie, która zabierze część wysokości. Sprawdź, czy przedmiot przejdzie przez drzwi, a nie tylko czy zmieści się pod dachem. Uwzględnij docelową grubość podłogi, sufitu i izolacji.

## Kiedy wybrać Standard?

Jeśli towar mieści się w otworze drzwiowym i we wnętrzu, Standard może być wystarczający. Przy ograniczonej wysokości bramy porównaj również wymiary pojazdu z kontenerem na platformie. W Olborg standardowa dostawa ma stawkę za zamówienie według kraju dostawy. Za nietypowe ustawienie potrzebna jest [osobna wycena](/wycena).

Do biura lub pomieszczenia dla ludzi potrzebny jest odrębny projekt obejmujący między innymi izolację, wentylację i instalacje. Kontener transportowy nie jest gotowym pomieszczeniem użytkowym.

Porównaj [Standard](/kontenery-standard) i [High Cube](/kontenery-high-cube), a następnie sprawdź [dostawę](/dostawa). Klasy wysokości przedstawia także [zestawienie typów Maersk](https://www.maersk.com/support/faqs/2024/07/01/types-and-sizes-of-containers).`,
    body_de: `Beginnen Sie mit dem höchsten Gegenstand und der geplanten Beladung. Zusätzliche Höhe bringt einen Vorteil, wenn Sie sie tatsächlich nutzen können.

## Was bietet High Cube?

Die typische Außenhöhe beträgt beim High Cube 9 Fuß 6 Zoll, beim Standard 8 Fuß 6 Zoll — ein Unterschied von rund 30 cm. Bei gleicher Längenklasse ist die Stellfläche üblicherweise ähnlich. Ein höherer Container ist nicht automatisch für schwerere Ladung ausgelegt.

High Cube kommt für hohe Regale, leichte Güter mit großem Volumen oder einen Ausbau infrage, der Innenhöhe beansprucht. Prüfen Sie, ob der Gegenstand durch die Tür passt, nicht nur unter das Dach. Berücksichtigen Sie spätere Boden- und Deckenstärke sowie Dämmung.

## Wann passt Standard?

Wenn die Ware durch die Türöffnung passt und der Innenraum ausreicht, kann ein Standardcontainer genügen. Bei niedriger Durchfahrt prüfen Sie auch die Höhe des Fahrzeugs mit aufgeladenem Container. Olborg berechnet die Standardlieferung pauschal je Bestellung nach Lieferland. Für eine besondere Aufstellung ist ein [gesondertes Angebot](/de/angebot) erforderlich.

Für ein Büro oder einen Aufenthaltsraum ist eine gesonderte Planung nötig, unter anderem für Dämmung, Lüftung und Installationen. Ein Transportcontainer ist kein fertig ausgestatteter Nutzraum.

Vergleichen Sie [Standard](/de/standard-container) und [High Cube](/de/high-cube-container) und prüfen Sie die [Lieferung](/de/lieferung). Die Höhenklassen finden Sie auch in der [Typenübersicht von Maersk](https://www.maersk.com/support/faqs/2024/07/01/types-and-sizes-of-containers).`,
  },
  {
    slug: "nowy-czy-uzywany",
    slug_de: "neu-oder-gebraucht",
    title_pl: "Kontener nowy czy używany — poradnik zakupowy",
    title_de: "Neuer oder gebrauchter Container — Kaufratgeber",
    image: IMAGES.used,
    imageWidth: 1200,
    imageHeight: 896,
    alt_pl: "Czerwonobrązowy kontener ze śladami zużycia przy drzwiach i na boku",
    alt_de: "Rotbrauner Container mit sichtbaren Gebrauchsspuren an Tür und Längswand",
    summary_pl: "Porównaj stan One Trip i używany. Dowiedz się, co sprawdzić na zdjęciach, jak obejrzeć podłogę i uszczelki oraz kiedy zapytać o CSC.",
    summary_de: "One Trip und gebrauchte Container vergleichen. Prüfen Sie Bilder, Boden und Türdichtungen und klären Sie bei Transportbedarf den CSC-Status.",
    cluster: "buying",
    related: ["ile-kosztuje-kontener-morski", "waga-i-ladownosc-kontenera", "kondensacja-w-kontenerze"],
    sources: [csc, ctu("§ 7, CTU suitability")],
    body_pl: `Stan kontenera warto ocenić pod kątem planowanego zastosowania. Inne znaczenie ma wygląd przy wejściu do firmy, a inne stan podłogi w magazynie ciężkich materiałów.

## Co oznacza One Trip?

One Trip odnosi się do kontenera po pierwszej podróży transportowej. Nie oznacza, że nigdy nie był używany: przeładunki i przewóz mogą pozostawić rysy lub drobne ślady. Jeśli zależy Ci na jednolitym wyglądzie, ustal kolor i poproś o aktualne zdjęcia oferowanej jednostki.

## Jak ocenić kontener używany?

Nie oceniaj go wyłącznie po świeżej farbie. Zwróć uwagę na dach, naroża, spód, podłogę, zawiasy i uszczelki. Zapytaj o naprawy oraz opisane wady. Zdjęcie przykładowe pokazuje typ, ale nie potwierdza stanu innej sztuki z tej samej grupy.

- **Do magazynowania:** ustal wymaganą szczelność i ochronę przechowywanego towaru.
- **Do transportu:** potwierdź dopuszczalne obciążenia, dokumentację i przydatność do planowanej trasy.
- **Do adaptacji:** oceń konstrukcję przed wycinaniem otworów lub montażem ciężkiego wyposażenia.

## Jak czytać inne oznaczenia stanu?

- **Wind and watertight (WWT):** sprzedawca deklaruje ochronę przed wiatrem i opadami. Sprawdź, co dokładnie obejmuje deklaracja.
- **Cargo worthy (CW):** określenie sugeruje przydatność przewozową. Przed wysyłką sprawdź dokumentację jednostki i wymagania przewoźnika, w tym [tabliczkę oraz status badań CSC](/poradnik/waga-i-ladownosc-kontenera).
- **Odnowiony lub as-is:** poproś odpowiednio o zakres wykonanych prac albo listę znanych wad. Nowa powłoka nie potwierdza stanu podłogi ani konstrukcji.

Porównaj [kontenery nowe](/nowe-kontenery) i [używane](/kontenery-uzywane), uwzględniając dostawę oraz ewentualne prace potrzebne do Twojego zastosowania.`,
    body_de: `Bewerten Sie den Zustand nach dem geplanten Einsatz. Vor dem Firmeneingang kann die Optik entscheidend sein; bei einem Lager für schwere Materialien steht eher der Boden im Vordergrund.

## Was bedeutet One Trip?

One Trip bezeichnet einen Container nach seiner ersten Transportreise. Das bedeutet nicht, dass er noch nie benutzt wurde: Transport und Umschlag können Kratzer oder kleinere Spuren hinterlassen. Wenn ein einheitliches Erscheinungsbild wichtig ist, klären Sie die Farbe und fragen Sie nach aktuellen Bildern der angebotenen Einheit.

## Wie beurteilen Sie einen gebrauchten Container?

Verlassen Sie sich nicht allein auf frische Farbe. Achten Sie auf Dach, Ecken, Unterseite, Boden, Scharniere und Dichtungen. Fragen Sie nach Reparaturen und beschriebenen Mängeln. Ein Beispielbild zeigt den Typ, bestätigt aber nicht den Zustand einer anderen Einheit derselben Gruppe.

- **Für die Lagerung:** klären Sie die benötigte Dichtheit und den Schutz der eingelagerten Ware.
- **Für Transporte:** bestätigen Sie zulässige Belastungen, Unterlagen und Eignung für die geplante Strecke.
- **Für einen Ausbau:** lassen Sie die Konstruktion vor neuen Öffnungen oder schwerer Einrichtung beurteilen.

## Was bedeuten andere Zustandsangaben?

- **Wind and watertight (WWT):** Der Verkäufer gibt an, dass der Container gegen Wind und Niederschlag dicht ist. Klären Sie den Umfang dieser Angabe.
- **Cargo worthy (CW):** Die Bezeichnung deutet auf Transporteignung hin. Prüfen Sie vor der Verschiffung die Unterlagen und die Vorgaben des Frachtführers, einschließlich [CSC-Schild und Prüfstatus](/de/ratgeber/seecontainer-gewicht-und-nutzlast).
- **Aufbereitet oder as-is:** Fragen Sie nach den ausgeführten Arbeiten beziehungsweise nach bekannten Mängeln. Ein neuer Anstrich sagt nichts über den Zustand des Bodens oder der tragenden Teile aus.

Vergleichen Sie [neue](/de/neue-container) und [gebrauchte Container](/de/gebrauchte-container), einschließlich Lieferung und möglicher Arbeiten für Ihren Verwendungszweck.`,
  },
  {
    slug: "jak-dziala-dostawa",
    slug_de: "so-funktioniert-die-lieferung",
    title_pl: "Jak działa dostawa kontenera?",
    title_de: "So funktioniert die Containerlieferung",
    image: "/images/olborg-container-crane-delivery.webp",
    imageWidth: 1448,
    imageHeight: 1086,
    alt_pl: "Żuraw samochodowy podnoszący niebieski kontener obok bramy",
    alt_de: "Lkw-Ladekran hebt einen blauen Container neben einer Einfahrt an",
    summary_pl: "Sprawdź, co obejmuje standardowa dostawa kontenera, jakie dane o dojeździe podać i czego dopilnować w dniu odbioru.",
    summary_de: "So läuft die Containerlieferung ab. Erfahren Sie, welche Anfahrtsdaten der Transport braucht und worauf es bei der Übergabe ankommt.",
    cluster: "delivery",
    related: ["przygotowanie-miejsca", "ile-kosztuje-kontener-morski", "wymiary-kontenerow"],
    sources: [ctu("§ 8, arrival, checking and positioning")],
    body_pl: `Dostawa wymaga zaplanowania przejazdu oraz ostatnich metrów między samochodem a miejscem ustawienia. Ilustracja powyżej przedstawia transport kontenera; pojazd dla Twojego zamówienia ustala się osobno.

## Przed zamówieniem

Podaj kraj, kod pocztowy, liczbę kontenerów i ich rozmiary. Opisz dojazd od drogi publicznej, szerokość bramy, nawierzchnię i miejsce postoju samochodu. Zdjęcia wjazdu oraz planowanego ustawienia pomagają ocenić warunki.

## Standardowa dostawa i usługi specjalne

Stała stawka obejmuje transport i standardowe, bezpieczne przekazanie kontenera pod adresem dostawy. Szczególne ustawienie, dodatkowy dźwig lub inna usługa wykraczająca poza standardową dostawę wymaga osobnej wyceny zaakceptowanej przed zakupem. Zasięg i udźwig urządzenia zawsze zależą od masy oraz odległości podnoszenia.

Dostawa dostępnego kontenera trwa zwykle około 3–7 dni w Polsce i około 4–9 dni do Niemiec, licząc od przyjęcia zamówienia i zaksięgowania płatności. Dokładny dzień oraz warunki dojazdu potwierdzamy indywidualnie. Jeśli potrzebujesz usługi specjalnej, wyślij [zapytanie o transport](/wycena).

## W dniu odbioru

Zapewnij uzgodniony dostęp i obecność osoby, która wskaże miejsce ustawienia. Oględziny i zdjęcia przy odbiorze ułatwiają odnotowanie stanu dostawy. O uszkodzeniu poinformuj sprzedawcę; brak protokołu nie pozbawia konsumenta ustawowych praw.

Szczegóły kosztów i warunków znajdziesz na stronie [dostawy](/dostawa). Przed terminem przeczytaj [poradnik przygotowania miejsca](/poradnik/przygotowanie-miejsca).`,
    body_de: `Bei einer Lieferung müssen die Anfahrt und die letzten Meter zwischen Fahrzeug und Stellplatz geplant werden. Die Abbildung oben veranschaulicht einen Containertransport; das Fahrzeug für Ihre Bestellung wird gesondert festgelegt.

## Vor der Bestellung

Nennen Sie Land, Postleitzahl, Anzahl und Größen der Container. Beschreiben Sie Zufahrt ab der öffentlichen Straße, Torbreite, Untergrund und Fahrzeugstandort. Bilder von Einfahrt und Stellplatz helfen bei der Beurteilung.

## Standardlieferung und Sonderleistungen

Die Pauschale umfasst den Transport und die sichere Standardübergabe des Containers an der Lieferadresse. Eine besondere Aufstellung, ein zusätzlicher Kran oder eine andere Leistung außerhalb der Standardlieferung erfordert ein gesondertes, vor dem Kauf angenommenes Angebot. Reichweite und Tragfähigkeit des eingesetzten Geräts hängen stets von Gewicht und Hubabstand ab.

Die Lieferung eines verfügbaren Containers dauert ab Bestellannahme und Zahlungseingang gewöhnlich etwa 3–7 Tage innerhalb Polens und etwa 4–9 Tage nach Deutschland. Den konkreten Tag und die Zufahrtsbedingungen bestätigen wir individuell. Für eine Sonderleistung senden Sie eine [Transportanfrage](/de/angebot).

## Bei der Anlieferung

Sorgen Sie für den vereinbarten Zugang und eine anwesende Person, die den Stellplatz zeigt. Besichtigung und Fotos helfen, den Lieferzustand festzuhalten. Melden Sie Schäden dem Verkäufer; ein fehlendes Protokoll beseitigt die gesetzlichen Verbraucherrechte nicht.

Einzelheiten zu Kosten und Bedingungen stehen unter [Lieferung](/de/lieferung). Lesen Sie auch den Ratgeber zum [Vorbereiten des Stellplatzes](/de/ratgeber/stellplatz-vorbereiten).`,
  },
  {
    slug: "przygotowanie-miejsca",
    slug_de: "stellplatz-vorbereiten",
    title_pl: "Jak przygotować miejsce pod kontener?",
    title_de: "Den Stellplatz für den Container vorbereiten",
    image: IMAGES.industrialYard,
    imageWidth: 640,
    imageHeight: 480,
    alt_pl: "Ciężarówka z niebieskim kontenerem na placu między rzędami kontenerów",
    alt_de: "Lkw mit blauem Container auf einer Fahrfläche zwischen Containerreihen",
    summary_pl: "Przygotuj podłoże, wjazd i miejsce pracy sprzętu przed dostawą. Przekaż przewoźnikowi wymiary, zdjęcia oraz położenie przeszkód.",
    summary_de: "Bereiten Sie Untergrund, Einfahrt und Arbeitsraum vor. Geben Sie dem Transporteur Maße, Fotos und Hindernisse am Stellplatz an.",
    cluster: "delivery",
    related: ["jak-dziala-dostawa", "wymiary-kontenerow", "kontener-open-side"],
    sources: [ctu("§ 8.3, positioning CTUs")],
    body_pl: `Obrys kontenera nie wystarcza do zaplanowania ustawienia. Potrzebne jest miejsce na otwarte drzwi, przejście, rozładunek i późniejszy dostęp do towaru.

## Podłoże i podparcie

Ustal nośność i wypoziomowanie podłoża oraz odprowadzenie wody. Podparcie powinno uwzględniać konstrukcję, obciążenie i grunt. Nie zakładaj, że cztery przypadkowo ustawione bloczki są odpowiednie w każdej sytuacji. Rozwiązanie dla ciężkiego ładunku lub adaptacji skonsultuj z osobą posiadającą odpowiednie kwalifikacje.

## Dojazd dla samochodu

Zmierz najwęższą bramę i odnotuj zakręty, pochylenia, miękkie pobocza, studzienki oraz ograniczenia wysokości. Wymagana szerokość i przestrzeń manewrowa zależą od zestawu; uniwersalna liczba nie potwierdza możliwości wjazdu.

## Przestrzeń do pracy dźwigu

Przekaż przewoźnikowi odległość między samochodem a miejscem ustawienia oraz informacje o liniach energetycznych, drzewach i budynkach. Potrzebny jest odpowiedni obszar pod podpory i strefę pracy. Warunki bezpiecznego rozładunku ustala wykonawca transportu.

## Co wysłać przed ustaleniem dostawy?

Do adresu dołącz zdjęcie bramy i planowanego miejsca, najwęższy wymiar wjazdu oraz prosty szkic odcinka od drogi do kontenera. Zaznacz kierunek otwierania drzwi i miejsce, w którym samochód może bezpiecznie stanąć. Przy stałym ustawieniu lub adaptacji ustal lokalne wymagania dla miejsca i sposobu użytkowania.

Zdjęcia, wymiary i opis posesji dołącz do [zapytania o wycenę](/wycena). Zobacz także [zasady dostawy](/dostawa).`,
    body_de: `Die Grundfläche allein reicht zur Stellplatzplanung nicht aus. Zusätzlich brauchen Sie Raum für geöffnete Türen, Wege, Entladung und späteren Warenzugang.

## Untergrund und Auflager

Klären Sie Tragfähigkeit, Ebenheit und Wasserablauf. Die Auflager müssen zu Konstruktion, Belastung und Boden passen. Vier beliebig platzierte Betonblöcke sind nicht für jede Situation geeignet. Bei schwerer Ladung oder einem Ausbau sollte eine entsprechend qualifizierte Fachperson die Lösung beurteilen.

## Fahrzeugzufahrt

Messen Sie das engste Tor und erfassen Sie Kurven, Steigungen, weiche Seitenstreifen, Schächte und Höhenbegrenzungen. Erforderliche Breite und Rangierfläche hängen vom Fahrzeuggespann ab; ein pauschaler Wert bestätigt keine Zufahrtsmöglichkeit.

## Platz für den Kran

Informieren Sie den Transporteur über den Abstand zwischen Fahrzeug und Stellplatz sowie über Stromleitungen, Bäume und Gebäude. Auch für Abstützung und Arbeitsbereich muss geeignete Fläche vorhanden sein. Die Bedingungen für eine sichere Entladung legt das ausführende Transportunternehmen fest.

## Welche Unterlagen helfen bei der Planung?

Ergänzen Sie die Adresse um Fotos von Tor und Stellplatz, die engste Durchfahrtsbreite und eine Skizze des Wegs von der Straße bis zum Container. Markieren Sie die Öffnungsrichtung der Türen und einen geeigneten Standplatz für den Lkw. Bei dauerhafter Aufstellung oder Ausbau klären Sie die örtlichen Anforderungen an Standort und geplante Nutzung.

Bilder, Maße und eine Grundstücksbeschreibung können Sie der [Angebotsanfrage](/de/angebot) hinzufügen. Lesen Sie auch die [Lieferbedingungen](/de/lieferung).`,
  },
  {
    slug: "kontener-open-side",
    slug_de: "open-side-container",
    title_pl: "Kontener Open Side — kiedy warto go wybrać?",
    title_de: "Open Side-Container — wann lohnt er sich?",
    image: "/images/open-side-container-blue-open.webp",
    imageWidth: 1024,
    imageHeight: 768,
    alt_pl: "Niebieski kontener z otworzonymi drzwiami bocznymi i widoczną podłogą",
    alt_de: "Blauer Container mit geöffneten Seitentüren und sichtbarem Boden",
    summary_pl: "Dowiedz się, kiedy drzwi boczne ułatwiają załadunek. Porównaj prześwit, układ skrzydeł, próg i miejsce na manewry.",
    summary_de: "Erfahren Sie, wann Seitentüren die Beladung erleichtern und worauf es bei Öffnungsbreite, Türflügeln, Schwelle und Rangierfläche ankommt.",
    cluster: "types",
    related: ["standard-czy-high-cube", "przygotowanie-miejsca", "waga-i-ladownosc-kontenera"],
    sources: [{ name: "CIMC TLC RYC · Open Side Container", url: "https://www.tlc-yz.com/product/logistic-equipment-container/open-side-container/" }],
    body_pl: `Gdy często sięgasz po towar w głębi kontenera, same drzwi czołowe mogą utrudniać pracę. Open Side dodaje dostęp od dłuższego boku i pozwala inaczej zorganizować załadunek.

## Gdzie pomaga dostęp boczny?

Przy długich elementach lub kilku grupach materiałów otwarcie boku może ograniczyć przesuwanie pozostałego towaru. W punkcie wydawania materiałów ułatwia rozdzielenie stref dostępu. Nadal trzeba uwzględnić mocowanie ładunku i miejsce pracy urządzeń przeładunkowych.

## Sprawdź układ drzwi

Nazwa Open Side nie określa dokładnie konstrukcji. Pełna ściana otwierana i kilka oddzielnych par drzwi dają inny dostęp. Porównaj szerokość otworów, obecność słupków, zakres otwierania i próg. Obejrzyj wybrany wariant z otwartymi drzwiami.

Wzdłuż otwieranego boku pozostaw przestrzeń na skrzydła i obsługę towaru. Ustawienie tej strony przy ogrodzeniu może uniemożliwić wykorzystanie głównej zalety Open Side.

## Rozmiar i stan

Porównując wersje 20- i 40-stopowe, sprawdź dostępność oraz to, czy dana sztuka ma wysokość Standard czy High Cube. Więcej drzwi oznacza więcej zawiasów i uszczelek do oględzin. Masa i ładowność mogą różnić się od Standard o tej samej długości.

Zobacz [kategorię Open Side](/kontenery-open-side), a następnie [warianty w sklepie](/kontenery?typ=open_side). Jeśli decyduje wysokość, przeczytaj porównanie [Standard i High Cube](/poradnik/standard-czy-high-cube).`,
    body_de: `Wenn Sie häufig auf Ware weiter hinten im Container zugreifen, können reine Stirntüren den Ablauf erschweren. Open Side ergänzt den Zugang über die Längsseite und ermöglicht eine andere Organisation der Beladung.

## Wann hilft seitlicher Zugang?

Bei langen Bauteilen oder mehreren Materialgruppen kann die Seitenöffnung das Umräumen anderer Ware reduzieren. An einer Materialausgabe lassen sich Zugangsbereiche aufteilen. Ladungssicherung und der Arbeitsraum für Umschlaggeräte müssen weiterhin berücksichtigt werden.

## Türanordnung prüfen

Open Side legt die Konstruktion nicht vollständig fest. Eine durchgehend zu öffnende Seitenwand und mehrere getrennte Türpaare bieten unterschiedlichen Zugang. Vergleichen Sie lichte Öffnungen, Mittelpfosten, Schwenkbereich und Schwelle. Sehen Sie sich die gewählte Variante mit geöffneten Türen an.

Planen Sie entlang der geöffneten Seite Platz für Türflügel und Warenbewegung ein. Direkt an einem Zaun lässt sich der wesentliche Vorteil möglicherweise nicht nutzen.

## Größe und Zustand

Prüfen Sie beim Vergleich von 20 und 40 Fuß die Verfügbarkeit und ob die konkrete Einheit Standard- oder High-Cube-Höhe hat. Mehr Türen bedeuten mehr Scharniere und Dichtungen für die Prüfung. Eigengewicht und Nutzlast können von Standard gleicher Länge abweichen.

Besuchen Sie die [Kategorie Open Side](/de/open-side-container) und anschließend die [Shopvarianten](/de/container?typ=open_side). Ist die Höhe entscheidend, hilft der Vergleich [Standard oder High Cube](/de/ratgeber/standard-oder-high-cube).`,
  },
  {
    slug: "waga-i-ladownosc-kontenera",
    slug_de: "seecontainer-gewicht-und-nutzlast",
    title_pl: "Waga i ładowność kontenera morskiego: tara, brutto i CSC",
    title_de: "Seecontainer-Gewicht: Tara, Nutzlast und CSC-Schild",
    summary_pl: "Sprawdź, jak obliczyć ładowność z tary i masy brutto, odczytać tabliczkę CSC oraz ocenić ograniczenia podłogi i transportu.",
    summary_de: "So ermitteln Sie die Nutzlast aus Tara und Bruttomasse, lesen das CSC-Schild und prüfen Grenzen von Containerboden und Transport.",
    image: IMAGES.doorDetail,
    imageWidth: 1200,
    imageHeight: 896,
    alt_pl: "Zbliżenie uchwytu i pręta ryglującego niebieskie drzwi kontenera",
    alt_de: "Nahaufnahme von Griff und Verriegelungsstange einer blauen Containertür",
    cluster: "dimensions",
    related: ["wymiary-kontenerow", "nowy-czy-uzywany", "przygotowanie-miejsca"],
    sources: [hapag("20-standard"), csc, acep, ctu("Annex 7, packing and securing cargo")],
    body_pl: `## Jak obliczyć ładowność?

**Tara** to masa pustego kontenera. **Maksymalna masa brutto** obejmuje sam kontener i wszystko w środku. Różnica to maksymalna **ładowność** wynikająca z oznaczeń jednostki. Do ładunku dolicz masę palet, opakowań i materiałów do zabezpieczenia.

W dokumentacji Hapag-Lloyd przykładowy kontener 20′ Standard ma masę brutto 30 480 kg i tarę 2 350 kg. Różnica wynosi 28 130 kg. Dla wybranego wariantu Olborg sprawdź oznaczenia i dokumentację konkretnej jednostki.

## Co sprawdzić oprócz liczby kilogramów?

Ładowność nie wyznacza dopuszczalnego nacisku jednego punktu. Nogi maszyny, koła wózka lub paleta skupiająca znaczny ciężar wymagają sprawdzenia podłogi i rozłożenia obciążeń. Podaj rozmieszczenie ładunku i powierzchnię podparcia, jeśli chcesz ocenić przydatność kontenera do takiego zastosowania.

Przy transporcie sprawdź też limity pojazdu, przewoźnika i planowanej trasy. Obowiązujący limit może być niższy niż liczba na tabliczce. Pozostaw margines na zabezpieczenie i rzeczywistą masę wyposażenia. W przypadku dużego ładunku sprawdź również [wymiary drzwi i wnętrza](/poradnik/wymiary-kontenerow).

## Co mówi tabliczka CSC?

Tabliczka CSC zawiera dane zatwierdzenia bezpieczeństwa, w tym maksymalną masę brutto. Sama tabliczka nie wystarcza do potwierdzenia bieżącej przydatności transportowej: ustal termin następnego badania lub sprawdź, czy jednostka jest objęta programem ciągłych badań ACEP. Przewoźnik może wymagać dodatkowych danych i własnej akceptacji.

Jeśli potrzebujesz kontenera do międzynarodowego przewozu, podaj planowaną trasę i [zapytaj o dokumentację danej sztuki](/wycena). Przy zakupie do składowania porównaj [kontenery Standard](/kontenery-standard) i [aktualne warianty 20 stóp](/kontenery?size=20ft), a parametry ustal dla wybranego egzemplarza.`,
    body_de: `## Wie berechnet man die Nutzlast?

**Tara** ist die Masse des leeren Containers. Die **zulässige Bruttomasse** umfasst den Container und seinen gesamten Inhalt. Die Differenz ergibt die **Nutzlast** laut Kennzeichnung der Einheit. Paletten, Verpackung und Sicherungsmaterial zählen zur Ladung.

In den Flottendaten von Hapag-Lloyd hat ein 20-Fuß-Standardcontainer beispielsweise eine zulässige Bruttomasse von 30.480 kg und eine Tara von 2.350 kg. Die Differenz beträgt 28.130 kg. Prüfen Sie für Ihre Olborg-Variante die Kennzeichnung und die Unterlagen der angebotenen Einheit.

## Welche weiteren Grenzen sind wichtig?

Die Nutzlast beschreibt keine zulässige Punktlast. Maschinenfüße, Staplerräder oder schwere Lasten auf einer kleinen Palette beanspruchen den Boden anders als gleichmäßig verteilte Ware. Geben Sie die Verteilung und Auflageflächen an, wenn Sie die Eignung für eine solche Last klären möchten.

Beim Transport gelten außerdem die Grenzen des Fahrzeugs, des Frachtführers und der Strecke. Die niedrigere zulässige Grenze kann unter dem Wert auf dem Container liegen. Rechnen Sie Sicherungsmaterial und Zubehör mit ein. Bei großer Ladung zählen auch [Innenmaße und Türöffnung](/de/ratgeber/container-masse).

## Was steht auf dem CSC-Schild?

Das Schild enthält Angaben zur Sicherheitszulassung, darunter die zulässige Bruttomasse. Klären Sie für die konkrete Einheit auch den nächsten Prüftermin oder die laufende Erfassung in einem anerkannten Prüfprogramm (ACEP). Der Frachtführer kann zusätzliche Angaben und eine eigene Annahmeprüfung verlangen.

Für einen internationalen Transport nennen Sie Ihre Strecke und [fragen Sie nach den Unterlagen der konkreten Einheit](/de/angebot). Für die Lagerung vergleichen Sie [Standardcontainer](/de/standard-container) und [aktuelle 20-Fuß-Varianten](/de/container?size=20ft). Klären Sie die genauen Werte für den gewählten Container.`,
  },
  {
    slug: "ile-kosztuje-kontener-morski",
    slug_de: "was-kostet-ein-seecontainer",
    title_pl: "Ile kosztuje kontener morski? Cena zakupu i dostawy",
    title_de: "Was kostet ein Seecontainer? Kaufpreis und Lieferung",
    summary_pl: "Porównaj ceny nowych i używanych kontenerów oraz sprawdź, jak uwzględnić VAT, dostawę i przygotowanie miejsca w całym budżecie.",
    summary_de: "Vergleichen Sie Preise für neue und gebrauchte Seecontainer und planen Sie Mehrwertsteuer, Lieferung und Stellplatz ins Gesamtbudget ein.",
    image: "/images/standard-container-one-trip-blue.webp",
    imageWidth: 1600,
    imageHeight: 1200,
    alt_pl: "Niebieski kontener Standard z zamkniętymi drzwiami na utwardzonym placu",
    alt_de: "Blauer Standardcontainer mit geschlossenen Türen auf befestigtem Hof",
    cluster: "buying",
    related: ["nowy-czy-uzywany", "jak-dziala-dostawa", "przygotowanie-miejsca"],
    body_pl: `## Od czego zależy cena kontenera morskiego?

Zacznij od rozmiaru, układu drzwi i stanu. Dwie oferty „20 stóp” mogą dotyczyć innych wysokości lub innej konstrukcji. Jeśli potrzebujesz otwieranej ściany bocznej, porównuj [warianty Open Side](/kontenery-open-side), a przy zamkniętym magazynie z załadunkiem od czoła zacznij od [kontenerów Standard](/kontenery-standard). Sprawdź, czy cena dotyczy tego samego wariantu, który widnieje na zdjęciach i w opisie.

Przy porównaniu [nowych](/nowe-kontenery) i [używanych kontenerów](/kontenery-uzywane) uwzględnij przewidywane prace po zakupie. Cena używanego egzemplarza ma sens dopiero po sprawdzeniu podłogi, drzwi, uszczelek i ewentualnych napraw.

## Co doliczyć do ceny zakupu?

1. **Cena produktu.** Sprawdź aktualną kwotę dla wybranego wariantu. Porównuj ceny brutto z cenami brutto albo ceny netto z cenami netto.
2. **Dostawa.** Olborg podaje jedną stawkę standardową za zamówienie według kraju dostawy. Aktualne warunki i stawki są na [stronie dostawy kontenerów](/dostawa). Waluta widoczna w sklepie to PLN dla Polski i EUR dla Niemiec.
3. **Dodatkowe prace.** Sprawdź, czy potrzebujesz przygotowania podłoża, nietypowego ustawienia, dodatkowego sprzętu albo wyposażenia wewnętrznego. Jeśli standardowa dostawa nie wystarczy, uzgodnij zakres i cenę przed złożeniem zamówienia.

## Jak porównać konkretne oferty?

[Sprawdź ceny aktualnych ofert 20 stóp](/kontenery?size=20ft&sort=price_asc) albo [porównaj oferty 40 stóp](/kontenery?size=40ft&sort=price_asc). Zapisz wybrane warianty, aby po sprawdzeniu dojazdu wrócić do konkretnych cen i zdjęć. Jeżeli potrzebujesz wyceny nietypowego rozładunku, [podaj adres i opisz warunki](/wycena).`,
    body_de: `## Was beeinflusst den Preis eines Seecontainers?

Vergleichen Sie Länge, Türanordnung und Zustand. Zwei Angebote mit „20 Fuß“ können sich in Höhe und Aufbau unterscheiden. Für eine zu öffnende Längsseite beginnen Sie bei [Open-Side-Containern](/de/open-side-container); für ein Lager mit Stirnbeladung bei [Standardcontainern](/de/standard-container). Prüfen Sie, ob sich Preis, Bilder und Beschreibung auf dieselbe Variante beziehen.

Bei der Wahl zwischen [neuen](/de/neue-container) und [gebrauchten Seecontainern](/de/gebrauchte-container) rechnen Sie mit den Arbeiten, die nach dem Kauf anfallen können. Beurteilen Sie ein Gebrauchtangebot anhand von Boden, Türen, Dichtungen und bekannten Reparaturen.

## Welche Kosten kommen zum Kaufpreis hinzu?

1. **Produktpreis.** Prüfen Sie den aktuellen Preis der ausgewählten Variante. Vergleichen Sie Bruttopreise mit Bruttopreisen und Nettopreise mit Nettopreisen.
2. **Lieferung.** Olborg berechnet eine Standardpauschale je Bestellung nach Lieferland. Die aktuellen Beträge und Bedingungen stehen auf der [Seite zur Containerlieferung](/de/lieferung). Im Shop sehen Sie EUR für Deutschland und PLN für Polen.
3. **Zusatzarbeiten.** Klären Sie Untergrund, besondere Aufstellung, zusätzliches Gerät oder Innenausstattung. Falls die Standardlieferung nicht ausreicht, stimmen Sie Leistung und Preis vor der Bestellung ab.

## Wie vergleichen Sie konkrete Angebote?

[Aktuelle Preise für 20-Fuß-Container prüfen](/de/container?size=20ft&sort=price_asc) oder [40-Fuß-Angebote vergleichen](/de/container?size=40ft&sort=price_asc). Legen Sie Varianten auf die Merkliste, um nach der Zufahrtsprüfung zu den konkreten Preisen und Bildern zurückzukehren. Wenn Sie eine besondere Entladung benötigen, [geben Sie Lieferadresse und Bedingungen an](/de/angebot).`,
  },
  {
    slug: "kondensacja-w-kontenerze",
    slug_de: "kondenswasser-im-seecontainer",
    title_pl: "Skraplanie wody w kontenerze: jak ograniczyć wilgoć",
    title_de: "Kondenswasser im Seecontainer vermeiden",
    summary_pl: "Odróżnij przeciek od skraplania pary i sprawdź, jak suche opakowania, rozmieszczenie towaru oraz wentylacja wpływają na magazynowanie.",
    summary_de: "Erkennen Sie den Unterschied zwischen einer undichten Stelle und Kondenswasser und planen Sie Beladung, Luftwechsel und Lagerung danach.",
    image: "/images/open-side-container-blue-open.webp",
    imageWidth: 1024,
    imageHeight: 768,
    alt_pl: "Puste wnętrze kontenera widoczne przez otwartą dłuższą ścianę",
    alt_de: "Blick in den leeren Innenraum durch die geöffnete Längsseite",
    cluster: "care",
    related: ["nowy-czy-uzywany", "przygotowanie-miejsca", "kontener-open-side"],
    sources: [ctu("Annex 3, prevention of condensation damage")],
    body_pl: `## Dlaczego w szczelnym kontenerze pojawia się woda?

Para z powietrza osiada na zimnej blasze, gdy jej temperatura spada do punktu rosy. Wilgoć dostarczają m.in. mokry towar, drewno i opakowania. W materiale poświęconym transportowi CTU Code opisuje, jak krople powstają na zimniejszym suficie i spływają po ścianach. Ten sam mechanizm może wystąpić w kontenerze stojącym na placu.

Sprawdź, kiedy i gdzie woda się pojawia. Rozproszone krople na suficie po chłodnej nocy mogą wskazywać na kondensację, a woda gromadząca się przy jednym fragmencie uszczelnienia po opadach może wskazywać na przeciek. Obejrzyj dach, drzwi i uszczelki lub poproś o oględziny, zanim wybierzesz rozwiązanie.

## Co zrobić przed włożeniem towaru?

- Wstawiaj suchy towar, palety i opakowania. Nie zamykaj mokrych narzędzi lub tekstyliów razem z kartonami.
- Zostaw odstęp od ścian i umieść wrażliwy towar ponad podłogą, jeśli sposób składowania na to pozwala. Sprawdzaj narożniki, sufit i powierzchnie opakowań po zmianach temperatury.
- Rozważ pomiar wilgotności w miejscu składowania. Samo otwarcie drzwi może wprowadzić więcej wilgoci, gdy na zewnątrz jest ciepło i wilgotno, a wnętrze i towar są zimne.

## Kiedy potrzebny jest projekt wentylacji lub izolacji?

Papier, tekstylia i urządzenia elektroniczne mogą wymagać określonego zakresu wilgotności i temperatury. Sprawdź wymagania producenta towaru. Wentylację, izolację i ewentualne osuszanie dobiera się razem do warunków, miejsca i częstotliwości otwierania. Zwykły kontener Dry nie zapewnia stałego klimatu, a wykonanie dodatkowych otworów wymaga oceny konstrukcji.

Przed zakupem obejrzyj podłogę, dach i uszczelki zgodnie z [poradnikiem oceny używanego kontenera](/poradnik/nowy-czy-uzywany). Dla suchego towaru porównaj [kontenery Standard](/kontenery-standard), a przy wymagającym ładunku [opisz warunki w zapytaniu](/wycena).`,
    body_de: `## Warum bildet sich Wasser in einem dichten Container?

Wasserdampf schlägt sich auf dem Blech nieder, wenn seine Oberfläche bis zum Taupunkt abkühlt. Feuchtigkeit kann aus nasser Ware, Holz und Verpackung stammen. Der CTU Code beschreibt im Zusammenhang mit dem Transport, wie Tropfen an der kühleren Decke entstehen und Wasser an den Wänden herunterläuft. Derselbe Vorgang kann bei einem abgestellten Container auftreten.

Achten Sie darauf, wann und wo das Wasser auftritt. Verteilte Tropfen an der Decke nach einer kalten Nacht können auf Kondenswasser hindeuten. Wasser an einer einzelnen Dichtstelle nach Regen kann auf ein Leck hinweisen. Prüfen Sie Dach, Türen und Dichtungen oder lassen Sie die Ursache klären, bevor Sie Gegenmaßnahmen wählen.

## Was können Sie vor dem Einlagern tun?

- Lagern Sie Ware, Paletten und Verpackungen trocken ein. Stellen Sie nasse Werkzeuge oder Textilien getrennt von Kartons ab.
- Halten Sie Abstand zu den Wänden und lagern Sie empfindliche Güter, wenn möglich, oberhalb des Bodens. Kontrollieren Sie nach Temperaturwechseln Ecken, Decke und Verpackungen.
- Messen Sie bei Bedarf die Luftfeuchte am Lagerplatz. Bei schwülwarmer Außenluft und kaltem Innenraum oder Lagergut kann das Öffnen der Türen zusätzliche Feuchtigkeit einbringen.

## Wann sind Lüftung oder Dämmung zu planen?

Papier, Textilien und Elektronik können feste Grenzen für Temperatur und Luftfeuchte haben. Prüfen Sie die Vorgaben des Herstellers der Ware. Stimmen Sie Lüftung, Dämmung und gegebenenfalls Entfeuchtung auf Standort, Nutzung und Türöffnungen ab. Ein gewöhnlicher Dry-Container regelt das Klima nicht. Zusätzliche Öffnungen erfordern eine Prüfung der Konstruktion.

Prüfen Sie vor dem Kauf Boden, Dach und Dichtungen mit der [Checkliste für gebrauchte Container](/de/ratgeber/neu-oder-gebraucht). Vergleichen Sie für trockenes Lagergut [Standardcontainer](/de/standard-container) und [beschreiben Sie besondere Lageranforderungen in Ihrer Anfrage](/de/angebot).`,
  },
].map((guide) => ({ ...guide, reviewedAt: "2026-11-30" }));
