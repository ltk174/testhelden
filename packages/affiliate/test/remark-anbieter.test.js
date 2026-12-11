import assert from 'node:assert/strict';
import { test } from 'node:test';
import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import remarkAnbieter, { leseVergleich } from '../src/remark-anbieter.js';

const eintrag = (daten) => ({
	netzwerk: 'awin',
	geprueft: '2026-12-01',
	quelle: 'https://example.org/preise/',
	kategorien: ['buchhaltung'],
	...daten,
});

const anbieter = {
	kategorien: { buchhaltung: { name: 'Buchhaltungssoftware', merkmale: ['E-Rechnung', 'Testphase'] } },
	anbieter: {
		lexware: eintrag({
			name: 'Lexware Office',
			link: 'https://www.awin1.com/cread.php?awinmid=13787&awinaffid=1',
			preis: { ab: 7.9, einheit: 'Monat', hinweis: 'zzgl. USt.' },
			geeignetFuer: 'Selbstständige',
			merkmale: { 'E-Rechnung': true, Testphase: '30 Tage' },
		}),
		sevdesk: eintrag({
			name: 'sevdesk',
			netzwerk: 'financeads',
			link: 'https://www.financeads.net/tc.php?t=2',
			geprueft: '2026-11-15',
			preis: { ab: 0, einheit: 'Monat' },
			merkmale: { 'E-Rechnung': false },
		}),
		ohnelink: eintrag({ name: 'Ohne Link' }),
	},
};

/** @param {string} markdown */
async function rendere(markdown) {
	const datei = await unified().use(remarkParse).use(remarkAnbieter, { anbieter }).use(remarkRehype).use(rehypeStringify).process(markdown);
	return String(datei);
}

test('anbieter:-Links werden Tracking-Links mit rel sponsored und Sternchen', async () => {
	const html = await rendere('Empfehlung: [Lexware Office](anbieter:lexware) und [sevdesk](anbieter:sevdesk).');
	assert.match(html, /<a href="https:\/\/www\.awin1\.com\/cread\.php\?awinmid=13787&#x26;awinaffid=1" rel="sponsored nofollow noopener" target="_blank" data-affiliate="awin">Lexware Office\*<\/a>/);
	assert.match(html, /data-affiliate="financeads">sevdesk\*<\/a>/);
});

test('normale Links bleiben unverändert', async () => {
	const html = await rendere('[Ratgeber](/blog/e-rechnung/) und [Quelle](https://example.org/).');
	assert.match(html, /<a href="\/blog\/e-rechnung\/">Ratgeber<\/a>/);
	assert.doesNotMatch(html, /sponsored|\*/);
});

test('Vergleichstabelle aus den Daten, mit Preis, Merkmalen und ältestem Stand-Datum', async () => {
	const html = await rendere('Vorher.\n\n[Vergleich](vergleich:buchhaltung)\n\nNachher.');
	assert.match(html, /<table data-vergleich="buchhaltung">/);
	assert.match(html, /<th>Anbieter<\/th>\s*<th>Preis<\/th>\s*<th>E-Rechnung<\/th>\s*<th>Testphase<\/th>/);
	assert.match(html, /<td data-label="Anbieter"><a [^>]*data-affiliate="awin">Lexware Office\*<\/a><em>für Selbstständige<\/em><\/td>\s*<td data-label="Preis">ab 7,90 € \/ Monat<em>zzgl\. USt\.<\/em><\/td>\s*<td data-label="E-Rechnung">ja<\/td>\s*<td data-label="Testphase">30 Tage<\/td>/);
	assert.match(html, /data-affiliate="financeads">sevdesk\*<\/a><\/td>\s*<td data-label="Preis">kostenloser Tarif<\/td>\s*<td data-label="E-Rechnung">nein<\/td>\s*<td data-label="Testphase">–<\/td>/);
	// Anbieter ohne Tracking-Link erscheint als Text
	assert.match(html, /<td data-label="Anbieter">Ohne Link<\/td>/);
	assert.match(html, /<p class="vergleich-stand">Angaben laut Anbieter, Stand 15\.11\.2026\./);
	assert.match(html, /<p>Vorher\.<\/p>[\s\S]*<table[\s\S]*<p>Nachher\.<\/p>/);
	assert.doesNotMatch(html, /vergleich:/);
});

test('Vergleich mit Auswahl und Reihenfolge', async () => {
	const html = await rendere('[Vergleich](vergleich:buchhaltung?anbieter=sevdesk,lexware)');
	assert.ok(html.indexOf('sevdesk*') < html.indexOf('Lexware Office*'));
	assert.doesNotMatch(html, /Ohne Link/);
	assert.deepEqual(leseVergleich('vergleich:buchhaltung?anbieter=a, b'), { kategorie: 'buchhaltung', auswahl: ['a', 'b'] });
});

test('Fehler brechen den Build ab', async () => {
	await assert.rejects(() => rendere('[X](anbieter:gibt-es-nicht)'), /Unbekannter Anbieter-Schlüssel "gibt-es-nicht"/);
	await assert.rejects(() => rendere('[X](anbieter:ohnelink)'), /noch keinen Tracking-Link/);
	await assert.rejects(() => rendere('[V](vergleich:zelte)'), /Unbekannte Kategorie "zelte"/);
	await assert.rejects(() => rendere('Siehe [V](vergleich:buchhaltung) hier.'), /allein in einem Absatz/);
	await assert.rejects(() => rendere('[V](vergleich:buchhaltung?anbieter=lexware)'), /mindestens 2/);
	await assert.rejects(() => rendere('[X][a]\n\n[a]: anbieter:lexware'), /Referenz-Links/);
});
