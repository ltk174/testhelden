// @ts-check
// Echte Fotos aus freien Quellen (Openverse: Flickr, Wikimedia Commons u. a.; Unsplash, Pexels, Pixabay)
// für Blogs mit "fotos" in site.config.json (z. B. Luxus-Familienurlaub).
//
// Jedes Foto liegt lokal unter src/content/blog/bilder/ und hat einen Eintrag in
// src/content/blog/bilder/nachweise.json (Schlüssel = Dateiname):
//   "familienhotel-tirol-pool.jpg": {
//     "autor": "Max Muster",                      wie auf der Quellseite angegeben
//     "autorUrl": "https://unsplash.com/@…",       optional: Profil des Urhebers (Unsplash: Pflicht, mit utm)
//     "quelle": "https://www.flickr.com/photos/…", Seite des Fotos (Lizenz dort geprüft)
//     "plattform": "Flickr",                      Flickr, Wikimedia Commons, Unsplash, Pexels, Pixabay …
//     "lizenz": "CC BY 2.0",                      siehe FOTO_LIZENZEN
//     "lizenzUrl": "https://creativecommons.org/licenses/by/2.0/",
//     "abgerufen": "2026-12-15",
//     "titel": "Pool am Abend",                   optional: Titel des Werks laut Quelle
//     "bearbeitung": "Ausschnitt, Titel ergänzt"  Pflicht beim Titelbild (Foto mit Titel)
//   }
//
// Im Artikel steht ein Foto allein in seinem Absatz: ![Alt-Text](./bilder/datei.jpg)
// Das Remark-Plugin macht daraus <figure class="foto"> mit Bildnachweis als <figcaption>.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';
import { BILDER_ORDNER } from './bild.js';

export const NACHWEISE_DATEI = 'nachweise.json';
/** Ablage relativ zum Blog-Verzeichnis. */
export const NACHWEISE_PFAD = path.join('src', 'content', 'blog', BILDER_ORDNER, NACHWEISE_DATEI);

/**
 * Erlaubte Lizenzen: kommerzielle Nutzung erlaubt, keine NC- und ND-Lizenzen.
 * bearbeitbar = darf zugeschnitten und mit Titel versehen werden (Titelbild); Share-Alike-Lizenzen nur
 * unverändert im Text, damit das Titelbild nicht selbst unter CC BY-SA gestellt werden muss.
 */
export const FOTO_LIZENZEN = [
	{ muster: /^CC0 1\.0$/, bearbeitbar: true, namensnennung: false },
	{ muster: /^Public Domain$/, bearbeitbar: true, namensnennung: false },
	{ muster: /^CC BY (?:2\.0|2\.5|3\.0|4\.0)$/, bearbeitbar: true, namensnennung: true },
	{ muster: /^CC BY-SA (?:2\.0|2\.5|3\.0|4\.0)$/, bearbeitbar: false, namensnennung: true },
	{ muster: /^Unsplash-Lizenz$/, bearbeitbar: true, namensnennung: false },
	{ muster: /^Pexels-Lizenz$/, bearbeitbar: true, namensnennung: false },
	{ muster: /^Pixabay-Inhaltslizenz$/, bearbeitbar: true, namensnennung: false },
];

/**
 * @typedef {object} Bildnachweis
 * @property {string} autor
 * @property {string} [autorUrl]
 * @property {string} quelle
 * @property {string} plattform
 * @property {string} lizenz
 * @property {string} lizenzUrl
 * @property {string} abgerufen   JJJJ-MM-TT
 * @property {string} [titel]
 * @property {string} [bearbeitung]
 * @typedef {Record<string, Bildnachweis>} Bildnachweise
 */

/** @param {string} lizenz */
export function fotoLizenz(lizenz) {
	return FOTO_LIZENZEN.find((l) => l.muster.test(lizenz));
}

/** @param {unknown} url */
const istHttps = (url) => typeof url === 'string' && /^https:\/\/[^\s]+$/.test(url);
/** @param {unknown} t */
const istText = (t) => typeof t === 'string' && t.trim().length > 0;

/**
 * Prüft einen Eintrag aus nachweise.json. Liefert Fehlermeldungen (leer = in Ordnung).
 * @param {any} e
 * @param {{ titelbild?: boolean }} [optionen]  titelbild: Foto wird zugeschnitten und mit Titel versehen
 */
export function pruefeNachweis(e, optionen = {}) {
	/** @type {string[]} */
	const fehler = [];
	if (!e || typeof e !== 'object' || Array.isArray(e)) return ['Eintrag muss ein Objekt sein.'];
	for (const feld of ['autor', 'plattform', 'lizenz']) if (!istText(e[feld])) fehler.push(`„${feld}“ fehlt.`);
	if (!istHttps(e.quelle)) fehler.push('„quelle“ muss die https-Adresse der Fotoseite sein (dort die Lizenz prüfen).');
	if (e.autorUrl !== undefined && !istHttps(e.autorUrl)) fehler.push('„autorUrl“ muss eine https-Adresse sein.');
	if (e.plattform === 'Unsplash' && !istHttps(e.autorUrl)) fehler.push('„autorUrl“ fehlt (Unsplash verlangt einen Link zum Fotografen).');
	if (!istHttps(e.lizenzUrl)) fehler.push('„lizenzUrl“ muss die https-Adresse des Lizenztexts sein.');
	if (typeof e.abgerufen !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.abgerufen)) fehler.push('„abgerufen“ fehlt (JJJJ-MM-TT).');
	if (istText(e.lizenz)) {
		const l = fotoLizenz(e.lizenz);
		if (!l) {
			fehler.push(
				`Lizenz „${e.lizenz}“ ist nicht erlaubt (nur CC0 1.0, Public Domain, CC BY, CC BY-SA, Unsplash-, Pexels-, Pixabay-Lizenz; keine NC/ND).`,
			);
		} else if (optionen.titelbild && !l.bearbeitbar) {
			fehler.push(`Lizenz „${e.lizenz}“ (Share-Alike) nicht für Titelbilder: Foto mit CC0, Public Domain oder CC BY wählen.`);
		}
	}
	if (optionen.titelbild && !istText(e.bearbeitung)) fehler.push('„bearbeitung“ fehlt (z. B. „Ausschnitt, Titel ergänzt“).');
	return fehler;
}

/**
 * Lädt nachweise.json eines Blogs (leeres Objekt, wenn die Datei fehlt).
 * @param {string} blogVerzeichnis
 * @returns {Bildnachweise}
 */
export function ladeBildnachweise(blogVerzeichnis) {
	const datei = path.join(blogVerzeichnis, NACHWEISE_PFAD);
	if (!existsSync(datei)) return {};
	const roh = JSON.parse(readFileSync(datei, 'utf8'));
	return roh && typeof roh === 'object' && !Array.isArray(roh) ? roh : {};
}

/**
 * Dateiname eines Bildes unter ./bilder/ (Schlüssel in nachweise.json), sonst undefined.
 * @param {unknown} url  z. B. './bilder/pool.jpg'
 */
export function fotoSchluessel(url) {
	if (typeof url !== 'string') return undefined;
	const m = url.match(new RegExp(`^(?:\\./)?${BILDER_ORDNER}/([^/?#]+)$`));
	return m?.[1];
}

/**
 * Bildnachweis in Teilen (Text und Links), für Bildunterschrift und Layout.
 * „Foto: Max Muster / Flickr, CC BY 2.0, bearbeitet“
 * @param {Bildnachweis} e
 * @param {string} [label]  z. B. „Titelbild“ unter dem Titelbild
 * @returns {{ text: string, href?: string }[]}
 */
export function nachweisTeile(e, label = 'Foto') {
	/** @type {{ text: string, href?: string }[]} */
	const teile = [
		{ text: `${label}: ` },
		istHttps(e.autorUrl) ? { text: e.autor, href: e.autorUrl } : { text: e.autor },
		{ text: ' / ' },
		{ text: e.plattform, href: e.quelle },
		{ text: ', ' },
		{ text: e.lizenz, href: e.lizenzUrl },
	];
	if (istText(e.bearbeitung)) teile.push({ text: ', bearbeitet' });
	return teile;
}

/** Linkeigenschaften für Bildnachweise (fremde Seiten, keine Werbung). */
export const NACHWEIS_REL = 'noopener nofollow';

/**
 * Remark-Plugin: Fotos mit Eintrag in nachweise.json, die allein in einem Absatz stehen, werden zu
 * <figure class="foto" data-foto> mit <figcaption class="bildnachweis">.
 * @param {{ nachweise?: Bildnachweise }} [optionen]
 */
export default function remarkBildnachweis(optionen = {}) {
	const nachweise = optionen.nachweise ?? {};
	/** @param {import('mdast').Root} baum */
	return (baum) => {
		visit(baum, 'paragraph', (absatz) => {
			const inhalt = absatz.children.filter((k) => !(k.type === 'text' && !k.value.trim()));
			if (inhalt.length !== 1 || inhalt[0].type !== 'image') return;
			const schluessel = fotoSchluessel(inhalt[0].url);
			const e = schluessel ? nachweise[schluessel] : undefined;
			if (!e) return;
			/** @type {import('mdast').PhrasingContent[]} */
			const unterschrift = nachweisTeile(e).map((t) =>
				t.href
					? { type: 'link', url: t.href, data: { hProperties: { rel: NACHWEIS_REL } }, children: [{ type: 'text', value: t.text }] }
					: { type: 'text', value: t.text },
			);
			absatz.children = [
				inhalt[0],
				/** @type {any} */ ({
					type: 'emphasis',
					data: { hName: 'figcaption', hProperties: { className: ['bildnachweis'] } },
					children: unterschrift,
				}),
			];
			absatz.data = { ...absatz.data, hName: 'figure', hProperties: { className: ['foto'], dataFoto: '' } };
		});
	};
}
