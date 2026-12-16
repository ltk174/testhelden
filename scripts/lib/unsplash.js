// Unsplash-API (https://unsplash.com/documentation): hochwertige Fotos unter der Unsplash-Lizenz
// (https://unsplash.com/license; kommerzielle Nutzung erlaubt, keine Namensnennung nötig, wir nennen sie trotzdem).
//
// Zugang: Der Access Key steht NICHT im Repository. In der Cloud-Umgebung fügt der Proxy ihn ein
// (Netzwerk-Secret für api.unsplash.com, Header „Authorization“, Wert „Client-ID <Access Key>“).
// Lokal ersatzweise die Umgebungsvariable UNSPLASH_ACCESS_KEY. Den Secret Key braucht diese Anbindung nicht.
// Node schickt fetch-Anfragen nur mit NODE_USE_ENV_PROXY=1 über den Proxy (sonst fehlt der Schlüssel):
// deshalb immer über npm run fotos-suchen / npm run foto-laden aufrufen, die das setzen.
//
// Regeln der Unsplash-API (https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines), umgesetzt hier
// und in scripts/foto-laden.js:
// - Jeder Download wird über links.download_location gemeldet (unsplashDownloadMelden).
// - Fotograf und Unsplash werden mit Link genannt, Links mit utm_source=<Anwendung>&utm_medium=referral.
// - Unsplash+-Fotos (premium/plus) sind nicht frei und werden ausgefiltert.
// - Demo-Zugang: 50 Anfragen je Stunde. Fehler 403/429 nicht in einer Schleife wiederholen.

import { USER_AGENT } from './openverse.js';

export const UNSPLASH_API = 'https://api.unsplash.com';
export const UNSPLASH_LIZENZ = 'Unsplash-Lizenz';
export const UNSPLASH_LIZENZ_URL = 'https://unsplash.com/license';

/** Name der Anwendung für die utm-Parameter (Unsplash verlangt den Namen der registrierten Anwendung). */
export function anwendungsName() {
	return (process.env.UNSPLASH_APP_NAME || 'luxus_familienurlaub').trim();
}

/**
 * Hängt die von Unsplash verlangten utm-Parameter an einen Link auf unsplash.com.
 * @param {string} url
 */
export function mitUtm(url) {
	const u = new URL(url);
	u.searchParams.set('utm_source', anwendungsName());
	u.searchParams.set('utm_medium', 'referral');
	return u.toString();
}

/** @param {any} r */
export function istUnsplashPlus(r) {
	return Boolean(r?.premium || r?.plus) || /plus\.unsplash\.com/.test(r?.urls?.raw ?? '');
}

/** @param {any} r  Foto-Objekt der Unsplash-API */
export function alsKandidat(r) {
	const original = new URL(r.urls.raw);
	original.searchParams.set('w', '2400');
	original.searchParams.set('q', '85');
	original.searchParams.set('fm', 'jpg');
	return {
		id: r.id,
		titel: (r.alt_description || r.description || '').trim(),
		autor: r.user?.name || r.user?.username || 'unbekannt',
		autorUrl: r.user?.links?.html ? mitUtm(r.user.links.html) : undefined,
		quelle: mitUtm(r.links.html),
		original: original.toString(),
		vorschau: r.urls.small,
		plattform: 'Unsplash',
		lizenz: UNSPLASH_LIZENZ,
		lizenzUrl: UNSPLASH_LIZENZ_URL,
		breite: r.width ?? undefined,
		hoehe: r.height ?? undefined,
		downloadLocation: r.links?.download_location,
		plus: istUnsplashPlus(r),
	};
}

/**
 * @param {string} pfad  Pfad unter api.unsplash.com oder vollständige URL dort
 * @returns {Promise<any>}
 */
async function hole(pfad) {
	const url = pfad.startsWith('https://') ? pfad : `${UNSPLASH_API}${pfad}`;
	if (new URL(url).host !== 'api.unsplash.com') throw new Error(`Unsplash: unerwarteter Host in ${url}`);
	/** @type {Record<string, string>} */
	const headers = { 'Accept-Version': 'v1', 'User-Agent': USER_AGENT, Accept: 'application/json' };
	const schluessel = process.env.UNSPLASH_ACCESS_KEY?.trim();
	if (schluessel) headers.Authorization = `Client-ID ${schluessel}`;
	const antwort = await fetch(url, { headers });
	if (antwort.status === 401) {
		const ohneProxy = !schluessel && process.env.HTTPS_PROXY && process.env.NODE_USE_ENV_PROXY !== '1';
		throw new Error(
			ohneProxy
				? 'Unsplash: kein Zugang (401), weil die Anfrage nicht über den Proxy lief. Über npm run fotos-suchen bzw. npm run foto-laden aufrufen (setzt NODE_USE_ENV_PROXY=1).'
				: 'Unsplash: kein Zugang (401). Netzwerk-Secret für api.unsplash.com fehlt (Header „Authorization“, Wert „Client-ID <Access Key>“) oder der Schlüssel ist ungültig.',
		);
	}
	if (antwort.status === 403 || antwort.status === 429) {
		throw new Error(`Unsplash: Anfragegrenze erreicht (HTTP ${antwort.status}, Demo-Zugang 50/Stunde). Später erneut, nicht in einer Schleife wiederholen.`);
	}
	if (!antwort.ok) throw new Error(`Unsplash: HTTP ${antwort.status} für ${new URL(url).pathname}`);
	return antwort.json();
}

/**
 * @param {string} suche
 * @param {{ anzahl?: number, quer?: boolean }} [o]
 */
export async function unsplashSuche(suche, o = {}) {
	const p = new URLSearchParams({
		query: suche,
		per_page: String(Math.min(Math.max(o.anzahl ?? 20, 1), 30)),
		content_filter: 'high',
	});
	if (o.quer) p.set('orientation', 'landscape');
	const daten = await hole(`/search/photos?${p}`);
	return (daten.results ?? []).map(alsKandidat).filter((k) => !k.plus);
}

/** @param {string} id */
export async function unsplashBild(id) {
	if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) throw new Error(`Ungültige Unsplash-ID „${id}“.`);
	const k = alsKandidat(await hole(`/photos/${id}`));
	if (k.plus) throw new Error(`Unsplash-Foto ${id} ist Unsplash+ (nicht frei): anderes Foto wählen.`);
	return k;
}

/**
 * Meldet einen Download an Unsplash (Pflicht laut API-Richtlinien), bevor das Foto verwendet wird.
 * @param {string} downloadLocation  links.download_location des Fotos
 */
export async function unsplashDownloadMelden(downloadLocation) {
	await hole(downloadLocation);
}
