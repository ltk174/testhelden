# partner-blogs

Monorepo für Blogs mit Partnerprogrammen (Awin, financeAds), z. B. KMU-Wissen. Astro, npm workspaces.
Arbeitsregeln und Befehle: [CLAUDE.md](CLAUDE.md). Getrennt vom Amazon-Repository `affiliate-blogs`.

- `packages/affiliate/`: gemeinsames Affiliate-System
  - `[Name](anbieter:schluessel)`: Tracking-Link aus `affiliate/anbieter.json`
  - `[Vergleich](vergleich:kategorie)`: Vergleichstabelle mit Preis, Merkmalen und Stand-Datum
  - `HinweisBox` (Werbehinweis), Prüfskript `affiliate-check`
- `sites/vorlage/`: Ausgangspunkt für neue Blogs
- `sites/kmu-wissen.de/`: KMU-Wissen
- `.claude/skills/`: keywords, naechste-artikel, anbieter-pruefen, artikel-aktualisieren, freigeben, titelbild, logo

```bash
npm install
npm test
npm run build -w sites/kmu-wissen.de
```
