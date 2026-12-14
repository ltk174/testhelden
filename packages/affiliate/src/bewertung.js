// @ts-check
// Siegel und Sterne: Redaktionsempfehlung und Sternebewertung für Produkte im Artikel.
//
// Wir testen nicht selbst. Deshalb gilt:
// - Das Siegel ist eine Redaktionsempfehlung (Beste Wahl, Preis-Tipp, Für Einsteiger, Unsere Empfehlung),
//   kein Prüfsiegel. Es trägt Blogname und Monat der letzten Aktualisierung.
// - Sterne entstehen nur aus einer zitierten Testnote (Quelle mit Testdatum im Linktext) und werden nach einer
//   festen Formel umgerechnet. Eigene Sterne ohne Quelle gibt es nicht; das Prüfskript verbietet sie.
//
// Format im Artikel (allein in einem Absatz, Siegel und Bewertung auch zusammen):
//   [Beste Wahl](siegel:beste-wahl) [AUTO BILD 03/2026](bewertung:note=1,4)
//   [AUTO ZEITUNG 11/2025](bewertung:punkte=87/100)
//   [ÖKO-TEST 10/2025](bewertung:urteil=gut)       (zwei Wörter mit Bindestrich: urteil=sehr-gut)
//
// Umrechnung (auf halbe Sterne gerundet, höchstens 5, mindestens 0,5):
//   Schulnote:  Sterne = 6 − Note        (1,0 → 5; 1,4 → 4,5; 2,0 → 4; 3,0 → 3)
//   Punkte:     Sterne = Punkte / Max × 5 (87/100 → 4,5)
//   Urteil:     sehr gut 5, gut 4, befriedigend 3, ausreichend 2, mangelhaft 1, ungenügend 0,5

import { visit } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';

export const SIEGEL_PRAEFIX = 'siegel:';
export const BEWERTUNG_PRAEFIX = 'bewertung:';

/** Erlaubte Siegel: Schlüssel → Beschriftung. „Testsieger“ ist bewusst nicht dabei. */
export const SIEGEL = {
	'beste-wahl': 'Beste Wahl',
	'preis-tipp': 'Preis-Tipp',
	einsteiger: 'Für Einsteiger',
	empfehlung: 'Unsere Empfehlung',
};

/** Testurteile (Stiftung Warentest, ÖKO-TEST u. a.) → Sterne */
export const URTEILE = {
	'sehr gut': 5,
	gut: 4,
	befriedigend: 3,
	ausreichend: 2,
	mangelhaft: 1,
	'ungenügend': 0.5,
};

/** Quelle braucht ein Testdatum: mindestens eine Jahreszahl im Linktext. */
export const QUELLE_MUSTER = /\b(?:19|20)\d{2}\b/;

/** @param {string} wert */
const zahl = (wert) => Number(wert.trim().replace(',', '.'));
/** @param {number} wert */
const halbe = (wert) => Math.min(5, Math.max(0.5, Math.round(wert * 2) / 2));
/** @param {number} wert */
export const deutsch = (wert) => String(wert).replace('.', ',');

/**
 * bewertung:-Link auswerten.
 * @param {string} url
 * @returns {{ sterne: number, grundlage: string } | { fehler: string }}
 */
export function leseBewertung(url) {
	const angabe = decodeURIComponent(url.slice(BEWERTUNG_PRAEFIX.length)).trim();
	const treffer = angabe.match(/^(note|punkte|urteil)\s*=\s*(.+)$/i);
	if (!treffer) return { fehler: `bewertung:-Link „${url}“: erwartet note=…, punkte=… oder urteil=… (z. B. bewertung:note=1,4).` };
	const art = treffer[1].toLowerCase();
	const wert = treffer[2].trim();
	if (art === 'note') {
		const note = zahl(wert);
		if (!Number.isFinite(note) || note < 0.5 || note > 6) return { fehler: `bewertung:-Link „${url}“: Note zwischen 0,5 und 6 angeben.` };
		return { sterne: halbe(6 - note), grundlage: `Note ${deutsch(note)}` };
	}
	if (art === 'punkte') {
		const [p, m = '100'] = wert.split('/');
		const punkte = zahl(p);
		const max = zahl(m);
		if (!Number.isFinite(punkte) || !Number.isFinite(max) || max <= 0 || punkte < 0 || punkte > max) {
			return { fehler: `bewertung:-Link „${url}“: Punkte als punkte=87 oder punkte=87/100 angeben.` };
		}
		return { sterne: halbe((punkte / max) * 5), grundlage: `${deutsch(punkte)} von ${deutsch(max)} Punkten` };
	}
	const urteil = wert.toLowerCase().replace(/[-_]+/g, ' ');
	if (!Object.hasOwn(URTEILE, urteil)) {
		return { fehler: `bewertung:-Link „${url}“: Urteil muss eines von ${Object.keys(URTEILE).join(', ')} sein.` };
	}
	return { sterne: URTEILE[/** @type {keyof typeof URTEILE} */ (urteil)], grundlage: `Urteil „${urteil}“` };
}

/**
 * siegel:-Link auswerten.
 * @param {string} url
 * @returns {{ schluessel: keyof typeof SIEGEL, titel: string } | { fehler: string }}
 */
export function leseSiegel(url) {
	const schluessel = url.slice(SIEGEL_PRAEFIX.length).trim();
	if (!Object.hasOwn(SIEGEL, schluessel)) {
		return { fehler: `Siegel „${schluessel}“ unbekannt (erlaubt: ${Object.keys(SIEGEL).join(', ')}).` };
	}
	const s = /** @type {keyof typeof SIEGEL} */ (schluessel);
	return { schluessel: s, titel: SIEGEL[s] };
}

/**
 * Besteht der Absatz nur aus siegel:- und bewertung:-Links (und Leerraum)?
 * @param {import('mdast').Paragraph} absatz
 */
export function istBewertungsAbsatz(absatz) {
	const inhalt = absatz.children.filter((x) => !(x.type === 'text' && !x.value.trim()));
	return (
		inhalt.length > 0 &&
		inhalt.every((x) => x.type === 'link' && (x.url.startsWith(SIEGEL_PRAEFIX) || x.url.startsWith(BEWERTUNG_PRAEFIX)))
	);
}

/** @param {string} tag @param {Record<string, unknown>} eigenschaften @param {any[]} kinder */
const h = (tag, eigenschaften, kinder = []) => ({ type: 'element', tagName: tag, properties: eigenschaften, children: kinder });
/** @param {string} wert */
const t = (wert) => ({ type: 'text', value: wert });

/** Fünf Sterne als Inline-SVG (keine Schriftzeichen, keine externen Dateien). */
function sternReihe() {
	const stern = 'M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z';
	return h('svg', { viewBox: '0 0 120 24', width: 120, height: 24, focusable: 'false', ariaHidden: 'true' }, [
		0, 24, 48, 72, 96,
	].map((x) => h('path', { d: stern, transform: `translate(${x} 0)` })));
}

/**
 * @param {{ name?: string, datum?: Date }} optionen
 * @param {{ titel: string } | undefined} siegel
 * @param {{ sterne: number, grundlage: string, quelle: string } | undefined} bewertung
 */
export function bewertungsKasten(optionen, siegel, bewertung) {
	const kinder = [];
	if (siegel) {
		const monat = optionen.datum
			? `${String(optionen.datum.getUTCMonth() + 1).padStart(2, '0')}/${optionen.datum.getUTCFullYear()}`
			: undefined;
		const name = optionen.name ?? 'Redaktion';
		kinder.push(
			h('div', { className: ['siegel'], role: 'img', ariaLabel: `Empfehlung der Redaktion ${name}: ${siegel.titel}${monat ? `, Stand ${monat}` : ''}` }, [
				h('span', { className: ['siegel-marke'] }, [t(name)]),
				h('span', { className: ['siegel-titel'] }, [t(siegel.titel)]),
				h('span', { className: ['siegel-datum'] }, [t(monat ?? 'Empfehlung')]),
			]),
		);
	}
	if (bewertung) {
		const prozent = (bewertung.sterne / 5) * 100;
		kinder.push(
			h('div', { className: ['sterne-block'] }, [
				h('div', { className: ['sterne-zeile'] }, [
					h('span', { className: ['sterne'], role: 'img', ariaLabel: `${deutsch(bewertung.sterne)} von 5 Sternen` }, [
						h('span', { className: ['sterne-leer'] }, [sternReihe()]),
						h('span', { className: ['sterne-voll'], style: `width:${prozent}%` }, [sternReihe()]),
					]),
					h('span', { className: ['sterne-wert'] }, [t(`${deutsch(bewertung.sterne)} von 5`)]),
				]),
				h('p', { className: ['sterne-quelle'] }, [t(`Umgerechnet aus ${bewertung.quelle}: ${bewertung.grundlage}`)]),
			]),
		);
	}
	return kinder;
}

/**
 * Remark-Plugin: Absätze aus siegel:- und bewertung:-Links werden zum Bewertungskasten.
 * @param {{ name?: string }} [optionen]
 */
export default function remarkBewertung(optionen = {}) {
	/** @param {import('mdast').Root} baum @param {any} datei */
	return (baum, datei) => {
		const fm = datei?.data?.astro?.frontmatter ?? {};
		const roh = fm.updatedDate ?? fm.pubDate;
		const datum = roh ? new Date(roh) : undefined;
		visit(baum, 'paragraph', (absatz) => {
			if (!istBewertungsAbsatz(absatz)) return;
			/** @type {{ titel: string } | undefined} */
			let siegel;
			/** @type {{ sterne: number, grundlage: string, quelle: string } | undefined} */
			let bewertung;
			for (const link of absatz.children) {
				if (link.type !== 'link') continue;
				if (link.url.startsWith(SIEGEL_PRAEFIX)) {
					const s = leseSiegel(link.url);
					if ('fehler' in s) throw new Error(s.fehler);
					siegel = s;
				} else {
					const b = leseBewertung(link.url);
					if ('fehler' in b) throw new Error(b.fehler);
					bewertung = { ...b, quelle: toString(link).trim() };
				}
			}
			absatz.data = {
				...absatz.data,
				hName: 'div',
				hProperties: { className: ['bewertung'], dataBewertung: '' },
				hChildren: /** @type {any} */ (
					bewertungsKasten({ name: optionen.name, datum: datum && !Number.isNaN(datum.valueOf()) ? datum : undefined }, siegel, bewertung)
				),
			};
		});
	};
}
