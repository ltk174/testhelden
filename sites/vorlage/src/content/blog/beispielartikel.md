---
title: 'Beispielartikel: So ist ein Artikel aufgebaut'
description: 'Entwurf der Vorlage. Zeigt Aufbau, Werbehinweis, Anbieter-Link und Vergleichstabelle. Erscheint nur in npm run dev.'
pubDate: 2026-11-29
updatedDate: 2026-11-29
category: 'Vorlage'
tags: ['Aufbau', 'Beispiel']
affiliate: true
keyword: 'beispiel keyword'
autor: 'beispiel'          # Schlüssel aus site.config.json "autoren"
draft: true
# Pflicht für veröffentlichte Artikel (Skill /titelbild):
# heroImage: './bilder/beispielartikel.jpg'
# heroAlt: 'Beschreibung des Bildinhalts'
---

Dieser Entwurf zeigt, wie ein Artikel aufgebaut ist. Er erscheint nur im Dev-Server (`npm run dev`),
nie im Build. Neue Blogs bekommen ihn nicht mit.

## Kurz gesagt: die Empfehlung

Die Einleitung beantwortet die Suchfrage in drei Sätzen. Danach folgt früh die Empfehlung, zum Beispiel
[Beispiel A](anbieter:beispiel-a) (Vertrag/Abo über Awin oder financeAds) oder
[Beispielprodukt](produkt:beispiel-produkt) (Amazon). Tracking-Link, Sternchen und der Werbehinweis oben kommen
automatisch aus `affiliate/anbieter.json` bzw. `affiliate/produkte.json`.

> **Aus der Praxis:** Zwei, drei Sätze eigener Erfahrung, wörtlich aus der Spalte „Notiz“ im Content-Plan
> (Absatz mit „Praxis:“). Daraus wird automatisch dieser gekennzeichnete Kasten.

## Worauf es bei der Auswahl ankommt

### Kriterium eins

Konkrete Kriterien mit Quelle, keine Floskeln.

### Kriterium zwei

Rechenbeispiele und Entscheidungshilfen sind eigener Mehrwert.

## Vergleichstabelle

Die Tabelle entsteht beim Build aus `affiliate/anbieter.json`: Preis mit Stand-Datum, Zielgruppe und die Merkmale
der Kategorie. Preise stehen nie von Hand im Text.

[Vergleich](vergleich:beispiel)

## Pro und Contra

- Pro: …
- Contra: …

## Für wen geeignet

…

## Häufige Fragen

Drei bis fünf Fragen als `###`-Überschrift mit Fragezeichen, darunter die Antwort. Daraus entsteht automatisch
das FAQ-Markup (strukturierte Daten).

### Frage eins?

Antwort eins.

### Frage zwei?

Antwort zwei.

### Frage drei?

Antwort drei.

## Quellen

- Quelle mit Link
