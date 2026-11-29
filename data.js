/* Dämmer – Wortmaterial
 *
 * Regeln für die Auswahl (wichtig für die Wirkung):
 *  - konkret und leicht vorstellbar (ein Bild, kein Begriff)
 *  - emotional neutral bis freundlich: nichts Bedrohliches, nichts mit Arbeit,
 *    Geld, Krankheit, Beziehungen – also nichts, worüber man grübeln könnte
 *  - Wörter untereinander möglichst ohne Zusammenhang
 *
 * Format: "Wort Genus" mit m / f / n, getrennt durch |
 */
window.DAEMMER_DATA = {
  words: {
    A: "Apfel m|Ananas f|Anker m|Ameise f|Aquarium n|Ast m|Auster f|Avocado f|Akkordeon n|Amsel f|Alpaka n|Armband n|Aprikose f|Atlas m|Ahorn m|Antenne f|Ampel f|Apfelbaum m|Albatros m|Allee f|Aster f|Abendrot n",
    B: "Banane f|Ballon m|Birke f|Brücke f|Bleistift m|Boot n|Biene f|Brezel f|Berg m|Blume f|Briefmarke f|Bach m|Besen m|Buch n|Badewanne f|Bambus m|Bernstein m|Birne f|Bohne f|Brunnen m|Burg f|Butterbrot n|Blaubeere f|Bilderrahmen m|Bauernhof m|Bücherregal n",
    D: "Dachs m|Dampfer m|Decke f|Delfin m|Düne f|Dattel f|Daunenkissen n|Dorf n|Dose f|Dampflok f|Distel f|Domino n|Dachboden m|Dreirad n|Dudelsack m|Diamant m|Drossel f|Docht m|Dachrinne f|Dirigentenstab m",
    E: "Eichhörnchen n|Elefant m|Eule f|Erdbeere f|Eimer m|Eisberg m|Ente f|Efeu m|Eiche f|Eisenbahn f|Esel m|Eiswaffel f|Etui n|Erbse f|Eidechse f|Eierbecher m|Einhorn n|Elch m|Enzian m|Eiszapfen m",
    F: "Fahrrad n|Feder f|Fenster n|Fisch m|Flamingo m|Fuchs m|Floß n|Feige f|Fernrohr n|Fichte f|Fass n|Flöte f|Frosch m|Fächer m|Faden m|Fontäne f|Fallschirm m|Fischerboot n|Felsen m|Fingerhut m|Fähre f|Federball m|Fliegenpilz m",
    G: "Giraffe f|Gitarre f|Garten m|Gans f|Gurke f|Gletscher m|Gießkanne f|Globus m|Glocke f|Gondel f|Gras n|Glühwürmchen n|Gewächshaus n|Gämse f|Geige f|Gugelhupf m|Gartenzaun m|Grashüpfer m|Granatapfel m|Gummistiefel m|Gartenschlauch m",
    H: "Hase m|Hängematte f|Haus n|Heuballen m|Himbeere f|Hut m|Holzlöffel m|Hafen m|Hirsch m|Honig m|Harfe f|Heißluftballon m|Hummel f|Hagebutte f|Hufeisen n|Hügel m|Hütte f|Haselnuss f|Holunder m|Handschuh m|Hausboot n|Hahn m",
    K: "Katze f|Kerze f|Kirsche f|Koffer m|Kompass m|Kanu n|Kastanie f|Kiefer f|Kissen n|Kaktus m|Klavier n|Kolibri m|Korb m|Kreide f|Kürbis m|Karussell n|Kiesel m|Kamel n|Kakao m|Kirchturm m|Kranich m|Kokosnuss f|Kleeblatt n|Kaminfeuer n|Knopf m|Kaffeekanne f",
    L: "Laterne f|Leuchtturm m|Löwe m|Libelle f|Lavendel m|Leiter f|Limonade f|Lama n|Lampe f|Lebkuchen m|Linde f|Löffel m|Lagerfeuer n|Lupe f|Lorbeer m|Luftballon m|Lokomotive f|Lärche f|Lesesessel m|Löwenzahn m|Liegestuhl m",
    M: "Mond m|Muschel f|Mohn m|Maus f|Melone f|Mühle f|Mantel m|Möwe f|Marienkäfer m|Moos n|Murmel f|Mandarine f|Mütze f|Mosaik n|Mango f|Maulwurf m|Marmelade f|Mikroskop n|Magnet m|Maiskolben m|Milchkanne f|Marktstand m",
    N: "Nest n|Nuss f|Nebel m|Nashorn n|Nadel f|Narzisse f|Nachtigall f|Notizbuch n|Nudel f|Nilpferd n|Nelke f|Netz n|Nordlicht n|Nähmaschine f|Nachttischlampe f",
    O: "Orange f|Orgel f|Otter m|Oase f|Olive f|Ofen m|Ozean m|Orchidee f|Obstkorb m|Oboe f|Ohrensessel m|Origami n",
    P: "Pinguin m|Papagei m|Palme f|Pfirsich m|Pilz m|Pinsel m|Pflaume f|Puppe f|Pfau m|Pony n|Paddelboot n|Picknickkorb m|Postkarte f|Pfeffermühle f|Puzzle n|Pelikan m|Pusteblume f|Parkbank f|Pantoffel m|Pyramide f|Papierflieger m|Pfannkuchen m",
    R: "Regenbogen m|Rose f|Rabe m|Rucksack m|Radieschen n|Rentier n|Rakete f|Rosine f|Reh n|Ruderboot n|Regenschirm m|Rhabarber m|Ring m|Rinde f|Riesenrad n|Robbe f|Rotkehlchen n|Rührschüssel f|Rasen m|Rollschuh m",
    S: "Sonnenblume f|Schaf n|Schneemann m|Segelboot n|Seestern m|Schmetterling m|Stern m|Sand m|Schaukel f|Schnecke f|Spiegel m|Stuhl m|Schildkröte f|Socke f|Seifenblase f|Strohhut m|Sessel m|Schlitten m|Stachelbeere f|Schwan m|Schokolade f|Seepferdchen n|Sandburg f|Spinnrad n|Sternschnuppe f|Schneekugel f|Seerose f",
    T: "Tulpe f|Teekanne f|Tannenzapfen m|Trompete f|Teppich m|Tomate f|Taube f|Tiger m|Traktor m|Trommel f|Teddybär m|Tasse f|Tukan m|Turm m|Treppe f|Tintenfisch m|Taschenlampe f|Thermoskanne f|Traube f|Tannenbaum m|Tischtennisball m",
    U: "Uhr f|Ufer n|Uhu m|Unterseeboot n|Urwald m|Untertasse f",
    W: "Wal m|Wolke f|Wald m|Waffel f|Wiese f|Windmühle f|Wasserfall m|Walnuss f|Wollknäuel n|Wecker m|Weide f|Wassermelone f|Waschbär m|Wagen m|Wellensittich m|Wetterhahn m|Weinberg m|Wiege f|Würfel m|Wurzel f|Weidenkorb m|Wäscheleine f",
    Z: "Zebra n|Zitrone f|Zelt n|Zimt m|Zug m|Zaun m|Zwiebel f|Zeppelin m|Zirkuszelt n|Zahnbürste f|Zauberhut m|Ziege f|Zuckerwatte f|Zypresse f|Zinnsoldat m|Zuckerdose f|Zwetschge f"
  },

  /* Adjektive für Traumbilder. Werden passend dekliniert:
   * ein samtiger / eine samtige / ein samtiges */
  adjectives: [
    "samtig", "gläsern", "winzig", "riesig", "schläfrig", "golden", "silbern",
    "gestreift", "gepunktet", "flauschig", "leuchtend", "hölzern", "weich", "warm",
    "schwebend", "uralt", "durchsichtig", "kariert", "wollig", "kupfern", "schimmernd",
    "blau", "grün", "honigfarben", "pelzig", "gemütlich", "geduldig", "freundlich",
    "leise", "rund", "bunt", "gefiedert", "nebelgrau", "moosgrün", "gestrickt",
    "verschlafen", "glitzernd", "federleicht", "sanft", "still", "zufrieden", "gähnend"
  ],

  /* Orte (fertige Phrasen) */
  places: [
    "auf dem Mond", "im Schnee", "in einer Teetasse", "auf einer Wolke", "am Meeresgrund",
    "im Bücherregal", "in einem Kornfeld", "im Mondlicht", "auf einer Fensterbank", "am Strand",
    "in einer Schneekugel", "auf einem Ast", "im Nebel", "in einem Zugabteil",
    "auf einem Seerosenblatt", "neben einem Kamin", "im Herbstlaub", "in der Wüste",
    "auf dem Dach", "im warmen Regen", "zwischen zwei Wolken", "in einem Einmachglas",
    "auf einer Hängebrücke", "in einer Hosentasche", "unter einem Pilz", "auf einem Karussell",
    "in einem Leuchtturm", "auf einer Blumenwiese", "in einem Ruderboot", "im Sonnenaufgang"
  ],

  /* Relativsatz-Enden: "…, der / die / das [phrase]" */
  verbs: [
    "langsam schwimmt", "leise summt", "Tee trinkt", "ein Buch liest", "Klavier spielt",
    "Seifenblasen pustet", "im Kreis tanzt", "Kekse backt", "Sterne zählt", "gähnt",
    "ein Lied pfeift", "Wolken malt", "einen Schal strickt", "Schlittschuh läuft",
    "auf einen Zug wartet", "Laternen anzündet", "Briefe schreibt", "im Gras liegt",
    "Muscheln sammelt", "die Augen schließt", "Kakao umrührt", "einen Drachen steigen lässt",
    "Tulpen gießt", "Purzelbäume schlägt", "Schneeflocken fängt", "leise schnarcht",
    "eine Decke ausbreitet", "Honig nascht", "zum Mond winkt", "Kreise ins Wasser malt"
  ]
};
