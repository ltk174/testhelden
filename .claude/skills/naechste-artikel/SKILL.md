---
name: naechste-artikel
description: Schreibt die nächsten N freigegebenen Artikel aus dem Content-Plan,
  prüft und veröffentlicht sie und trägt das Ergebnis ein. Nutzen bei "schreibe
  die nächsten Artikel", "arbeite die Liste ab".
argument-hint: [anzahl] [blog-id optional] [--review]
---
Argumente: $ARGUMENTS (Anzahl, Standard 5; optional Blog-ID; --review = nicht
veröffentlichen, nur vorbereiten. Standard ist Veröffentlichen ohne Review, für alle
Blogs (Entscheidung des Nutzers, siehe CLAUDE.md „Veröffentlichen“): --review nur,
wenn der Nutzer es ausdrücklich verlangt; "schreibe die Artikel" heißt veröffentlichen.)

1. Auswahl im Tab Keywords: Status "Freigegeben", Blog aktiv, sortiert nach
   Priorität, dann Wert (Score × CPC). Überspringen: Vergleich und Alternativen mit
   weniger als 3 freigegebenen Produkten bzw. Anbietern, X vs. Y mit weniger als 2
   (Status "Wartet auf Anbieter"; freigegeben heißt Tab Produkte „Geprüft“ = ja bzw.
   Tab Anbieter „Freigegeben“ = ja); Zeilen ohne Autor (Spalte P leer und kein
   passender Autor im Tab Autoren: Notiz „Autor fehlt: <Bereich>“, nie einen erfinden);
   Blog nicht „Aktiv“ oder Domain im Tab Blogs leer (dann nur mit --review bzw. als Entwurf);
   Blogs, deren Taktgrenze (veröffentlichte Artikel der letzten 7 Tage,
   "Max. Artikel/Woche") erreicht ist.
2. Ausgewählte Zeilen sofort auf "In Arbeit" setzen.
3. Je Artikel:
   a. site.config.json und STIL.md des Blogs lesen.
   b. Duplikat-Check gegen die vorhandenen Artikel des Blogs.
   c. Recherche: WebSearch/WebFetch, mind. 5 verlässliche Quellen.
   d. Amazon-Produkte: freigegebene Zeilen im Tab Produkte zu dieser Keyword-ID mit
      .claude/skills/produkte-pruefen/SKILL.md prüfen (API-Check) und nach
      affiliate/produkte.json übernehmen; verlinken nur mit [Name](produkt:schluessel).
      Anbieter aus Spalte „Produkte / Anbieter“ mit .claude/skills/anbieter-pruefen/SKILL.md
      prüfen, wenn „Geprüft am“ älter als 30 Tage ist, und in affiliate/anbieter.json
      übernehmen. Verlinken (anbieter:) nur Anbieter mit Tracking-Link; Anbieter ohne
      Partnerprogramm erscheinen in der Vergleichstabelle ohne Link und im Text ohne Link.
   e. Artikel schreiben nach CLAUDE.md und STIL.md, Datei
      sites/<ordner>/src/content/blog/<slug>.md. Slug aus dem Haupt-Keyword
      (Kleinbuchstaben, Bindestriche, Umlaute ausgeschrieben).
      Frontmatter autor = Schlüssel aus Spalte P. „Test“-Keywords: fremde Tests auswerten
      (Quelle, Testdatum), nie eigene Tests behaupten.
      Vergleichstabelle für Anbieter immer über [Vergleich](vergleich:<kategorie>?anbieter=a,b,c)
      in einem eigenen Absatz; für Amazon-Produkte als Markdown-Tabelle mit Merkmalen laut
      Quelle. Nie Preise in Tabellen oder Text.
      Siegel und Sterne (Vergleiche mit Testnoten): unter der "###"-Überschrift jedes
      Produkts ein eigener Absatz, z. B.
      "[Beste Wahl](siegel:beste-wahl) [AUTO BILD 03/2026](bewertung:note=1,4)".
      Sterne nur aus der zitierten Note (note=, punkte=87/100, urteil=gut) mit Quelle und
      Testdatum im Linktext; ohne veröffentlichte Note keine Sterne. Siegel (beste-wahl,
      preis-tipp, einsteiger, empfehlung) je Artikel höchstens einmal, nach Testergebnis
      und Einsatzzweck, unabhängig vom Partnerprogramm. Nie "Testsieger"-Siegel.
      Praxis-Notiz: Absatz mit "Praxis:" aus der Spalte Notiz wörtlich als
      "> **Aus der Praxis:** …" einbauen (Regeln in CLAUDE.md). Fehlt er: Artikel
      trotzdem schreiben, in der Notiz "Praxis-Notiz fehlt" ergänzen.
      FAQ-Abschnitt "## Häufige Fragen" mit 3-5 "###"-Fragen (aus den Sistrix-Fragen
      in der Notiz) immer einbauen; daraus entstehen die strukturierten Daten.
      Affiliate-Links früh und sichtbar: der erste direkt unter der Einleitung als eigener
      Absatz mit sprechendem Linktext („**Angebote vergleichen:** [Pauschalreisen nach X mit
      Flug und Hotel bei <Anbieter>](anbieter:…).“), spätestens nach 300 Wörtern (Prüfskript),
      insgesamt 2–3 Links in verschiedenen passenden Abschnitten (höchstens einer je Abschnitt).
      Mindestens 2 interne Links auf bestehende Artikel; passende ältere Artikel
      bei Bedarf um einen Link auf den neuen ergänzen (updatedDate nicht ändern).
   f. Titelbild nach .claude/skills/titelbild/SKILL.md (Teil B) erstellen und
      einbinden, dazu die Grafik im Text nach Artikeltyp (Teil C: Vergleichsgrafik,
      Schaubild oder Steckbrief). Fehlt die Canva-Vorlage des Blogs, zuerst Teil A.
      Blogs mit "fotos" in site.config.json (Luxus-Familienurlaub): Titelbild aus
      einem echten Foto mit Titel und mindestens fotos.jeArtikel Fotos im Text nach
      .claude/skills/fotos/SKILL.md; die Grafik im Text kommt weiter aus Canva.
   g. npm run check -w sites/<ordner> und npm run build -w sites/<ordner>;
      Fehler beheben, max. 3 Versuche, sonst Status "Fehler" mit Grund.
4. Alle Artikel samt Bildern auf einem Branch committen, Pull Request erstellen.
   Im PR je Artikel eine FAKTENCHECK-LISTE (Behauptung + Quelle-Link) und die
   Canva-Links von Titelbild und Grafik (Foto-Blogs: Liste „Fotos“ mit Fotoseite
   und Lizenz je Bild).
5. Ohne --review: Pull Request mergen (squash). Mit --review: nicht mergen,
   Status "Review", PR-Link in Spalte PR / Vorschau (bei Vercel-Vorschau deren Link).
6. Nach dem Merge je Artikel eintragen: Status "Veröffentlicht", Slug,
   URL (https://<domain>/blog/<slug>/), Veröffentlicht am = heute, PR-Link.
7. Bericht als Tabelle: Titel, Blog, Wortzahl, URL, Praxis-Notiz (ja/fehlt),
   offene Punkte. Fehlende Praxis-Notizen am Ende gesammelt nennen.
8. Bei jedem Lauf zusätzlich: veröffentlichte Artikel ohne Praxis-Kasten, für
   die inzwischen ein "Praxis:"-Absatz in der Notiz steht, nachrüsten
   (updatedDate = heute) und "Praxis-Notiz fehlt" aus der Notiz entfernen.
