# Tester-Helden und Luxus-Familienurlaub: Arbeitsregeln

Ein Repository für zwei Blogs mit gleichem Aufbau (Magazinlayout, Siegel und Sterne, eigener Content-Plan je Blog):

- **Tester-Helden** (tester-helden.de, Ordner `sites/testhelden`): Produkte und Dienstleistungen für Privatpersonen
  in Deutschland.
- **Luxus-Familienurlaub** (luxus-familienurlaub.de, Ordner und Blog-ID `luxusfamilienurlaub`): gehobene
  Familienreisen (Familienhotels, Resorts, Fernreisen, Kreuzfahrten, Ferienhäuser). Vor allem Awin, dazu Amazon für
  Gepäck und Reisezubehör.

Die Regeln gelten für beide Blogs; wo ein Blog abweicht, steht es dabei. Geld verdienen die Blogs auf zwei Wegen, oft
im selben Artikel:

- **Amazon** (Produkte, `produkt:`-Links, Tracking-ID `amazonTag`)
- **Partnernetzwerke** Awin und financeAds (Verträge und Dienstleistungen wie Versicherungen oder Ferienwohnungen,
  `anbieter:`-Links und `vergleich:`-Tabellen)

Das System verbindet die Repositories `affiliate-blogs` (Amazon) und `partner-blogs` (KMU-Wissen). Dort nichts ändern,
auch nicht an deren Content-Plänen. Jeder Blog ist ein Astro-Projekt unter `sites/<ordner>/` mit eigenem
Vercel-Projekt (Root Directory `sites/<ordner>`). Affiliate-System und Prüfskript gibt es nur einmal in
`packages/affiliate/`.

```
CLAUDE.md                         diese Regeln
betreiber.json                    Betreiberangaben für Impressum/Datenschutz (zentral)
.claude/skills/                   /keywords, /naechste-artikel, /produkte-pruefen, /anbieter-pruefen, /partner-abgleich,
                                  /freigeben, /artikel-aktualisieren, /titelbild, /fotos, /logo
packages/affiliate/               Remark-Plugins für produkt:-, anbieter:-Links und vergleich:-Tabellen, HinweisBox,
                                  Prüfskript (affiliate-check), strukturierte Daten
sites/vorlage/                    Ausgangspunkt für neue Blogs (nicht veröffentlichen)
sites/testhelden/                 der Blog Tester-Helden (Ordner und Blog-ID bleiben „testhelden“)
sites/luxusfamilienurlaub/        der Blog Luxus-Familienurlaub (gleicher Aufbau wie sites/testhelden; darunter
                                  dieselben Dateien, dazu public/schriften/ mit der Schrift Jost)
  site.config.json                blogId, Name, Domain, Sprache, Anrede, amazonTag, Farben, Hosting,
                                  canva (ordnerId, vorlageId), autoren, logo (datei, zeichen),
                                  partnernetzwerke (awin.publisherId, financeads.adspaceId)
                                  (optional "betreiber": einzelne Felder aus betreiber.json überschreiben)
  STIL.md                         Ton, Zielgruppe, Themengrenzen, Bildstil
  affiliate/produkte.json         geprüfte Amazon-Produkte (aus Tab Produkte)
  affiliate/anbieter.json         Kategorien und freigegebene Anbieter (aus Tab Anbieter und Kategorien)
  src/content/blog/<slug>.md      die Artikel (Dateiname = Slug, URL https://<domain>/blog/<slug>/)
  src/content/blog/bilder/        Titelbilder <slug>.jpg und Grafiken im Text (aus Canva), bei Foto-Blogs auch
                                  Fotos und nachweise.json (Bildnachweise, Skill /fotos)
  src/inhalte/ueber-uns.md        Text der Über-uns-Seite
  src/inhalte/autoren/<schluessel>.jpg|png   Fotos der Autoren
  src/inhalte/logo.svg, logo-zeichen.svg, logo-entwurf.json   Logo (Skill /logo)
```

Befehle (im Repository-Wurzelverzeichnis):

- `npm install`: einmal pro Sitzung bzw. nach neuem Blog
- `npm run check -w sites/<ordner>`: Prüfskript (Exit-Code 1 bei Fehlern)
- `npm run build -w sites/<ordner>`: Prüfung + Astro-Build + Prüfung der gebauten Seite
- `npm run dev -w sites/<ordner>`: Dev-Server (zeigt auch Entwürfe mit `draft: true`)
- `npm test`: Tests des Affiliate-Pakets (inkl. Ende-zu-Ende-Build)
- `npm run neuer-blog -- --domain … --blog-id … --name … --sprache de-DE [--anrede du] [--ordner …] [--tag …-21] [--farben …]`
- `npm run farben-pruefen -- "<Vorschlag 1>" "<Vorschlag 2>" "<Vorschlag 3>"`
- `npm run fotos-suchen -- "<Suchbegriff>" [--quelle alle|unsplash|openverse] [--quer] [--nur-bearbeitbar] [--vorschau <ordner>]`
  (Unsplash und Openverse, Kontaktabzug)
- `npm run foto-laden -- --site sites/<ordner> --unsplash <id> | --openverse <id> --datei <name>.jpg [--titelbild "<Titel>" --kategorie …]`
  (Lizenzabgleich, Download, Bildnachweis; Skill `/fotos`)
- `LOGO_WERKZEUG=/tmp/logo-werkzeug npm run logo -- --site sites/<ordner> <a.json> <b.json> --aus <ordner>`
  (Skill `/logo`). cdn.jsdelivr.net ist in der Cloud-Umgebung gesperrt: Schriften vorher mit
  `npm install --prefix /tmp/logo-werkzeug @fontsource/<schrift>` holen und die `.woff`-Dateien
  (`<schrift>-latin-<schnitt>-normal.woff`) nach `/tmp/logo-schriften/` kopieren.

## Content-Plan

- Je Blog ein eigenes Google Sheet mit gleichem Aufbau (Zugriff über den Google-Drive-/Sheets-Connector). Skills, die
  „den Content-Plan“ öffnen, nehmen das Sheet des jeweiligen Blogs; ohne Blog-Angabe beide nacheinander.

  | Blog-ID | Sheet | Spreadsheet-ID |
  | --- | --- | --- |
  | `testhelden` | „Content-Plan Testhelden“ | `1UCa6AM8KxHqtnUdqkDWiHGDfjGauzxWPwyVidQrKIvw` |
  | `luxusfamilienurlaub` | „Content-Plan Luxus-Familienurlaub“ | `1aT2tI0B80VTEnuk9JfeecIJEoXoTCu-3gi1RwLIV33A` |

  Links: https://docs.google.com/spreadsheets/d/1UCa6AM8KxHqtnUdqkDWiHGDfjGauzxWPwyVidQrKIvw/edit und
  https://docs.google.com/spreadsheets/d/1aT2tI0B80VTEnuk9JfeecIJEoXoTCu-3gi1RwLIV33A/edit
- Tabs: **Blogs**, **Keywords**, **Produkte**, **Anbieter**, **Kategorien**, **Partnerprogramme**, **Autoren**, dazu
  „Listen“ (erlaubte Werte, SERP-Faktoren) und „Anleitung“. Gebietsschema de_DE: Formeln mit `;` und Dezimalkomma.
- Farbe der Spaltenköpfe: blau = Nutzer, grün = Claude, braun = beide, grau = Formel.
- **Formelspalten nie beschreiben, auch nicht mit leeren Werten** (ARRAYFORMULA in Zeile 1): Keywords **I „Score“**,
  **O „Provision laut Programm“** und **Y „Wert“**. Neue Keyword-Zeilen deshalb abschnittsweise schreiben
  (A:H, J:N, P:X) oder mit `null` in den Formelspalten.
- Zeilen nie löschen; Verworfenes bekommt Status „Verworfen“ + Grund in „Notiz“.
- In Zeilen, die der Nutzer bearbeitet hat, nur Status, Slug, URL, Veröffentlicht am, PR / Vorschau und Notiz ändern.
- Datumswerte als `TT.MM.JJJJ` mit `USER_ENTERED` schreiben. Zeilen mit „BEISPIEL“ in der Notiz ignorieren.

Spalten:

- **Blogs:** Blog-ID | Domain | Nische / Themen | Land (Sistrix-Index) | Wettbewerber (Domains) | Ausschlüsse | Max. Artikel/Woche | Auto-Freigabe ab Score | Aktiv | Amazon-Tracking-ID
- **Keywords:** ID (K-0001 fortlaufend) | Blog-ID | Haupt-Keyword | Neben-Keywords | Suchvolumen | Konkurrenz (0–100) | Suchintention | SERP-Chance | *Score* | Saison (Gipfel) | Artikeltyp | Priorität (1–3) | Status | Programm (Tab Partnerprogramme) | *Provision laut Programm* | Autor (Schlüssel) | Produkte / Anbieter (Schlüssel, Komma) | Slug | URL | Veröffentlicht am | PR / Vorschau | Notiz | Recherchiert am | CPC (€) | *Wert*
- **Produkte:** Keyword-ID | Blog-ID | Produktname | ASIN | Amazon-Link (ohne Tracking) | Quelle | Geprüft (ja/nein/ersetzt) | Produkt-Schlüssel | Notiz | Geprüft am | API-Check | Titel laut Amazon | API-Check am
- **Anbieter:** Schlüssel | Blog-ID | Name | Kategorien (Schlüssel, Komma) | Netzwerk | Partnerschaft | Tracking-Link | Quelle (Preisseite) | Preis ab (€) | Einheit | Preis-Hinweis | Geeignet für | Merkmale („Merkmal: Wert; …“) | Geprüft am | Freigegeben | Notiz
- **Kategorien:** Schlüssel | Blog-ID | Name | Merkmale (mit `;` getrennt, höchstens 4, kurze Namen) | Notiz
- **Partnerprogramme:** Netzwerk | Programm | Anbieter-Schlüssel | Kategorie | Provision laut Programm | Cookie-Laufzeit | EPC (aus dem Account) | Status | Quelle / Stand | Notiz.
  Amazon steht hier mit einer Zeile je Provisionsstufe („Amazon.de: Küche & Esszimmer“ usw.). Die Spalte „Programm“
  im Tab Keywords verweist auf diese Namen; daraus holt die Formel die Provision.
- **Autoren:** Schlüssel | Name | Themen bei Testhelden | Beschreibung | Foto | Herkunft | Notiz

Erlaubte Werte (Tab „Listen“):

- Status: Idee, Freigegeben, Wartet auf Anbieter, In Arbeit, Review, Veröffentlicht, Verworfen, Fehler
- SERP-Chance: hoch, mittel, niedrig (Faktoren 1 · 0,5 · 0,1 in Listen!C)
- Artikeltyp: Vergleich, Anbieter-Check, X vs. Y, Alternativen, Ratgeber, Vorlage/Rechner
- Suchintention: kaufen, informieren, Marke/Website
- Netzwerk: amazon, awin, financeads, direkt
- Partnerschaft: nicht beantragt, beantragt, aktiv, abgelehnt, kein Programm
- Einheit: Monat, Jahr, einmalig; Freigegeben: ja, nein

Status-Ablauf:

- Idee (Claude) → Freigegeben (Nutzer oder Auto-Freigabe)
- → Wartet auf Anbieter, wenn ein Vergleich/Alternativen-Artikel weniger als 3 (X vs. Y: 2) freigegebene Produkte bzw.
  Anbieter hat, oder wenn der Autor fehlt (Grund in die Notiz)
- → In Arbeit → Review (`--review`) → Veröffentlicht
- Verworfen oder Fehler immer mit Grund in „Notiz“.

Regeln aus dem Sheet:

- **Score** = Suchvolumen × (100 − Konkurrenz) / 100 × SERP-Faktor. **Wert** = Score × CPC. Das Sheet rechnet selbst;
  die Reihenfolge beim Schreiben richtet sich nach Priorität, dann Wert.
- **Amazon-Tracking-ID:** `ltkholdings-21` für beide Blogs (Entscheidung des Nutzers, auch von mama-und-mehr.de
  genutzt; für Luxus-Familienurlaub am 15.12.2026 bestätigt). Tab Blogs ist
  maßgeblich; weicht `amazonTag` in `site.config.json` ab, stoppen und nachfragen. Nie selbst eine ID erfinden. Neue
  IDs vor dem Eintragen mit der Creators API prüfen (`getItems` mit der ID als `partnerTag`).
- **Freigegebenes Produkt:** Tab Produkte „Geprüft“ = ja (setzt der Nutzer) und API-Check „ok“. ASINs nur aus einer
  gefundenen Quelle (`amazon.de/dp/…`), sonst leer lassen und den Suchbegriff in die Notiz.
- **Übernahme in `affiliate/produkte.json`** (Skill `/produkte-pruefen`): Schlüssel = Produkt-Schlüssel,
  `{ "name", "asin", "keywordId", "geprueft" (JJJJ-MM-TT) }`. Geprüft = nein oder ersetzt: nie übernehmen.
- **Freigegebener Anbieter:** Tab Anbieter „Freigegeben“ = ja (setzt der Nutzer) und Quelle, Geprüft am, Kategorien gefüllt.
- **Tracking-Links der Netzwerke** kommen ausschließlich aus den Netzwerken selbst (Partnerschaft „aktiv“): über deren
  offizielle Schnittstellen (Awin-MCP `awin_create_links`, financeAds-API; Skill `/partner-abgleich`) oder vom Nutzer.
  Nie selbst zusammenbauen, raten, Parameter ändern, kürzen oder aus fremden Seiten übernehmen.
- **Partnerschaft, Provision, Cookie-Laufzeit, EPC** gleicht `/partner-abgleich` ab. „Freigegeben“ setzt nur der Nutzer.
- **Übernahme in `affiliate/anbieter.json`** (Skill `/anbieter-pruefen`):
  - `kategorien`: Schlüssel → `{ "name", "merkmale": [...] }` aus Tab Kategorien.
  - `anbieter`: Schlüssel → `{ "name", "netzwerk", "link"?, "geprueft" (JJJJ-MM-TT), "quelle", "kategorien": [...],
    "preis"?: { "ab", "einheit", "hinweis"? }, "geeignetFuer"?, "merkmale"?: { "Merkmal": true | false | "Text" } }`.
  - `link` nur bei Partnerschaft „aktiv“ mit Tracking-Link. Ohne Link erscheint der Anbieter in Tabellen als Text.

## Autoren

- Mehrere Autoren je Blog: `site.config.json` → `"autoren": { "<schluessel>": { "name", "foto", "beschreibung",
  "themen": [...] } }`, Fotos unter `src/inhalte/autoren/`. Jeder Autor hat eine Profilseite `/autoren/<schluessel>/`.
- Jeder Artikel nennt im Frontmatter `autor: '<schluessel>'`; Autor laut Spalte „Autor“ im Tab Keywords, sonst nach
  den Themen im Tab Autoren.
- **Nie Autoren erfinden.** Für Themen ohne passenden Autor den Nutzer nach Name, Profiltext und Foto fragen; bis
  dahin bleibt das Keyword „Freigegeben“ mit Notiz „Autor fehlt: <Bereich>“ liegen.
- Vorhandene Autoren stammen aus `affiliate-blogs` (Andreas Beyer, Timon Berger, Alexander Meissner,
  Christian Tietze; Lena Bergmann und Jonas Winter) und KMU-Wissen (Lars-Timon Kohrt). Ihre Profiltexte sind auf die
  Themen des jeweiligen Blogs zugeschnitten (Wunsch des Nutzers) und nennen die anderen Blogs nicht.
  Luxus-Familienurlaub: Lena Bergmann (Familienhotels, Resorts, Kinderbetreuung) und Jonas Winter (Fernreisen,
  Kreuzfahrten, Ferienhäuser, Reisegepäck, Reiseschutz), Profile vom Nutzer am 15.12.2026 freigegeben. Tester-Helden: Andreas Beyer zusätzlich GPS-Tracker, Alexander Meissner zusätzlich Nackenkissen
  (Entscheidung des Nutzers vom 22.12.2026). Keine erfundenen Erfahrungen oder eigenen Tests in Profilen; Änderungen nur nach Freigabe durch den Nutzer.
- Ich- oder Wir-Erfahrungen eines Autors nur in der Praxis-Notiz (siehe unten).

## Keyword-Kriterien

- Suchvolumen >= 100, Konkurrenz <= 50, SERP-Chance nicht „niedrig“. Ausnahmen (z. B. sehr hoher CPC bei kleinem
  Volumen) nur als „Idee“ mit Begründung in der Notiz; freigeben entscheidet der Nutzer.
- SERP-Chance:
  - hoch: mindestens 3 kleinere Blogs oder Ratgeber in den Top 10
  - mittel: vor allem große Portale (Stiftung Warentest, Chip, Computerbild, Check24, Verivox) und Händler,
    einzelne kleine Seiten ranken
  - niedrig: fast nur Shops, Hersteller oder Versicherer
- **Vergütung:** Programm und Provision je Keyword im Tab Keywords eintragen (Tab Partnerprogramme). Bevorzugt Themen
  mit hoher Provision (Amazon 5 %: Küche, Wohnen, Baumarkt, Auto; Awin-Programme mit Festbetrag je Sale/Lead) und
  höherem Produktpreis. Die Amazon-Stufe richtet sich nach der Amazon-Kategorie des gekauften Produkts; die Zuordnung
  ist eine Schätzung und wird beim Produkt (Browse-Node aus der Creators API) geprüft.
- Thema passt zur Nische und steht nicht in den Ausschlüssen (Tab Blogs, STIL.md): keine Themen der anderen Blogs.
- Ein Artikel je Suchintention; Varianten als Neben-Keywords. Keine Überschneidung mit bestehenden Zeilen oder Artikeln.
- Saisonale Themen (Grill, Pool, Heizdecke) 6–8 Wochen vor dem Gipfel online.

## Schreiben

- Sprache laut `site.config.json`, Anrede laut `anrede` (Tester-Helden: du, Luxus-Familienurlaub: Sie), Ton laut `STIL.md`. Keine Floskeln.
- 1.200 bis 2.000 Wörter. Die Einleitung beantwortet die Suchfrage in 3 Sätzen.
- **„Test“-Keywords:** Wir testen nicht selbst. Artikel werten Tests von Stiftung Warentest, ÖKO-TEST und
  Fachmagazinen aus (mit Link und Testdatum) und vergleichen Herstellerangaben. Titel wie „Slow Juicer Test:
  Was die Tests sagen und welches Modell passt“. Nie „Testsieger“ oder Noten ohne Quelle.
- Aufbau Vergleich/Alternativen: Empfehlung früh (für wen welches Produkt bzw. welcher Anbieter), Auswahlkriterien,
  Vergleichstabelle, Produkte/Anbieter einzeln mit Stärken und Schwächen, für wen geeignet, FAQ, Quellen.
  X vs. Y: Kurzantwort, Unterschiede nach Kriterien, Vergleichstabelle, Entscheidungshilfe.
  Anbieter-Check: Steckbrief, Funktionen, für wen, Alternativen, FAQ. Ratgeber: Frage beantworten, Rechenbeispiel,
  Verweis auf den passenden Vergleich.
- **Vergleichstabellen:**
  - Anbieter (Verträge): immer aus den Daten, in einem eigenen Absatz:
    `[Vergleich](vergleich:hundehaftpflicht?anbieter=a,b,c)`. Daraus entsteht beim Build die Tabelle mit Preis,
    höchstens 4 Merkmalen und Stand-Datum.
  - Amazon-Produkte: Markdown-Tabelle mit Merkmalen laut Hersteller bzw. Test (Quelle im Artikel), ohne Preise.
- **Siegel und Sterne** (`packages/affiliate/src/bewertung.js`): Unter der `###`-Überschrift eines Produkts ein eigener
  Absatz `[Beste Wahl](siegel:beste-wahl) [AUTO BILD 03/2026](bewertung:note=1,4)` (Siegel und Bewertung auch einzeln).
  - Siegel `beste-wahl`, `preis-tipp`, `einsteiger`, `empfehlung` sind Redaktionsempfehlungen (kein Prüfsiegel), je
    Artikel jedes höchstens einmal, unabhängig vom Partnerprogramm; Monat aus `updatedDate`.
  - Sterne nur aus einer zitierten Testnote, Linktext = Quelle mit Testdatum: `note=1,4` (6 − Note), `punkte=87/100`
    (Anteil × 5) oder `urteil=gut` (sehr gut 5 … ungenügend 0,5), auf halbe Sterne gerundet. Ohne veröffentlichte
    Note keine Sterne. Nie eigene Sterne, nie ★ im Text. Methode auf `/transparenz/#siegel-und-sterne`.
- **Preise nie im Text** (auch nicht „ab 9 €“): Anbieterpreise stehen nur in `affiliate/anbieter.json` und erscheinen
  über die Vergleichstabelle; Amazon-Preise nie. Im Text höchstens qualitativ („günstigstes Modell im Vergleich“).
  Ausgenommen sind gesetzliche Beträge (`findePreis` in `check.js`).
- FAQ immer in diesem Format (daraus entsteht automatisch das FAQ-Markup):

  ```markdown
  ## Häufige Fragen

  ### Lohnt sich ein Slow Juicer gegenüber einer Zentrifuge?

  Antwort als Absatz oder Liste, vollständig ohne den übrigen Artikel verständlich.
  ```

  3–5 Fragen (`###`, mit Fragezeichen), keine Tabellen in Antworten, danach `## Quellen`.
- Eigener Mehrwert: konkrete Kriterien, Rechenbeispiele (z. B. Stromkosten pro Jahr, Folgekosten für Filter oder
  Ersatzteile, ohne konkrete Produktpreise), Entscheidungshilfe.
- Versicherungs- und Rechtsaussagen (Pflichten, Fristen, Leistungen) nur mit Quelle (Gesetz, Verbraucherzentrale,
  BaFin, Versicherungsbedingungen) und mit Stand. Gesundheitsaussagen (Massage, IPL, Schlaf) nur mit Quelle, keine
  Heilversprechen.
- VERBOTEN: erfundene Tests oder Erfahrungen („wir haben getestet“, „unser Test“, „ich habe ausprobiert“).
  Stattdessen „laut Hersteller“, „laut Anbieter“ oder „laut Test von <Quelle>“ mit Link. Produkteigenschaften und
  Funktionen nur aus Quellen, nie aus dem Gedächtnis.
- VERBOTEN: Amazon-Bilder, Herstellerfotos, Anbieterlogos, Screenshots, kopierte Bewertungen, „Testsieger“ ohne Quelle.
- Affiliate:
  - Amazon: nur `[Name](produkt:schluessel)` für freigegebene Produkte; nie handgeschriebene amazon.de- oder amzn.to-Links
  - Netzwerke: nur `[Name](anbieter:schluessel)` für Anbieter mit Tracking-Link; nie handgeschriebene awin1.com- oder
    financeads.net-Links
  - höchstens ein Link je Produkt bzw. Anbieter und Abschnitt (Text bis zur nächsten Überschrift), nie in Überschriften
  - **Links früh und sichtbar** (Wunsch des Nutzers vom 17.12.2026: die Blogs sollen Geld verdienen): der erste
    Affiliate-Link direkt unter der Einleitung als eigener Absatz mit sprechendem Linktext, z. B.
    `**Angebote vergleichen:** [Pauschalreisen nach Kreta mit Flug und Hotel bei sonnenklar.TV](anbieter:…).`,
    spätestens nach 300 Wörtern (Prüfskript); insgesamt mindestens 2 bis 3 Links in verschiedenen passenden
    Abschnitten (Einleitung, z. B. Reisezeit bzw. Empfehlung, Hotel/Buchung bzw. Produktabschnitt)
  - **Angebotskasten** (Wunsch des Nutzers vom 21.12.2026): Ein Absatz, der mit fettem Text auf „:“ oder „?“
    beginnt und direkt danach einen `anbieter:`- oder `produkt:`-Link hat, wird automatisch zum Kasten mit Button
    (`remarkAngebot`, `packages/affiliate/src/angebot.js`); Text nach dem Link erscheint klein darunter. Je Artikel
    der Absatz unter der Einleitung, bei langen Artikeln höchstens ein weiterer (z. B. Hotel/Buchung). Andere Links
    bleiben normale Textlinks. Ausnahme Empfehlungsliste (Wunsch des Nutzers vom 22.12.2026: Links weit vorne und in
    Boxen): Listenpunkte im selben Format (`- **Für die meisten:** [Name](produkt:…). Kurzbegründung`) im Abschnitt
    „Unsere Empfehlung nach Bedarf“ direkt nach dem Kasten erscheinen als Kästen untereinander, ohne Aufzählungszeichen.
  - Produkte und Anbieter ohne Partnerprogramm dürfen und sollen fair verglichen werden (ohne Link)
- Mindestens 2 interne Links auf passende Artikel desselben Blogs, Format `/blog/<slug>/`.
- **Praxis-Notiz** (eigene Erfahrung, je Artikel höchstens eine):
  - Quelle: In der Spalte „Notiz“ (Tab Keywords) ein Absatz, der mit „Praxis:“ beginnt. Nur dieser Text ist eigene Erfahrung.
  - Wörtlich (ohne „Praxis:“) einbauen: `> **Aus der Praxis:** …`. Daraus wird automatisch ein gekennzeichneter Kasten.
  - Nichts dazuerfinden. Fehlt sie: Artikel trotzdem schreiben, in Bericht und Notiz „Praxis-Notiz fehlt“.
- Frontmatter:

  ```yaml
  ---
  title: 'Slow Juicer Test: Was die Tests sagen und welches Modell passt'
  description: 'Höchstens 155 Zeichen, mit Haupt-Keyword.'
  pubDate: 2026-12-10
  updatedDate: 2026-12-10
  category: 'Küche'             # eine Kategorie, bestehende wiederverwenden
  tags: ['Slow Juicer', 'Entsafter']
  autor: 'schluessel'           # aus site.config.json "autoren"
  affiliate: true               # true, sobald ein produkt:- oder anbieter:-Link oder eine Vergleichstabelle mit Tracking-Links vorkommt
  keyword: 'slow juicer test'
  heroImage: './bilder/<slug>.jpg'
  heroAlt: '…'
  ---
  ```

- Keine Überschrift erster Ebene im Text (der Titel ist die h1); Gliederung mit `##` und `###`.
- **Bilder** (Skill `/titelbild`): Titelbild 1200 × 630 px aus Canva im Stil des Blogs, dazu mindestens eine Grafik im
  Text: Vergleichsgrafik (Vergleich, X vs. Y, Alternativen; ohne Preise), Schaubild (Ratgeber, Vorlage/Rechner) oder
  Steckbrief (Anbieter-Check). Nur Angaben, die mit Quelle im Artikel stehen. Nur eigene Bilder aus Canva, lokal unter
  `./bilder/`, mit Alt-Text.
- **Echte Fotos** (Blogs mit `"fotos": { "jeArtikel": N }` in `site.config.json`, derzeit Luxus-Familienurlaub mit 4;
  Wunsch des Nutzers vom 16.12.2026; Skill `/fotos`):
  - Titelbild aus einem echten Foto mit Titel (`npm run foto-laden -- … --titelbild "<Titel>"`), Datei `<slug>.jpg`;
    dazu mindestens N Fotos im Text, jedes als eigener Absatz `![Alt-Text](./bilder/<datei>.jpg)`. Die Grafik im Text
    aus Canva bleibt Pflicht.
  - Nur frei lizenzierte Fotos mit kommerzieller Nutzung (CC0, Public Domain, CC BY, CC BY-SA nur unverändert im
    Text, Unsplash-, Pexels-, Pixabay-Lizenz; nie NC/ND), gefunden über die Unsplash-API und Openverse
    (`npm run fotos-suchen`) oder die Plattform selbst. Unsplash nur über die API (`--unsplash <id>`): kein Unsplash+,
    Download wird Unsplash gemeldet, Fotograf und Fotoseite mit utm-Links im Nachweis (`autorUrl`). Nie Fotos von Hotel-, Veranstalter- oder Buchungsseiten, keine erkennbaren Kindergesichter,
    keine Logos im Vordergrund. Ein Foto einem genannten Hotel nur zuordnen, wenn die Fotoseite es belegt.
  - Jedes Foto hat einen Eintrag in `src/content/blog/bilder/nachweise.json` (Urheber, Fotoseite, Plattform, Lizenz,
    Lizenz-URL, Abrufdatum; Titelbild zusätzlich `bearbeitung`). `foto-laden` gleicht die Lizenz auf der Fotoseite ab
    und schreibt den Eintrag; nie von Hand erfinden. Daraus entstehen beim Build Bildunterschrift und Titelbild-Nachweis.

## Veröffentlichen

- Vor jedem Commit `npm run check -w sites/<ordner>` und `npm run build -w sites/<ordner>` für jeden geänderten Blog. Fehler beheben,
  nichts mit Fehlern committen.
- Taktgrenze aus Tab Blogs einhalten (veröffentlichte Artikel der letzten 7 Tage).
- Arbeiten auf einem Branch `claude/…`; ein Pull Request je Runde, darin je Artikel eine FAKTENCHECK-LISTE
  (Behauptung + Quelle-Link), bei Vergleichen auch die geprüften Preis- bzw. Produktseiten.
- **Automatisch veröffentlichen:** nach bestandener Prüfung Pull Request erstellen, sofort mergen (squash) und im
  Content-Plan als „Veröffentlicht“ eintragen; „Review“ nur, wenn der Nutzer `--review` bzw. „nur zur Prüfung“ verlangt.
- Domains: **tester-helden.de** (Entscheidung des Nutzers vom 11.12.2026, Name „Tester-Helden“) und
  **luxus-familienurlaub.de** (Entscheidung vom 15.12.2026, Name „Luxus-Familienurlaub“). Ist der Blog im Tab
  Blogs nicht „Aktiv“ oder die Domain dort leer: Artikel nicht veröffentlichen, sondern als Entwurf (`draft: true`)
  bzw. mit Status „Review“ ablegen und nachfragen.
- Änderungen in `packages/` lösen Builds aller Blogs aus.

## Prüfskript (`npm run check`)

Fehler (Abbruch, Exit-Code 1):

- **Produkte, Anbieter und Links**
  - Jeder `produkt:`-Schlüssel existiert in `produkte.json` und hat ein Prüfdatum; ohne `amazonTag` keine `produkt:`-Links.
  - `affiliate/anbieter.json` gültig: Netzwerk awin/financeads/direkt, Tracking-Link passt zum Netzwerk, Quelle (https),
    Prüfdatum, bekannte Kategorien, Preis `{ ab ≥ 0, einheit }`.
  - Jeder `anbieter:`-Schlüssel existiert und hat einen Tracking-Link.
  - `vergleich:`: Kategorie existiert, mindestens 2 Anbieter, Link allein in einem Absatz; je Kategorie höchstens 4 Merkmale.
  - Keine handgeschriebenen Amazon- oder Netzwerk-Links, auch nicht in HTML/MDX; höchstens ein Link je Produkt bzw.
    Anbieter und Abschnitt; keine Affiliate-Links in Überschriften.
  - Der erste Affiliate-Link steht spätestens nach 300 Wörtern (Einleitung).
- **Werbehinweis:** `affiliate: true`, sobald Affiliate-Links oder Vergleichstabellen mit Tracking-Links vorkommen;
  das Layout bindet die HinweisBox ein (mit dem Amazon-Pflichtsatz).
- **Autor:** `autor` im Frontmatter existiert in `site.config.json`, jedes Autorenfoto ist vorhanden.
- **Siegel und Sterne:** bekannte Siegel, je Artikel jedes höchstens einmal; `bewertung:` mit gültigem Wert und
  Quelle mit Jahreszahl im Linktext; beide allein in einem Absatz, nie in Überschriften oder als Referenz-Link;
  keine Sternzeichen (★, ☆) im Text.
- **Inhalt:** keine Preise im Text, keine vorgetäuschten Tests, keine Platzhalter, mindestens 1.000 Wörter;
  FAQ, Praxis-Notiz, Bilder, Frontmatter, interne Links, Pflichtseiten, Logo.
- **Fotos** (nur Blogs mit `fotos`): `nachweise.json` gültig (Pflichtfelder, https, erlaubte Lizenz); Titelbild
  `<slug>.jpg|png|webp` mit Nachweis, bearbeitbarer Lizenz (kein SA) und `bearbeitung`; mindestens `jeArtikel` Fotos
  mit Nachweis im Text, jedes allein in einem Absatz; dazu weiter mindestens eine Grafik.
- **Nach dem Build** (`--dist`): keine externen Ressourcen; jeder Affiliate-Link mit `data-affiliate` und
  `rel="sponsored nofollow"`, Amazon-Links mit der richtigen Tracking-ID; Affiliate-Hinweis und Amazon-Pflichtsatz im
  Footer jeder Seite; HinweisBox in jedem Affiliate-Artikel; Autorenkasten und Person des Artikelautors; Profilseite
  `/autoren/<schluessel>/` mit ProfilePage je Autor; `og:image`; robots.txt mit Sitemap; BlogPosting,
  BreadcrumbList, FAQPage; bei Foto-Blogs je Artikel mindestens `jeArtikel` Fotos mit Bildunterschrift
  (`figure[data-foto]` mit `figcaption.bildnachweis`) und der Titelbild-Nachweis.

Warnungen (kein Abbruch): Angaben älter als 90 Tage, Impressum unvollständig, Autorenfoto unter 400 px, Logo fehlt,
ERGÄNZEN in STIL.md oder src/inhalte/, Praxis-Notiz fehlt, nur ein Affiliate-Link im Artikel, Canva-Vorlage fehlt, heroAlt zu lang, Kontrast, Entwürfe,
doppelte ASINs, Bildnachweis ohne Bilddatei.

Neue Regeln gehören ins Prüfskript (`packages/affiliate/src/check.js`) und als Test nach `packages/affiliate/test/`.

## Neuen Blog anlegen

1. Zeile im Tab Blogs lesen; Domain und Land müssen ausgefüllt sein (sonst `--ordner` und Platzhalter-Domain).
2. **Farbschema immer den Nutzer wählen lassen:** drei Vorschläge mit `npm run farben-pruefen` prüfen und per
   AskUserQuestion vorlegen.
3. **Amazon-Tracking-ID beim Nutzer erfragen**, mit der Creators API prüfen, dann `npm run neuer-blog -- … --tag <id>`.
4. **Autoren beim Nutzer erfragen** oder vorhandene übernehmen (nie erfinden).
5. **Logo immer den Nutzer wählen lassen** (Skill `/logo`, zwei Vorschläge, andere Schrift als die übrigen Blogs).
6. `STIL.md` und `src/inhalte/ueber-uns.md` ausfüllen; Canva-Vorlage für Titelbilder anlegen (`/titelbild --vorlage`).
7. `npm install`, dann `npm run build -w sites/<ordner>`.
8. Go-live: Vercel-Projekt (Root Directory `sites/<ordner>`), DNS bei IONOS, Search Console (Sitemap
   `/sitemap-index.xml`), Website in Awin und financeAds als Werbefläche anmelden, Partnerprogramme beantragen,
   Website im Amazon-PartnerNet eintragen.

## Partnernetzwerke und Amazon (APIs)

- **Amazon Creators API** (Skill `/produkte-pruefen`): Proxy-Verbindung für `creatorsapi.amazon` holt das Token selbst.
  Aufruf ohne Zugangsdaten: `POST https://creatorsapi.amazon/catalog/v1/getItems` mit `x-marketplace: www.amazon.de`,
  `marketplace`, `partnerTag` (Tracking-ID), `itemIdType: ASIN`. Ergebnis nur für API-Check, Titel laut Amazon,
  API-Check am und die Amazon-Kategorie (Provision); Preise, Bewertungen und Bilder aus der API nie verwenden.
- **Awin:** Awin-MCP-Connector. Publisher-ID in `site.config.json` `partnernetzwerke.awin.publisherId` (derzeit
  3181080, die Werbefläche von KMU-Wissen; tester-helden.de muss der Nutzer in Awin als Website hinzufügen). Lesen:
  Partnerschaften, Programmbedingungen, EPC; Schreiben nur `awin_create_links` (ohne `shorten`). Programme beantragt
  der Nutzer im Awin-Login.
- **financeAds:** Affiliate-API `https://api.financeads.net` (Anmeldung über die Umgebung, nie Schlüssel im Chat, Sheet
  oder Repository). Jeder Aufruf braucht `adspace` (`partnernetzwerke.financeads.adspaceId`; für Tester-Helden noch leer,
  der Nutzer legt eine Werbefläche an). In `curl` `-g` setzen (eckige Klammern in Parametern). Genutzt werden
  `GET /api/v1/affiliate/programs/partnerships?adspace=…&partnership[status]=ALL&iso_country2=de` und
  `GET /api/v1/affiliate/program/{program_id}/advertisingmaterials?adspace=…&subid=<blogId>`. Vergleichsrechner-Endpunkte
  nicht nutzen.
- **Unsplash-API** (Skill `/fotos`, `scripts/lib/unsplash.js`): Zugang als Netzwerk-Secret der Umgebung für
  `api.unsplash.com` (Header `Authorization`, Wert `Client-ID <Access Key>`; Anwendung des Nutzers, eingerichtet am
  16.12.2026), nie im Chat, Sheet, Repository oder in Befehlen; der Secret Key wird nicht gebraucht. Demo-Zugang mit
  50 Anfragen je Stunde. Name der Anwendung für die utm-Links: `UNSPLASH_APP_NAME` (Standard `luxus_familienurlaub`).
- Schnittstellenfehler (Rate-Limit, fehlende Berechtigung) nicht wiederholen und nie als „keine Daten“ deuten.

## Technik

- **Markdown-Prozessor:** Astro 7; die Integration `affiliate()` setzt den unified-Prozessor aus
  `@astrojs/markdown-remark`, damit die Remark-Plugins laufen. Nicht entfernen und `affiliate()` vor `mdx()` lassen.
- **Remark-Plugins** (`packages/affiliate/src/`): `remarkFaq`, `remarkPraxisNotiz`, `remarkBewertung` (Siegel und
  Sterne als Inline-SVG), `remarkAngebot` (Angebotskasten mit Button), `remarkAnbieter`
  (`vergleich:` → Tabelle, `anbieter:` → Tracking-Link), `remarkProduktLinks` (`produkt:` →
  `https://www.amazon.de/dp/<ASIN>?tag=<amazonTag>`); alle Affiliate-Links mit `rel="sponsored nofollow noopener"`,
  `data-affiliate="<netzwerk>"` und Sternchen.
- **Layout Tester-Helden:** Magazinstil (Kopfzeile, Logo mittig, Rubriken aus den Kategorien, Aufmacher auf der
  Startseite, Serifenschrift aus Systemschriften `--schrift-serif`), Farben „Tinte & Messing“ (Entscheidung des
  Nutzers vom 14.12.2026).
- **Layout Luxus-Familienurlaub:** dasselbe Magazinlayout (Kopie von sites/testhelden), Farben „Bordeaux & Champagner“,
  Logo „Koffer-Symbol“ in Jost, Überschriften und Rubriken in Jost (`--schrift-titel`), Fließtext in Systemschrift
  (Entscheidungen des Nutzers vom 15.12.2026: moderne statt Serifenschrift). Layout-Änderungen an Tester-Helden
  gelten nicht automatisch hier (Kopie).
- **Keine Fremdinhalte:** keine externen Skripte, Schriften, Tracker, Embeds, keine Vergleichsrechner-iframes.
  Schrift im Logo nur als Pfade. Eigene Schriftdateien nur lokal unter `public/schriften/` (OFL-Lizenz daneben),
  mit `font-display: optional` und Preload (Luxus-Familienurlaub: Jost). Kein JavaScript. Bei Layout-Änderungen Lighthouse nachmessen (Ziel 100, CLS 0).
- **Rechtstexte:** Impressum, Datenschutz und Transparenz lesen ihre Angaben aus `betreiber.json` und `site.config.json`.
  Datenschutz und Transparenz nennen Amazon, Awin und financeAds. Rechtliche Texte und `betreiber.json` ändert nur der
  Nutzer bzw. nach seiner Freigabe.
- **Wir-Form:** Der Blog spricht als „wir“; die Autoren erscheinen namentlich (Byline, Autorenkasten, Autorenseite).
- **Strukturierte Daten (JSON-LD)** aus `packages/affiliate/src/schema.js`: Organization, Person (je Autor),
  BlogPosting, BreadcrumbList, FAQPage; ProfilePage auf `/autoren/<schluessel>/`; WebSite auf der Startseite.
- **Canva:** Connector im Konto verbunden; Claude darf in Canva alles ohne Rückfrage tun. Exporte per `curl` laden.
  Grafiken im Text ohne `references` auf die Titelbild-Vorlage anlegen und Farben im Brief nennen.
- **Sitemap und robots.txt:** `@astrojs/sitemap` (ohne Tag-Seiten, Impressum, Datenschutz).
- **Entwürfe:** `draft: true` erscheinen nur in `npm run dev`; das Prüfskript überspringt sie.
- **Vorlage:** Änderungen an der Vorlage gelten nicht automatisch für bestehende Blogs (Kopien).
