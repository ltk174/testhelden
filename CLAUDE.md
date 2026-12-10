# Partner-Blogs: Arbeitsregeln

Ein Repository für Blogs, die über **Partnerprogramme** (Awin, financeAds) Geld verdienen, z. B. KMU-Wissen
(Finanzen & Software für Selbstständige und KMU). Getrennt vom Amazon-Repository `affiliate-blogs`: dort nichts
ändern, auch nicht dessen Content-Plan (Entscheidung des Nutzers). Jeder Blog ist ein Astro-Projekt unter
`sites/<domain>/` mit eigenem Vercel-Projekt (Root Directory `sites/<domain>`). Affiliate-System und Prüfskript gibt
es nur einmal in `packages/affiliate/`.

```
CLAUDE.md                         diese Regeln
betreiber.json                    Betreiberangaben für Impressum/Datenschutz aller Blogs (zentral)
.claude/skills/                   /keywords, /naechste-artikel, /anbieter-pruefen, /partner-abgleich,
                                  /freigeben, /artikel-aktualisieren, /titelbild, /logo
packages/affiliate/               Remark-Plugin für anbieter:-Links und vergleich:-Tabellen, HinweisBox,
                                  Prüfskript (affiliate-check)
sites/vorlage/                    Ausgangspunkt für neue Blogs (nicht veröffentlichen)
sites/<domain>/
  site.config.json                blogId, Name, Domain, Sprache, Anrede, Farben, Hosting,
                                  canva (ordnerId, vorlageId), autor (name, foto, beschreibung), logo (datei, zeichen),
                                  partnernetzwerke (awin.publisherId, financeads.adspaceId)
                                  (optional "betreiber": einzelne Felder aus betreiber.json überschreiben)
  STIL.md                         Ton, Zielgruppe, Themengrenzen, Bildstil dieses Blogs
  affiliate/anbieter.json         Kategorien und freigegebene Anbieter (aus dem Content-Plan übernommen)
  src/content/blog/<slug>.md      die Artikel (Dateiname = Slug, URL https://<domain>/blog/<slug>/)
  src/content/blog/bilder/        Titelbilder <slug>.jpg und Grafiken im Text (aus Canva)
  src/inhalte/ueber-uns.md        Text der Über-uns-Seite
  src/inhalte/<autor.foto>        Foto des Autors
  src/inhalte/logo.svg, logo-zeichen.svg, logo-entwurf.json   Logo (Skill /logo)
```

Befehle (im Repository-Wurzelverzeichnis):

- `npm install`: einmal pro Sitzung bzw. nach neuem Blog
- `npm run check -w sites/<domain>`: Prüfskript (Exit-Code 1 bei Fehlern)
- `npm run build -w sites/<domain>`: Prüfung + Astro-Build + Prüfung der gebauten Seite
- `npm run dev -w sites/<domain>`: Dev-Server (zeigt auch Entwürfe mit `draft: true`)
- `npm test`: Tests des Affiliate-Pakets (inkl. Ende-zu-Ende-Build der Vorlage)
- `npm run neuer-blog -- --domain … --blog-id … --name … --sprache de-DE [--anrede Sie] [--farben …]`
- `npm run farben-pruefen -- "<Vorschlag 1>" "<Vorschlag 2>" "<Vorschlag 3>"`
- `LOGO_WERKZEUG=/tmp/logo-werkzeug npm run logo -- --site sites/<domain> <a.json> <b.json> --aus <ordner>`
  (Skill `/logo`). cdn.jsdelivr.net ist in der Cloud-Umgebung gesperrt: Schriften vorher mit
  `npm install --prefix /tmp/logo-werkzeug @fontsource/<schrift>` holen und die `.woff`-Dateien
  (`<schrift>-latin-<schnitt>-normal.woff`) nach `/tmp/logo-schriften/` kopieren.

## Content-Plan

- Google Sheet „Content-Plan KMU-Wissen (Partnerprogramme)“:
  https://docs.google.com/spreadsheets/d/14D_UZM0YlQLZkz_gYHvCMTc3XFXnIG53jvx5Pfgu4i8/edit
  (Spreadsheet-ID `14D_UZM0YlQLZkz_gYHvCMTc3XFXnIG53jvx5Pfgu4i8`, Zugriff über den Google-Drive-/Sheets-Connector).
- Tabs: **Blogs**, **Keywords**, **Anbieter**, **Kategorien**, **Partnerprogramme**, dazu „Listen“ (erlaubte Werte)
  und „Anleitung“. Formeln mit `;` als Trennzeichen und Dezimalkomma (Gebietsschema de_DE).
- Farbe der Spaltenköpfe: blau = Nutzer, grün = Claude, braun = beide, grau = Formel.
- **Formelspalten nie beschreiben, auch nicht mit leeren Werten** (ARRAYFORMULA in Zeile 1):
  Keywords **I „Score“** und **V „Wert“**. Neue Zeilen deshalb abschnittsweise schreiben (Keywords A:H, J:U).
- Zeilen nie löschen; Verworfenes bekommt Status „Verworfen“ + Grund in „Notiz“.
- In Zeilen, die der Nutzer bearbeitet hat, nur Status, Slug, URL, Veröffentlicht am, PR / Vorschau und Notiz ändern.
- Datumswerte als `TT.MM.JJJJ` mit `USER_ENTERED` schreiben. Zeilen mit „BEISPIEL“ in der Notiz ignorieren.

Spalten:

- **Blogs:** Blog-ID | Domain | Nische / Themen | Land (Sistrix-Index) | Wettbewerber (Domains) | Ausschlüsse | Max. Artikel/Woche | Auto-Freigabe ab Score | Aktiv
- **Keywords:** ID (K-0001 fortlaufend) | Blog-ID | Haupt-Keyword | Neben-Keywords | Suchvolumen | Konkurrenz (0–100) | Suchintention | SERP-Chance | *Score* | Saison (Gipfel) | Artikeltyp | Priorität (1–3) | Status | Anbieter (Schlüssel, Komma) | Slug | URL | Veröffentlicht am | PR / Vorschau | Notiz | Recherchiert am | CPC (€) | *Wert*
- **Anbieter:** Schlüssel | Blog-ID | Name | Kategorien (Schlüssel, Komma) | Netzwerk | Partnerschaft | Tracking-Link | Quelle (Preisseite) | Preis ab (€) | Einheit | Preis-Hinweis | Geeignet für | Merkmale („Merkmal: Wert; …“) | Geprüft am | Freigegeben | Notiz
- **Kategorien:** Schlüssel | Blog-ID | Name | Merkmale (Spalten der Vergleichstabelle, mit `;` getrennt, höchstens 4, kurze Namen) | Notiz
- **Partnerprogramme:** Netzwerk | Programm | Anbieter-Schlüssel | Kategorie | Provision laut Programm | Cookie-Laufzeit | EPC (aus dem Account, /partner-abgleich) | Status | Quelle / Stand | Notiz

Erlaubte Werte (Tab „Listen“):

- Status: Idee, Freigegeben, Wartet auf Anbieter, In Arbeit, Review, Veröffentlicht, Verworfen, Fehler
- SERP-Chance: hoch, mittel, niedrig
- Artikeltyp: Vergleich, Anbieter-Check, X vs. Y, Alternativen, Ratgeber, Vorlage/Rechner
- Suchintention: kaufen, informieren, Marke/Website
- Netzwerk: awin, financeads, direkt
- Partnerschaft: nicht beantragt, beantragt, aktiv, abgelehnt, kein Programm
- Einheit: Monat, Jahr, einmalig; Freigegeben: ja, nein

Status-Ablauf:

- Idee (Claude) → Freigegeben (Nutzer oder Auto-Freigabe)
- → Wartet auf Anbieter, wenn ein Vergleich/Alternativen-Artikel weniger als 3 (X vs. Y: 2) freigegebene Anbieter hat
- → In Arbeit → Review (`--review`) → Veröffentlicht
- Verworfen oder Fehler immer mit Grund in „Notiz“.

Regeln aus dem Sheet:

- **Score** = Suchvolumen × (100 − Konkurrenz) / 100 × Faktor (hoch 1,0 · mittel 0,5 · niedrig 0,1).
  **Wert** = Score × CPC. Das Sheet rechnet selbst; die Reihenfolge beim Schreiben richtet sich nach Priorität, dann Wert.
- **Freigegebener Anbieter:** Tab Anbieter „Freigegeben“ = ja (setzt der Nutzer) und Quelle, Geprüft am, Kategorien gefüllt.
- **Tracking-Links** kommen ausschließlich aus den Netzwerken selbst (Partnerschaft „aktiv“): über deren offizielle
  Schnittstellen (Awin-MCP `awin_create_links`, financeAds-API; Skill `/partner-abgleich`) oder vom Nutzer aus dem
  Awin- bzw. financeAds-Login. Nie selbst zusammenbauen, raten, Parameter ändern, kürzen oder aus fremden Seiten
  übernehmen.
- **Partnerschaft, Provision, Cookie-Laufzeit, EPC** gleicht `/partner-abgleich` mit den Netzwerken ab. „Freigegeben“
  setzt weiterhin nur der Nutzer.
- **Übernahme in `affiliate/anbieter.json`** (Skill `/anbieter-pruefen`):
  - `kategorien`: Schlüssel → `{ "name", "merkmale": [...] }` aus Tab Kategorien.
  - `anbieter`: Schlüssel → `{ "name", "netzwerk", "link"?, "geprueft" (JJJJ-MM-TT), "quelle", "kategorien": [...],
    "preis"?: { "ab", "einheit", "hinweis"? }, "geeignetFuer"?, "merkmale"?: { "Merkmal": true | false | "Text" } }`.
  - `link` nur bei Partnerschaft „aktiv“ mit Tracking-Link. Ohne Link erscheint der Anbieter in Tabellen als Text.
  - Freigegeben = nein: nicht übernehmen bzw. entfernen, wenn kein Artikel ihn mehr nutzt.

## Keyword-Kriterien

- Suchvolumen >= 100, Konkurrenz <= 50, SERP-Chance nicht „niedrig“. Ausnahmen (z. B. sehr hoher CPC bei kleinem Volumen)
  nur als „Idee“ mit Begründung in der Notiz; freigeben entscheidet der Nutzer.
- SERP-Chance:
  - hoch: mindestens 3 kleinere Blogs oder Ratgeber in den Top 10
  - mittel: vor allem große Portale (Finanztip, Check24, Verivox, Finanzfluss) und Anbieter-Blogs, einzelne kleine Seiten ranken
  - niedrig: fast nur Anbieter-Startseiten und Portale
- Thema passt zur Nische und steht nicht in den Ausschlüssen (Tab Blogs, STIL.md).
- Ein Artikel je Suchintention; Varianten als Neben-Keywords. Keine Überschneidung mit bestehenden Zeilen oder Artikeln.
- Saisonale Themen (Jahreswechsel, Steuertermine, E-Rechnungspflicht) 6–8 Wochen vor dem Gipfel online.

## Schreiben

- Sprache laut `site.config.json`, Anrede laut `anrede`, Ton laut `STIL.md`. Keine Floskeln.
- 1.200 bis 2.000 Wörter. Die Einleitung beantwortet die Suchfrage in 3 Sätzen.
- Aufbau Vergleich/Alternativen: Empfehlung früh (für wen welcher Anbieter), Auswahlkriterien, Vergleichstabelle,
  Anbieter einzeln mit Stärken und Schwächen, für wen geeignet, FAQ, Quellen.
  X vs. Y: Kurzantwort, Unterschiede nach Kriterien, Vergleichstabelle mit genau diesen Anbietern, Entscheidungshilfe.
  Anbieter-Check: Steckbrief, Funktionen, für wen, Alternativen, FAQ. Ratgeber: Frage beantworten, Rechenbeispiel,
  Verweis auf den passenden Vergleich.
- **Vergleichstabelle** immer aus den Daten, in einem eigenen Absatz:

  ```markdown
  [Vergleich](vergleich:buchhaltung?anbieter=lexware-office,sevdesk,papierkram)
  ```

  Ohne `?anbieter=` erscheinen alle Anbieter der Kategorie. Daraus entsteht beim Build die Tabelle: Anbieter (darunter
  die Zielgruppe), Preis („ab … € / Monat“, darunter der Preis-Hinweis), höchstens 4 Merkmale der Kategorie und das
  Stand-Datum. Auf dem Handy zeigt das CSS jeden Anbieter als Block mit beschrifteten Zeilen (`data-label`).
- **Preise nie im Text** (auch nicht „ab 9 €“ oder „kostenlos bis …“ mit Betrag): Preise stehen nur in
  `affiliate/anbieter.json` und erscheinen über die Vergleichstabelle. Im Text höchstens qualitativ („günstigster Tarif
  im Vergleich“, „kostenloser Einstiegstarif“). Das Prüfskript bricht bei Beträgen im Text ab. Ausgenommen sind
  gesetzliche Beträge (Umsatzgrenzen, Freibeträge, Kleinbetragsrechnungen, Bußgelder), wenn eines dieser Wörter direkt
  davor oder danach steht (`findePreis` in `check.js`).
- FAQ immer in diesem Format (daraus entsteht automatisch das FAQ-Markup):

  ```markdown
  ## Häufige Fragen

  ### Brauche ich als Kleinunternehmer eine Buchhaltungssoftware?

  Antwort als Absatz oder Liste, vollständig ohne den übrigen Artikel verständlich.
  ```

  3–5 Fragen (`###`, mit Fragezeichen), keine Tabellen in Antworten, danach `## Quellen`.
- Eigener Mehrwert: konkrete Kriterien, Rechenbeispiele (z. B. Kosten pro Jahr für einen Beispielbetrieb, ohne konkrete
  Anbieterpreise im Text), Entscheidungshilfe.
- Steuer- und Rechtsaussagen (Grenzen, Fristen, Pflichten) nur mit Quelle (Gesetz, BMF, IHK, Finanzverwaltung) und mit
  Stand. Kein Versprechen, dass etwas „rechtssicher“ oder „steuerlich optimal“ ist, ohne Quelle.
- VERBOTEN: erfundene Tests oder Erfahrungen („wir haben getestet“, „unser Test“, „ich habe ausprobiert“).
  Stattdessen „laut Anbieter“ oder „laut Test von <Quelle>“ mit Link. Funktionen nur aus Quellen, nie aus dem Gedächtnis.
- VERBOTEN: Anbieterlogos, Screenshots fremder Software, kopierte Bewertungen, „Testsieger“ ohne Quelle.
- Affiliate:
  - nur `[Name](anbieter:schluessel)` für Anbieter mit Tracking-Link; nie handgeschriebene awin1.com- oder
    financeads.net-Links
  - höchstens ein Link je Anbieter und Abschnitt (Abschnitt = Text bis zur nächsten Überschrift), nie in Überschriften
  - Anbieter ohne Partnerprogramm dürfen und sollen fair verglichen werden (ohne Link)
- Mindestens 2 interne Links auf passende Artikel desselben Blogs, Format `/blog/<slug>/`.
  Ratgeber verlinken auf den passenden Vergleich und umgekehrt.
- **Praxis-Notiz** (eigene Erfahrung des Autors, je Artikel höchstens eine):
  - Quelle: In der Spalte „Notiz“ (Tab Keywords) ein Absatz, der mit „Praxis:“ beginnt. Nur dieser Text ist eigene Erfahrung.
  - Wörtlich (ohne „Praxis:“) einbauen: `> **Aus der Praxis:** …`. Daraus wird automatisch ein gekennzeichneter Kasten.
  - Nichts dazuerfinden. Fehlt sie: Artikel trotzdem schreiben, in Bericht und Notiz „Praxis-Notiz fehlt“.
  - Nur innerhalb dieses Kastens sind Ich- oder Wir-Erfahrungen erlaubt.
- Frontmatter:

  ```yaml
  ---
  title: 'Buchhaltungssoftware für Kleinunternehmer: 5 Programme im Vergleich'
  description: 'Höchstens 155 Zeichen, mit Haupt-Keyword.'
  pubDate: 2026-12-07
  updatedDate: 2026-12-07
  category: 'Buchhaltung'       # eine Kategorie, bestehende wiederverwenden
  tags: ['Buchhaltungssoftware', 'Kleinunternehmer']
  affiliate: true               # true, sobald ein anbieter:-Link oder eine Vergleichstabelle mit Tracking-Links vorkommt
  keyword: 'buchhaltungssoftware kleinunternehmer'
  heroImage: './bilder/<slug>.jpg'
  heroAlt: '…'
  ---
  ```

- Keine Überschrift erster Ebene im Text (der Titel ist die h1); Gliederung mit `##` und `###`.
- **Bilder** (Skill `/titelbild`): Titelbild 1200 × 630 px aus Canva im Stil des Blogs, dazu mindestens eine Grafik im
  Text: Vergleichsgrafik (Vergleich, X vs. Y, Alternativen; ohne Preise), Schaubild (Ratgeber, Vorlage/Rechner) oder
  Steckbrief (Anbieter-Check). Nur Angaben, die mit Quelle im Artikel stehen. Nur eigene Bilder aus Canva, lokal unter
  `./bilder/`, mit Alt-Text.

## Veröffentlichen

- Vor jedem Commit für jeden betroffenen Blog `npm run check -w sites/<domain>` und `npm run build -w sites/<domain>`.
  Fehler beheben, nichts mit Fehlern committen.
- Taktgrenze aus Tab Blogs einhalten (veröffentlichte Artikel der letzten 7 Tage).
- Arbeiten auf einem Branch `claude/…`; ein Pull Request je Runde, darin je Artikel eine FAKTENCHECK-LISTE
  (Behauptung + Quelle-Link), bei Vergleichen auch die geprüften Preisseiten.
- **Automatisch veröffentlichen** wie im Amazon-Repository: nach bestandener Prüfung Pull Request erstellen, sofort mergen
  (squash) und im Content-Plan als „Veröffentlicht“ eintragen; „Review“ nur, wenn der Nutzer `--review` bzw. „nur zur
  Prüfung“ verlangt.
- URL eines Artikels: `https://<domain>/blog/<slug>/`. Nur Dateien des betroffenen Blogs ändern.
  Änderungen in `packages/` lösen Builds aller Blogs aus.

## Prüfskript (`npm run check`)

Fehler (Abbruch, Exit-Code 1):

- **Anbieter und Links**
  - `affiliate/anbieter.json` gültig: Netzwerk awin/financeads/direkt, Tracking-Link passt zum Netzwerk (awin1.com,
    financeads.net), Quelle (https), Prüfdatum, bekannte Kategorien, Preis `{ ab ≥ 0, einheit }`.
  - Jeder `anbieter:`-Schlüssel existiert und hat einen Tracking-Link.
  - `vergleich:`: Kategorie existiert, mindestens 2 Anbieter der Kategorie, Link allein in einem Absatz.
  - Je Kategorie höchstens 4 Merkmale (`MAX_MERKMALE`), sonst wird die Tabelle zu eng.
  - Keine handgeschriebenen Tracking-Links (awin1.com, financeads.net), auch nicht in HTML/MDX.
  - `amazonTag` ist in diesem Repository nicht erlaubt.
- **Werbehinweis:** `affiliate: true`, sobald Anbieter-Links oder Vergleichstabellen mit Tracking-Links vorkommen;
  das Layout bindet die HinweisBox ein.
- **Inhalt:** keine Preise im Text (gesetzliche Beträge ausgenommen), keine vorgetäuschten Tests, keine Platzhalter, mindestens 1.000 Wörter.
- **FAQ, Praxis-Notiz, Bilder, Frontmatter, interne Links, Pflichtseiten, Autor, Logo:** wie im Amazon-Repository.
- **Nach dem Build** (`--dist`): keine externen Ressourcen; jeder Affiliate-Link mit `data-affiliate` und
  `rel="sponsored nofollow"`; Tracking-Links ohne Kennzeichnung sind Fehler; Affiliate-Hinweis im Footer jeder Seite
  (Konstante `AFFILIATE_FUSSZEILE`); HinweisBox in jedem Affiliate-Artikel; Praxis-Kasten; `og:image`; robots.txt mit
  Sitemap; Logo; Autorenkasten und Person in den strukturierten Daten; BlogPosting, BreadcrumbList, FAQPage.

Warnungen (kein Abbruch): Anbieter-Angaben älter als 90 Tage (nur Anbieter, die in Artikeln vorkommen; dann
`/anbieter-pruefen --veraltet`), Impressum unvollständig, Autorenfoto unter 400 px, Logo/Autor fehlt ohne Artikel,
ERGÄNZEN in STIL.md oder src/inhalte/, Praxis-Notiz fehlt, Canva-Vorlage fehlt, heroAlt zu lang, Kontrast, Entwürfe.

Neue Regeln gehören ins Prüfskript (`packages/affiliate/src/check.js`) und als Test nach `packages/affiliate/test/`.

## Neuen Blog anlegen

1. Zeile im Tab Blogs lesen; Domain und Land müssen ausgefüllt sein.
2. **Farbschema immer den Nutzer wählen lassen:** drei Vorschläge mit `npm run farben-pruefen` prüfen und per
   AskUserQuestion vorlegen (Name, Wirkung, fünf Hex-Werte).
3. `npm run neuer-blog -- --domain <Domain> --blog-id <Blog-ID> --name "<Name>" --sprache de-DE --anrede Sie --farben "…"`
4. **Autor beim Nutzer erfragen** (Name, Foto, Beschreibung), nie erfinden. Foto nach `src/inhalte/`, `"autor"` in
   `site.config.json`, ausführliches Profil in `src/inhalte/ueber-uns.md`.
5. **Logo immer den Nutzer wählen lassen** (Skill `/logo`, zwei Vorschläge, andere Schrift als die übrigen Blogs).
6. `STIL.md` ausfüllen (Zielgruppe, Ton, Themengrenzen, Bildstil); Canva-Vorlage für Titelbilder anlegen
   (`/titelbild --vorlage`), selbst prüfen und eintragen, nie zur Freigabe vorlegen.
7. `npm install`, dann `npm run build -w sites/<domain>`.
8. Go-live-Schritte nennen: Vercel-Projekt (Root Directory `sites/<domain>`), DNS bei IONOS, Search Console (Sitemap
   `/sitemap-index.xml`), Website in Awin und financeAds als Werbefläche anmelden, Partnerprogramme beantragen.

## Partnernetzwerke (APIs)

- **Awin:** Awin-MCP-Connector (im Konto verbunden). Publisher-ID je Blog in `site.config.json`
  `partnernetzwerke.awin.publisherId` (KMU-Wissen: 3181080). Lesen: Partnerschaften, Programmbedingungen, EPC,
  Statistik; Schreiben nur `awin_create_links` (ohne `shorten`). Programme beantragt der Nutzer im Awin-Login.
- **financeAds:** Affiliate-API `https://api.financeads.net` (OpenAPI 3.0; Doku
  https://api.financeads.net/documentation/v1/affiliate, nur mit Login lesbar). Anmeldung `Authorization: Bearer
  <API-Schlüssel>`; der Schlüssel liegt nur als Netzwerk-Secret der Cloud-Umgebung (Claude fragt ihn mit dem sicheren
  Formular ab), nie im Chat, Sheet, Repository oder als `api_key` in der URL. Jeder Aufruf braucht `adspace`
  (Werbeflächen-ID je Blog, `partnernetzwerke.financeads.adspaceId`). Genutzt werden:
  - `GET /api/v1/affiliate/programs/partnerships?adspace=…&partnership[status]=ALL&iso_country2=de`: Programme mit
    `partnership.status` (PENDING, ACCEPTED, REJECTED, DEACTIVATED), `commission` (view/click/lead/sale/fix je min,
    max, unit) und `cookie.duration` (Tage).
  - `GET /api/v1/affiliate/program/{program_id}/advertisingmaterials?adspace=…&subid=<blogId>`: Werbemittel mit
    `tracking[].url` (offizieller Tracking-Link; für Text-Links das Werbemittel vom Typ Textlink nehmen).
  Keine Statistik (Klicks, Leads, Provision): die liegt in der getrennten Auswertungs-API und ist noch nicht eingebunden.
  Die Vergleichsrechner-Endpunkte (`products/comparison/…`) nicht nutzen: keine Fremdinhalte, Themen außerhalb der
  Nische.
- Schnittstellenfehler (Rate-Limit, fehlende Berechtigung) nicht wiederholen und nie als „keine Daten“ deuten.

## Technik

- **Markdown-Prozessor:** Astro 7; die Integration `affiliate()` setzt den unified-Prozessor aus
  `@astrojs/markdown-remark`, damit die Remark-Plugins laufen. Nicht entfernen und `affiliate()` vor `mdx()` lassen.
- **Remark-Plugins** (`packages/affiliate/src/`): `remarkFaq` (FAQ → strukturierte Daten), `remarkPraxisNotiz`
  (Kasten), `remarkAnbieter` (`vergleich:` → Tabelle aus anbieter.json, `anbieter:` → Tracking-Link mit
  `rel="sponsored nofollow noopener"`, `data-affiliate="<netzwerk>"` und Sternchen).
- **Keine Fremdinhalte:** keine externen Skripte, Schriften, Tracker, Embeds, keine Vergleichsrechner-iframes der
  Netzwerke. Schrift im Logo nur als Pfade.
- **Design und Ladezeit (KMU-Wissen):** Magazin-Stil („Geschäftsbericht“). Fließtext in der Systemschrift; Überschriften,
  Vorspann und Praxis-Notiz in *Newsreader* (OFL), selbst gehostet unter `public/schriften/` (2 Schnitte: 600 normal,
  400 kursiv, je ca. 22 KB, Lizenz `OFL.txt`), vorgeladen und mit `font-display: optional` (keine Layout-Verschiebung).
  Keine weiteren Schriftschnitte ohne Messung. Kein JavaScript. CSS wird inline ausgeliefert
  (`build.inlineStylesheets: 'always'`). Das größte Bild (Titelbild im Artikel, Aufmacher auf der Startseite) wird im
  `<head>` vorgeladen (`src/lib/vorladen.ts`, gleiche Einstellungen wie die `<Image>`-Komponente: `TITELBILD`).
  Alle übrigen Bilder `loading="lazy"` mit `widths`/`sizes`. Ziel und Stand (Dezember 2026, Lighthouse mobil und
  Desktop): 100 in Performance, Barrierefreiheit, Best Practices und SEO, CLS 0. Bei Layout-Änderungen nachmessen.
- **Rechtstexte:** Impressum, Datenschutz und Transparenz lesen ihre Angaben aus `betreiber.json` und `site.config.json`.
  Datenschutz und Transparenz nennen Awin (Awin AG, Berlin) und financeAds (financeAds GmbH & Co. KG, Nürnberg).
  Rechtliche Texte und `betreiber.json` ändert nur der Nutzer bzw. nach seiner Freigabe.
  - Impressumsrecht nach `betreiber.sitzland` (AT: § 5 ECG, § 25 MedienG; DE: § 5 DDG, § 18 MStV).
  - Entscheidungen des Nutzers: Name abgekürzt, Anschrift ohne Straße, E-Mail in `[at]`-Schreibweise ohne Link,
    keine Telefonnummer, kein KI-Hinweis, kein Stand-Datum.
- **Wir-Form:** Die Blogs sprechen als „wir“; der Autor erscheint namentlich (Byline, Autorenkasten, Über uns).
- **Strukturierte Daten (JSON-LD)** kommen aus `packages/affiliate/src/schema.js`: Organization, Person, BlogPosting,
  BreadcrumbList, FAQPage; ProfilePage auf der Über-uns-Seite; WebSite auf der Startseite.
- **Canva:** Connector im Konto verbunden; Claude darf in Canva alles ohne Rückfrage tun. Exporte per `curl` laden.
  Grafiken im Text ohne `references` auf die Titelbild-Vorlage anlegen und Farben im Brief nennen.
- **Sitemap und robots.txt:** `@astrojs/sitemap` (ohne Tag-Seiten, Impressum, Datenschutz); Sitemap reicht der Nutzer
  in der Search Console ein.
- **Entwürfe:** `draft: true` erscheinen nur in `npm run dev`; das Prüfskript überspringt sie.
- **Vorlage:** Änderungen an der Vorlage gelten nicht automatisch für bestehende Blogs (Kopien).
