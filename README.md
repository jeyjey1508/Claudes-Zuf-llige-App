# Dämmer

**Einschlafen mit zufälligen Bildern statt Gedankenkarussell.**

Du liegst im Bett, dein Kopf plant den nächsten Tag, spielt Gespräche nach, macht sich Sorgen. Dämmer unterbricht das: Eine ruhige Stimme nennt dir in langsamem Tempo zufällige, harmlose Dinge („Leuchtturm … Kirsche … ein samtiger Elch auf dem Mond“). Du stellst dir jedes kurz vor. Dein Gehirn kann damit nichts planen und nichts lösen. Es rutscht in den Zustand, in dem es kurz vor dem Einschlafen sowieso ist.

## Die Idee dahinter

Die Technik heißt **kognitives Mischen** (*cognitive shuffle*) und stammt vom Kognitionswissenschaftler Luc Beaudoin (Simon Fraser University). Kurz vor dem Einschlafen zerfallen die Gedanken in lose, zusammenhanglose Bilder (hypnagoge Bilder). Wer sich absichtlich zufällige Bilder vorstellt, ahmt diesen Zustand nach und blockiert gleichzeitig das Grübeln. Die Forschung ist noch jung, erste Studien sind vielversprechend.

## Was die App kann

- **Vier Modi**
  - *Gemischt*: vor allem einzelne Wörter, jedes fünfte Mal eine kleine Traumszene
  - *Buchstabenreise*: die Originalmethode, sieben Dinge mit demselben Anfangsbuchstaben, dann ein neuer
  - *Nur Wörter*
  - *Traumbilder*: ein Generator für absurde kleine Szenen mit korrekter deutscher Grammatik („Eine Hängematte in einem Zugabteil, die eine Decke ausbreitet“). Das ergibt viele tausend Kombinationen.
- **Wird von selbst langsamer und leiser.** Die Pausen zwischen den Bildern werden im Lauf der Sitzung bis zu 70 % länger, die Stimme leiser, die Schrift dunkler.
- **Hintergrundklänge**, komplett im Browser erzeugt: Rauschen, Regen, Meer (mit langsamen Wellen). Sie blenden zum Timer-Ende aus oder laufen auf Wunsch die ganze Nacht.
- **Ankommen**: optional eine Minute geführtes Atmen (4 Sekunden ein, 6 aus).
- **Gedanken-Parkplatz**: Was dir noch einfällt, schreibst du vorher auf. Am nächsten Morgen zeigt Dämmer es dir von selbst wieder an. Dann muss dein Kopf es nicht festhalten.
- **„Noch wach?“**: Tippen nach dem Ende startet eine kurze zweite Runde ohne Einleitung.
- **Schlafzyklen-Hinweis**: zeigt, wann du nach 4, 5 oder 6 Zyklen à 90 Minuten am leichtesten aufwachst.
- Schwarzer Bildschirm, warme Schrift ohne Blauanteil, Display bleibt während der Sitzung an (Wake Lock).
- **Offline-fähig und installierbar** (PWA). Kein Konto, kein Server, keine Daten verlassen das Gerät.

## Benutzen

Es gibt keinen Build-Schritt. Irgendein statischer Webserver reicht:

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Damit es auf dem Handy installierbar ist, braucht es HTTPS. Am einfachsten: **GitHub Pages** für dieses Repo aktivieren (Settings › Pages › Branch wählen). Dann auf dem Handy die Seite öffnen und „Zum Home-Bildschirm hinzufügen“ wählen.

**Stimme:** Dämmer nutzt die Sprachausgabe des Geräts. Auf dem iPhone unter *Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen › Deutsch* eine „Erweitert“- oder „Premium“-Stimme laden, die klingt deutlich ruhiger.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Oberfläche |
| `styles.css` | Gestaltung (bewusst nur dunkel) |
| `app.js` | Logik: Generatoren, Stimme, Klänge, Sitzung, Parkplatz |
| `data.js` | Wortmaterial: ca. 380 Substantive mit Genus, Adjektive, Orte, Handlungen |
| `sw.js`, `manifest.webmanifest` | Offline-Cache und Installierbarkeit |
| `scripts/build-single.js` | baut `dist/daemmer.html`, die ganze App als eine Datei |
| `scripts/make-icons.js` | erzeugt die PNG-Icons aus `icons/icon.svg` |

Beim Wortmaterial gelten Regeln (siehe Kopf von `data.js`): konkret, gut vorstellbar, emotional neutral. Nichts mit Arbeit, Geld, Krankheit oder Beziehungen, also nichts, worüber man grübeln könnte.

## Falls du es irgendwann verkaufen willst

- **Markt:** Schlaf-Apps gehören zu den umsatzstärksten Kategorien im Gesundheitsbereich. Für kognitives Mischen gibt es international praktisch nur Beaudoins eigene App *mySleepButton* (englisch). Auf Deutsch ist der Platz quasi frei.
- **Was Dämmer abhebt:** deutsche Sprache, der Traumbilder-Generator, der Gedanken-Parkplatz, keine Anmeldung, offline.
- **Mögliches Modell:** Kern kostenlos. Premium (zum Beispiel 2,99 €/Monat oder 19,99 € einmalig) mit professionell eingesprochenen Stimmen statt Systemstimme, Themenpaketen (Meer, Wald, Weltraum, Kinder-Version für Eltern), mehr Klängen und Einschlafgeschichten aus generierten Szenen.
- **Nächste technische Schritte dafür:** mit Capacitor als echte iOS/Android-App verpacken (dann läuft Audio auch bei gesperrtem Bildschirm zuverlässig), Stimmen als Audiodateien einsprechen lassen, englische Version (das Wortmaterial ist schon sauber getrennt).

## Bekannte Grenzen

- Ob Sprachausgabe und Klang bei **ausgeschaltetem** Bildschirm weiterlaufen, hängt vom Browser ab. Deshalb hält Dämmer den Bildschirm während der Sitzung an (schwarz, OLED-freundlich). Nach dem Timer darf er wieder ausgehen.
- Die Qualität der Stimme hängt von den installierten Systemstimmen ab.
- Dämmer ersetzt keine ärztliche Behandlung bei Schlafstörungen.
