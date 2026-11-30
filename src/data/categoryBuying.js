export const CATEGORY_BUYING_GUIDES = {
  "wymiary-kontenerow": ["container-masse", "Jak porównać wymiary kontenerów", "Containermaße richtig vergleichen"],
  "waga-i-ladownosc-kontenera": ["seecontainer-gewicht-und-nutzlast", "Masa i ładowność kontenera", "Gewicht und Nutzlast"],
  "standard-czy-high-cube": ["standard-oder-high-cube", "Standard czy High Cube?", "Standard oder High Cube?"],
  "kontener-open-side": ["open-side-container", "Poradnik o drzwiach bocznych", "Ratgeber zu Seitentüren"],
  "nowy-czy-uzywany": ["neu-oder-gebraucht", "Porównaj nowy i używany kontener", "Neue und gebrauchte Container vergleichen"],
  "ile-kosztuje-kontener-morski": ["was-kostet-ein-seecontainer", "Co wpływa na cenę kontenera?", "Was bestimmt den Containerpreis?"],
};

// The buyer’s next decision differs between length, door configuration and condition pages.
export const CATEGORY_BUYING = {
  size10: {
    related: ["size20", "standard", "new"],
    guide: "wymiary-kontenerow",
    pl: ["Mały plac, inny układ wnętrza", "Porównując 10 i 20 stóp, przyłóż miarkę także do najdłuższego przedmiotu i policz, ile miejsca zostanie po otwarciu drzwi. Jeśli planujesz regały po obu stronach, sprawdź szerokość przejścia po ich zamontowaniu."],
    de: ["Wenig Stellfläche, weniger Innenraum", "Messen Sie beim Vergleich von 10 und 20 Fuß auch den längsten Gegenstand und den Platz vor den geöffneten Türen. Bei Regalen auf beiden Seiten ist die freie Gangbreite entscheidend."],
  },
  size20: {
    related: ["standard", "highCube", "openSide", "size40"],
    guide: "wymiary-kontenerow",
    pl: ["Porównaj 20-stopowe kontenery na tych samych warunkach", "Przy zestawianiu cen ustaw ten sam stan i rynek dostawy. Jeżeli różni się typ drzwi albo wysokość, porównaj światło otworu i miejsce wokół kontenera przed wyborem tańszej oferty."],
    de: ["20-Fuß-Container unter gleichen Bedingungen vergleichen", "Wählen Sie für den Preisvergleich denselben Zustand und dasselbe Lieferland. Bei unterschiedlicher Höhe oder Türbauart vergleichen Sie zuerst die freie Öffnung und den Platz rund um den Container."],
  },
  size40: {
    related: ["size20", "highCube", "standard", "used"],
    guide: "waga-i-ladownosc-kontenera",
    pl: ["Jeden dłuższy kontener czy dwa krótsze?", "Jeden kontener 40 stóp ma długą, nieprzerwaną przestrzeń. Dwa krótsze mogą ułatwić podział zapasów i dostęp z różnych stron. Porównaj układ placu, liczbę operacji rozładunkowych i kompletne koszty zamówienia."],
    de: ["Ein langer Container oder zwei kürzere Einheiten?", "Ein 40-Fuß-Container bietet durchgehenden Innenraum. Zwei kürzere Einheiten können die Trennung der Bestände und den Zugang erleichtern. Vergleichen Sie Stellfläche, Aufwand für das Abladen und den Bestellgesamtpreis."],
  },
  standard: {
    related: ["highCube", "openSide", "size20", "used"],
    guide: "standard-czy-high-cube",
    pl: ["Kiedy dopłata za inną konstrukcję ma sens?", "Porównaj jeden cykl załadunku i rozładunku. Gdy palety mieszczą się w drzwiach czołowych i pobierasz je w kolejności, Standard może być wystarczający. Jeśli materiał musi pozostać dostępny z boku, uwzględnij Open Side w porównaniu."],
    de: ["Wann lohnt sich eine andere Bauart?", "Gehen Sie einen typischen Ladezyklus durch. Passen die Paletten durch die Stirntür und werden sie der Reihe nach entnommen, kann Standard ausreichen. Muss die Ware seitlich erreichbar bleiben, vergleichen Sie Open Side."],
  },
  highCube: {
    related: ["standard", "size20", "size40", "openSide"],
    guide: "standard-czy-high-cube",
    pl: ["Sprawdź prześwit zarówno na placu, jak i w drzwiach", "Wyższe wnętrze ułatwia ustawienie regałów, ale nie przesądza o obciążeniu podłogi. Przed zakupem sprawdź wysokość bramy i drogę rozładunku, a przy ładunku na palecie zmierz całość razem z paletą."],
    de: ["Durchfahrt und Türhöhe getrennt prüfen", "Der höhere Innenraum kann Platz für Regale schaffen. Die Bodenbelastbarkeit ist ein anderer Wert. Prüfen Sie Zufahrt und Entladeweg und messen Sie das Packstück zusammen mit seiner Palette."],
  },
  openSide: {
    related: ["standard", "highCube", "size20", "size40"],
    guide: "kontener-open-side",
    pl: ["Sprawdź układ drzwi na zdjęciach otwartego kontenera", "Porównaj podział skrzydeł, próg i rzeczywistą szerokość otworu. Jeśli zamierzasz wyjmować długie elementy wózkiem, uwzględnij miejsce na drzwi i obrót wózka. Długość kontenera nie określa szerokości wolnego otworu."],
    de: ["Die Türanordnung am geöffneten Container prüfen", "Vergleichen Sie Türsegmente, Schwelle und freie Öffnungsbreite. Bei Langgut mit Stapler benötigen die Türen und die Rangierbewegung Platz. Die Containerlänge allein beschreibt die freie Öffnung nicht."],
  },
  used: {
    related: ["new", "standard", "highCube", "size20"],
    guide: "nowy-czy-uzywany",
    pl: ["Porównaj stan, a potem całkowity koszt", "Przy tym samym rozmiarze przyjrzyj się podłodze, domykaniu drzwi i śladom napraw. Jeśli potrzebujesz dokumentacji do transportu albo określonej szczelności, poproś o potwierdzenie dla wybranego egzemplarza przed zamówieniem."],
    de: ["Erst den Zustand, dann die Gesamtkosten vergleichen", "Prüfen Sie bei gleicher Größe den Boden, den Türschluss und Hinweise auf Reparaturen. Benötigen Sie Beförderungsunterlagen oder eine bestimmte Dichtheit, lassen Sie diese vor der Bestellung für die angebotene Einheit bestätigen."],
  },
  new: {
    related: ["used", "standard", "highCube", "openSide"],
    guide: "nowy-czy-uzywany",
    pl: ["Sprawdź, co obejmuje oferta nowego kontenera", "Jeśli zależy Ci na historii One Trip, konkretnym kolorze lub osłonie zamka, sprawdź te dane przy wybranej ofercie. Wycenę porównuj przy tej samej konfiguracji drzwi i tym samym kraju dostawy."],
    de: ["Den Lieferumfang eines neuen Containers prüfen", "Wenn One-Trip-Historie, ein bestimmter Farbton oder ein Schlosskasten wichtig sind, prüfen Sie diese Angaben im konkreten Angebot. Vergleichen Sie Preise bei gleicher Türbauart und gleichem Lieferland."],
  },
};
