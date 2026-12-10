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
   dieses Blogs laden. Bestehende Artikel in sites/<ordner>/src/content/blog lesen.
2. Kandidaten sammeln: Seed-Themen und Nische; Sistrix Keyword-Ideen und
   Rankings (Position 1-20) der Wettbewerber, Filter auf Kaufbegriffe
   (vergleich, test, beste, für, alternative, vs, erfahrungen, kaufen).
   Für jeden Kandidaten die Vergütung prüfen: Amazon-Provisionsstufe der Produktkategorie
   (Tab Partnerprogramme) oder ein passendes Awin-/financeAds-Programm (awin_list_programmes,
   awin_get_programme_details; financeAds-API). Themen ohne Vergütung nur mit Begründung.
3. Je Kandidat in Sistrix (Land aus Tab Blogs): metrics (Suchvolumen,
   Konkurrenz, CPC), searchintent, seo (Top 10). Bei saisonalen Themen den Verlauf
   (z. B. Grillsaison, Heizperiode, Weihnachten).
4. Filtern nach den Keyword-Kriterien in CLAUDE.md. SERP-Chance bewerten:
   hoch = mind. 3 kleinere Blogs/Ratgeber in den Top 10, mittel = vor allem
   große Portale (Stiftung Warentest, Chip, Check24, Verivox) und Händler,
   einzelne kleine Seiten ranken, niedrig = fast nur Shops, Hersteller oder Versicherer.
5. Clustern: gleiche Suchintention = ein Artikel. Gegen bestehende Zeilen und
   Artikel abgleichen; keine Duplikate.
6. Artikeltyp festlegen: Vergleich, Anbieter-Check, X vs. Y, Alternativen, Ratgeber,
   Vorlage/Rechner. Je Vergleich 2-3 Ratgeber-Fragen als eigene Zeilen anlegen
   (Themen-Cluster, z. B. Slow Juicer reinigen → Slow Juicer Test).
7. Neue Zeilen im Tab Keywords anhängen: nächste freie ID (K-0001 fortlaufend),
   Status "Idee", Recherchiert am = heute,
   Notiz = Begründung in einem Satz + 3 Nutzerfragen aus Sistrix.
   CPC (Spalte X) aus Sistrix eintragen. Programm (Spalte N, Name exakt wie im Tab
   Partnerprogramme) und Autor (Spalte P, Schlüssel aus Tab Autoren; passt keiner:
   leer lassen, Notiz „Autor fehlt: <Bereich>“) eintragen.
   Liegt der Score über "Auto-Freigabe ab Score" (Tab Blogs), Status "Freigegeben".
   Den Score dafür selbst ausrechnen (Formel in CLAUDE.md); die Formelspalten
   Score (I), Provision (O) und Wert (Y) NICHT beschreiben: abschnittsweise schreiben
   (A:H, J:N, P:X).
8. Für Verträge und Dienstleistungen (Versicherungen, Reisen) die passenden Anbieter in
   Spalte Q „Produkte / Anbieter“ eintragen (3-6, mit Komma). Für Amazon-Produkte
   bleibt Q leer: Produkte schlägt /produkte-pruefen im Tab Produkte vor. Fehlt ein Anbieter im Tab
   Anbieter: neue Zeile anlegen (Schlüssel in Kleinbuchstaben mit Bindestrichen, z. B.
   hunde-haftpflicht-xy; Kategorien, Netzwerk, falls bekannt; Partnerschaft „nicht beantragt“;
   Freigegeben „nein“) und im Tab Partnerprogramme vermerken, ob ein Programm bei Awin
   oder financeAds existiert (Provision und Cookie-Laufzeit nur aus der Programmseite oder der
   Netzwerk-Schnittstelle, siehe /partner-abgleich).
   Danach neue Anbieter mit .claude/skills/anbieter-pruefen/SKILL.md prüfen.
9. Bericht in max. 8 Zeilen: Anzahl neu, Top 5 nach Wert (Score × CPC) mit Provision,
   fehlende Autoren, verworfene
   Kandidaten mit Grund, neue Anbieter und ob dafür ein Partnerprogramm beantragt
   werden sollte.
