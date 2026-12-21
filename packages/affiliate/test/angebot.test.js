import assert from 'node:assert/strict';
import { test } from 'node:test';
import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import remarkAngebot from '../src/angebot.js';
import remarkAnbieter from '../src/remark-anbieter.js';

const ANBIETER = {
	kategorien: { reisen: { name: 'Reisen', merkmale: [] } },
	anbieter: {
		reise: { name: 'Reiseportal', netzwerk: 'awin', link: 'https://www.awin1.com/cread.php?awinmid=1&awinaffid=2', geprueft: '2026-12-01', quelle: 'https://example.org/', kategorien: ['reisen'] },
	},
};

/** @param {string} markdown */
async function rendere(markdown) {
	return String(
		await unified().use(remarkParse).use(remarkAngebot).use(remarkAnbieter, { anbieter: ANBIETER }).use(remarkRehype).use(rehypeStringify).process(markdown),
	);
}

test('Angebotsabsatz wird zum Kasten mit Button und behält die Affiliate-Kennzeichnung', async () => {
	const html = await rendere('**Angebote vergleichen:** [Pauschalreisen nach Kreta](anbieter:reise). Familienhotels sind gekennzeichnet.');
	assert.match(html, /^<aside class="angebotskasten" data-angebot="" aria-label="Angebote vergleichen">/);
	assert.match(html, /<span class="angebot-titel">Angebote vergleichen<\/span>/);
	assert.match(html, /<a href="https:\/\/www\.awin1\.com\/[^"]*" class="angebot-button" rel="sponsored nofollow noopener" target="_blank" data-affiliate="awin">Pauschalreisen nach Kreta\*<\/a>/);
	assert.match(html, /<span class="angebot-hinweis">Familienhotels sind gekennzeichnet\.<\/span><\/aside>/);
});

test('ohne Hinweistext nur Titel und Button; Frage als Titel erlaubt', async () => {
	const html = await rendere('**Fernreise geplant?** [Fernreisen vergleichen](anbieter:reise).');
	assert.match(html, /aria-label="Fernreise geplant\?"/);
	assert.doesNotMatch(html, /angebot-hinweis/);
});

test('normale Absätze mit Affiliate-Link oder Fettdruck bleiben Absätze', async () => {
	const html = await rendere(
		'Hotels vergleichen Sie bei [Reiseportal](anbieter:reise).\n\n**Route:** Kurze Routen eignen sich, etwa bei [Reiseportal](anbieter:reise).\n\n**Tipp** [Reiseportal](anbieter:reise)',
	);
	assert.doesNotMatch(html, /angebotskasten/);
	assert.equal((html.match(/<p>/g) ?? []).length, 3);
});
