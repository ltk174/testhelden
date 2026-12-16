#!/usr/bin/env node
// Sucht echte Fotos mit freier Lizenz (kommerzielle Nutzung erlaubt, keine NC/ND) über die Openverse-API
// (Flickr, Wikimedia Commons u. a.) und zeigt Kandidaten mit Lizenz, Urheber und Quelle.
//
//   npm run fotos-suchen -- "family hotel pool alps" [--anzahl 20] [--quer] [--nur-bearbeitbar] [--vorschau <ordner>]
//
// --quer: nur Querformat (für Titelbilder). --nur-bearbeitbar: ohne CC BY-SA (Titelbilder werden bearbeitet).
// --vorschau: Kontaktabzug (kontaktabzug.png, nummeriert) zum Ansehen in <ordner>; braucht Playwright
// (in der Cloud-Umgebung vorinstalliert). Ergebnis zusätzlich als <ordner>/kandidaten.json.
// Danach: npm run foto-laden -- --site sites/<ordner> --openverse <id> --datei <name>.jpg (Skill /fotos).

import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { openverseSuche } from './lib/openverse.js';

const { values: a, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		anzahl: { type: 'string', default: '20' },
		quer: { type: 'boolean', default: false },
		'nur-bearbeitbar': { type: 'boolean', default: false },
		vorschau: { type: 'string' },
	},
});
const suche = positionals.join(' ').trim();
if (!suche) {
	console.error('Aufruf: npm run fotos-suchen -- "<Suchbegriff, am besten Englisch>" [--anzahl 20] [--quer] [--nur-bearbeitbar] [--vorschau <ordner>]');
	process.exit(1);
}

const treffer = await openverseSuche(suche, {
	anzahl: Number(a.anzahl),
	quer: a.quer,
	nurBearbeitbar: a['nur-bearbeitbar'],
});
if (!treffer.length) {
	console.log('Keine Treffer. Anderen (englischen) Suchbegriff probieren.');
	process.exit(0);
}
treffer.forEach((t, i) => {
	console.log(`${String(i + 1).padStart(2)}. ${t.titel || '(ohne Titel)'}  [${t.breite ?? '?'}×${t.hoehe ?? '?'}]`);
	console.log(`    ${t.lizenz} · ${t.autor} · ${t.plattform}`);
	console.log(`    id ${t.id}  ${t.quelle}`);
});

if (a.vorschau) {
	mkdirSync(a.vorschau, { recursive: true });
	writeFileSync(path.join(a.vorschau, 'kandidaten.json'), `${JSON.stringify(treffer, null, 2)}\n`);
	let chromium;
	try {
		chromium = createRequire(import.meta.url)('playwright').chromium;
	} catch {
		console.log(`Playwright fehlt: kein Kontaktabzug (Kandidaten in ${path.join(a.vorschau, 'kandidaten.json')}).`);
		process.exit(0);
	}
	const kacheln = treffer
		.map(
			(t, i) =>
				`<figure><img src="${t.vorschau}" referrerpolicy="no-referrer"><figcaption><b>${i + 1}</b> ${t.lizenz} · ${t.plattform}</figcaption></figure>`,
		)
		.join('');
	const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:12px;font:13px system-ui;background:#eee;display:grid;grid-template-columns:repeat(4,300px);gap:10px}
figure{margin:0;background:#fff;padding:6px}img{width:288px;height:190px;object-fit:cover;display:block;background:#ccc}figcaption{padding-top:4px}b{font-size:15px}</style>${kacheln}`;
	const browser = await chromium.launch();
	const seite = await browser.newPage({ viewport: { width: 1262, height: 400 } });
	await seite.setExtraHTTPHeaders({ 'User-Agent': 'blog-fotosuche/1.0' });
	await seite.setContent(html, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
	await seite.screenshot({ path: path.join(a.vorschau, 'kontaktabzug.png'), fullPage: true });
	await browser.close();
	console.log(`Kontaktabzug: ${path.join(a.vorschau, 'kontaktabzug.png')}`);
}
