---
name: keywords
description: Recherchiert lohnende Keywords mit Sistrix für einen Blog und trägt sie
  in den Content-Plan ein. Nutzen bei "Keywords recherchieren", "Themen finden",
  "fülle die Liste auf".
argument-hint: [blog-id] [anzahl] [optionale Seed-Themen]
---
Argumente: $ARGUMENTS (Blog-ID; Anzahl, Standard 20; optionale Seed-Themen).

1. Content-Plan öffnen (Link in CLAUDE.md). Tab Blogs: Zeile der Blog-ID lesen
   (Nische, Land, Wettbewerber, Ausschlüsse). Tab Keywords: alle Keywords
   dieses Blogs laden. Bestehende Artikel in sites/<domain>/src/content/blog lesen.
2. Kandidaten sammeln: Seed-Themen und Nische; Sistrix Keyword-Ideen und
   Rankings (Position 1-20) der Wettbewerber, Filter auf Kaufbegriffe
   (vergleich, kostenlos, für, alternative, vs, erfahrungen, test, beste).
3. Je Kandidat in Sistrix (Land aus Tab Blogs): metrics (Suchvolumen,
   Konkurrenz, CPC), searchintent, seo (Top 10). Bei saisonalen Themen den Verlauf
   (z. B. Jahreswechsel, Steuertermine, E-Rechnungspflicht).
4. Filtern nach den Keyword-Kriterien in CLAUDE.md. SERP-Chance bewerten:
   hoch = mind. 3 kleinere Blogs/Ratgeber in den Top 10, mittel = vor allem
   große Portale (Finanztip, Check24, Verivox, Finanzfluss) und Anbieter-Blogs,
   einzelne kleine Seiten ranken, niedrig = fast nur Anbieter-Startseiten und Portale.
5. Clustern: gleiche Suchintention = ein Artikel. Gegen bestehende Zeilen und
   Artikel abgleichen; keine Duplikate.
6. Artikeltyp festlegen: Vergleich, Anbieter-Check, X vs. Y, Alternativen, Ratgeber,
   Vorlage/Rechner. Je Vergleich 2-3 Ratgeber-Fragen als eigene Zeilen anlegen
   (Themen-Cluster, z. B. Kleinunternehmerregelung → Rechnungsprogramm).
7. Neue Zeilen im Tab Keywords anhängen: nächste freie ID (K-0001 fortlaufend),
   Status "Idee", Recherchiert am = heute,
   Notiz = Begründung in einem Satz + 3 Nutzerfragen aus Sistrix.
   CPC (Spalte U) aus Sistrix eintragen.
   Liegt der Score über "Auto-Freigabe ab Score" (Tab Blogs), Status "Freigegeben".
   Den Score dafür selbst ausrechnen (Formel in CLAUDE.md); die Formelspalten
   Score (I) und Wert (V) NICHT beschreiben: abschnittsweise schreiben (A:H, J:U).
8. Für Vergleich, X vs. Y und Alternativen die passenden Anbieter in Spalte N
   „Anbieter (Schlüssel)“ eintragen (3-6, mit Komma). Fehlt ein Anbieter im Tab
   Anbieter: neue Zeile anlegen (Schlüssel in Kleinbuchstaben mit Bindestrichen, z. B.
   lexware-office; Kategorien, Netzwerk, falls bekannt; Partnerschaft „nicht beantragt“;
   Freigegeben „nein“) und im Tab Partnerprogramme vermerken, ob ein Programm bei Awin
   oder financeAds existiert (Provision und Cookie-Laufzeit nur aus der Programmseite oder der
   Netzwerk-Schnittstelle, siehe /partner-abgleich).
   Danach neue Anbieter mit .claude/skills/anbieter-pruefen/SKILL.md prüfen.
9. Bericht in max. 8 Zeilen: Anzahl neu, Top 5 nach Wert (Score × CPC), verworfene
   Kandidaten mit Grund, neue Anbieter und ob dafür ein Partnerprogramm beantragt
   werden sollte.
