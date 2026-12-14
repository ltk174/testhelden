import assert from 'node:assert/strict';
import { test } from 'node:test';
import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import remarkBewertung, { leseBewertung, leseSiegel } from '../src/bewertung.js';

/** @param {string} markdown @param {Record<string, unknown>} [frontmatter] */
async function rendere(markdown, frontmatter = { updatedDate: '2026-12-14' }) {
	return String(
		await unified()
			.use(remarkParse)
			.use(remarkBewertung, { name: 'Tester-Helden' })
			.use(remarkRehype)
			.use(rehypeStringify)
			.process({ value: markdown, data: { astro: { frontmatter } } }),
	);
}

test('Umrechnung in halbe Sterne', () => {
	const sterne = (url) => /** @type {any} */ (leseBewertung(url)).sterne;
	assert.equal(sterne('bewertung:note=1,0'), 5);
	assert.equal(sterne('bewertung:note=1,4'), 4.5);
	assert.equal(sterne('bewertung:note=1,7'), 4.5);
	assert.equal(sterne('bewertung:note=2,0'), 4);
	assert.equal(sterne('bewertung:note=2,3'), 3.5);
	assert.equal(sterne('bewertung:note=5,5'), 0.5);
	assert.equal(sterne('bewertung:punkte=87/100'), 4.5);
	assert.equal(sterne('bewertung:punkte=80'), 4);
	assert.equal(sterne('bewertung:punkte=9/10'), 4.5);
	assert.equal(sterne('bewertung:urteil=gut'), 4);
	assert.equal(sterne('bewertung:urteil=sehr-gut'), 5);
	assert.ok('fehler' in leseBewertung('bewertung:note=0'));
	assert.ok('fehler' in leseBewertung('bewertung:punkte=120/100'));
	assert.ok('fehler' in leseSiegel('siegel:testsieger'));
	assert.deepEqual(leseSiegel('siegel:preis-tipp'), { schluessel: 'preis-tipp', titel: 'Preis-Tipp' });
});

test('Siegel und Sterne werden zum Kasten mit Quelle', async () => {
	const html = await rendere('[Beste Wahl](siegel:beste-wahl) [AUTO BILD 03/2026](bewertung:note=1,4)');
	assert.match(html, /^<div class="bewertung" data-bewertung="">/);
	assert.match(html, /class="siegel" role="img" aria-label="Empfehlung der Redaktion Tester-Helden: Beste Wahl, Stand 12\/2026"/);
	assert.match(html, /<span class="siegel-titel">Beste Wahl<\/span>/);
	assert.match(html, /<span class="siegel-datum">12\/2026<\/span>/);
	assert.match(html, /aria-label="4,5 von 5 Sternen"/);
	assert.match(html, /class="sterne-voll" style="width:90%"/);
	assert.match(html, /Umgerechnet aus AUTO BILD 03\/2026: Note 1,4/);
	assert.doesNotMatch(html, /<a /, 'keine Links im Kasten');
	assert.doesNotMatch(html, /siegel:|bewertung:/);
});

test('nur Bewertung ohne Siegel, ohne Datum', async () => {
	const html = await rendere('[ÖKO-TEST 10/2025](bewertung:urteil=gut)', {});
	assert.doesNotMatch(html, /class="siegel"/);
	assert.match(html, /4 von 5 Sternen/);
	assert.match(html, /Urteil „gut“/);
});

test('andere Absätze bleiben unverändert', async () => {
	const html = await rendere('Text mit [Link](/blog/a/) und [Beste Wahl](siegel:beste-wahl).');
	assert.match(html, /^<p>/);
	assert.doesNotMatch(html, /class="bewertung"/);
});
