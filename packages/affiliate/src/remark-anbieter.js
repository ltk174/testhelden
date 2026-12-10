// @ts-check
// Remark-Plugin für Partnerprogramme:
//
//   [Lexware Office](anbieter:lexware-office)   -> Tracking-Link aus affiliate/anbieter.json,
//                                                 rel="sponsored nofollow noopener", Sternchen am Linktext
//   [Vergleich](vergleich:buchhaltung)          -> allein in einem Absatz: Vergleichstabelle aller Anbieter
//                                                 der Kategorie: Anbieter (mit Zielgruppe), Preis, bis zu 4 Merkmale,
//                                                 darunter das Stand-Datum
//   [Vergleich](vergleich:buchhaltung?anbieter=lexware-office,sevdesk)
//                                               -> nur diese Anbieter, in dieser Reihenfolge
//
// Preise stehen so nur in den Daten (mit Quelle und Prüfdatum), nie handgeschrieben im Text.

import { visit } from 'unist-util-visit';
import { datumText, preisText } from './config.js';

export const ANBIETER_PRAEFIX = 'anbieter:';
export const VERGLEICH_PRAEFIX = 'vergleich:';
export const AFFILIATE_REL = 'sponsored nofollow noopener';
/** Mindestzahl Anbieter in einer Vergleichstabelle. */
export const MIN_VERGLEICH = 2;

/**
 * Zerlegt „vergleich:kategorie?anbieter=a,b“.
 * @param {string} url
 * @returns {{ kategorie: string, auswahl: string[] | undefined }}
 */
export function leseVergleich(url) {
	const rest = url.slice(VERGLEICH_PRAEFIX.length).trim();
	const [kategorie, abfrage = ''] = rest.split('?');
	const auswahl = new URLSearchParams(abfrage).get('anbieter');
	return {
		kategorie: kategorie.trim(),
		auswahl: auswahl ? auswahl.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
	};
}

/**
 * Anbieter einer Vergleichstabelle (Schlüssel), mit Fehlermeldung statt Liste, wenn etwas nicht passt.
 * @param {import('./config.js').AnbieterDaten} daten
 * @param {string} url
 * @returns {{ kategorie: string, schluessel: string[] } | { fehler: string }}
 */
export function vergleichsAnbieter(daten, url) {
	const { kategorie, auswahl } = leseVergleich(url);
	if (!Object.hasOwn(daten.kategorien, kategorie)) {
		return { fehler: `Unbekannte Kategorie "${kategorie}" in ${url} (Kategorien stehen in affiliate/anbieter.json).` };
	}
	const inKategorie = Object.entries(daten.anbieter)
		.filter(([, a]) => a.kategorien.includes(kategorie))
		.map(([s]) => s);
	const schluessel = auswahl ?? inKategorie;
	for (const s of schluessel) {
		if (!Object.hasOwn(daten.anbieter, s)) return { fehler: `Unbekannter Anbieter "${s}" in ${url}.` };
		if (!inKategorie.includes(s)) return { fehler: `Anbieter "${s}" gehört nicht zur Kategorie "${kategorie}" (${url}).` };
	}
	if (schluessel.length < MIN_VERGLEICH) {
		return { fehler: `Vergleich "${kategorie}" hat ${schluessel.length} Anbieter (mindestens ${MIN_VERGLEICH}).` };
	}
	return { kategorie, schluessel };
}

/** @param {string} wert @returns {import('mdast').TableCell} */
const zelle = (wert) => ({ type: 'tableCell', children: [{ type: 'text', value: wert }] });

/** @param {string | boolean | undefined} wert */
const merkmalText = (wert) => (wert === true ? 'ja' : wert === false ? 'nein' : (wert ?? '–'));

/**
 * Baut die Vergleichstabelle (mdast) und den Hinweis darunter.
 * @param {import('./config.js').AnbieterDaten} daten
 * @param {string} kategorie
 * @param {string[]} schluessel
 * @returns {import('mdast').RootContent[]}
 */
export function vergleichsTabelle(daten, kategorie, schluessel) {
	const merkmale = daten.kategorien[kategorie].merkmale;
	const kopf = ['Anbieter', 'Preis', ...merkmale];
	/** @type {import('mdast').TableRow[]} */
	const zeilen = [{ type: 'tableRow', children: kopf.map(zelle) }];
	for (const s of schluessel) {
		const a = daten.anbieter[s];
		// Name (mit Tracking-Link, falls vorhanden) und darunter die Zielgruppe als kleine Zeile (<em>).
		/** @type {import('mdast').TableCell} */
		const name = {
			type: 'tableCell',
			children: [
				a.link
					? { type: 'link', url: `${ANBIETER_PRAEFIX}${s}`, children: [{ type: 'text', value: a.name }] }
					: { type: 'text', value: a.name },
				...(a.geeignetFuer ? [{ type: 'emphasis', children: [{ type: 'text', value: `für ${a.geeignetFuer}` }] }] : []),
			],
		};
		// Preis-Hinweis (z. B. „zzgl. USt.“) als eigene, kleinere Zeile: <em> wird im Blog-CSS gestaltet.
		/** @type {import('mdast').TableCell} */
		const preis = {
			type: 'tableCell',
			children: [
				{ type: 'text', value: preisText(a.preis) },
				...(a.preis?.hinweis ? [{ type: 'emphasis', children: [{ type: 'text', value: a.preis.hinweis }] }] : []),
			],
		};
		const zellen = [name, preis, ...merkmale.map((m) => zelle(merkmalText(a.merkmale?.[m])))];
		// data-label: Spaltenname je Zelle, damit das Blog-CSS die Tabelle auf dem Handy als Blöcke zeigen kann.
		zellen.forEach((z, i) => {
			z.data = { hProperties: { dataLabel: kopf[i] } };
		});
		zeilen.push({ type: 'tableRow', children: zellen });
	}
	const stand = schluessel.map((s) => daten.anbieter[s].geprueft).sort()[0];
	return [
		{
			type: 'table',
			align: kopf.map(() => null),
			children: zeilen,
			data: { hProperties: { dataVergleich: kategorie } },
		},
		{
			type: 'paragraph',
			data: { hProperties: { className: ['vergleich-stand'] } },
			children: [
				{
					type: 'text',
					value: `Angaben laut Anbieter, Stand ${datumText(stand)}. Preise und Leistungen können sich ändern; maßgeblich ist die Seite des Anbieters.`,
				},
			],
		},
	];
}

/**
 * @param {{ anbieter: import('./config.js').AnbieterDaten }} optionen
 */
export default function remarkAnbieter(optionen) {
	const daten = optionen?.anbieter;
	if (!daten) throw new Error('remarkAnbieter braucht die Option { anbieter } (Inhalt von affiliate/anbieter.json).');

	/**
	 * @param {import('mdast').Root} baum
	 * @param {import('vfile').VFile} datei
	 */
	return (baum, datei) => {
		// 1. Vergleichstabellen: Absatz, der nur aus einem vergleich:-Link besteht.
		visit(baum, 'paragraph', (absatz, index, eltern) => {
			const inhalt = absatz.children.filter((k) => !(k.type === 'text' && !k.value.trim()));
			const link = inhalt[0];
			if (!link || link.type !== 'link' || !link.url.startsWith(VERGLEICH_PRAEFIX)) return;
			if (inhalt.length !== 1) datei.fail(`Ein vergleich:-Link muss allein in einem Absatz stehen (${link.url}).`, link);
			const ergebnis = vergleichsAnbieter(daten, link.url);
			if ('fehler' in ergebnis) return datei.fail(ergebnis.fehler, link);
			if (!eltern || index === undefined) return;
			eltern.children.splice(index, 1, .../** @type {any[]} */ (vergleichsTabelle(daten, ergebnis.kategorie, ergebnis.schluessel)));
			return index + 2;
		});

		// 2. anbieter:-Links (auch die aus den Tabellen)
		visit(baum, (knoten) => {
			if (knoten.type === 'definition' && (knoten.url.startsWith(ANBIETER_PRAEFIX) || knoten.url.startsWith(VERGLEICH_PRAEFIX))) {
				datei.fail(`Referenz-Links mit ${knoten.url.split(':')[0]}: werden nicht unterstützt. Bitte [Text](${knoten.url}) direkt schreiben.`, knoten);
			}
			if (knoten.type !== 'link') return;
			if (knoten.url.startsWith(VERGLEICH_PRAEFIX)) {
				datei.fail(`Ein vergleich:-Link muss allein in einem Absatz stehen (${knoten.url}).`, knoten);
			}
			if (!knoten.url.startsWith(ANBIETER_PRAEFIX)) return;

			const schluessel = knoten.url.slice(ANBIETER_PRAEFIX.length).trim();
			const anbieter = Object.hasOwn(daten.anbieter, schluessel) ? daten.anbieter[schluessel] : undefined;
			if (!anbieter) {
				datei.fail(`Unbekannter Anbieter-Schlüssel "${schluessel}". Anbieter im Content-Plan freigeben und in affiliate/anbieter.json übernehmen.`, knoten);
			}
			if (!anbieter.link) {
				datei.fail(`Anbieter "${schluessel}" hat noch keinen Tracking-Link (Freigabe im Partnernetzwerk abwarten, "link" eintragen).`, knoten);
			}
			knoten.url = /** @type {string} */ (anbieter.link);
			knoten.title = null;
			knoten.data = {
				...knoten.data,
				hProperties: {
					...(knoten.data?.hProperties ?? {}),
					rel: AFFILIATE_REL,
					target: '_blank',
					dataAffiliate: anbieter.netzwerk,
				},
			};
			knoten.children.push({ type: 'text', value: '*' });
		});
	};
}
