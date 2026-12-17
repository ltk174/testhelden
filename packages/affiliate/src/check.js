// @ts-check
// Prüfskript für einen Blog (Leitfaden, Abschnitt 9).
// Fehler brechen ab (Exit-Code 1), Warnungen nicht.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { frontmatterFromMarkdown } from 'mdast-util-frontmatter';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { mdxFromMarkdown } from 'mdast-util-mdx';
import { toString } from 'mdast-util-to-string';
import { frontmatter } from 'micromark-extension-frontmatter';
import { gfm } from 'micromark-extension-gfm';
import { mdxjs } from 'micromark-extension-mdxjs';
import { visit } from 'unist-util-visit';
import { parse as parseYaml } from 'yaml';
import {
	AFFILIATE_FUSSZEILE,
	AMAZON_PFLICHTSATZ,
	ERGAENZEN,
	MAX_ALTER_TAGE,
	NETZWERK_HOSTS,
	SCHLUESSEL_MUSTER,
	alterInTagen,
	istGueltigesDatum,
	kontrast,
	mitBetreiber,
	pruefeAnbieter,
	pruefeProdukte,
	pruefeSiteConfig,
} from './config.js';
import { BILD_ENDUNGEN, BILDER_ORDNER, MAX_ALT, bildGroesse, pruefeTitelbildMasse } from './bild.js';
import { FAQ_MAX, FAQ_MIN, findeFaq } from './faq.js';
import { istPraxisNotiz, praxisText } from './praxis.js';
import { BEWERTUNG_PRAEFIX, QUELLE_MUSTER, SIEGEL_PRAEFIX, istBewertungsAbsatz, leseBewertung, leseSiegel } from './bewertung.js';
import { ANBIETER_PRAEFIX, VERGLEICH_PRAEFIX, vergleichsAnbieter } from './remark-anbieter.js';
import { PRODUKT_PRAEFIX } from './remark-produkt-links.js';
import { NACHWEISE_PFAD, fotoSchluessel, pruefeNachweis } from './fotos.js';

export const ARTIKEL_ORDNER = path.join('src', 'content', 'blog');
export const ARTIKEL_PFAD = '/blog/';
export const PFLICHTSEITEN = ['impressum', 'datenschutz', 'ueber-uns', 'transparenz'];
export const MIN_WOERTER = 1000;
/** Der erste Affiliate-Link steht in der Einleitung bzw. spätestens nach so vielen Wörtern (Wunsch des Nutzers vom 17.12.2026). */
export const ERSTER_AFFILIATE_LINK_MAX_WOERTER = 300;
/** So viele Affiliate-Links (in verschiedenen Abschnitten) soll ein Affiliate-Artikel mindestens haben. */
export const MIN_AFFILIATE_LINKS = 2;
export const MIN_INTERNE_LINKS = 2;
/** Empfohlene Mindestkante des Autorenfotos in Pixeln. */
export const MIN_AUTORENFOTO = 400;
export const MAX_DESCRIPTION = 155;
export const PFLICHT_FRONTMATTER = ['title', 'description', 'pubDate', 'updatedDate', 'category', 'tags', 'affiliate', 'keyword', 'autor'];
/** Ordner der Autorenfotos (relativ zum Blog). */
export const AUTOREN_ORDNER = path.join('src', 'inhalte', 'autoren');

/** Preise wie „19,99 €“, „€ 20“, „20 Euro“, „1.299,- EUR“. */
export const PREIS_MUSTER =
	/(?:\d{1,3}(?:[.  ]\d{3})+|\d+)(?:,\d{1,2}|,[-–])?\s?(?:€|EUR\b|Euro\b)|(?:€|EUR)\s?\d+(?:[.,]\d+)*(?:,[-–])?/i;

/**
 * Gesetzliche Beträge sind keine Preise: Umsatzgrenzen, Freibeträge, Kleinbetragsrechnungen, Bußgelder.
 * Ein Betrag gilt als solcher, wenn kurz davor (höchstens 60 Zeichen im selben Satz) oder direkt danach
 * eines dieser Wörter steht.
 */
export const GESETZLICHER_BETRAG_VOR = /(?:umsatz|grenze|grenzwert|schwelle|freibetrag|freigrenze|kleinbetrag|bußgeld|bussgeld|gewinn)[^.!?]{0,60}$/i;
export const GESETZLICHER_BETRAG_NACH = /^[^.!?]{0,25}?(?:umsatz|vorjahresumsatz|gesamtumsatz|bußgeld|bussgeld|gewinn)/i;

/**
 * Erster Betrag im Text, der als Preis zählt (gesetzliche Beträge ausgenommen), sonst null.
 * @param {string} text
 */
export function findePreis(text) {
	const alle = new RegExp(PREIS_MUSTER.source, 'gi');
	for (const m of text.matchAll(alle)) {
		const vorher = text.slice(0, m.index);
		const nachher = text.slice((m.index ?? 0) + m[0].length);
		if (GESETZLICHER_BETRAG_VOR.test(vorher) || GESETZLICHER_BETRAG_NACH.test(nachher)) continue;
		return m;
	}
	return null;
}

/** Handgeschriebene Sterne (Bewertungen nur über bewertung:-Links mit Quelle) */
export const STERN_MUSTER = /[★☆⭐✩✪✫✬✭✮✯]/u;

/** Vorgetäuschte eigene Tests. */
export const TEST_MUSTER = [
	/\bwir\s+haben\s+(?:\S+\s+){0,4}?(?:getestet|ausprobiert|probiert)\b/i,
	/\bhaben\s+wir\s+(?:\S+\s+){0,4}?(?:getestet|ausprobiert)\b/i,
	/\b(?:von\s+uns|selbst|eigenhändig)\s+getestet\b/i,
	/\bunser(?:e|em|en|er|es)?\s+(?:Praxis|Langzeit|Härte|Dauer)?[Tt]ests?\b/i,
	/\bim\s+eigenen\s+Test\b/i,
	/\bich\s+habe\s+(?:\S+\s+){0,4}?(?:getestet|ausprobiert)\b/i,
	/\bmein(?:e|em|en)?\s+(?:Praxis)?[Tt]ests?\b/i,
];

/** Platzhalter und Reste. */
export const PLATZHALTER_MUSTER = /\b(?:TODO|FIXME|TBD)\b|lorem ipsum|dolor sit amet|\bB0X{8}\b|\{\{[^}]*\}\}/i;
/** Platzhalter der Vorlage, nur in Versalien (sonst träfe es das Wort „ergänzend“ im Fließtext). */
export const ERGAENZEN_MUSTER = /ERGÄNZEN/;

/** Handgeschriebene Amazon-Links (auch Kurzlinks), statt [Name](produkt:schluessel). */
export const AMAZON_URL_MUSTER =
	/(?:https?:)?\/\/(?:[a-z0-9-]+\.)*(?:amazon\.(?:de|at|com|co\.uk|fr|it|es|nl)|amzn\.(?:to|eu|com)|a\.co)(?:[/?#]|$)/i;

/** Handgeschriebene Tracking-Links der Partnernetzwerke (statt [Name](anbieter:schluessel)). */
export const NETZWERK_URL_MUSTER = /(?:https?:)?\/\/(?:[a-z0-9-]+\.)*(?:awin1\.com|financeads\.net)(?:[/?#]|$)/i;

/** @param {string} href */
function istNetzwerkLink(href) {
	try {
		const host = new URL(href, 'https://intern.invalid').host;
		return Object.values(NETZWERK_HOSTS).some((m) => m?.test(host));
	} catch {
		return false;
	}
}

/**
 * @typedef {{ datei: string, zeile?: number, meldung: string }} Befund
 * @typedef {{ fehler: Befund[], warnungen: Befund[], artikel: number, entwuerfe: number }} Ergebnis
 * @typedef {{
 *   datei: string, id: string, daten: Record<string, any>, baum: import('mdast').Root,
 *   inhalt: string, entwurf: boolean
 * }} Artikel
 */

/**
 * Prüft einen Blog.
 * @param {string} blogVerzeichnis  z. B. sites/blog-a.at
 * @param {{ dist?: boolean }} [optionen]  dist: zusätzlich die gebaute Seite in dist/ prüfen
 * @returns {Ergebnis}
 */
export function pruefeBlog(blogVerzeichnis, optionen = {}) {
	/** @type {Ergebnis} */
	const ergebnis = { fehler: [], warnungen: [], artikel: 0, entwuerfe: 0 };
	/** @param {string} datei @param {string} meldung @param {number} [zeile] */
	const fehler = (datei, meldung, zeile) => ergebnis.fehler.push({ datei, zeile, meldung });
	/** @param {string} datei @param {string} meldung @param {number} [zeile] */
	const warnung = (datei, meldung, zeile) => ergebnis.warnungen.push({ datei, zeile, meldung });
	/** @param {string} p */
	const lies = (p) => readFileSync(path.join(blogVerzeichnis, p), 'utf8');
	/** @param {string} p */
	const gibt = (p) => existsSync(path.join(blogVerzeichnis, p));

	// 1. site.config.json -------------------------------------------------------------
	/** @type {import('./config.js').SiteConfig | undefined} */
	let site;
	if (!gibt('site.config.json')) {
		fehler('site.config.json', 'Datei fehlt.');
	} else {
		try {
			const roh = mitBetreiber(JSON.parse(lies('site.config.json')), blogVerzeichnis);
			const meldungen = pruefeSiteConfig(roh);
			meldungen.forEach((m) => fehler('site.config.json', m));
			if (!meldungen.length) site = roh;
		} catch (e) {
			fehler('site.config.json', `Kein gültiges JSON: ${/** @type {Error} */ (e).message}`);
		}
	}
	if (site) pruefeBetreiberUndFarben(site, warnung);
	if (site && !(/** @type {any} */ (site).canva?.vorlageId)) {
		warnung('site.config.json', 'canva.vorlageId fehlt: Titelbild-Vorlage in Canva anlegen (Skill /titelbild).');
	}

	// 2. affiliate/anbieter.json ------------------------------------------------------
	const anbieterDatei = path.join('affiliate', 'anbieter.json');
	/** @type {import('./config.js').AnbieterDaten} */
	let anbieter = { kategorien: {}, anbieter: {} };
	if (!gibt(anbieterDatei)) {
		fehler(anbieterDatei, 'Datei fehlt ({ "kategorien": {}, "anbieter": {} } reicht für einen Blog ohne Anbieter).');
	} else {
		try {
			const roh = JSON.parse(lies(anbieterDatei));
			const meldungen = pruefeAnbieter(roh);
			meldungen.forEach((m) => fehler(anbieterDatei, m));
			if (!meldungen.length) anbieter = roh;
		} catch (e) {
			fehler(anbieterDatei, `Kein gültiges JSON: ${/** @type {Error} */ (e).message}`);
		}
	}
	// 2b. affiliate/produkte.json (Amazon) ----------------------------------------------
	const produktDatei = path.join('affiliate', 'produkte.json');
	/** @type {import('./config.js').Produkte} */
	let produkte = {};
	if (!gibt(produktDatei)) {
		fehler(produktDatei, 'Datei fehlt (leeres Objekt {} reicht für einen Blog ohne Amazon-Produkte).');
	} else {
		try {
			const roh = JSON.parse(lies(produktDatei));
			const meldungen = pruefeProdukte(roh);
			meldungen.forEach((m) => fehler(produktDatei, m));
			if (roh && typeof roh === 'object' && !Array.isArray(roh)) produkte = roh;
		} catch (e) {
			fehler(produktDatei, `Kein gültiges JSON: ${/** @type {Error} */ (e).message}`);
		}
	}
	/** @type {Map<string, string>} */
	const asins = new Map();
	for (const [schluessel, p] of Object.entries(produkte)) {
		if (p && typeof p.asin === 'string') {
			const vorher = asins.get(p.asin);
			if (vorher) warnung(produktDatei, `ASIN ${p.asin} steht doppelt („${vorher}“ und „${schluessel}“).`);
			else asins.set(p.asin, schluessel);
		}
	}

	// 2c. Bildnachweise echter Fotos (src/content/blog/bilder/nachweise.json) -------------------
	/** @type {import('./fotos.js').Bildnachweise} */
	let nachweise = {};
	if (gibt(NACHWEISE_PFAD)) {
		try {
			const roh = JSON.parse(lies(NACHWEISE_PFAD));
			if (!roh || typeof roh !== 'object' || Array.isArray(roh)) {
				fehler(NACHWEISE_PFAD, 'Muss ein Objekt { "<dateiname>": { autor, quelle, plattform, lizenz, lizenzUrl, abgerufen } } sein.');
			} else {
				nachweise = roh;
				for (const [datei, e] of Object.entries(roh)) {
					pruefeNachweis(e).forEach((m) => fehler(NACHWEISE_PFAD, `${datei}: ${m}`));
					if (!gibt(path.join(path.dirname(NACHWEISE_PFAD), datei))) warnung(NACHWEISE_PFAD, `${datei}: Bilddatei fehlt.`);
				}
			}
		} catch (e) {
			fehler(NACHWEISE_PFAD, `Kein gültiges JSON: ${/** @type {Error} */ (e).message}`);
		}
	}

	/** Anbieter, die in veröffentlichten Artikeln vorkommen (für die Prüfung veralteter Angaben). */
	/** @type {Set<string>} */
	const genutzteAnbieter = new Set();

	// 3. Pflichtseiten, Werbehinweis im Layout, STIL.md -----------------------------------
	for (const seite of PFLICHTSEITEN) {
		const kandidaten = ['.astro', '.md', '.mdx', '/index.astro'].map((e) => path.join('src', 'pages', seite + e));
		if (!kandidaten.some(gibt)) fehler(path.join('src', 'pages'), `Pflichtseite „${seite}“ fehlt.`);
	}
	const layoutDateien = [...dateienUnter(path.join(blogVerzeichnis, 'src', 'layouts')), ...dateienUnter(path.join(blogVerzeichnis, 'src', 'pages', 'blog'))]
		.filter((d) => d.endsWith('.astro'));
	if (!layoutDateien.some((d) => readFileSync(d, 'utf8').includes('<HinweisBox'))) {
		fehler(path.join('src', 'layouts'), 'Das Artikel-Layout bindet die HinweisBox nicht ein (Werbehinweis bei affiliate: true).');
	}
	if (!gibt('STIL.md')) warnung('STIL.md', 'Datei fehlt (Ton, Zielgruppe, Themengrenzen des Blogs).');
	for (const datei of ['STIL.md', ...dateienUnter(path.join(blogVerzeichnis, 'src', 'inhalte')).map((d) => path.relative(blogVerzeichnis, d))]) {
		if (gibt(datei) && lies(datei).includes(ERGAENZEN)) {
			warnung(datei, `Enthält noch „${ERGAENZEN}“-Stellen; vor dem Go-live ausfüllen.`);
		}
	}

	// 4. Artikel ----------------------------------------------------------------------------
	const artikelVerzeichnis = path.join(blogVerzeichnis, ARTIKEL_ORDNER);
	/** @type {Artikel[]} */
	const alleArtikel = [];
	for (const absolut of dateienUnter(artikelVerzeichnis).filter((d) => /\.mdx?$/.test(d)).sort()) {
		const datei = path.relative(blogVerzeichnis, absolut);
		const artikel = leseArtikel(absolut, datei, path.relative(artikelVerzeichnis, absolut), fehler);
		if (artikel) alleArtikel.push(artikel);
	}
	const veroeffentlicht = alleArtikel.filter((a) => !a.entwurf);
	ergebnis.artikel = veroeffentlicht.length;
	ergebnis.entwuerfe = alleArtikel.length - veroeffentlicht.length;
	for (const a of alleArtikel.filter((x) => x.entwurf)) {
		warnung(a.datei, 'Entwurf (draft: true): wird nicht veröffentlicht und nicht geprüft.');
	}

	// Slugs eindeutig
	/** @type {Map<string, string>} */
	const slugs = new Map();
	for (const a of alleArtikel) {
		const vorher = slugs.get(a.id);
		if (vorher) fehler(a.datei, `Slug „${a.id}“ ist nicht eindeutig (auch ${vorher}).`);
		else slugs.set(a.id, a.datei);
	}
	const veroeffentlichteIds = new Set(veroeffentlicht.map((a) => a.id));

	// Autor (Byline, Autorenkasten, Person in den strukturierten Daten)
	if (site) pruefeAutor(blogVerzeichnis, site, veroeffentlicht.length, fehler, warnung);
	// Logo (Kopfzeile, Favicon, Organization-Logo)
	if (site) pruefeLogo(blogVerzeichnis, site, veroeffentlicht.length, fehler, warnung);

	for (const a of veroeffentlicht) {
		pruefeArtikel(a, {
			blogVerzeichnis,
			site,
			anbieter,
			produkte,
			nachweise,
			genutzteAnbieter,
			veroeffentlichteIds,
			fehler: (m, z) => fehler(a.datei, m, z),
			warnung: (m, z) => warnung(a.datei, m, z),
		});
	}

	// Veraltete Preise und Merkmale (nur bei Anbietern, die in Artikeln vorkommen)
	for (const s of [...genutzteAnbieter].sort()) {
		const a = anbieter.anbieter[s];
		const alter = a ? alterInTagen(a.geprueft) : 0;
		if (alter > MAX_ALTER_TAGE) {
			warnung(anbieterDatei, `Angaben zu „${a.name}“ sind ${alter} Tage alt (geprüft ${a.geprueft}): Preis und Merkmale an der Quelle prüfen (Skill /anbieter-pruefen).`);
		}
	}

	// 5. Gebaute Seite --------------------------------------------------------------------
	if (optionen.dist) pruefeDist(blogVerzeichnis, site, veroeffentlicht, fehler, warnung);

	return ergebnis;
}

/**
 * @param {import('./config.js').SiteConfig} site
 * @param {(datei: string, meldung: string) => void} warnung
 */
function pruefeBetreiberUndFarben(site, warnung) {
	/** @type {Record<string, unknown>} */
	const b = /** @type {any} */ (site.betreiber);
	/** @param {string} f */
	const leer = (f) => typeof b[f] !== 'string' || !String(b[f]).trim() || String(b[f]).includes(ERGAENZEN);
	const pflicht = ['name', 'plz', 'ort', 'land', 'email', ...(b.sitzland === 'AT' ? ['unternehmensgegenstand', 'blattlinie'] : [])];
	const fehlend = pflicht.filter(leer);
	if (fehlend.length) {
		warnung('betreiber.json', `Impressum unvollständig, bitte ausfüllen: ${fehlend.join(', ')}.`);
	}
	const f = site.farben;
	/** @type {[string, string, string, string][]} */
	const paare = [
		['text', 'hintergrund', f.text, f.hintergrund],
		['primaer', 'hintergrund', f.primaer, f.hintergrund],
		['text', 'flaeche', f.text, f.flaeche],
	];
	for (const [a, b2, x, y] of paare) {
		const k = kontrast(x, y);
		if (k < 4.5) warnung('site.config.json', `Kontrast farben.${a} zu farben.${b2} ist nur ${k.toFixed(1)}:1 (mindestens 4,5:1).`);
	}
}

/**
 * @param {string} absolut
 * @param {string} datei      relativ zum Blog (für Meldungen)
 * @param {string} relativ    relativ zu src/content/blog (ergibt den Slug)
 * @param {(datei: string, meldung: string, zeile?: number) => void} fehler
 * @returns {Artikel | undefined}
 */
function leseArtikel(absolut, datei, relativ, fehler) {
	const inhalt = readFileSync(absolut, 'utf8');
	const mdx = absolut.endsWith('.mdx');
	/** @type {import('mdast').Root} */
	let baum;
	try {
		baum = fromMarkdown(inhalt, {
			extensions: [frontmatter(['yaml']), gfm(), ...(mdx ? [mdxjs()] : [])],
			mdastExtensions: [frontmatterFromMarkdown(['yaml']), gfmFromMarkdown(), ...(mdx ? [mdxFromMarkdown()] : [])],
		});
	} catch (e) {
		fehler(datei, `Datei lässt sich nicht lesen: ${/** @type {Error} */ (e).message}`);
		return undefined;
	}
	const yamlKnoten = baum.children.find((k) => k.type === 'yaml');
	/** @type {Record<string, any>} */
	let daten = {};
	if (!yamlKnoten || yamlKnoten.type !== 'yaml') {
		fehler(datei, 'Frontmatter (--- … ---) fehlt.', 1);
	} else {
		try {
			daten = parseYaml(yamlKnoten.value) ?? {};
		} catch (e) {
			fehler(datei, `Frontmatter ist kein gültiges YAML: ${/** @type {Error} */ (e).message}`, 1);
		}
	}
	const ausDatei = relativ.replace(/\\/g, '/').replace(/\.mdx?$/, '');
	const id = typeof daten.slug === 'string' && daten.slug.trim() ? daten.slug.trim() : ausDatei;
	if (!id.split('/').every((teil) => SCHLUESSEL_MUSTER.test(teil))) {
		fehler(datei, `Slug „${id}“: nur Kleinbuchstaben, Ziffern und Bindestriche (Dateiname = Slug).`);
	}
	return { datei, id, daten, baum, inhalt, entwurf: daten.draft === true };
}

/**
 * Zählt ein Link als Affiliate-Link (anbieter:, produkt: oder vergleich: mit Tracking-Link)?
 * @param {string} url
 * @param {{ anbieter: import('./config.js').AnbieterDaten }} k
 */
function istAffiliateZiel(url, k) {
	if (url.startsWith(ANBIETER_PRAEFIX) || url.startsWith(PRODUKT_PRAEFIX)) return true;
	if (!url.startsWith(VERGLEICH_PRAEFIX)) return false;
	const ergebnis = vergleichsAnbieter(k.anbieter, url);
	return !('fehler' in ergebnis) && ergebnis.schluessel.some((s) => k.anbieter.anbieter[s].link);
}

/**
 * @param {Artikel} a
 * @param {{
 *   site: import('./config.js').SiteConfig | undefined,
 *   anbieter: import('./config.js').AnbieterDaten,
 *   produkte: import('./config.js').Produkte,
 *   nachweise: import('./fotos.js').Bildnachweise,
 *   genutzteAnbieter: Set<string>,
 *   veroeffentlichteIds: Set<string>,
 *   blogVerzeichnis: string,
 *   fehler: (meldung: string, zeile?: number) => void,
 *   warnung: (meldung: string, zeile?: number) => void,
 * }} k
 */
function pruefeArtikel(a, k) {
	const { daten, baum } = a;
	/** @param {import('unist').Node} n */
	const zeile = (n) => n.position?.start.line;

	// Titelbild (Canva, 1200×630, lokal neben dem Artikel)
	pruefeTitelbild(a, k);

	// Frontmatter vollständig
	for (const feld of PFLICHT_FRONTMATTER) {
		if (daten[feld] === undefined || daten[feld] === null || daten[feld] === '') k.fehler(`Frontmatter: „${feld}“ fehlt.`, 1);
	}
	for (const feld of ['title', 'description', 'category', 'keyword']) {
		if (daten[feld] !== undefined && typeof daten[feld] !== 'string') k.fehler(`Frontmatter: „${feld}“ muss ein Text sein.`, 1);
	}
	if (typeof daten.description === 'string' && daten.description.length > MAX_DESCRIPTION) {
		k.fehler(`description hat ${daten.description.length} Zeichen (höchstens ${MAX_DESCRIPTION}).`, 1);
	}
	if (daten.tags !== undefined && (!Array.isArray(daten.tags) || !daten.tags.length || !daten.tags.every((t) => typeof t === 'string' && t.trim()))) {
		k.fehler('Frontmatter: „tags“ muss eine nicht leere Liste von Texten sein.', 1);
	}
	if (daten.affiliate !== undefined && typeof daten.affiliate !== 'boolean') {
		k.fehler('Frontmatter: „affiliate“ muss true oder false sein.', 1);
	}
	if (daten.autor !== undefined && k.site) {
		const autoren = k.site.autoren ?? {};
		if (typeof daten.autor !== 'string' || !Object.hasOwn(autoren, daten.autor)) {
			k.fehler(`Frontmatter: autor „${daten.autor}“ steht nicht unter "autoren" in site.config.json (bekannt: ${Object.keys(autoren).join(', ') || 'keine'}).`, 1);
		}
	}
	const pub = alsDatum(daten.pubDate);
	const upd = alsDatum(daten.updatedDate);
	if (daten.pubDate !== undefined && !pub) k.fehler('Frontmatter: „pubDate“ ist kein gültiges Datum (JJJJ-MM-TT).', 1);
	if (daten.updatedDate !== undefined && !upd) k.fehler('Frontmatter: „updatedDate“ ist kein gültiges Datum (JJJJ-MM-TT).', 1);
	if (pub && upd && upd < pub) k.fehler('updatedDate liegt vor pubDate.', 1);

	// Links
	let abschnitt = 0;
	let affiliateLinks = 0;
	/** @type {Set<string>} */
	const anbieterJeAbschnitt = new Set();
	/** @type {Set<string>} */
	const interneZiele = new Set();
	/** @type {Set<string>} */
	const siegelImArtikel = new Set();
	const basis = `https://${k.site?.domain ?? 'example.com'}${ARTIKEL_PFAD}${a.id}/`;

	visit(baum, (knoten) => {
		if (knoten.type === 'heading') {
			abschnitt++;
			visit(knoten, 'link', (l) => {
				if (l.url.startsWith(ANBIETER_PRAEFIX) || l.url.startsWith(VERGLEICH_PRAEFIX) || l.url.startsWith(PRODUKT_PRAEFIX)) k.fehler('Affiliate-Link oder Vergleich in einer Überschrift (nicht erlaubt).', zeile(l));
				if (l.url.startsWith(SIEGEL_PRAEFIX) || l.url.startsWith(BEWERTUNG_PRAEFIX)) k.fehler('Siegel oder Bewertung in einer Überschrift (nicht erlaubt, eigener Absatz unter der Überschrift).', zeile(l));
			});
			return;
		}
		if (knoten.type === 'definition') {
			if ([ANBIETER_PRAEFIX, VERGLEICH_PRAEFIX, PRODUKT_PRAEFIX, SIEGEL_PRAEFIX, BEWERTUNG_PRAEFIX].some((p) => knoten.url.startsWith(p))) k.fehler('anbieter:-, produkt:-, vergleich:-, siegel:- und bewertung:-Links nur direkt als [Text](…), nicht als Referenz-Link.', zeile(knoten));
			if (NETZWERK_URL_MUSTER.test(knoten.url)) k.fehler(`Handgeschriebener Tracking-Link: ${knoten.url} (stattdessen anbieter:schluessel).`, zeile(knoten));
			if (AMAZON_URL_MUSTER.test(knoten.url)) k.fehler(`Handgeschriebener Amazon-Link: ${knoten.url} (stattdessen produkt:schluessel).`, zeile(knoten));
			return;
		}
		if (knoten.type !== 'link') return;

		if (knoten.url.startsWith(SIEGEL_PRAEFIX)) {
			const siegel = leseSiegel(knoten.url);
			if ('fehler' in siegel) {
				k.fehler(siegel.fehler, zeile(knoten));
			} else {
				if (siegelImArtikel.has(siegel.schluessel)) k.fehler(`Siegel „${siegel.titel}“ mehrfach im Artikel (jedes Siegel höchstens einmal je Artikel).`, zeile(knoten));
				siegelImArtikel.add(siegel.schluessel);
			}
			return;
		}
		if (knoten.url.startsWith(BEWERTUNG_PRAEFIX)) {
			const bewertung = leseBewertung(knoten.url);
			if ('fehler' in bewertung) k.fehler(bewertung.fehler, zeile(knoten));
			const quelle = toString(knoten).trim();
			if (!QUELLE_MUSTER.test(quelle)) {
				k.fehler(`Bewertung „${quelle}“: Der Linktext nennt die Quelle mit Testdatum (z. B. „AUTO BILD 03/2026“); Sterne nur aus zitierten Testnoten.`, zeile(knoten));
			}
			return;
		}
		if (knoten.url.startsWith(VERGLEICH_PRAEFIX)) {
			const ergebnis = vergleichsAnbieter(k.anbieter, knoten.url);
			if ('fehler' in ergebnis) {
				k.fehler(ergebnis.fehler, zeile(knoten));
			} else {
				ergebnis.schluessel.forEach((s) => k.genutzteAnbieter.add(s));
				if (ergebnis.schluessel.some((s) => k.anbieter.anbieter[s].link)) affiliateLinks++;
			}
			return;
		}
		if (knoten.url.startsWith(ANBIETER_PRAEFIX)) {
			affiliateLinks++;
			const schluessel = knoten.url.slice(ANBIETER_PRAEFIX.length).trim();
			const eintrag = Object.hasOwn(k.anbieter.anbieter, schluessel) ? k.anbieter.anbieter[schluessel] : undefined;
			if (!eintrag) {
				k.fehler(`Anbieter-Schlüssel „${schluessel}“ fehlt in affiliate/anbieter.json.`, zeile(knoten));
			} else {
				k.genutzteAnbieter.add(schluessel);
				if (!eintrag.link) k.fehler(`Anbieter „${schluessel}“ hat noch keinen Tracking-Link („link“ in affiliate/anbieter.json).`, zeile(knoten));
			}
			const merker = `${abschnitt}:${schluessel}`;
			if (anbieterJeAbschnitt.has(merker)) k.fehler(`Anbieter „${schluessel}“ ist in diesem Abschnitt mehrfach verlinkt (höchstens 1 Link je Anbieter und Abschnitt).`, zeile(knoten));
			anbieterJeAbschnitt.add(merker);
			return;
		}
		if (knoten.url.startsWith(PRODUKT_PRAEFIX)) {
			affiliateLinks++;
			const schluessel = knoten.url.slice(PRODUKT_PRAEFIX.length).trim();
			const produkt = Object.hasOwn(k.produkte, schluessel) ? k.produkte[schluessel] : undefined;
			if (!produkt) {
				k.fehler(`Produkt-Schlüssel „${schluessel}“ fehlt in affiliate/produkte.json.`, zeile(knoten));
			} else if (!istGueltigesDatum(produkt.geprueft)) {
				k.fehler(`Produkt „${schluessel}“ hat kein Prüfdatum (geprueft) in affiliate/produkte.json.`, zeile(knoten));
			}
			if (!k.site?.amazonTag) k.fehler('Amazon-Link ohne Tracking-ID: "amazonTag" in site.config.json eintragen.', zeile(knoten));
			const merker = `${abschnitt}:produkt:${schluessel}`;
			if (anbieterJeAbschnitt.has(merker)) k.fehler(`Produkt „${schluessel}“ ist in diesem Abschnitt mehrfach verlinkt (höchstens 1 Link je Produkt und Abschnitt).`, zeile(knoten));
			anbieterJeAbschnitt.add(merker);
			return;
		}
		if (NETZWERK_URL_MUSTER.test(knoten.url)) {
			k.fehler(`Handgeschriebener Tracking-Link: ${knoten.url} (stattdessen [Name](anbieter:schluessel)).`, zeile(knoten));
			return;
		}
		if (AMAZON_URL_MUSTER.test(knoten.url)) {
			k.fehler(`Handgeschriebener Amazon-Link: ${knoten.url} (stattdessen [Name](produkt:schluessel)).`, zeile(knoten));
			return;
		}
		const ziel = internesZiel(knoten.url, basis, k.site?.domain);
		if (ziel === undefined) return;
		if (ziel === a.id) return;
		if (!k.veroeffentlichteIds.has(ziel)) {
			k.fehler(`Interner Link auf „${ARTIKEL_PFAD}${ziel}/“ führt ins Leere (kein veröffentlichter Artikel).`, zeile(knoten));
		} else {
			interneZiele.add(ziel);
		}
	});

	// vergleich:-Links stehen allein in einem Absatz (daraus wird die Tabelle)
	visit(baum, 'paragraph', (absatz) => {
		const inhalt = absatz.children.filter((x) => !(x.type === 'text' && !x.value.trim()));
		const vergleiche = inhalt.filter((x) => x.type === 'link' && x.url.startsWith(VERGLEICH_PRAEFIX));
		if (vergleiche.length && inhalt.length !== 1) k.fehler('Ein vergleich:-Link muss allein in einem eigenen Absatz stehen.', zeile(absatz));
		const siegel = inhalt.filter((x) => x.type === 'link' && x.url.startsWith(SIEGEL_PRAEFIX));
		const bewertungen = inhalt.filter((x) => x.type === 'link' && x.url.startsWith(BEWERTUNG_PRAEFIX));
		if (siegel.length || bewertungen.length) {
			if (!istBewertungsAbsatz(absatz)) k.fehler('siegel:- und bewertung:-Links stehen allein in einem eigenen Absatz (ohne weiteren Text).', zeile(absatz));
			if (siegel.length > 1 || bewertungen.length > 1) k.fehler('Höchstens ein Siegel und eine Bewertung je Absatz.', zeile(absatz));
		}
	});

	// Tracking-Links in HTML oder MDX-Komponenten
	visit(baum, (knoten) => {
		const quelltext = a.inhalt.slice(knoten.position?.start.offset ?? 0, knoten.position?.end.offset ?? 0);
		if ((knoten.type === 'html' || knoten.type === 'mdxJsxFlowElement' || knoten.type === 'mdxJsxTextElement') && (NETZWERK_URL_MUSTER.test(quelltext) || AMAZON_URL_MUSTER.test(quelltext))) {
			k.fehler('Handgeschriebener Tracking- oder Amazon-Link in HTML/MDX (stattdessen [Name](anbieter:…) bzw. [Name](produkt:…)).', zeile(knoten));
			return 'skip';
		}
	});

	// Werbehinweis
	if (affiliateLinks > 0 && daten.affiliate !== true) {
		k.fehler('Artikel enthält Affiliate-Links, aber nicht „affiliate: true“ (Werbehinweis fehlt).', 1);
	}
	if (affiliateLinks === 0 && daten.affiliate === true) {
		k.warnung('„affiliate: true“, aber keine produkt:- oder anbieter:-Links und keine Vergleichstabellen mit Tracking-Links im Text.', 1);
	}

	// Interne Links
	const andere = k.veroeffentlichteIds.size - 1;
	const noetig = Math.min(MIN_INTERNE_LINKS, andere);
	if (interneZiele.size < noetig) {
		k.fehler(`Nur ${interneZiele.size} interne(r) Link(s) auf andere Artikel des Blogs (mindestens ${MIN_INTERNE_LINKS}).`);
	} else if (interneZiele.size < MIN_INTERNE_LINKS) {
		k.warnung(`Nur ${interneZiele.size} interne(r) Link(s); der Blog hat noch zu wenige Artikel für ${MIN_INTERNE_LINKS}. Später nachtragen.`);
	}

	// Textprüfungen: Preise, vorgetäuschte Tests (je Block, damit **19,99** € erkannt wird)
	/** @type {{ text: string, zeile?: number }[]} */
	// Praxis-Notizen sind echte Erfahrung des Betreibers: dort ist „wir haben … benutzt“ erlaubt.
	/** @type {{ text: string, zeile?: number, praxis?: boolean }[]} */
	const bloecke = [
		{ text: String(daten.title ?? ''), zeile: 1 },
		{ text: String(daten.description ?? ''), zeile: 1 },
	];
	/** @type {import('mdast').Blockquote[]} */
	const praxisNotizen = [];
	visit(baum, (knoten) => {
		if (istPraxisNotiz(knoten)) {
			praxisNotizen.push(knoten);
			bloecke.push({ text: toString(knoten), zeile: zeile(knoten), praxis: true });
			return 'skip';
		}
		if (knoten.type === 'paragraph' || knoten.type === 'heading' || knoten.type === 'tableCell') {
			bloecke.push({ text: toString(knoten), zeile: zeile(knoten) });
			return 'skip';
		}
	});
	for (const { text, zeile: z, praxis } of bloecke) {
		const preis = findePreis(text);
		if (preis) k.fehler(`Preisangabe „${preis[0].trim()}“: Preise nur über die Anbieter-Daten (Vergleichstabelle mit Stand-Datum), nie im Text.`, z);
		const stern = text.match(STERN_MUSTER);
		if (stern) k.fehler(`Sternzeichen „${stern[0]}“ im Text: Sterne nur über [Quelle mit Datum](bewertung:…) aus einer zitierten Testnote.`, z);
		if (praxis) continue;
		for (const muster of TEST_MUSTER) {
			const treffer = text.match(muster);
			if (treffer) {
				k.fehler(`Formulierung „${treffer[0]}“ täuscht einen eigenen Test vor. Stattdessen „laut Hersteller“ oder „laut Test von <Quelle>“.`, z);
				break;
			}
		}
	}

	// Platzhalter
	a.inhalt.split('\n').forEach((text, i) => {
		const treffer = text.match(PLATZHALTER_MUSTER) ?? text.match(ERGAENZEN_MUSTER);
		if (treffer) k.fehler(`Platzhalter „${treffer[0]}“ im Text.`, i + 1);
	});

	// Praxis-Notiz (eigene Erfahrung aus dem Content-Plan)
	if (!praxisNotizen.length) {
		k.warnung('Praxis-Notiz fehlt („> **Aus der Praxis:** …“ aus der Spalte „Notiz“, Absatz mit „Praxis:“). Nachtragen, sobald vorhanden.');
	}
	if (praxisNotizen.length > 1) k.fehler(`${praxisNotizen.length} Praxis-Notizen (höchstens eine je Artikel).`, zeile(praxisNotizen[1]));
	for (const notiz of praxisNotizen) {
		if (!praxisText(notiz)) k.fehler('Praxis-Notiz ist leer.', zeile(notiz));
	}

	// FAQ-Abschnitt (Grundlage für das FAQ-Markup)
	const faq = findeFaq(baum);
	if (!faq) {
		k.fehler(`FAQ-Abschnitt fehlt: „## Häufige Fragen“ mit ${FAQ_MIN}–${FAQ_MAX} Fragen als „###“-Überschriften.`);
	} else {
		const anzahl = faq.eintraege.length;
		if (anzahl < FAQ_MIN || anzahl > FAQ_MAX) {
			k.fehler(`FAQ hat ${anzahl} Fragen (${FAQ_MIN}–${FAQ_MAX}, je Frage eine „###“-Überschrift).`, faq.zeile);
		}
		for (const e of faq.eintraege) {
			if (!e.frage.endsWith('?')) k.fehler(`FAQ-Frage „${e.frage}“ endet nicht mit „?“.`, e.zeile);
			if (!e.antwort) k.fehler(`FAQ-Frage „${e.frage}“ hat keine Antwort (Absatz oder Liste darunter).`, e.zeile);
		}
	}

	// Wortzahl
	/** @type {string[]} */
	const texte = [];
	/** @param {string} text */
	const zaehle = (text) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
	let bisher = 0;
	/** @type {{ woerter: number, knoten: import('unist').Node } | undefined} */
	let ersterAffiliateLink;
	visit(baum, (knoten) => {
		if (knoten.type === 'text' || knoten.type === 'inlineCode') {
			texte.push(knoten.value);
			bisher += zaehle(knoten.value);
		}
		if (!ersterAffiliateLink && knoten.type === 'link' && istAffiliateZiel(knoten.url, k)) ersterAffiliateLink = { woerter: bisher, knoten };
	});
	const woerter = zaehle(texte.join(' '));
	if (woerter < MIN_WOERTER) k.fehler(`Nur ${woerter} Wörter (mindestens ${MIN_WOERTER}).`);

	// Affiliate-Links früh und mehrfach: der erste in der Einleitung, insgesamt mindestens zwei
	if (ersterAffiliateLink && ersterAffiliateLink.woerter > ERSTER_AFFILIATE_LINK_MAX_WOERTER) {
		k.fehler(`Erster Affiliate-Link erst nach ${ersterAffiliateLink.woerter} Wörtern (spätestens nach ${ERSTER_AFFILIATE_LINK_MAX_WOERTER}, am besten direkt unter der Einleitung).`, zeile(ersterAffiliateLink.knoten));
	}
	if (affiliateLinks > 0 && affiliateLinks < MIN_AFFILIATE_LINKS) {
		k.warnung(`Nur ${affiliateLinks} Affiliate-Link im Artikel (mindestens ${MIN_AFFILIATE_LINKS} in verschiedenen Abschnitten: Einleitung und passende Abschnitte).`);
	}
}

/**
 * Titelbild aus dem Frontmatter und Bilder im Text. Blogs mit "fotos" in site.config.json: Titelbild aus einem
 * echten Foto mit Bildnachweis und mindestens fotos.jeArtikel Fotos im Text, dazu mindestens eine eigene Grafik.
 * @param {Artikel} a
 * @param {{
 *   blogVerzeichnis: string, site: import('./config.js').SiteConfig | undefined,
 *   nachweise: import('./fotos.js').Bildnachweise,
 *   fehler: (meldung: string, zeile?: number) => void, warnung: (meldung: string, zeile?: number) => void,
 * }} k
 */
function pruefeTitelbild(a, k) {
	const { heroImage, heroAlt } = a.daten;
	const artikelOrdner = path.dirname(path.join(k.blogVerzeichnis, a.datei));
	if (!heroImage) {
		k.fehler(`Titelbild fehlt: heroImage: './${BILDER_ORDNER}/${a.id}.jpg' (Canva, Skill /titelbild) und heroAlt setzen.`, 1);
	} else if (typeof heroImage !== 'string' || !heroImage.startsWith(`./${BILDER_ORDNER}/`) || !BILD_ENDUNGEN.test(heroImage)) {
		k.fehler(`heroImage „${heroImage}“: lokale Datei unter ./${BILDER_ORDNER}/ (jpg, png oder webp) erwartet.`, 1);
	} else {
		const datei = path.join(artikelOrdner, heroImage);
		if (!existsSync(datei)) {
			k.fehler(`Titelbild ${heroImage} nicht gefunden.`, 1);
		} else {
			const groesse = bildGroesse(readFileSync(datei));
			if (!groesse) k.fehler(`Titelbild ${heroImage} ist kein lesbares JPEG, PNG oder WebP.`, 1);
			else pruefeTitelbildMasse(groesse).forEach((m) => k.fehler(m, 1));
		}
	}
	if (heroImage && (typeof heroAlt !== 'string' || !heroAlt.trim())) {
		k.fehler('heroAlt (Alt-Text des Titelbilds) fehlt.', 1);
	} else if (typeof heroAlt === 'string' && heroAlt.length > MAX_ALT) {
		k.warnung(`heroAlt hat ${heroAlt.length} Zeichen (empfohlen höchstens ${MAX_ALT}).`, 1);
	}

	const fotoPflicht = k.site?.fotos?.jeArtikel;
	if (fotoPflicht && typeof heroImage === 'string') {
		const schluessel = fotoSchluessel(heroImage);
		const e = schluessel ? k.nachweise[schluessel] : undefined;
		if (schluessel && !new RegExp(`^${a.id.split('/').pop()}\\.(?:jpe?g|png|webp)$`, 'i').test(schluessel)) {
			k.fehler(`Titelbild ${heroImage}: Dateiname muss der Slug sein (./${BILDER_ORDNER}/${a.id.split('/').pop()}.jpg), damit der Bildnachweis erscheint.`, 1);
		}
		if (!e) {
			k.fehler(`Titelbild ${heroImage}: Bildnachweis fehlt in ${NACHWEISE_PFAD} (Foto aus freier Quelle mit Titel, Skill /fotos).`, 1);
		} else {
			pruefeNachweis(e, { titelbild: true }).forEach((m) => k.fehler(`Titelbild ${heroImage}: ${m}`, 1));
		}
	}

	// Bilder im Text: lokal und mit Alt-Text (Vergleichsgrafik, Schaubild oder Steckbrief aus Canva; bei Blogs mit
	// "fotos" außerdem echte Fotos mit Bildnachweis, je allein in einem Absatz)
	let grafiken = 0;
	let fotos = 0;
	visit(a.baum, 'image', (bild, _i, eltern) => {
		const z = bild.position?.start.line;
		const schluessel = fotoSchluessel(bild.url);
		const istFoto = Boolean(fotoPflicht && schluessel && k.nachweise[schluessel]);
		if (istFoto) {
			fotos++;
			const allein = eltern?.type === 'paragraph' && eltern.children.every((c) => c === bild || (c.type === 'text' && !c.value.trim()));
			if (!allein) k.fehler(`Foto ${bild.url} steht nicht allein in einem Absatz (sonst fehlt die Bildunterschrift mit Bildnachweis).`, z);
			if (bild.url === heroImage) k.fehler(`Das Titelbild ${bild.url} zählt nicht als Foto im Text: andere Fotos verwenden.`, z);
		} else if (bild.url !== heroImage) grafiken++;
		if (/^(?:[a-z]+:)?\/\//i.test(bild.url)) {
			k.fehler(`Externes Bild ${bild.url}: nur eigene Bilder unter ./${BILDER_ORDNER}/ (keine Hersteller- oder Anbieterbilder).`, z);
		} else if (!existsSync(path.join(artikelOrdner, bild.url))) {
			k.fehler(`Bild ${bild.url} nicht gefunden.`, z);
		}
		if (!bild.alt?.trim()) k.fehler(`Bild ${bild.url} ohne Alt-Text (![Beschreibung](…)).`, z);
	});
	if (fotoPflicht && fotos < fotoPflicht) {
		k.fehler(
			`Nur ${fotos} Fotos im Text (mindestens ${fotoPflicht}): echte Fotos aus freien Quellen mit Eintrag in ${NACHWEISE_PFAD}, ` +
				`je allein in einem Absatz: ![Beschreibung](./${BILDER_ORDNER}/${a.id}-foto-1.jpg) (Skill /fotos).`,
		);
	}
	if (!grafiken) {
		k.fehler(
			`Keine Grafik im Text: mindestens ein eigenes Bild außer dem Titelbild, z. B. ![Beschreibung](./${BILDER_ORDNER}/${a.id}-schaubild.jpg) ` +
				'(Vergleichsgrafik bei Kaufberatung/Vergleich, Schaubild bei Ratgebern, Steckbrief bei Anbieter-Checks; Skill /titelbild).',
		);
	}
}

/**
 * Liefert den Artikel-Slug, wenn die URL auf einen Artikel dieses Blogs zeigt.
 * @param {string} url
 * @param {string} basis
 * @param {string | undefined} domain
 */
export function internesZiel(url, basis, domain) {
	if (url.startsWith('#') || url.startsWith('mailto:') || url.startsWith('tel:')) return undefined;
	let u;
	try {
		u = new URL(url, basis);
	} catch {
		return undefined;
	}
	const eigeneHosts = new Set([new URL(basis).host, ...(domain ? [domain, `www.${domain}`] : [])]);
	if (!eigeneHosts.has(u.host)) return undefined;
	const treffer = u.pathname.match(/^\/blog\/(.+?)\/?$/);
	return treffer ? decodeURIComponent(treffer[1]) : undefined;
}

/** @param {unknown} wert */
function alsDatum(wert) {
	if (wert instanceof Date) return Number.isNaN(wert.valueOf()) ? undefined : wert;
	if (typeof wert !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(wert)) return undefined;
	const d = new Date(wert);
	return Number.isNaN(d.valueOf()) ? undefined : d;
}

/**
 * Autorinnen und Autoren aus site.config.json ("autoren"): Pflicht, sobald der Blog Artikel hat;
 * Fotos in src/inhalte/autoren/.
 * @param {string} blogVerzeichnis
 * @param {import('./config.js').SiteConfig} site
 * @param {number} artikelAnzahl
 * @param {(datei: string, meldung: string) => void} fehler
 * @param {(datei: string, meldung: string) => void} warnung
 */
function pruefeAutor(blogVerzeichnis, site, artikelAnzahl, fehler, warnung) {
	const autoren = Object.entries(site.autoren ?? {});
	if (!autoren.length) {
		const meldung =
			'Autoren fehlen: "autoren": { "<schluessel>": { "name", "foto", "beschreibung" } } in site.config.json und Fotos in ' +
			'src/inhalte/autoren/ (nie erfinden: Profil und Foto liefert der Nutzer).';
		if (artikelAnzahl > 0) fehler('site.config.json', meldung);
		else warnung('site.config.json', meldung);
		return;
	}
	for (const [schluessel, autor] of autoren) {
		const foto = path.join(AUTOREN_ORDNER, autor.foto);
		const absolut = path.join(blogVerzeichnis, foto);
		if (!existsSync(absolut)) {
			fehler(foto, `Foto von „${autor.name}“ nicht gefunden (autoren.${schluessel}.foto in site.config.json).`);
			continue;
		}
		const groesse = bildGroesse(readFileSync(absolut));
		if (!groesse) fehler(foto, 'Autorenfoto ist kein lesbares JPEG, PNG oder WebP.');
		else if (Math.min(groesse.breite, groesse.hoehe) < MIN_AUTORENFOTO) {
			warnung(foto, `Autorenfoto ist nur ${groesse.breite}×${groesse.hoehe} px (empfohlen mindestens ${MIN_AUTORENFOTO}×${MIN_AUTORENFOTO}).`);
		}
	}
}

/**
 * Logo aus site.config.json: Pflicht, sobald der Blog Artikel hat. Zwei SVG-Dateien in src/inhalte/,
 * eigenständig (Schrift als Pfade, keine externen oder eingebetteten Ressourcen, keine Skripte).
 * @param {string} blogVerzeichnis
 * @param {import('./config.js').SiteConfig} site
 * @param {number} artikelAnzahl
 * @param {(datei: string, meldung: string) => void} fehler
 * @param {(datei: string, meldung: string) => void} warnung
 */
function pruefeLogo(blogVerzeichnis, site, artikelAnzahl, fehler, warnung) {
	if (!site.logo) {
		const meldung =
			'Logo fehlt: "logo": { "datei": "logo.svg", "zeichen": "logo-zeichen.svg" } in site.config.json und die SVGs in ' +
			'src/inhalte/ (Skill /logo: zwei Vorschläge, der Nutzer wählt).';
		if (artikelAnzahl > 0) fehler('site.config.json', meldung);
		else warnung('site.config.json', meldung);
		return;
	}
	for (const [feld, name] of /** @type {const} */ ([
		['datei', 'Logo'],
		['zeichen', 'Logo-Zeichen'],
	])) {
		const datei = path.join('src', 'inhalte', site.logo[feld]);
		const absolut = path.join(blogVerzeichnis, datei);
		if (!existsSync(absolut)) {
			fehler(datei, `${name} nicht gefunden (Dateiname aus logo.${feld} in site.config.json).`);
			continue;
		}
		pruefeLogoSvg(readFileSync(absolut, 'utf8'), feld === 'zeichen').forEach((m) => fehler(datei, `${name}: ${m}`));
	}
}

/**
 * Prüft den Inhalt einer Logo-SVG. Liefert Fehlermeldungen (leer = gültig).
 * @param {string} svg
 * @param {boolean} [quadratisch]  Bildmarke: viewBox muss quadratisch sein
 * @returns {string[]}
 */
export function pruefeLogoSvg(svg, quadratisch = false) {
	/** @type {string[]} */
	const fehler = [];
	const kopf = svg.match(/<svg\b[^>]*>/i);
	if (!kopf) return ['Keine SVG-Datei.'];
	const vb = attr(kopf[0], 'viewBox')?.trim().split(/[\s,]+/).map(Number);
	if (!vb || vb.length !== 4 || vb.some((n) => !Number.isFinite(n)) || vb[2] <= 0 || vb[3] <= 0) {
		fehler.push('viewBox fehlt oder ist ungültig (nötig zum Skalieren).');
	} else if (quadratisch && Math.abs(vb[2] - vb[3]) > 0.5) {
		fehler.push(`Bildmarke ist nicht quadratisch (viewBox ${vb[2]}×${vb[3]}).`);
	}
	if (/<script\b|\son[a-z]+\s*=/i.test(svg)) fehler.push('Enthält Skripte oder Event-Attribute.');
	if (/<(?:image|foreignObject|use)\b/i.test(svg)) fehler.push('Enthält <image>, <foreignObject> oder <use> (nur Pfade und Formen).');
	if (/<text\b/i.test(svg)) fehler.push('Enthält <text>: Schriftzug in Pfade umwandeln (scripts/logo.js), sonst hängt er von installierten Schriften ab.');
	if (/(?:href|src)\s*=\s*["'](?!#)/i.test(svg) || /url\(\s*['"]?(?!#)/i.test(svg) || /@import|@font-face/i.test(svg)) {
		fehler.push('Verweist auf externe oder eingebettete Ressourcen (nur interne Verweise wie url(#id) erlaubt).');
	}
	return fehler;
}

/**
 * Prüft die gebaute Seite: keine externen Ressourcen, Tracking-Links mit rel="sponsored nofollow",
 * Affiliate-Hinweis im Footer jeder Seite, HinweisBox in jedem Affiliate-Artikel.
 * @param {string} blogVerzeichnis
 * @param {import('./config.js').SiteConfig | undefined} site
 * @param {Artikel[]} veroeffentlicht
 * @param {(datei: string, meldung: string, zeile?: number) => void} fehler
 * @param {(datei: string, meldung: string, zeile?: number) => void} warnung
 */
function pruefeDist(blogVerzeichnis, site, veroeffentlicht, fehler, warnung) {
	const dist = path.join(blogVerzeichnis, 'dist');
	if (!existsSync(dist)) {
		fehler('dist', 'Build-Ausgabe fehlt. Erst „astro build“ ausführen.');
		return;
	}
	const dateien = dateienUnter(dist);
	const eigeneHosts = site ? new Set([site.domain, `www.${site.domain}`]) : new Set();
	/** @param {string} wert */
	const istExtern = (wert) => {
		const w = wert.trim().replace(/&amp;/g, '&');
		if (!/^(?:https?:)?\/\//i.test(w)) return false;
		try {
			return !eigeneHosts.has(new URL(w, 'https://intern.invalid').host);
		} catch {
			return true;
		}
	};
	const LADE_RELS = /\b(?:stylesheet|preload|prefetch|preconnect|dns-prefetch|modulepreload|icon|apple-touch-icon|manifest)\b/i;

	for (const absolut of dateien) {
		const datei = path.relative(blogVerzeichnis, absolut);
		if (absolut.endsWith('.css')) {
			const css = readFileSync(absolut, 'utf8');
			for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/gi)) {
				const ziel = m[1] ?? m[2];
				if (ziel && istExtern(ziel)) fehler(datei, `Externe Ressource im CSS: ${ziel}`);
			}
			continue;
		}
		if (!absolut.endsWith('.html')) continue;
		const html = readFileSync(absolut, 'utf8');

		for (const m of html.matchAll(/<(script|link|img|iframe|source|video|audio|embed|object|track|image|use)\b([^>]*)>/gi)) {
			const tag = m[1].toLowerCase();
			const attribute = m[2];
			if (tag === 'iframe' || tag === 'embed' || tag === 'object') {
				fehler(datei, `<${tag}> eingebunden (keine eingebetteten Fremdinhalte).`);
				continue;
			}
			if (tag === 'link') {
				const rel = attr(attribute, 'rel') ?? '';
				const href = attr(attribute, 'href');
				if (LADE_RELS.test(rel) && href && istExtern(href)) fehler(datei, `Externe Ressource <link rel="${rel}">: ${href}`);
				continue;
			}
			for (const name of ['src', 'srcset', 'href', 'xlink:href', 'poster', 'data']) {
				const wert = attr(attribute, name);
				if (!wert) continue;
				const urls = name === 'srcset' ? wert.split(',').map((s) => s.trim().split(/\s+/)[0]) : [wert];
				for (const u of urls) if (istExtern(u)) fehler(datei, `Externe Ressource <${tag} ${name}>: ${u}`);
			}
		}
		for (const m of html.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) {
			if (istExtern(m[1])) fehler(datei, `Externe Ressource im Inline-CSS: ${m[1]}`);
		}

		for (const m of html.matchAll(/<a\b([^>]*)>/gi)) {
			const href = (attr(m[1], 'href') ?? '').replace(/&amp;/g, '&');
			const markiert = /\sdata-affiliate\s*=/i.test(m[1]);
			const amazon = AMAZON_URL_MUSTER.test(href);
			if (!markiert && !amazon && !istNetzwerkLink(href)) continue;
			const rel = attr(m[1], 'rel') ?? '';
			if (!/\bsponsored\b/.test(rel) || !/\bnofollow\b/.test(rel)) fehler(datei, `Affiliate-Link ohne rel="sponsored nofollow": ${href}`);
			if (!markiert) fehler(datei, `Affiliate-Link ohne Kennzeichnung (nicht über produkt:/anbieter:schluessel erzeugt): ${href}`);
			if (amazon) {
				let tag = null;
				try {
					tag = new URL(href, 'https://intern.invalid').searchParams.get('tag');
				} catch {
					// ungültige URL: Tag bleibt null
				}
				if (!site || tag !== site.amazonTag) fehler(datei, `Amazon-Link ohne richtige Tracking-ID: ${href}`);
			}
		}

		if (!html.includes(AFFILIATE_FUSSZEILE)) fehler(datei, `Affiliate-Hinweis im Footer fehlt („${AFFILIATE_FUSSZEILE}“).`);
		if (!html.includes(AMAZON_PFLICHTSATZ)) fehler(datei, `Amazon-Pflichtsatz fehlt („${AMAZON_PFLICHTSATZ}“).`);
		if (site?.logo && !html.includes('data-logo')) fehler(datei, 'Logo fehlt in der Kopfzeile.');
		if (html.includes(ERGAENZEN)) warnung(datei, `Seite enthält noch „${ERGAENZEN}“-Stellen (z. B. Impressum).`);
	}

	for (const a of veroeffentlicht) {
		const seite = path.join(dist, 'blog', ...a.id.split('/'), 'index.html');
		const datei = path.relative(blogVerzeichnis, seite);
		if (!existsSync(seite)) {
			fehler(datei, `Gebaute Seite für „${a.id}“ fehlt.`);
			continue;
		}
		const html = readFileSync(seite, 'utf8');
		if (a.baum.children.some(istPraxisNotiz) && !html.includes('data-praxis-notiz')) {
			fehler(datei, 'Praxis-Notiz ist im gebauten Artikel nicht als Kasten gekennzeichnet.');
		}
		if (!/<meta property="og:image"/.test(html)) fehler(datei, 'og:image fehlt (Titelbild für Vorschauen in sozialen Netzen).');
		if (a.daten.affiliate === true && !html.includes('data-affiliate-hinweis')) {
			fehler(datei, 'Werbehinweis (HinweisBox) fehlt im gebauten Artikel.');
		}
		if (site?.fotos?.jeArtikel) {
			const fotos = (html.match(/<figure[^>]*data-foto[^>]*>[\s\S]*?<\/figure>/g) ?? []).filter((f) => /<figcaption[^>]*bildnachweis/.test(f));
			if (fotos.length < site.fotos.jeArtikel) {
				fehler(datei, `Nur ${fotos.length} Fotos mit Bildnachweis im gebauten Artikel (mindestens ${site.fotos.jeArtikel}).`);
			}
			if (!html.includes('data-titelbild-nachweis')) fehler(datei, 'Bildnachweis des Titelbilds fehlt im gebauten Artikel.');
		}
		const autor = typeof a.daten.autor === 'string' ? site?.autoren?.[a.daten.autor] : undefined;
		pruefeStrukturierteDaten(html, findeFaq(a.baum)?.eintraege.length ?? 0, (m) => fehler(datei, m), autor?.name);
		if (autor && !html.includes('data-autor')) fehler(datei, 'Autorenkasten fehlt im gebauten Artikel.');
	}
	if (site?.logo && !existsSync(path.join(dist, 'logo.png'))) fehler('dist/logo.png', 'Gerastertes Logo fehlt (src/pages/logo.png.ts).');
	for (const schluessel of Object.keys(site?.autoren ?? {})) {
		const profil = path.join(dist, 'autoren', schluessel, 'index.html');
		if (!existsSync(profil)) fehler(path.relative(blogVerzeichnis, profil), `Autorenseite /autoren/${schluessel}/ fehlt.`);
		else if (!/"@type":"ProfilePage"/.test(readFileSync(profil, 'utf8'))) {
			fehler(path.relative(blogVerzeichnis, profil), 'Strukturierte Daten: ProfilePage fehlt auf der Autorenseite.');
		}
	}
	if (site) pruefeRobots(path.join(dist, 'robots.txt'), site, (m) => fehler(path.join('dist', 'robots.txt'), m));
}

/**
 * robots.txt der gebauten Seite: vorhanden, verweist auf die Sitemap, sperrt die Seite nicht.
 * @param {string} datei
 * @param {import('./config.js').SiteConfig} site
 * @param {(meldung: string) => void} fehler
 */
export function pruefeRobots(datei, site, fehler) {
	if (!existsSync(datei)) {
		fehler('robots.txt fehlt (src/pages/robots.txt.ts aus der Vorlage übernehmen).');
		return;
	}
	const zeilen = readFileSync(datei, 'utf8').split(/\r?\n/).map((z) => z.trim());
	const sitemap = `https://${site.domain}/sitemap-index.xml`;
	if (!zeilen.some((z) => /^sitemap:/i.test(z) && z.slice(8).trim() === sitemap)) {
		fehler(`robots.txt verweist nicht auf die Sitemap („Sitemap: ${sitemap}“).`);
	}
	if (zeilen.some((z) => /^disallow:\s*\/\s*$/i.test(z))) fehler('robots.txt sperrt die ganze Seite („Disallow: /“).');
}

/**
 * Strukturierte Daten eines gebauten Artikels: BlogPosting, BreadcrumbList und FAQPage.
 * @param {string} html
 * @param {number} faqAnzahl  Anzahl der Fragen im Quelltext
 * @param {(meldung: string) => void} fehler
 * @param {string} [autorName]  Name der Person aus dem Frontmatter (autor); dann muss author auf sie zeigen
 */
export function pruefeStrukturierteDaten(html, faqAnzahl, fehler, autorName) {
	/** @type {Record<string, any>[]} */
	const knoten = [];
	for (const m of html.matchAll(/<script\b[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
		try {
			const daten = JSON.parse(m[1]);
			for (const eintrag of [daten].flat()) knoten.push(...(Array.isArray(eintrag['@graph']) ? eintrag['@graph'] : [eintrag]));
		} catch (e) {
			fehler(`Strukturierte Daten (JSON-LD) sind kein gültiges JSON: ${/** @type {Error} */ (e).message}`);
		}
	}
	/** @param {string} typ */
	const finde = (typ) => knoten.find((k) => k['@type'] === typ);
	const artikel = finde('BlogPosting') ?? finde('Article');
	if (!artikel) fehler('Strukturierte Daten: BlogPosting fehlt.');
	else {
		for (const feld of ['headline', 'datePublished', 'dateModified', 'author', 'image']) {
			if (!artikel[feld]) fehler(`Strukturierte Daten: BlogPosting ohne „${feld}“.`);
		}
		if (autorName && artikel.author) {
			const ref = artikel.author;
			const autor = ref['@id'] ? (knoten.find((k) => k['@id'] === ref['@id']) ?? ref) : ref;
			if (autor['@type'] !== 'Person' || autor.name !== autorName) {
				fehler(`Strukturierte Daten: author ist nicht die Person „${autorName}“ aus site.config.json.`);
			}
		}
	}
	if (!finde('BreadcrumbList')) fehler('Strukturierte Daten: BreadcrumbList fehlt.');
	const faq = finde('FAQPage');
	const fragen = Array.isArray(faq?.mainEntity) ? faq.mainEntity : [];
	if (faqAnzahl > 0 && !faq) fehler('Strukturierte Daten: FAQPage fehlt, obwohl der Artikel einen FAQ-Abschnitt hat.');
	else if (faq && fragen.length !== faqAnzahl) {
		fehler(`Strukturierte Daten: FAQPage hat ${fragen.length} Fragen, der Artikel ${faqAnzahl}.`);
	}
	for (const frage of fragen) {
		if (!frage?.name || !frage?.acceptedAnswer?.text) fehler('Strukturierte Daten: FAQ-Frage ohne Text oder Antwort.');
	}
}

/**
 * @param {string} attribute
 * @param {string} name
 */
function attr(attribute, name) {
	const m = attribute.match(new RegExp(`(?:^|\\s)${name.replace(':', '\\:')}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
	return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
}

/** @param {string} verzeichnis @returns {string[]} */
function dateienUnter(verzeichnis) {
	if (!existsSync(verzeichnis) || !statSync(verzeichnis).isDirectory()) return [];
	return readdirSync(verzeichnis, { recursive: true, withFileTypes: true })
		.filter((e) => e.isFile())
		.map((e) => path.join(e.parentPath, e.name));
}
