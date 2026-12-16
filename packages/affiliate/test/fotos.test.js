import assert from 'node:assert/strict';
import { test } from 'node:test';
import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import remarkBildnachweis, { fotoSchluessel, nachweisTeile, pruefeNachweis } from '../src/fotos.js';

const NACHWEIS = {
	autor: 'Max Muster',
	quelle: 'https://www.flickr.com/photos/123/456',
	plattform: 'Flickr',
	lizenz: 'CC BY 2.0',
	lizenzUrl: 'https://creativecommons.org/licenses/by/2.0/',
	abgerufen: '2026-12-15',
};

/** @param {string} markdown @param {Record<string, any>} nachweise */
async function rendere(markdown, nachweise) {
	return String(
		await unified().use(remarkParse).use(remarkBildnachweis, { nachweise }).use(remarkRehype).use(rehypeStringify).process(markdown),
	);
}

test('gültiger Bildnachweis', () => {
	assert.deepEqual(pruefeNachweis(NACHWEIS), []);
	assert.deepEqual(pruefeNachweis({ ...NACHWEIS, bearbeitung: 'Ausschnitt, Titel ergänzt' }, { titelbild: true }), []);
	assert.deepEqual(pruefeNachweis({ ...NACHWEIS, lizenz: 'Unsplash-Lizenz', lizenzUrl: 'https://unsplash.com/license' }), []);
});

test('Bildnachweis: unerlaubte Lizenzen und fehlende Angaben', () => {
	assert.match(pruefeNachweis({ ...NACHWEIS, lizenz: 'CC BY-NC 2.0' }).join(), /nicht erlaubt/);
	assert.match(pruefeNachweis({ ...NACHWEIS, lizenz: 'CC BY-ND 4.0' }).join(), /nicht erlaubt/);
	assert.match(pruefeNachweis({ ...NACHWEIS, autor: '' }).join(), /„autor“ fehlt/);
	assert.match(pruefeNachweis({ ...NACHWEIS, quelle: 'http://flickr.com/x' }).join(), /„quelle“/);
	assert.match(pruefeNachweis({ ...NACHWEIS, abgerufen: '15.12.2026' }).join(), /„abgerufen“/);
});

test('Titelbild: Bearbeitung Pflicht, keine Share-Alike-Lizenz', () => {
	assert.match(pruefeNachweis(NACHWEIS, { titelbild: true }).join(), /„bearbeitung“ fehlt/);
	const sa = { ...NACHWEIS, lizenz: 'CC BY-SA 4.0', lizenzUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', bearbeitung: 'Titel ergänzt' };
	assert.deepEqual(pruefeNachweis(sa), []);
	assert.match(pruefeNachweis(sa, { titelbild: true }).join(), /Share-Alike/);
});

test('fotoSchluessel', () => {
	assert.equal(fotoSchluessel('./bilder/pool.jpg'), 'pool.jpg');
	assert.equal(fotoSchluessel('bilder/pool.jpg'), 'pool.jpg');
	assert.equal(fotoSchluessel('https://example.com/bilder/pool.jpg'), undefined);
	assert.equal(fotoSchluessel('./bilder/unter/pool.jpg'), undefined);
});

test('nachweisTeile nennt Urheber, Plattform, Lizenz und Bearbeitung', () => {
	const text = nachweisTeile({ ...NACHWEIS, bearbeitung: 'Titel ergänzt' }).map((t) => t.text).join('');
	assert.equal(text, 'Foto: Max Muster / Flickr, CC BY 2.0, bearbeitet');
});

test('Foto allein im Absatz wird zur figure mit Bildnachweis', async () => {
	const html = await rendere('![Pool am Abend](./bilder/pool.jpg)', { 'pool.jpg': NACHWEIS });
	assert.match(html, /^<figure class="foto" data-foto="">/);
	assert.match(html, /<img src="\.\/bilder\/pool\.jpg" alt="Pool am Abend">/);
	assert.match(html, /<figcaption class="bildnachweis">Foto: Max Muster \/ <a href="https:\/\/www\.flickr\.com\/photos\/123\/456" rel="noopener nofollow">Flickr<\/a>, <a href="https:\/\/creativecommons\.org\/licenses\/by\/2\.0\/" rel="noopener nofollow">CC BY 2\.0<\/a><\/figcaption>/);
});

test('Grafiken ohne Nachweis und Fotos im Fließtext bleiben unverändert', async () => {
	const ohne = await rendere('![Schaubild](./bilder/schaubild.png)', { 'pool.jpg': NACHWEIS });
	assert.doesNotMatch(ohne, /figure/);
	const imText = await rendere('Text ![Pool](./bilder/pool.jpg) mehr Text', { 'pool.jpg': NACHWEIS });
	assert.doesNotMatch(imText, /figure/);
});
