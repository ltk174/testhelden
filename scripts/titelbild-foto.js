#!/usr/bin/env node
// Titelbild (1200 × 630) aus einem echten Foto mit Titel im Stil des Blogs: Foto als Fläche, links ein
// Verlauf in der Primärfarbe, Kategorie-Zeile in heller Akzentfarbe, Goldlinie, Titel und Bildmarke mit Name.
// Schrift: die lokale Blogschrift (public/schriften/*.woff2), sonst Systemschrift.
//
//   npm run titelbild-foto -- --site sites/luxusfamilienurlaub --foto <bild.jpg> --titel "…" --kategorie "…" \
//     --aus sites/luxusfamilienurlaub/src/content/blog/bilder/<slug>.jpg [--fokus "60% 50%"]
//
// Den Bildnachweis legt scripts/foto-laden.js an (mit --titelbild). Braucht Playwright (in der
// Cloud-Umgebung vorinstalliert).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

export const BREITE = 1200;
export const HOEHE = 630;

/** @param {string} hex @param {string} mit @param {number} anteil 0–1 Anteil von hex */
function mische(hex, mit, anteil) {
	const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [a, b] = [rgb(hex), rgb(mit)];
	return `#${a.map((w, i) => Math.round(w * anteil + b[i] * (1 - anteil)).toString(16).padStart(2, '0')).join('')}`;
}

/** @param {string} t */
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * @param {{ site: string, foto: string, titel: string, kategorie: string, aus: string, fokus?: string }} o
 */
export async function titelbildAusFoto(o) {
	const config = JSON.parse(readFileSync(path.join(o.site, 'site.config.json'), 'utf8'));
	const f = config.farben;
	const schriftOrdner = path.join(o.site, 'public', 'schriften');
	const schrift = existsSync(schriftOrdner) ? readdirSync(schriftOrdner).find((d) => d.endsWith('.woff2')) : undefined;
	const zeichenDatei = config.logo?.zeichen ? path.join(o.site, 'src', 'inhalte', config.logo.zeichen) : undefined;
	const zeichen = zeichenDatei && existsSync(zeichenDatei) ? readFileSync(zeichenDatei, 'utf8') : '';
	const gold = mische(f.akzent, '#ffffff', 0.62);
	// Titelgröße nach Länge: höchstens drei Zeilen in 560 px
	const groesse = o.titel.length <= 28 ? 62 : o.titel.length <= 44 ? 54 : o.titel.length <= 60 ? 46 : 40;
	const fotoUrl = `data:image/jpeg;base64,${readFileSync(o.foto).toString('base64')}`;
	const html = `<!doctype html><html><meta charset="utf-8"><style>
${schrift ? `@font-face{font-family:Blogschrift;src:url('data:font/woff2;base64,${readFileSync(path.join(schriftOrdner, schrift)).toString('base64')}') format('woff2');font-weight:100 900}` : ''}
html,body{margin:0;width:${BREITE}px;height:${HOEHE}px;overflow:hidden}
.b{position:relative;width:${BREITE}px;height:${HOEHE}px;font-family:Blogschrift,system-ui,sans-serif;color:#fff;
  background:url('${fotoUrl}') ${o.fokus ?? '50% 50%'}/cover no-repeat}
.v{position:absolute;inset:0;background:linear-gradient(90deg,${f.primaer} 0%,${f.primaer}f0 34%,${f.primaer}a8 50%,${f.primaer}00 72%)}
.t{position:absolute;left:68px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center}
.k{font-size:19px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:${gold}}
.l{width:72px;height:2px;background:${gold};margin:20px 0 24px}
h1{margin:0;font-size:${groesse}px;line-height:1.08;font-weight:600;letter-spacing:-.005em;text-wrap:balance;text-shadow:0 1px 18px ${f.primaer}66}
.m{position:absolute;left:68px;bottom:40px;display:flex;align-items:center;gap:12px;font-size:19px;font-weight:500;opacity:.92}
.m svg{width:34px;height:34px}
</style><div class="b"><div class="v"></div><div class="t"><div class="k">${esc(o.kategorie)}</div><div class="l"></div><h1>${esc(o.titel)}</h1></div>
<div class="m">${zeichen}<span>${esc(config.name)}</span></div></div></html>`;

	let chromium;
	try {
		chromium = createRequire(import.meta.url)('playwright').chromium;
	} catch {
		throw new Error('Playwright fehlt (in der Cloud-Umgebung vorinstalliert; lokal: npx playwright install chromium).');
	}
	const browser = await chromium.launch();
	const seite = await browser.newPage({ viewport: { width: BREITE, height: HOEHE }, deviceScaleFactor: 1 });
	await seite.setContent(html, { waitUntil: 'load' });
	await seite.evaluate(() => document.fonts.ready);
	await seite.screenshot({ path: o.aus, type: 'jpeg', quality: 86 });
	await browser.close();
	return o.aus;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const { values: a } = parseArgs({
		options: {
			site: { type: 'string' },
			foto: { type: 'string' },
			titel: { type: 'string' },
			kategorie: { type: 'string' },
			aus: { type: 'string' },
			fokus: { type: 'string' },
		},
	});
	for (const p of ['site', 'foto', 'titel', 'kategorie', 'aus']) {
		if (!a[p]) {
			console.error(`--${p} fehlt. Aufruf siehe Kopf von scripts/titelbild-foto.js.`);
			process.exit(1);
		}
	}
	await titelbildAusFoto(/** @type {any} */ (a));
	console.log(`✓ Titelbild ${a.aus}`);
}
