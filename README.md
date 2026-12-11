# testhelden

Monorepo für den Verbraucher-Blog Tester-Helden (tester-helden.de): Produkte über Amazon, Verträge und Dienstleistungen über Awin und
financeAds. Astro, npm workspaces. Arbeitsregeln und Befehle: [CLAUDE.md](CLAUDE.md).
Content-Plan: Google Sheet „Content-Plan Testhelden“ (Link in CLAUDE.md).

- `packages/affiliate/`: gemeinsames Affiliate-System
  - `[Name](produkt:schluessel)`: Amazon-Link mit Tracking-ID aus `affiliate/produkte.json`
  - `[Name](anbieter:schluessel)`: Tracking-Link aus `affiliate/anbieter.json`
  - `[Vergleich](vergleich:kategorie)`: Vergleichstabelle mit Preis, Merkmalen und Stand-Datum
  - `HinweisBox` (Werbehinweis mit Amazon-Pflichtsatz), Prüfskript `affiliate-check`, strukturierte Daten
- `sites/vorlage/`: Ausgangspunkt für neue Blogs
- `sites/testhelden/`: Tester-Helden (mehrere Autoren, Profilseiten unter `/autoren/<schluessel>/`)
- `.claude/skills/`: keywords, naechste-artikel, produkte-pruefen, anbieter-pruefen, partner-abgleich,
  artikel-aktualisieren, freigeben, titelbild, logo

```bash
npm install
npm test
npm run build -w sites/testhelden
```
