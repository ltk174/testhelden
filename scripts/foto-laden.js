#!/usr/bin/env node
// Lädt ein echtes Foto aus freier Quelle in den Blog und trägt den Bildnachweis ein
// (src/content/blog/bilder/nachweise.json). Vorher wird die Lizenz auf der Quellseite abgeglichen.
//
// Aus Unsplash oder Openverse (Kandidat aus npm run fotos-suchen):
//   npm run foto-laden -- --site sites/luxusfamilienurlaub --unsplash <id> --datei <slug>-foto-1.jpg
//   npm run foto-laden -- --site sites/luxusfamilienurlaub --openverse <id> --datei <slug>-foto-1.jpg
// Unsplash: Lizenz und Ausschluss von Unsplash+ kommen aus der API, der Download wird Unsplash gemeldet
// (Pflicht laut API-Richtlinien), Fotograf und Fotoseite werden mit utm-Links genannt.
// Von Hand (z. B. Pexels, Pixabay):
//   npm run foto-laden -- --site … --url <bilddatei> --quelle <fotoseite> --autor "…" --plattform Unsplash \
//     --lizenz "Unsplash-Lizenz" --lizenz-url https://unsplash.com/license --datei <name>.jpg
// Titelbild (Foto mit Titel, Dateiname = Slug):
//   … --datei <slug>.jpg --titelbild "<Bildtitel>" --kategorie "<Kategorie>" [--fokus "60% 50%"]
//
// Fotos im Text werden auf höchstens 1600 px Breite verkleinert (JPEG, ohne Metadaten).
// --ohne-lizenzabgleich nur, wenn die Quellseite nicht automatisch lesbar ist und die Lizenz von Hand
// auf der Quellseite geprüft wurde.

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { NACHWEISE_PFAD, pruefeNachweis } from '../packages/affiliate/src/fotos.js';
import { USER_AGENT, openverseBild } from './lib/openverse.js';
import { unsplashBild, unsplashDownloadMelden } from './lib/unsplash.js';
import { titelbildAusFoto } from './titelbild-foto.js';

const { values: a } = parseArgs({
	options: {
		site: { type: 'string' },
		openverse: { type: 'string' },
		unsplash: { type: 'string' },
		url: { type: 'string' },
		quelle: { type: 'string' },
		autor: { type: 'string' },
		plattform: { type: 'string' },
		lizenz: { type: 'string' },
		'lizenz-url': { type: 'string' },
		titel: { type: 'string' },
		datei: { type: 'string' },
		breite: { type: 'string', default: '1600' },
		titelbild: { type: 'string' },
		kategorie: { type: 'string' },
		fokus: { type: 'string' },
		'ohne-lizenzabgleich': { type: 'boolean', default: false },
	},
});

function abbruch(meldung) {
	console.error(`✗ ${meldung}`);
	process.exit(1);
}

if (!a.site || !a.datei) abbruch('--site und --datei sind Pflicht. Aufruf siehe Kopf von scripts/foto-laden.js.');
if (!/^[a-z0-9][a-z0-9-]*\.jpg$/.test(a.datei)) abbruch('--datei: Kleinbuchstaben, Ziffern, Bindestriche, Endung .jpg (z. B. familienhotel-tirol-foto-1.jpg).');
if (a.titelbild && !a.kategorie) abbruch('--titelbild braucht --kategorie.');

/** @type {Record<string, any>} */
let e;
/** @type {string | undefined} */
let downloadMelden;
if (a.unsplash && a.openverse) abbruch('Entweder --unsplash oder --openverse.');
if (a.unsplash) {
	const k = await unsplashBild(a.unsplash).catch((f) => abbruch(f.message));
	if (!k.downloadLocation) abbruch('Unsplash liefert keine download_location: Foto nicht verwenden.');
	downloadMelden = k.downloadLocation;
	e = { autor: k.autor, autorUrl: k.autorUrl, quelle: k.quelle, plattform: k.plattform, lizenz: k.lizenz, lizenzUrl: k.lizenzUrl, titel: k.titel || undefined, original: k.original };
} else if (a.openverse) {
	const k = await openverseBild(a.openverse);
	e = { autor: k.autor, quelle: k.quelle, plattform: k.plattform, lizenz: k.lizenz, lizenzUrl: k.lizenzUrl, titel: k.titel || undefined, original: k.original };
} else {
	for (const p of ['url', 'quelle', 'autor', 'plattform', 'lizenz', 'lizenz-url']) if (!a[p]) abbruch(`--${p} fehlt (oder --openverse <id>).`);
	e = { autor: a.autor, quelle: a.quelle, plattform: a.plattform, lizenz: a.lizenz, lizenzUrl: a['lizenz-url'], titel: a.titel, original: a.url };
}
e.abgerufen = new Date().toISOString().slice(0, 10);
if (a.titelbild) e.bearbeitung = 'Ausschnitt, Titel ergänzt';
const meldungen = pruefeNachweis(e, { titelbild: Boolean(a.titelbild) });
if (meldungen.length) abbruch(`Bildnachweis unvollständig oder Lizenz nicht erlaubt:\n- ${meldungen.join('\n- ')}`);

// Lizenz auf der Quellseite abgleichen (Openverse-Daten können veraltet sein)
if (a.unsplash) {
	console.log('✓ Unsplash-Lizenz laut API (kein Unsplash+).');
} else if (!a['ohne-lizenzabgleich']) {
	const kennung = new URL(e.lizenzUrl).pathname.replace(/^\/|\/$/g, '').replace(/\/deed\..*$/, '');
	const antwort = await fetch(e.quelle, { headers: { 'User-Agent': USER_AGENT } }).catch((f) => abbruch(`Quellseite nicht erreichbar: ${f.message}`));
	if (!antwort.ok) abbruch(`Quellseite antwortet mit HTTP ${antwort.status}: Lizenz von Hand prüfen, dann --ohne-lizenzabgleich.`);
	const seite = await antwort.text();
	const varianten = [kennung, kennung.replace('licenses/', ''), e.lizenz, e.lizenz.replace(/^CC /, '')];
	if (!varianten.some((v) => v && seite.includes(v))) {
		abbruch(`Lizenz „${e.lizenz}“ auf der Quellseite nicht gefunden (${e.quelle}). Foto nicht verwenden oder von Hand prüfen.`);
	}
	console.log(`✓ Lizenz ${e.lizenz} auf der Quellseite bestätigt.`);
}

// Herunterladen (Unsplash: Download vorher melden)
if (downloadMelden) await unsplashDownloadMelden(downloadMelden).catch((f) => abbruch(f.message));
const quelleBild = e.original;
const antwort = await fetch(quelleBild, { headers: { 'User-Agent': USER_AGENT } });
if (!antwort.ok) abbruch(`Bild nicht ladbar: HTTP ${antwort.status} (${quelleBild}).`);
const roh = Buffer.from(await antwort.arrayBuffer());

const bilder = path.join(a.site, path.dirname(NACHWEISE_PFAD));
mkdirSync(bilder, { recursive: true });
const ziel = path.join(bilder, a.datei);
const sharp = createRequire(import.meta.url)('sharp');
const meta = await sharp(roh).metadata();
if ((meta.width ?? 0) < 1000) abbruch(`Foto ist nur ${meta.width} px breit (mindestens 1000 px).`);

if (a.titelbild) {
	const tmp = mkdtempSync(path.join(os.tmpdir(), 'titelbild-'));
	const zwischen = path.join(tmp, 'foto.jpg');
	await sharp(roh).rotate().resize({ width: 2000, withoutEnlargement: true }).jpeg({ quality: 90 }).toFile(zwischen);
	await titelbildAusFoto({ site: a.site, foto: zwischen, titel: a.titelbild, kategorie: a.kategorie, aus: ziel, fokus: a.fokus });
	rmSync(tmp, { recursive: true, force: true });
} else {
	await sharp(roh).rotate().resize({ width: Number(a.breite), withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toFile(ziel);
}

const nachweisDatei = path.join(a.site, NACHWEISE_PFAD);
let nachweise = {};
try {
	nachweise = JSON.parse(readFileSync(nachweisDatei, 'utf8'));
} catch {}
nachweise[a.datei] = Object.fromEntries(Object.entries(e).filter(([, w]) => w !== undefined));
const sortiert = Object.fromEntries(Object.entries(nachweise).sort(([x], [y]) => x.localeCompare(y)));
writeFileSync(nachweisDatei, `${JSON.stringify(sortiert, null, 2)}\n`);
console.log(`✓ ${ziel} (${e.lizenz}, ${e.autor} / ${e.plattform}); Bildnachweis in ${NACHWEISE_PFAD}`);
