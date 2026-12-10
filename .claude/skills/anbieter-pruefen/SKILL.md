---
name: anbieter-pruefen
description: Prüft Preise, Tarife und Merkmale von Anbietern (Software, Konten) an ihrer
  Preisseite, trägt sie im Content-Plan (Tab Anbieter) ein und übernimmt freigegebene Anbieter
  nach affiliate/anbieter.json. Nutzen bei "prüfe die Anbieter", "Preise aktualisieren",
  "Anbieter übernehmen". Wird von keywords und naechste-artikel genutzt.
argument-hint: [anbieter-schlüssel ... | kategorie | --alle | --veraltet]
---
Argumente: $ARGUMENTS (Anbieter-Schlüssel; eine Kategorie; --alle; --veraltet = alle Anbieter,
deren „Geprüft am“ älter als 90 Tage ist oder die das Prüfskript als veraltet meldet).

1. Content-Plan öffnen (Link in CLAUDE.md). Tab Anbieter und Tab Kategorien laden.
2. Je Anbieter die Preisseite (Spalte „Quelle“; fehlt sie, die offizielle Preisseite des Anbieters
   per WebSearch finden und eintragen) mit WebFetch lesen. Nur Angaben der Anbieterseite selbst
   verwenden, keine Vergleichsportale. Erfassen:
   - „Preis ab (€)“: günstigster regulärer Tarif, der zur Kategorie passt (keine befristeten
     Aktionspreise; Aktion nur in die Notiz). Kostenloser Tarif = 0.
   - „Einheit“: Monat, Jahr oder einmalig, wie die Seite den Preis nennt.
   - „Preis-Hinweis“: kurz, z. B. „zzgl. USt., bei jährlicher Zahlung“.
   - „Geeignet für“: Zielgruppe laut Anbieter, höchstens 5 Wörter.
   - „Merkmale“: für jedes Merkmal der Kategorie (Tab Kategorien) einen Wert, Format
     „Merkmal: Wert; Merkmal: Wert“. ja/nein, wenn die Seite es eindeutig sagt; kurze Angabe
     wie „30 Tage“; nicht belegbar = Merkmal weglassen (erscheint als „–“).
   - „Geprüft am“ = heute (TT.MM.JJJJ, USER_ENTERED).
   Ist die Seite nicht lesbar: nichts raten, Notiz „Preisseite nicht lesbar am <heute>“.
3. Nur die Spalten H bis N und P beschreiben. „Partnerschaft“ und „Tracking-Link“ setzt
   der Nutzer oder /partner-abgleich, „Freigegeben“ nur der Nutzer (Ausnahme: neue Zeilen,
   die Claude anlegt, mit Freigegeben „nein“ und Partnerschaft „nicht beantragt“).
4. Übernahme nach sites/<ordner>/affiliate/anbieter.json für alle Anbieter des Blogs mit
   Freigegeben = ja und vollständigen Angaben (Quelle, Geprüft am, Kategorien):
   - "kategorien": aus Tab Kategorien (Schlüssel, Name, Merkmale als Liste).
   - Anbieter-Schlüssel = Spalte A; name, netzwerk, quelle, kategorien (Liste),
     geprueft (JJJJ-MM-TT), preis { ab, einheit, hinweis }, geeignetFuer, merkmale
     (ja → true, nein → false, sonst Text).
   - "link" nur, wenn Partnerschaft = aktiv und ein Tracking-Link eingetragen ist.
     Anbieter ohne Link erscheinen in Tabellen ohne Link und dürfen nicht mit anbieter:
     verlinkt werden (Prüfskript).
   Danach npm run check -w sites/<ordner>.
5. Bericht: Tabelle Anbieter, Preis alt → neu, geänderte Merkmale, Quelle, Hinweis.
   Preisänderungen über 20 % oder entfallene Tarife ausdrücklich nennen: betroffene
   Artikel (Tab Keywords, Spalte „Anbieter“) für /artikel-aktualisieren vormerken (Notiz).

Grenzen
- Keine Preise oder Merkmale aus dem Gedächtnis oder von Vergleichsportalen.
- Keine Anbieterlogos, Screenshots oder Bewertungen übernehmen.
- Tracking-Links nie selbst bauen oder raten; sie kommen aus den offiziellen Schnittstellen
  der Netzwerke (/partner-abgleich) oder vom Nutzer aus Awin bzw. financeAds.
