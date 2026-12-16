// Openverse-API (https://api.openverse.org): freie Bilder aus Flickr, Wikimedia Commons u. a.
// Ohne Schlüssel nutzbar (begrenzte Anfragen). Nur Lizenzen mit kommerzieller Nutzung, ohne NC und ND.

export const OPENVERSE = 'https://api.openverse.org/v1/images/';
export const USER_AGENT = 'blog-fotosuche/1.0';

const PLATTFORMEN = { flickr: 'Flickr', wikimedia: 'Wikimedia Commons', rawpixel: 'rawpixel', stocksnap: 'StockSnap' };

/**
 * Openverse-Lizenz in die Schreibweise von nachweise.json (packages/affiliate/src/fotos.js).
 * @param {string} lizenz  z. B. "by", "by-sa", "cc0", "pdm"
 * @param {string} [version]
 */
export function lizenzName(lizenz, version) {
	if (lizenz === 'cc0') return 'CC0 1.0';
	if (lizenz === 'pdm') return 'Public Domain';
	if (lizenz === 'by' || lizenz === 'by-sa') return `CC ${lizenz.toUpperCase()} ${version}`;
	return `nicht erlaubt (${lizenz} ${version ?? ''})`.trim();
}

/** @param {any} r  Ergebnis der Openverse-API */
export function alsKandidat(r) {
	return {
		id: r.id,
		titel: r.title ?? '',
		autor: r.creator || 'unbekannt',
		autorUrl: r.creator_url ?? undefined,
		quelle: r.foreign_landing_url,
		original: r.url,
		vorschau: r.thumbnail ?? `${OPENVERSE}${r.id}/thumb/`,
		plattform: PLATTFORMEN[r.source] ?? PLATTFORMEN[r.provider] ?? r.source,
		lizenz: lizenzName(r.license, r.license_version),
		lizenzUrl: r.license_url,
		breite: r.width ?? undefined,
		hoehe: r.height ?? undefined,
	};
}

/**
 * @param {string} pfad
 * @returns {Promise<any>}
 */
async function hole(pfad) {
	const antwort = await fetch(pfad, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
	if (antwort.status === 429) throw new Error('Openverse: zu viele Anfragen (429). Später erneut versuchen, nicht in einer Schleife wiederholen.');
	if (!antwort.ok) throw new Error(`Openverse: HTTP ${antwort.status} für ${pfad}`);
	return antwort.json();
}

/**
 * @param {string} suche
 * @param {{ anzahl?: number, quer?: boolean, nurBearbeitbar?: boolean }} [o]
 */
export async function openverseSuche(suche, o = {}) {
	const p = new URLSearchParams({
		q: suche,
		license: o.nurBearbeitbar ? 'cc0,pdm,by' : 'cc0,pdm,by,by-sa',
		page_size: String(Math.min(Math.max(o.anzahl ?? 20, 1), 20)),
		mature: 'false',
	});
	if (o.quer) p.set('aspect_ratio', 'wide');
	const daten = await hole(`${OPENVERSE}?${p}`);
	return (daten.results ?? []).map(alsKandidat);
}

/** @param {string} id */
export async function openverseBild(id) {
	if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error(`Ungültige Openverse-ID „${id}“.`);
	return alsKandidat(await hole(`${OPENVERSE}${id}/`));
}
