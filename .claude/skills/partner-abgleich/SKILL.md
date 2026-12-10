---
name: partner-abgleich
description: Gleicht die Partnerschaften eines Blogs mit Awin (MCP) und financeAds (API) ab,
  trägt Status, Provision, Cookie-Laufzeit und EPC im Content-Plan ein, erzeugt Tracking-Links
  für neu aktive Partnerschaften über die offiziellen Schnittstellen, übernimmt sie nach
  affiliate/anbieter.json und veröffentlicht die Änderung. Nutzen bei "Partner abgleichen",
  "Partnerschaften prüfen", "Tracking-Links holen", "welche Programme sind aktiv", "Einnahmen".
argument-hint: [blog-id | --alle] [--nur-lesen]
---
Argumente: $ARGUMENTS (Blog-ID, Standard: alle aktiven Blogs; --nur-lesen = nur Bericht,
nichts in Sheet oder Repository schreiben).

Grundlage: CLAUDE.md, Abschnitte „Regeln aus dem Sheet“ und „Partnernetzwerke (APIs)“.
Konto-IDs je Blog stehen in sites/<domain>/site.config.json unter "partnernetzwerke".

1. Laden
   - site.config.json des Blogs: partnernetzwerke.awin.publisherId, partnernetzwerke.financeads.adspaceId.
   - Content-Plan: Tab Anbieter und Tab Partnerprogramme (nur Zeilen dieses Blogs bzw. dessen
     Anbieter-Schlüssel), Tab Keywords (Spalte „Anbieter“, Status) für den Bericht.
   - sites/<domain>/affiliate/anbieter.json.

2. Awin (Awin-MCP; ohne publisherId diesen Teil überspringen und im Bericht nennen)
   a. Programm-ID je Anbieter: aus Tab Partnerprogramme, Spalte „Quelle / Stand“, Muster
      „Awin-Programm <id>“ (sonst Notiz im Tab Anbieter). Fehlt sie: in der Liste aus b.
      oder mit awin_list_programmes (relationship joined, pending, notjoined; country_code DE)
      nach dem Programmnamen suchen; nur bei eindeutigem Treffer übernehmen und als
      „Awin-Programm <id>“ in „Quelle / Stand“ schreiben, sonst im Bericht nachfragen.
   b. awin_list_partnerships mit allen Status. Abbildung auf Spalte „Partnerschaft“:
      ACTIVE → aktiv; APPLICATION_PENDING, INVITE_PENDING → beantragt;
      APPLICATION_REJECTED, INVITE_REJECTED → abgelehnt;
      ADVERTISER_SUSPENDED, PUBLISHER_LEFT → abgelehnt, mit dem Awin-Status und Datum in der Notiz.
      Programme ohne Eintrag bleiben „nicht beantragt“.
   c. awin_get_advertiser_terms (alle Programm-IDs in einem Aufruf, limit 0): liefert die
      Regeln, aber keine Provisionshöhe und keine Cookie-Laufzeit (Stand 12/2026). Für Content-
      Seiten wichtige Punkte kurz in die Notiz: erlaubte Partnertypen (EDITORIAL_CONTENT bzw.
      LEAD_GENERATION_CONTENT), SEM/Brand-Bidding verboten, ausgeschlossene Länder oder Produkte.
      „Provision laut Programm“ und „Cookie-Laufzeit“ nur ändern, wenn sie aus der Programmseite
      bzw. dem Awin-Programmprofil belegt sind; sonst stehen lassen.
   d. awin_get_programme_details (relationship any) für jedes Programm: EPC, Conversion- und
      Freigabequote, Validierungstage gelten für das ganze Netzwerk, nicht für dieses Konto.
      In „EPC“ schreiben als „<EPC> € (Awin-Netzwerk, <heute>)“; Conversion- und Freigabequote
      kurz in die Notiz. Den eigenen EPC (Provision ÷ Klicks aus f.) erst eintragen, wenn es
      mindestens 100 Klicks in 30 Tagen gibt, als „<EPC> € (eigenes Konto, 30 Tage)“.
      Ist linkStatus nicht „online“, in der Notiz vermerken und keinen Link erzeugen.
   e. Tracking-Link für jede aktive Partnerschaft ohne Link (Tab Anbieter „Tracking-Link“ leer):
      awin_create_links mit publisher_id, advertiser_id, clickref = Blog-ID,
      destination_url nur, wenn der Nutzer eine Zielseite in die Notiz geschrieben hat
      (sonst Standardseite des Programms), shorten = false (nie kürzen: begrenztes Kontingent).
      Prüfen, bevor er übernommen wird: Host awin1.com, awinmid = Programm-ID,
      awinaffid = publisherId. Den Link unverändert in „Tracking-Link“ schreiben.
      Vorhandene Links nicht ersetzen, außer die Partnerschaft ist nicht mehr aktiv (dann
      leeren und in der Notiz vermerken).
   f. awin_get_advertiser_performance für die letzten 30 Tage (region DE): Klicks, Sales,
      Provision je Programm, nur für den Bericht.
   Fehler der Schnittstelle (rate_limited, account_not_accessible, entitlement_denied) nicht
   wiederholen, sondern im Bericht melden; nie als „keine Daten“ deuten.

3. financeAds (API laut CLAUDE.md „Partnernetzwerke (APIs)“; ohne adspaceId oder ohne
   hinterlegten Schlüssel diesen Teil überspringen und im Bericht nennen, was fehlt)
   Aufrufe mit curl an https://api.financeads.net; den Header Authorization setzt der Proxy der
   Umgebung (Netzwerk-Secret). Nie einen Schlüssel ausgeben, speichern oder als api_key anhängen.
   a. GET /api/v1/affiliate/programs/partnerships?adspace=<adspaceId>&partnership[status]=ALL
      &iso_country2=de. Programm je Anbieter über den Namen zuordnen (eindeutig, sonst nachfragen);
      Programm-ID als „financeAds-Programm <id>“ in „Quelle / Stand“ festhalten.
      Status: ACCEPTED → aktiv; PENDING → beantragt; REJECTED → abgelehnt;
      DEACTIVATED → abgelehnt, mit „deaktiviert am <heute>“ in der Notiz.
   b. Aus derselben Antwort: „Provision laut Programm“ aus commission (lead, sale, fix, click;
      je „min–max unit“, z. B. „Lead 20–40 EUR“, nur belegte Arten), „Cookie-Laufzeit“ aus
      cookie.duration („<n> Tage“); „Quelle / Stand“ = „financeAds-Programm <id>, API, Stand <heute>“.
   c. Für jede aktive Partnerschaft ohne Link: GET /api/v1/affiliate/program/<id>/advertisingmaterials
      ?adspace=<adspaceId>&subid=<Blog-ID>. Das Werbemittel vom Typ Textlink nehmen (bei mehreren
      das zur Startseite bzw. das allgemeinste, Auswahl im Bericht nennen), tracking[0].url
      unverändert übernehmen. Prüfen: Host financeads.net. Kein Textlink vorhanden: im Bericht
      melden, nichts übernehmen.
   d. Statistik liefert diese API nicht (EPC, Klicks, Provision): im Bericht „financeAds-Statistik
      nicht angebunden“.
   Antwortet die API mit 401/403: Bericht „financeAds-Schlüssel fehlt oder ungültig“, nicht
   wiederholen.

4. Content-Plan schreiben (nicht bei --nur-lesen)
   - Tab Anbieter: nur „Partnerschaft“ (F), „Tracking-Link“ (G) und „Notiz“ (P, ergänzen,
     nicht überschreiben). „Freigegeben“ setzt weiterhin nur der Nutzer.
   - Tab Partnerprogramme: „Provision laut Programm“, „Cookie-Laufzeit“, „EPC“, „Status“
     (gleiche Werte wie „Partnerschaft“), „Quelle / Stand“, „Notiz“.
   - Fehlt für ein Programm des Netzwerks noch eine Zeile, neu anlegen (Netzwerk, Programm,
     Anbieter-Schlüssel, Kategorie). Datumswerte als TT.MM.JJJJ.

5. anbieter.json und Artikel (nicht bei --nur-lesen)
   - Für jeden Anbieter mit Freigegeben = ja „link“ nach den Regeln aus
     .claude/skills/anbieter-pruefen/SKILL.md, Schritt 4, setzen oder entfernen.
     Anbieter mit Freigegeben = nein bleiben draußen, auch mit aktivem Link (im Bericht nennen:
     „Link vorhanden, Freigabe fehlt“).
   - Wird ein Link entfernt und nutzt ein Artikel noch [Name](anbieter:schluessel), den Link im
     Artikel durch den Namen als Text ersetzen (updatedDate nicht ändern).
   - Artikel mit affiliate: false, deren Vergleichstabelle jetzt Tracking-Links enthält:
     affiliate: true setzen (Prüfskript).
   - npm run check -w sites/<domain> und npm run build -w sites/<domain>; Fehler beheben.

6. Veröffentlichen (nur wenn sich Dateien geändert haben, nicht bei --nur-lesen)
   - Branch claude/…, Commit „<Name>: Partner-Abgleich <heute>“, Pull Request mit Tabelle
     der geänderten Links (Anbieter, Netzwerk, Partnerschaft, betroffene Artikel).
   - Wie Artikel sofort mergen (squash), siehe CLAUDE.md „Veröffentlichen“; mit --review nicht.

7. Bericht (höchstens 12 Zeilen und eine Tabelle)
   - Tabelle: Anbieter | Netzwerk | Partnerschaft alt → neu | Link neu? | Provision | EPC |
     Klicks / Provision 30 Tage.
   - Welche veröffentlichten Artikel durch neue Links jetzt verdienen können.
   - Empfehlungen: Programme beantragen, die in geplanten oder veröffentlichten Artikeln
     vorkommen (Tab Keywords „Anbieter“) und noch „nicht beantragt“ sind, nach Provision und EPC.
   - Anbieter mit aktivem Link, aber Freigegeben = nein; Fehler der Schnittstellen.

Grenzen
- Tracking-Links nur aus den offiziellen Schnittstellen (awin_create_links, financeAds-API)
  oder vom Nutzer; nie selbst zusammenbauen, raten, Parameter ändern oder aus fremden Seiten
  übernehmen. Nie Links kürzen.
- Keine Programme beantragen, verlassen oder Bedingungen akzeptieren: das tut der Nutzer.
- „Freigegeben“ im Tab Anbieter nie setzen.
- API-Schlüssel nie in Chat, Sheet, Repository oder Commit; nur als Netzwerk-Secret der Umgebung.
- Provision, Cookie-Laufzeit und EPC nur aus der Schnittstelle oder der Programmseite, nie aus
  dem Gedächtnis.
