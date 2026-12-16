---
name: fotos
description: Sucht echte, frei lizenzierte Fotos (Unsplash-API, dazu Openverse mit Flickr, Wikimedia Commons) für einen
  Artikel, lädt sie mit Lizenzabgleich und Bildnachweis in den Blog, baut sie ein (mindestens
  fotos.jeArtikel) und erstellt das Titelbild aus einem Foto mit Titel. Für Blogs mit "fotos" in
  site.config.json (Luxus-Familienurlaub). Nutzen bei "Fotos", "echte Bilder", "Bilder im Artikel",
  "Titelbild aus Foto". Wird von naechste-artikel und titelbild für diese Blogs genutzt.
argument-hint: [blog-id] [slug ...] [--nur-titelbild]
---
Argumente: $ARGUMENTS (Blog; Slugs; --nur-titelbild = nur das Titelbild neu machen).

Gilt nur für Blogs mit "fotos": { "jeArtikel": N } in site.config.json. Für alle anderen Blogs bleibt
es bei Canva (Skill /titelbild).

Grundregeln
- Nur Fotos mit Lizenz für kommerzielle Nutzung: CC0, Public Domain, CC BY, CC BY-SA (nur unverändert im
  Text), Unsplash-, Pexels-, Pixabay-Lizenz. Nie NC oder ND, nie „alle Rechte vorbehalten“.
- Nie Fotos von Hotel-, Veranstalter- oder Buchungsseiten, aus Google-Bildern, Instagram oder Amazon,
  auch wenn sie „frei“ wirken. Quelle ist immer eine Plattform, auf der der Urheber die Lizenz angibt.
- Keine erkennbaren Personen im Vordergrund (vor allem keine Kindergesichter), keine großen Logos oder
  Markennamen im Bild, nichts Anstößiges. Menschen nur klein, von hinten oder als Beiwerk.
- Das Foto muss zum Text passen: zeigt es ein bestimmtes Hotel oder einen Ort, steht das im Alt-Text und
  im Text nur, wenn der Titel bzw. die Quellseite des Fotos das belegt. Sonst neutral beschreiben
  („Pool einer Hotelanlage vor Bergen“), nie einem genannten Hotel ein fremdes Foto zuordnen.
- Fotos liegen lokal unter src/content/blog/bilder/; jeder Eintrag in nachweise.json nennt Urheber,
  Fotoseite, Plattform, Lizenz, Lizenz-URL und Abrufdatum. Die Bildunterschrift entsteht beim Build.
- Unsplash zuerst (beste Qualität): Zugang über das Netzwerk-Secret für api.unsplash.com in der Umgebung
  (Header „Authorization“, Wert „Client-ID <Access Key>“); Schlüssel nie in Chat, Repository, Sheet oder Befehle.
  Unsplash+-Fotos sind nicht frei und werden ausgefiltert. foto-laden meldet jeden Download an Unsplash und
  nennt Fotograf und Fotoseite mit utm-Links (Richtlinien der Unsplash-API). Demo-Zugang: 50 Anfragen je
  Stunde, also gezielt suchen (wenige, gute Suchbegriffe) und Kandidaten aus kandidaten.json wiederverwenden.
- Fehler 401 (Zugang fehlt), 403/429 (Grenze) oder 5xx nicht in einer Schleife wiederholen; dann mit
  --quelle openverse weitersuchen und den Fehler im Bericht nennen.

Ablauf je Artikel
1. Artikel lesen (Titel, Kategorie, Abschnitte). Mindestens fotos.jeArtikel Motive planen, je eines zu
   einem Abschnitt (z. B. Pool, Familiensuite, Strand vor dem Hotel, Kinderclub ohne Kinder, Region),
   dazu ein Motiv für das Titelbild (Querformat, ruhige linke Bildhälfte für den Titel).
2. Suchen (englische Begriffe liefern mehr Treffer):
     npm run fotos-suchen -- "<begriff>" [--quelle alle|unsplash|openverse] --anzahl 20 \
       [--quer --nur-bearbeitbar für das Titelbild] \
       --vorschau <scratchpad>/fotos-<slug>-<n>
   Kontaktabzug (kontaktabzug.png) mit Read ansehen, beste Kandidaten wählen: scharf, gut belichtet,
   hochwertig (Luxus-Anmutung), Regeln oben eingehalten. Zu schwach: anderen Begriff probieren.
3. Laden (gleicht die Lizenz auf der Fotoseite ab, verkleinert auf 1600 px, schreibt den Nachweis):
     npm run foto-laden -- --site sites/<ordner> --unsplash <id> --datei <slug>-<motiv>.jpg
     (bzw. --openverse <id>; der passende Schalter steht bei jedem Treffer)
   Titelbild (Dateiname = Slug, nur CC0/Public Domain/CC BY bzw. Unsplash/Pexels/Pixabay):
     npm run foto-laden -- --site sites/<ordner> --unsplash <id> --datei <slug>.jpg \
       --titelbild "<Bildtitel, höchstens 6 Wörter>" --kategorie "<category>" [--fokus "70% 50%"]
   Bricht der Lizenzabgleich ab: anderes Foto wählen. --ohne-lizenzabgleich nur, wenn die Seite nicht
   lesbar ist UND die Lizenz von Hand (web-fetch) auf der Fotoseite bestätigt wurde; im PR vermerken.
   Fotos von Pexels oder Pixabay von Hand mit --url, --quelle, --autor, --plattform, --lizenz
   ("Pexels-Lizenz", "Pixabay-Inhaltslizenz") und --lizenz-url. Unsplash nie von Hand, immer --unsplash.
4. Ergebnis mit Read ansehen: Titelbild (Titel lesbar, nichts Wichtiges verdeckt; sonst --fokus ändern),
   jedes Foto (Inhalt, keine Personen/Logos im Vordergrund).
5. Einbauen: jedes Foto als eigener Absatz unter der passenden Überschrift,
     ![<Alt-Text: was zu sehen ist, max. 125 Zeichen>](./bilder/<slug>-<motiv>.jpg)
   Nicht direkt untereinander; nicht in Listen, Tabellen, FAQ-Antworten oder Kästen. Frontmatter:
     heroImage: './bilder/<slug>.jpg'
     heroAlt: '<was auf dem Foto zu sehen ist>'
   Die Grafik im Text (Vergleichsgrafik, Schaubild, Steckbrief; Skill /titelbild Teil C) bleibt Pflicht.
6. npm run check -w sites/<ordner> (prüft Anzahl, Nachweise, Lizenzen, Titelbild-Dateiname, Absätze).
7. Im Pull Request je Artikel unter der FAKTENCHECK-LISTE eine Liste „Fotos“: Datei, Fotoseite, Lizenz.

Nachweise ändern: Einträge in src/content/blog/bilder/nachweise.json nie von Hand erfinden oder
„verbessern“; bei Zweifeln das Foto ersetzen. Wird ein Foto entfernt, auch den Eintrag löschen.
