// Ende-zu-Ende: baut eine Kopie von sites/vorlage mit drei Artikeln (Markdown und MDX)
// und prüft die gebaute Seite. Fängt Brüche bei Astro-Updates (z. B. Markdown-Prozessor).

import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { pruefeBlog } from '../src/check.js';
import { pngBild } from './hilfen.js';

const hier = path.dirname(fileURLToPath(import.meta.url));
const vorlage = path.resolve(hier, '../../../sites/vorlage');
// Innerhalb des Repositorys, damit astro und @blogs/affiliate aufgelöst werden.
const blog = path.join(hier, '.e2e-blog');

const FUELLTEXT = 'Ein Campingkocher sollte zur Gruppengröße passen, denn zwei Flammen sparen beim Kochen für vier Personen Zeit. '.repeat(70);

function artikel(titel, { affiliate = false, text = '', autor = 'erika-beispiel' } = {}) {
	return `---
title: "${titel}"
description: "Kriterien, Vergleich und Empfehlung für Familien beim Camping."
pubDate: 2026-11-01
updatedDate: 2026-11-20
category: "Kochen"
tags: ["Kocher"]
affiliate: ${affiliate}
keyword: "${titel.toLowerCase()}"
autor: "${autor}"
heroImage: "./bilder/${titel.toLowerCase()}.png"
heroAlt: "Testbild zum Thema ${titel}"
---

Die kurze Antwort: Für Familien reicht ein "zweiflammiger" Kocher. ${text}

## Worauf es ankommt

${FUELLTEXT}

![Schaubild zum Thema ${titel}](./bilder/schaubild.png)

## Häufige Fragen

### Wie viele Flammen braucht eine Familie?

Laut Hersteller reichen zwei Flammen für vier Personen.

### Welche Kartusche passt?

Schraubkartuschen nach EN 417.

### Darf man im Zelt kochen?

Nein, wegen Kohlenmonoxid.
`;
}

before(async () => {
	rmSync(blog, { recursive: true, force: true });
	cpSync(vorlage, blog, {
		recursive: true,
		filter: (q) => !/[/\\](node_modules|dist|\.astro)([/\\]|$)/.test(q) && !q.includes(`${path.sep}content${path.sep}blog${path.sep}`),
	});
	const config = JSON.parse(readFileSync(path.join(blog, 'site.config.json'), 'utf8'));
	writeFileSync(
		path.join(blog, 'site.config.json'),
		JSON.stringify({
			...config,
			domain: 'e2e-test.at',
			sprache: 'de-AT',
			amazonTag: 'e2etest-21',
			autoren: {
				'erika-beispiel': { name: 'Erika Beispiel', foto: 'erika.png', beschreibung: 'Campt seit 20 Jahren mit Familie.' },
				'max-muster': { name: 'Max Muster', foto: 'max.png', beschreibung: 'Kocht gern draußen.' },
			},
		}),
	);
	writeFileSync(
		path.join(blog, 'affiliate', 'anbieter.json'),
		JSON.stringify({
			kategorien: { kocher: { name: 'Campingkocher', merkmale: ['Flammen'] } },
			anbieter: {
				gaskocher: { name: 'Gaskocher', netzwerk: 'awin', link: 'https://www.awin1.com/cread.php?awinmid=1&awinaffid=2', geprueft: '2026-11-20', quelle: 'https://example.org/a/', kategorien: ['kocher'], preis: { ab: 9.9, einheit: 'Monat' }, merkmale: { Flammen: '2' } },
				zweitkocher: { name: 'Zweitkocher', netzwerk: 'financeads', link: 'https://www.financeads.net/tc.php?t=1', geprueft: '2026-11-25', quelle: 'https://example.org/b/', kategorien: ['kocher'] },
			},
		}),
	);
	writeFileSync(
		path.join(blog, 'affiliate', 'produkte.json'),
		JSON.stringify({ topf: { name: 'Campingtopf', asin: 'B0ABCDEF12', geprueft: '2026-11-20', keywordId: 'K-0001' } }),
	);
	// Querformat, damit sichtbar wird, dass das Foto quadratisch zugeschnitten wird.
	mkdirSync(path.join(blog, 'src', 'inhalte', 'autoren'), { recursive: true });
	writeFileSync(path.join(blog, 'src', 'inhalte', 'autoren', 'erika.png'), pngBild(600, 400, 30));
	writeFileSync(path.join(blog, 'src', 'inhalte', 'autoren', 'max.png'), pngBild(400, 400, 90));
	const ordner = path.join(blog, 'src', 'content', 'blog');
	mkdirSync(path.join(ordner, 'bilder'), { recursive: true });
	// Unterschiedliche Grautöne, sonst fasst Astro identische Bilder zu einer Datei zusammen.
	['kocher', 'kartusche', 'topf', 'schaubild'].forEach((name, i) => writeFileSync(path.join(ordner, 'bilder', `${name}.png`), pngBild(1200, 630, 60 + i * 60)));
	writeFileSync(
		path.join(ordner, 'kocher.md'),
		artikel('Kocher', {
			affiliate: true,
			text: 'Empfehlung: [Gaskocher](anbieter:gaskocher). Siehe [Kartusche](/blog/kartusche/) und [Topf](/blog/topf/).\n\n> **Aus der Praxis:** Wir haben den Kocher drei Sommer lang benutzt.\n\n[Vergleich](vergleich:kocher)',
		}),
	);
	writeFileSync(
		path.join(ordner, 'kartusche.mdx'),
		artikel('Kartusche', { affiliate: true, text: 'Passend: [Gaskocher](anbieter:gaskocher). Siehe [Kocher](/blog/kocher/) und [Topf](/blog/topf/).' }),
	);
	writeFileSync(
		path.join(ordner, 'topf.md'),
		artikel('Topf', { affiliate: true, autor: 'max-muster', text: 'Passend: [Campingtopf](produkt:topf). Siehe [Kocher](/blog/kocher/) und [Kartusche](/blog/kartusche/).' }),
	);

	process.env.ASTRO_TELEMETRY_DISABLED = '1';
	const { build } = await import('astro');
	await build({ root: blog, logLevel: 'error' });
});

after(() => rmSync(blog, { recursive: true, force: true }));

const lies = (rel) => readFileSync(path.join(blog, 'dist', rel), 'utf8');

test('Prüfskript: Quellen und gebaute Seite ohne Fehler', () => {
	const ergebnis = pruefeBlog(blog, { dist: true });
	assert.deepEqual(ergebnis.fehler, []);
	assert.equal(ergebnis.artikel, 3);
});

test('Affiliate-Link in Markdown und MDX', () => {
	for (const seite of ['blog/kocher/index.html', 'blog/kartusche/index.html']) {
		const html = lies(seite);
		assert.match(
			html,
			/<a href="https:\/\/www\.awin1\.com\/cread\.php\?awinmid=1(?:&amp;|&#x26;)awinaffid=2" rel="sponsored nofollow noopener" target="_blank" data-affiliate="awin">Gaskocher\*<\/a>/,
			seite,
		);
		assert.match(html, /data-affiliate-hinweis/, seite);
	}
});

test('Artikelseite: Sprache, Inhaltsverzeichnis, Zuletzt aktualisiert, deutsche Anführungszeichen', () => {
	const html = lies('blog/kocher/index.html');
	assert.match(html, /<html lang="de-AT"/);
	assert.match(html, /aria-label="Inhaltsverzeichnis"/);
	assert.match(html, /Zuletzt aktualisiert am <time datetime="2026-11-20">20\. November 2026<\/time>/);
	assert.match(html, /„zweiflammiger“/);
	assert.match(html, /"@type":"BlogPosting"/);
});

test('Strukturierte Daten: BlogPosting, BreadcrumbList und FAQPage in Markdown und MDX', () => {
	for (const seite of ['blog/kocher/index.html', 'blog/kartusche/index.html']) {
		const roh = lies(seite).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
		const graph = JSON.parse(roh)['@graph'];
		assert.deepEqual(
			graph.map((k) => k['@type']),
			['Organization', 'Person', 'BlogPosting', 'BreadcrumbList', 'FAQPage'],
			seite,
		);
		const faq = graph.find((k) => k['@type'] === 'FAQPage');
		assert.equal(faq.mainEntity.length, 3, seite);
		assert.equal(faq.mainEntity[0].name, 'Wie viele Flammen braucht eine Familie?');
		assert.equal(faq.mainEntity[0].acceptedAnswer.text, 'Laut Hersteller reichen zwei Flammen für vier Personen.');
	}
	assert.match(lies('index.html'), /"@type":"WebSite"/);
	const graph = JSON.parse(lies('blog/kocher/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
	const artikel = graph.find((k) => k['@type'] === 'BlogPosting');
	assert.match(artikel.image, /^https:\/\/e2e-test\.at\/_astro\/kocher\..*\.png$/);
	const person = graph.find((k) => k['@type'] === 'Person');
	assert.equal(person.name, 'Erika Beispiel');
	assert.match(person.image, /^https:\/\/e2e-test\.at\/_astro\/erika\./);
	assert.deepEqual(artikel.author, { '@id': 'https://e2e-test.at/autoren/erika-beispiel/#person' });
	const topf = JSON.parse(lies('blog/topf/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
	assert.equal(topf.find((k) => k['@type'] === 'Person').name, 'Max Muster');
});

test('Autor: Byline, Autorenkasten und Profilseite je Person', () => {
	const html = lies('blog/kocher/index.html');
	assert.match(html, /Von <a href="\/autoren\/erika-beispiel\/" rel="author"[^>]*>Erika Beispiel<\/a>/);
	assert.match(lies('blog/topf/index.html'), /Von <a href="\/autoren\/max-muster\/" rel="author"[^>]*>Max Muster<\/a>/);
	const kasten = html.match(/<aside[^>]*data-autor[^>]*>[\s\S]*?<\/aside>/)[0];
	assert.match(kasten, /Campt seit 20 Jahren mit Familie\./);
	const foto = kasten.match(/<img[^>]*>/)[0];
	assert.match(foto, /alt="Porträtfoto von Erika Beispiel"/);
	assert.match(foto, /src="\/_astro\/erika\./);
	assert.match(foto, /width="128"/);
	assert.match(foto, /height="128"/);
	const ueberUns = lies('ueber-uns/index.html');
	assert.match(ueberUns, /Erika Beispiel[\s\S]*Max Muster/);
	const profil = lies('autoren/erika-beispiel/index.html');
	assert.match(profil, /"@type":"ProfilePage"/);
	assert.match(profil, /Kocher/);
	assert.doesNotMatch(profil, /href="\/blog\/topf\/"/);
	assert.match(lies('autoren/max-muster/index.html'), /href="\/blog\/topf\/"/);
});

test('Titelbild im Artikel, og:image und Vorschaubild in der Liste', () => {
	const html = lies('blog/kocher/index.html');
	assert.match(html, /<img[^>]*alt="Testbild zum Thema Kocher"[^>]*class="titelbild"/);
	const titelbild = html.match(/<img[^>]*class="titelbild"[^>]*>/)[0];
	assert.match(titelbild, /width="1200"/);
	assert.match(titelbild, /height="630"/);
	assert.match(titelbild, /src="\/_astro\/kocher\./);
	assert.match(html, /<meta property="og:image" content="https:\/\/e2e-test\.at\/_astro\/kocher\./);
	assert.match(lies('index.html'), /<img[^>]*class="vorschau/);
});

test('Praxis-Notiz als gekennzeichneter Kasten', () => {
	assert.match(
		lies('blog/kocher/index.html'),
		/<aside class="praxis-notiz" data-praxis-notiz="" aria-label="Aus der Praxis">\s*<p><strong>Aus der Praxis:<\/strong> Wir haben den Kocher drei Sommer lang benutzt\.<\/p>\s*<\/aside>/,
	);
	assert.doesNotMatch(lies('blog/topf/index.html'), /data-praxis-notiz/);
});

test('Amazon-Link mit Tracking-ID und Werbehinweis', () => {
	const html = lies('blog/topf/index.html');
	assert.match(html, /<a href="https:\/\/www\.amazon\.de\/dp\/B0ABCDEF12\?tag=e2etest-21" rel="sponsored nofollow noopener" target="_blank" data-affiliate="amazon">Campingtopf\*<\/a>/);
	assert.match(html, /data-affiliate-hinweis/);
});

test('Kategorie, Tag, Sitemap, RSS, Pflichtseiten', () => {
	for (const datei of [
		'kategorie/kochen/index.html',
		'tag/kocher/index.html',
		'sitemap-index.xml',
		'rss.xml',
		'impressum/index.html',
		'datenschutz/index.html',
		'ueber-uns/index.html',
		'transparenz/index.html',
		'favicon.svg',
		'robots.txt',
		'logo.png',
	]) {
		assert.ok(existsSync(path.join(blog, 'dist', datei)), datei);
	}
	assert.match(lies('rss.xml'), /<language>de-AT<\/language>/);
	assert.equal(lies('robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://e2e-test.at/sitemap-index.xml\n');
	// Logo: eingebettet in der Kopfzeile, Bildmarke als Favicon, Organization-Logo als PNG
	assert.match(lies('index.html'), /<a[^>]*data-logo[^>]*>\s*<svg aria-hidden="true"/);
	assert.doesNotMatch(lies('favicon.svg'), /<text/);
	assert.equal(readFileSync(path.join(blog, 'dist', 'logo.png')).subarray(1, 4).toString(), 'PNG');
	assert.match(lies('blog/kocher/index.html'), /"logo":\{"@type":"ImageObject","url":"https:\/\/e2e-test\.at\/logo\.png"/);
	assert.match(lies('sitemap-0.xml'), /https:\/\/e2e-test\.at\/blog\/kocher\//);
	assert.doesNotMatch(lies('sitemap-0.xml'), /\/tag\//);
});

test('Vergleichstabelle aus anbieter.json mit Stand-Datum, Footer-Hinweise, Transparenz und Datenschutz', () => {
	const html = lies('blog/kocher/index.html');
	assert.match(html, /<table data-vergleich="kocher">/);
	assert.match(html, /data-affiliate="awin">Gaskocher\*<\/a><\/td>\s*<td data-label="Preis">ab 9,90 € \/ Monat<\/td>/);
	assert.match(html, /data-affiliate="financeads">Zweitkocher\*<\/a><\/td>\s*<td data-label="Preis">laut Anbieter<\/td>/);
	assert.match(html, /<p class="vergleich-stand">Angaben laut Anbieter, Stand 20\.11\.2026\./);
	assert.match(lies('index.html'), /Mit \* gekennzeichnete Links sind Affiliate-Links/);
	for (const seite of ['index.html', 'transparenz/index.html', 'blog/kocher/index.html']) {
		assert.match(lies(seite), /Als Amazon-Partner verdienen wir an qualifizierten Verkäufen\./, seite);
	}
	assert.match(lies('datenschutz/index.html'), /Amazon Europe Core S\.à r\.l\./);
	assert.match(lies('datenschutz/index.html'), /Awin AG, Berlin[\s\S]*financeAds GmbH &amp; Co\. KG, Nürnberg/);
});
