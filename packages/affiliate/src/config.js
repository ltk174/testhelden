// @ts-check
// Laden und Prüfen von site.config.json, affiliate/anbieter.json (Awin, financeAds)
// und affiliate/produkte.json (Amazon) eines Blogs.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * @typedef {object} Farben
 * @property {string} primaer      Links, Buttons, Akzentlinien
 * @property {string} akzent       Hervorhebungen (z. B. Rand der HinweisBox)
 * @property {string} hintergrund  Seitenhintergrund
 * @property {string} text         Fließtext
 * @property {string} flaeche      Hintergrund von Kästen (HinweisBox, Inhaltsverzeichnis)
 */

/**
 * Betreiberangaben für Impressum und Datenschutz. Stehen zentral in betreiber.json im
 * Repository-Wurzelverzeichnis; ein Blog kann einzelne Felder in site.config.json ("betreiber")
 * überschreiben.
 * @typedef {object} Betreiber
 * @property {string} name
 * @property {string} [strasse]
 * @property {string} plz
 * @property {string} ort
 * @property {string} land
 * @property {'AT' | 'DE'} sitzland     bestimmt das Impressumsrecht (AT: ECG/MedienG, DE: DDG/MStV)
 * @property {string} email             wie angezeigt; mit „@“ wird ein mailto-Link daraus
 * @property {string} [telefon]
 * @property {string} [emailAnbieter]   Anbieter des Postfachs (Datenschutzerklärung)
 * @property {string} [unternehmensgegenstand]
 * @property {string} [uid]
 * @property {string} [firmenbuch]      z. B. "FN 123456a, Landesgericht Leoben"
 * @property {string} [gewerbe]         Wortlaut der Gewerbeberechtigung
 * @property {string} [gewerbebehoerde]
 * @property {string} [kammer]
 * @property {string} [blattlinie]      Grundlegende Richtung (Offenlegung § 25 MedienG, nur AT)
 * @property {string[]} [zusatzangaben]
 */

/**
 * Eine Autorin bzw. ein Autor: die Person, die einen Artikel fachlich verantwortet. Ein Blog hat mehrere
 * (site.config.json "autoren", Schlüssel = URL-Teil von /autoren/<schluessel>/); jeder Artikel nennt seine
 * Person im Frontmatter (autor: '<schluessel>'). Erscheint als Byline, als Autorenkasten unter dem Artikel,
 * auf der Autorenseite und in den strukturierten Daten als Person. Nie erfinden: Profil und Foto liefert der Nutzer.
 * @typedef {object} Autor
 * @property {string} name           wie er angezeigt werden soll
 * @property {string} foto           Dateiname in src/inhalte/autoren/ (jpg, png oder webp), z. B. "lena-bergmann.jpg"
 * @property {string} beschreibung   2–4 Sätze: Bezug zum Thema, Erfahrung, Rolle beim Blog
 * @property {string[]} [themen]     Kategorien, die die Person betreut (Zuordnung neuer Artikel)
 */

/**
 * @typedef {object} SiteConfig
 * @property {string} blogId        Blog-ID aus dem Content-Plan (Tab „Blogs“)
 * @property {string} name          Name des Blogs
 * @property {string} domain        z. B. "camping-blog.at" (ohne https://, ohne www)
 * @property {'de-AT' | 'de-DE'} sprache
 * @property {string} beschreibung  Kurzbeschreibung für Startseite, Meta-Description und RSS
 * @property {'du' | 'Sie'} anrede
 * @property {Farben} farben
 * @property {Betreiber} betreiber
 * @property {{ anbieter: string, sitz: string }} hosting
 * @property {string} [amazonTag]   Amazon-Tracking-ID, endet auf -21 (eigene ID dieses Blogs, legt der Nutzer fest;
 *                                  Pflicht, sobald ein Artikel produkt:-Links enthält)
 * @property {{ awin?: { publisherId?: number | string }, financeads?: { adspaceId?: string } }} [partnernetzwerke]
 * @property {{ ordnerId?: string, vorlageId?: string }} [canva]  Canva-Ordner und Titelbild-Vorlage des Blogs
 * @property {Record<string, Autor>} [autoren]  Pflicht, sobald der Blog Artikel hat (Prüfskript)
 * @property {Logo} [logo]          Pflicht, sobald der Blog Artikel hat (Prüfskript)
 * @property {{ jeArtikel: number }} [fotos]  Echte Fotos aus freien Quellen: Titelbild aus einem Foto mit Titel und
 *                                  mindestens jeArtikel Fotos im Text, je mit Bildnachweis (src/content/blog/bilder/nachweise.json)
 */

/**
 * Logo des Blogs: zwei SVG-Dateien in src/inhalte/, erzeugt mit scripts/logo.js (Skill /logo).
 * Der Nutzer wählt aus zwei Vorschlägen.
 * @typedef {object} Logo
 * @property {string} datei    Bildmarke + Schriftzug für die Kopfzeile, z. B. "logo.svg"
 * @property {string} zeichen  nur die quadratische Bildmarke (Favicon, Organization-Logo), z. B. "logo-zeichen.svg"
 */

/**
 * Preis eines Anbieters laut seiner Preisseite (Quelle), netto oder brutto wie im hinweis angegeben.
 * @typedef {object} Preis
 * @property {number} ab                       kleinster Preis; 0 = kostenloser Tarif
 * @property {'Monat' | 'Jahr' | 'einmalig'} einheit
 * @property {string} [hinweis]                z. B. "zzgl. USt., bei jährlicher Zahlung"
 */

/**
 * Ein Anbieter (Software, Konto …) aus dem Tab „Anbieter“ des Content-Plans.
 * @typedef {object} Anbieter
 * @property {string} name
 * @property {'awin' | 'financeads' | 'direkt'} netzwerk
 * @property {string} [link]          Tracking-Link aus dem Netzwerk; ohne Link erscheint der Anbieter nur als Text
 * @property {string} geprueft        Datum JJJJ-MM-TT, an dem Preis und Merkmale zuletzt an der Quelle geprüft wurden
 * @property {string} quelle          Preis- bzw. Produktseite des Anbieters (https)
 * @property {string[]} kategorien    Schlüssel aus "kategorien"
 * @property {Preis} [preis]
 * @property {string} [geeignetFuer]  z. B. "Selbstständige und kleine Teams"
 * @property {Record<string, string | boolean>} [merkmale]  Merkmal (wie in der Kategorie) → Wert
 */

/**
 * Kategorie für Vergleichstabellen, z. B. Buchhaltungssoftware.
 * @typedef {object} Kategorie
 * @property {string} name
 * @property {string[]} merkmale      Spalten der Vergleichstabelle (nach Anbieter, Preis, Geeignet für)
 */

/** @typedef {{ kategorien: Record<string, Kategorie>, anbieter: Record<string, Anbieter> }} AnbieterDaten */

/**
 * Ein Amazon-Produkt aus dem Tab „Produkte“ des Content-Plans.
 * @typedef {object} Produkt
 * @property {string} name
 * @property {string} asin
 * @property {string} [geprueft]   Prüfdatum JJJJ-MM-TT (Spalte „Geprüft am“ bzw. „API-Check am“)
 * @property {string} [keywordId]  z. B. "K-0001"
 */

/** @typedef {Record<string, Produkt>} Produkte */

export const SPRACHEN = /** @type {const} */ (['de-AT', 'de-DE']);
export const NETZWERKE = /** @type {const} */ (['awin', 'financeads', 'direkt']);
/** Hosts der Tracking-Links je Netzwerk (Subdomains erlaubt). */
export const NETZWERK_HOSTS = /** @type {Record<string, RegExp | null>} */ ({
	awin: /(?:^|\.)awin1\.com$/,
	financeads: /(?:^|\.)financeads\.net$/,
	direkt: null,
});
export const PREIS_EINHEITEN = /** @type {const} */ (['Monat', 'Jahr', 'einmalig']);
/** Höchstzahl Merkmal-Spalten je Kategorie (Vergleichstabelle: Anbieter, Preis, Merkmale). */
export const MAX_MERKMALE = 4;
/** Nach so vielen Tagen gelten Preise und Merkmale als veraltet (Warnung im Prüfskript). */
export const MAX_ALTER_TAGE = 90;
export const ASIN_MUSTER = /^[A-Z0-9]{10}$/;
export const TAG_MUSTER = /^[a-z0-9][a-z0-9-]*-21$/;
export const SCHLUESSEL_MUSTER = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const FARBE_MUSTER = /^#[0-9a-fA-F]{6}$/;
export const DATUM_MUSTER = /^\d{4}-\d{2}-\d{2}$/;
/** Dateiname eines Autorenfotos in src/inhalte/autoren/. */
export const AUTOR_FOTO_MUSTER = /^[a-z0-9][a-z0-9._-]*\.(?:jpe?g|png|webp)$/i;
/** Dateiname einer Logo-Datei in src/inhalte/. */
export const LOGO_MUSTER = /^[a-z0-9][a-z0-9._-]*\.svg$/i;
/** Kantenlänge des gerasterten Logos (/logo.png, Organization-Logo in den strukturierten Daten). */
export const LOGO_PNG_GROESSE = 512;
export const FARB_FELDER = /** @type {const} */ (['primaer', 'akzent', 'hintergrund', 'text', 'flaeche']);

/** Kurzer Hinweis im Footer jeder Seite (das Prüfskript sucht ihn in der gebauten Seite). */
export const AFFILIATE_FUSSZEILE = 'Mit * gekennzeichnete Links sind Affiliate-Links: Kauft oder schließt jemand darüber ab, erhalten wir eine Provision.';
/** Pflichtsatz aus den Amazon-Programmrichtlinien (Footer jeder Seite und Transparenz-Seite). */
export const AMAZON_PFLICHTSATZ = 'Als Amazon-Partner verdienen wir an qualifizierten Verkäufen.';

/** Kennzeichnung für unvollständige Pflichtangaben. Das Prüfskript warnt, solange sie vorkommt. */
export const ERGAENZEN = 'ERGÄNZEN';

/** @param {unknown} v */
const istText = (v) => typeof v === 'string' && v.trim().length > 0;
/** @param {unknown} v @returns {v is Record<string, unknown>} */
const istObjekt = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Prüft ein site.config.json-Objekt. Liefert eine Liste von Fehlermeldungen (leer = gültig).
 * @param {unknown} c
 * @returns {string[]}
 */
export function pruefeSiteConfig(c) {
	/** @type {string[]} */
	const fehler = [];
	if (!istObjekt(c)) return ['site.config.json muss ein JSON-Objekt sein.'];

	for (const feld of ['blogId', 'name', 'domain', 'beschreibung']) {
		if (!istText(c[feld])) fehler.push(`Feld "${feld}" fehlt oder ist leer.`);
	}
	if (istText(c.domain) && !/^(?!www\.)[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(/** @type {string} */ (c.domain))) {
		fehler.push(`Feld "domain" ("${c.domain}") muss eine Domain ohne https:// und ohne www sein, z. B. "blog-a.at".`);
	}
	if (!SPRACHEN.includes(/** @type {any} */ (c.sprache))) {
		fehler.push(`Feld "sprache" muss "de-AT" oder "de-DE" sein (ist: ${JSON.stringify(c.sprache)}).`);
	}
	if (c.anrede !== 'du' && c.anrede !== 'Sie') {
		fehler.push(`Feld "anrede" muss "du" oder "Sie" sein (ist: ${JSON.stringify(c.anrede)}).`);
	}
	// Ohne Tracking-ID baut der Blog keine Amazon-Links (Prüfskript: Fehler bei produkt:-Links).
	if (c.amazonTag !== undefined && (!istText(c.amazonTag) || !TAG_MUSTER.test(/** @type {string} */ (c.amazonTag)))) {
		fehler.push(`Tracking-ID "${c.amazonTag}" ist ungültig: nur Kleinbuchstaben, Ziffern und Bindestriche, Ende auf "-21".`);
	}
	if (c.autor !== undefined) {
		fehler.push('Feld "autor" gibt es hier nicht: mehrere Personen unter "autoren": { "<schluessel>": { … } }.');
	}

	if (!istObjekt(c.farben)) {
		fehler.push('Feld "farben" fehlt.');
	} else {
		for (const f of FARB_FELDER) {
			const wert = c.farben[f];
			if (typeof wert !== 'string' || !FARBE_MUSTER.test(wert)) {
				fehler.push(`Farbe "farben.${f}" fehlt oder ist kein Hex-Wert wie "#1a2b3c".`);
			}
		}
	}

	if (!istObjekt(c.betreiber)) {
		fehler.push('Betreiberangaben fehlen (betreiber.json im Repository oder "betreiber" in site.config.json).');
	} else {
		if (c.betreiber.sitzland !== 'AT' && c.betreiber.sitzland !== 'DE') {
			fehler.push(`"betreiber.sitzland" muss "AT" oder "DE" sein (ist: ${JSON.stringify(c.betreiber.sitzland)}).`);
		}
		if (c.betreiber.zusatzangaben !== undefined && !Array.isArray(c.betreiber.zusatzangaben)) {
			fehler.push('Feld "betreiber.zusatzangaben" muss eine Liste von Texten sein.');
		}
	}
	if (c.autoren !== undefined) {
		if (!istObjekt(c.autoren)) {
			fehler.push('Feld "autoren" muss ein Objekt { "<schluessel>": { "name", "foto", "beschreibung" } } sein.');
		} else {
			for (const [schluessel, a] of Object.entries(c.autoren)) {
				const feld = `autoren.${schluessel}`;
				if (!SCHLUESSEL_MUSTER.test(schluessel)) fehler.push(`Schlüssel "${feld}": nur Kleinbuchstaben, Ziffern und Bindestriche.`);
				if (!istObjekt(a)) {
					fehler.push(`Feld "${feld}" muss ein Objekt { "name": …, "foto": …, "beschreibung": … } sein.`);
					continue;
				}
				if (!istText(a.name)) fehler.push(`Feld "${feld}.name" fehlt oder ist leer.`);
				if (!istText(a.beschreibung)) fehler.push(`Feld "${feld}.beschreibung" fehlt oder ist leer.`);
				if (typeof a.foto !== 'string' || !AUTOR_FOTO_MUSTER.test(a.foto)) {
					fehler.push(`Feld "${feld}.foto" muss ein Dateiname in src/inhalte/autoren/ sein (jpg, png oder webp).`);
				}
				if (a.themen !== undefined && (!Array.isArray(a.themen) || !a.themen.every(istText))) {
					fehler.push(`Feld "${feld}.themen" muss eine Liste von Kategorien sein.`);
				}
			}
		}
	}
	if (c.logo !== undefined) {
		if (!istObjekt(c.logo)) {
			fehler.push('Feld "logo" muss ein Objekt { "datei": "logo.svg", "zeichen": "logo-zeichen.svg" } sein.');
		} else {
			for (const feld of ['datei', 'zeichen']) {
				const wert = c.logo[feld];
				if (typeof wert !== 'string' || !LOGO_MUSTER.test(wert)) {
					fehler.push(`Feld "logo.${feld}" muss ein SVG-Dateiname in src/inhalte/ sein, z. B. "logo.svg".`);
				}
			}
		}
	}
	if (c.fotos !== undefined) {
		const je = istObjekt(c.fotos) ? c.fotos.jeArtikel : undefined;
		if (typeof je !== 'number' || !Number.isInteger(je) || je < 1) {
			fehler.push('Feld "fotos" muss { "jeArtikel": <ganze Zahl ab 1> } sein (Mindestzahl echter Fotos je Artikel).');
		}
	}
	if (c.canva !== undefined && !istObjekt(c.canva)) {
		fehler.push('Feld "canva" muss ein Objekt { "ordnerId": …, "vorlageId": … } sein.');
	}
	if (!istObjekt(c.hosting) || !istText(c.hosting.anbieter)) {
		fehler.push('Feld "hosting.anbieter" (für die Datenschutzerklärung) fehlt.');
	}
	return fehler;
}

/** @param {unknown} v */
const istHttpsUrl = (v) => {
	if (typeof v !== 'string') return false;
	try {
		return new URL(v).protocol === 'https:';
	} catch {
		return false;
	}
};

/**
 * Prüft den Inhalt von affiliate/anbieter.json. Liefert Fehlermeldungen (leer = gültig).
 * @param {unknown} d
 * @returns {string[]}
 */
export function pruefeAnbieter(d) {
	/** @type {string[]} */
	const fehler = [];
	if (!istObjekt(d) || !istObjekt(d.kategorien) || !istObjekt(d.anbieter)) {
		return ['anbieter.json muss ein Objekt { "kategorien": { … }, "anbieter": { … } } sein.'];
	}
	for (const [schluessel, k] of Object.entries(d.kategorien)) {
		if (!SCHLUESSEL_MUSTER.test(schluessel)) fehler.push(`Kategorie-Schlüssel "${schluessel}": nur Kleinbuchstaben, Ziffern und Bindestriche.`);
		if (!istObjekt(k)) {
			fehler.push(`Kategorie "${schluessel}" muss ein Objekt { "name", "merkmale" } sein.`);
			continue;
		}
		if (!istText(k.name)) fehler.push(`Kategorie "${schluessel}": "name" fehlt.`);
		if (!Array.isArray(k.merkmale) || !k.merkmale.every(istText)) {
			fehler.push(`Kategorie "${schluessel}": "merkmale" muss eine Liste von Texten sein (Spalten der Vergleichstabelle).`);
		} else if (k.merkmale.length > MAX_MERKMALE) {
			fehler.push(`Kategorie "${schluessel}": höchstens ${MAX_MERKMALE} Merkmale (sonst wird die Vergleichstabelle zu eng), hat ${k.merkmale.length}.`);
		}
	}
	for (const [schluessel, a] of Object.entries(d.anbieter)) {
		const name = `Anbieter "${schluessel}"`;
		if (!SCHLUESSEL_MUSTER.test(schluessel)) fehler.push(`${name}: Schlüssel nur aus Kleinbuchstaben, Ziffern und Bindestrichen.`);
		if (!istObjekt(a)) {
			fehler.push(`${name} muss ein Objekt sein.`);
			continue;
		}
		if (!istText(a.name)) fehler.push(`${name}: "name" fehlt.`);
		if (!NETZWERKE.includes(/** @type {any} */ (a.netzwerk))) {
			fehler.push(`${name}: "netzwerk" muss ${NETZWERKE.map((n) => `"${n}"`).join(', ')} sein.`);
		}
		if (a.link !== undefined) {
			if (!istHttpsUrl(a.link)) {
				fehler.push(`${name}: "link" muss ein https-Link sein (Tracking-Link aus dem Netzwerk).`);
			} else {
				const host = NETZWERK_HOSTS[/** @type {string} */ (a.netzwerk)];
				if (host && !host.test(new URL(/** @type {string} */ (a.link)).host)) {
					fehler.push(`${name}: "link" ist kein Tracking-Link von ${a.netzwerk} (Host ${new URL(/** @type {string} */ (a.link)).host}).`);
				}
			}
		}
		if (!istGueltigesDatum(a.geprueft)) fehler.push(`${name}: "geprueft" fehlt oder ist kein Datum JJJJ-MM-TT.`);
		if (!istHttpsUrl(a.quelle)) fehler.push(`${name}: "quelle" (Preis- bzw. Produktseite, https) fehlt.`);
		if (!Array.isArray(a.kategorien) || !a.kategorien.length) {
			fehler.push(`${name}: "kategorien" muss eine nicht leere Liste sein.`);
		} else {
			for (const k of a.kategorien) {
				if (!Object.hasOwn(d.kategorien, k)) fehler.push(`${name}: unbekannte Kategorie "${k}".`);
			}
		}
		if (a.preis !== undefined) {
			if (!istObjekt(a.preis) || typeof a.preis.ab !== 'number' || a.preis.ab < 0 || !PREIS_EINHEITEN.includes(/** @type {any} */ (a.preis.einheit))) {
				fehler.push(`${name}: "preis" muss { "ab": Zahl ≥ 0, "einheit": "Monat" | "Jahr" | "einmalig", "hinweis"?: Text } sein.`);
			} else if (a.preis.hinweis !== undefined && typeof a.preis.hinweis !== 'string') {
				fehler.push(`${name}: "preis.hinweis" muss ein Text sein.`);
			}
		}
		if (a.geeignetFuer !== undefined && !istText(a.geeignetFuer)) fehler.push(`${name}: "geeignetFuer" muss ein Text sein.`);
		if (a.merkmale !== undefined) {
			if (!istObjekt(a.merkmale) || !Object.values(a.merkmale).every((w) => typeof w === 'boolean' || istText(w))) {
				fehler.push(`${name}: "merkmale" muss ein Objekt { "Merkmal": Text oder true/false } sein.`);
			}
		}
	}
	return fehler;
}

/**
 * Prüft den Inhalt von affiliate/produkte.json (Amazon). Liefert Fehlermeldungen (leer = gültig).
 * @param {unknown} p
 * @returns {string[]}
 */
export function pruefeProdukte(p) {
	/** @type {string[]} */
	const fehler = [];
	if (!istObjekt(p)) return ['produkte.json muss ein JSON-Objekt { "schluessel": { ... } } sein.'];
	for (const [schluessel, produkt] of Object.entries(p)) {
		if (!SCHLUESSEL_MUSTER.test(schluessel)) {
			fehler.push(`Produkt-Schlüssel "${schluessel}": nur Kleinbuchstaben, Ziffern und Bindestriche.`);
		}
		if (!istObjekt(produkt)) {
			fehler.push(`Produkt "${schluessel}" muss ein Objekt mit name, asin und geprueft sein.`);
			continue;
		}
		if (!istText(produkt.name)) fehler.push(`Produkt "${schluessel}": "name" fehlt.`);
		if (typeof produkt.asin !== 'string' || !ASIN_MUSTER.test(produkt.asin)) {
			fehler.push(`Produkt "${schluessel}": ASIN ${JSON.stringify(produkt.asin)} ist ungültig (10 Zeichen, nur Großbuchstaben und Ziffern).`);
		} else if (/^B0X+$/.test(produkt.asin)) {
			fehler.push(`Produkt "${schluessel}": ASIN "${produkt.asin}" ist ein Platzhalter.`);
		}
		if (produkt.geprueft !== undefined && !istGueltigesDatum(produkt.geprueft)) {
			fehler.push(`Produkt "${schluessel}": Prüfdatum ${JSON.stringify(produkt.geprueft)} ist kein Datum JJJJ-MM-TT.`);
		}
	}
	return fehler;
}

/**
 * Preis als Text für Tabellen, z. B. „ab 7,90 € / Monat“ oder „kostenlos“.
 * @param {Preis | undefined} preis
 */
export function preisText(preis) {
	if (!preis) return 'laut Anbieter';
	if (preis.ab === 0) return 'kostenloser Tarif';
	const betrag = preis.ab.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	return preis.einheit === 'einmalig' ? `ab ${betrag} € einmalig` : `ab ${betrag} € / ${preis.einheit}`;
}

/**
 * Datum JJJJ-MM-TT als TT.MM.JJJJ.
 * @param {string} datum
 */
export function datumText(datum) {
	const [j, m, t] = datum.split('-');
	return `${t}.${m}.${j}`;
}

/**
 * Alter eines Prüfdatums in Tagen.
 * @param {string} datum  JJJJ-MM-TT
 * @param {Date} [heute]
 */
export function alterInTagen(datum, heute = new Date()) {
	return Math.floor((heute.valueOf() - new Date(`${datum}T00:00:00Z`).valueOf()) / 86_400_000);
}

/** @param {unknown} wert */
export function istGueltigesDatum(wert) {
	if (typeof wert !== 'string' || !DATUM_MUSTER.test(wert)) return false;
	const d = new Date(`${wert}T00:00:00Z`);
	return !Number.isNaN(d.valueOf()) && d.toISOString().startsWith(wert);
}

/** @param {string} datei */
function leseJson(datei) {
	try {
		return JSON.parse(readFileSync(datei, 'utf8'));
	} catch (e) {
		throw new Error(`${datei} ist kein gültiges JSON: ${/** @type {Error} */ (e).message}`);
	}
}

/**
 * Sucht betreiber.json im Blog-Verzeichnis und darüber (Repository-Wurzel).
 * @param {string} blogVerzeichnis
 * @returns {string | undefined}
 */
export function findeBetreiberDatei(blogVerzeichnis) {
	let dir = path.resolve(blogVerzeichnis);
	for (;;) {
		const datei = path.join(dir, 'betreiber.json');
		if (existsSync(datei)) return datei;
		const hoeher = path.dirname(dir);
		if (hoeher === dir) return undefined;
		dir = hoeher;
	}
}

/**
 * Ergänzt eine rohe site.config.json um die zentralen Betreiberangaben.
 * Nicht leere Felder aus site.config.json ("betreiber") haben Vorrang.
 * @param {Record<string, any>} roh
 * @param {string} blogVerzeichnis
 */
export function mitBetreiber(roh, blogVerzeichnis) {
	const datei = findeBetreiberDatei(blogVerzeichnis);
	const zentral = datei ? leseJson(datei) : undefined;
	const eigen = istObjekt(roh?.betreiber) ? roh.betreiber : {};
	if (!zentral && !istObjekt(roh?.betreiber)) return roh;
	/** @type {Record<string, unknown>} */
	const betreiber = { ...(zentral ?? {}) };
	for (const [k, v] of Object.entries(eigen)) {
		const leer = v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
		if (!leer) betreiber[k] = v;
	}
	return { ...roh, betreiber };
}

/**
 * Lädt site.config.json (mit zentralen Betreiberangaben) und bricht bei Fehlern ab.
 * @param {string} blogVerzeichnis
 * @returns {SiteConfig}
 */
export function ladeSiteConfig(blogVerzeichnis) {
	const datei = path.join(blogVerzeichnis, 'site.config.json');
	if (!existsSync(datei)) throw new Error(`site.config.json fehlt in ${blogVerzeichnis}`);
	const config = mitBetreiber(leseJson(datei), blogVerzeichnis);
	const fehler = pruefeSiteConfig(config);
	if (fehler.length) throw new Error(`Fehler in ${datei}:\n- ${fehler.join('\n- ')}`);
	return config;
}

/**
 * Lädt affiliate/anbieter.json (fehlt die Datei, gibt es keine Anbieter).
 * @param {string} blogVerzeichnis
 * @returns {AnbieterDaten}
 */
export function ladeAnbieter(blogVerzeichnis) {
	const datei = path.join(blogVerzeichnis, 'affiliate', 'anbieter.json');
	if (!existsSync(datei)) return { kategorien: {}, anbieter: {} };
	const daten = leseJson(datei);
	const fehler = pruefeAnbieter(daten);
	if (fehler.length) throw new Error(`Fehler in ${datei}:\n- ${fehler.join('\n- ')}`);
	return daten;
}

/**
 * Lädt affiliate/produkte.json (fehlt die Datei, gibt es keine Amazon-Produkte).
 * @param {string} blogVerzeichnis
 * @returns {Produkte}
 */
export function ladeProdukte(blogVerzeichnis) {
	const datei = path.join(blogVerzeichnis, 'affiliate', 'produkte.json');
	if (!existsSync(datei)) return {};
	const produkte = leseJson(datei);
	const fehler = pruefeProdukte(produkte);
	if (fehler.length) throw new Error(`Fehler in ${datei}:\n- ${fehler.join('\n- ')}`);
	return produkte;
}

/**
 * Amazon-Partnerlink.
 * @param {string} asin
 * @param {string} tag
 */
export function amazonLink(asin, tag) {
	return `https://www.amazon.de/dp/${asin}?tag=${encodeURIComponent(tag)}`;
}

/**
 * URL-Slug aus deutschem Text (Kategorien, Tags).
 * @param {string} text
 */
export function slugify(text) {
	return text
		.toLowerCase()
		.replace(/ä/g, 'ae')
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ß/g, 'ss')
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/**
 * Kontrastverhältnis zweier Hex-Farben nach WCAG 2.x.
 * @param {string} a
 * @param {string} b
 */
export function kontrast(a, b) {
	/** @param {string} hex */
	const luminanz = (hex) => {
		const kanaele = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
		const [r, g, bl] = kanaele.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
		return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
	};
	const [hell, dunkel] = [luminanz(a), luminanz(b)].sort((x, y) => y - x);
	return (hell + 0.05) / (dunkel + 0.05);
}
