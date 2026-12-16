# Stil dieses Blogs

Claude liest diese Datei vor jedem Artikel zusätzlich zur CLAUDE.md im Repository.

## Zielgruppe
Familien in Deutschland mit Kindern vom Baby- bis zum Teenageralter, die einen hochwertigen Urlaub planen und
bereit sind, dafür mehr auszugeben: Familienhotels und Resorts der gehobenen Klasse, Fernreisen, Kreuzfahrten,
Ferienhäuser und Villen. Sie wollen wissen, welches Angebot zu Alter der Kinder, Reisezeit und Ansprüchen passt,
und was hinter Begriffen wie „Kinderclub“, „All inclusive“ oder „Familiensuite“ konkret steckt.

## Ton und Anrede
- Anrede: wie `anrede` in site.config.json (Sie), durchgehend.
- Ton: gehoben, ruhig und konkret, kurze Sätze, keine Werbesprache und keine Superlative ohne Beleg. Wir sprechen
  als „wir“; die Autoren erscheinen namentlich.
- Wir reisen nicht für Artikel und testen nicht selbst. Grundlage sind Angaben der Hotels, Veranstalter, Reedereien
  und Anbieter (mit Link und Stand), offizielle Hotelklassifizierungen (z. B. DEHOGA) und Tests Dritter
  (Stiftung Warentest/Finanztest, ADAC, ÖKO-TEST, Fachmagazine; mit Link und Testdatum).
- Hotelsterne (Klassifizierung) sind keine Bewertung von uns: immer als „5-Sterne-Hotel laut DEHOGA-Klassifizierung“
  o. Ä. mit Quelle nennen. Unsere Sterne (`bewertung:`) nur aus einer zitierten Testnote.
- Keine kopierten Gästebewertungen und keine Bewertungsdurchschnitte von Buchungsportalen.

## Themengrenzen
- Worüber dieser Blog schreibt: gehobene Familienreisen: Familienhotels und Resorts (Alpen, Mittelmeer, Fernziele),
  Kinderbetreuung und Familienangebote im Hotel, Fernreisen und Pauschalreisen mit Kindern, Kreuzfahrten für
  Familien, Ferienhäuser und Villen, Reiseplanung (Reisezeit, Flug, Transfer), Reisegepäck und Reisezubehör für die
  Familie (Amazon), Reiseschutz für Familien (Reiserücktritt, Auslandskranken) mit Bezug zur Reise.
- Partnerprogramme: vor allem Awin (Hotels, Veranstalter, Ferienhausanbieter, Reiseversicherer); Amazon für
  Gepäck und Reisezubehör.
- Worüber nicht (Ausschlüsse): Themen der anderen Blogs: Baby- und Kinderprodukte (Kinderwagen, Kindersitze,
  Kinderkleidung: mama-und-mehr.de), Reisen mit Hund und allgemeine Versicherungen (Tester-Helden), Fitnessgeräte,
  Padel, Werkzeug, Energie, Mähroboter, Finanzen für Selbstständige. Außerdem: Budget- und Last-Minute-Schnäppchen,
  Rucksack- und Campingreisen, Medizinprodukte mit Heilversprechen.

## Wörter und Wendungen, die wir nicht verwenden
- „ultimativ“, „Must-have“, „Traumurlaub garantiert“, „in der heutigen Zeit“, „Testsieger“ ohne Quelle
- „wir waren dort“, „unser Aufenthalt“, „wir haben getestet“ (außer in der Praxis-Notiz aus dem Content-Plan)

## Bildstil (echte Fotos, Titelbilder mit Titel, Grafiken aus Canva)

Ein Reisemagazin lebt von Fotos: Titelbilder und mindestens 4 Fotos je Artikel sind echte Fotos aus freien Quellen
(Skill /fotos; `"fotos": { "jeArtikel": 4 }` in site.config.json). Grafiken im Text kommen weiter aus Canva
(Skill /titelbild, Teil C).

- Farben: wie `farben` in site.config.json (Fläche `primaer` Bordeaux #5a1f33, Hervorhebung `akzent`
  Champagner-Gold, im Bild heller #c9a24a, Text `text`/`hintergrund`)
- Fotos: hell, warm, natürliches Licht, scharf und hochwertig (Meer, Berge, Pool, Suite, Strand, Region,
  Schiff von außen); Menschen nur klein, von hinten oder als Beiwerk, keine erkennbaren Kindergesichter
- Quellen: zuerst Unsplash (über die API), dann Openverse (Flickr, Wikimedia Commons), Pexels, Pixabay mit Lizenz für kommerzielle Nutzung
  (CC0, Public Domain, CC BY, CC BY-SA nur unverändert im Text); nie NC/ND, nie Fotos von Hotel-, Veranstalter-
  oder Buchungsseiten. Jedes Foto mit Bildnachweis (`src/content/blog/bilder/nachweise.json`)
- Ein Foto zeigt nur dann ein bestimmtes Hotel oder Schiff, wenn die Fotoseite das belegt; sonst neutral
  beschreiben und nie einem genannten Anbieter ein fremdes Foto zuordnen
- Titelbild: Foto als Hintergrund, links Bordeaux-Verlauf mit Kategorie in Champagner-Gold, dünner Goldlinie
  und Titel in Jost, unten Koffer-Zeichen und Blogname (scripts/titelbild-foto.js); ruhige linke Bildhälfte wählen
- Grafiken im Text (Schaubild, Vergleich, Steckbrief): helle Fläche (`flaeche`), Linien in `primaer`,
  Hervorhebungen in `akzent`, flache Symbole statt Fotos, große Schrift
- Titeltext im Bild: kurz (höchstens 6 Wörter), sinngleich mit dem Artikeltitel, ohne Jahreszahl
- Nie: Screenshots von Buchungsportalen, fremde Logos und Marken im Vordergrund, Preise, Siegel oder
  „Testsieger“-Plaketten im Bild

## Fachbegriffe und Schreibweisen
Deutsch für Deutschland (de-DE). „Familienhotel“, „Kinderclub“, „Familiensuite“, „All inclusive“, „Halbpension“,
„Reiserücktrittsversicherung“; Hotel- und Schiffsnamen wie beim Anbieter. Altersangaben als „ab 3 Jahren“.
