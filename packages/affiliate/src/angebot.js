// @ts-check
// Angebotskasten: ein auffälliger Kasten mit Button für den wichtigsten Affiliate-Link eines Artikels.
//
// Format im Artikel (eigener Absatz, fetter Einstieg, direkt danach der Link):
//   **Angebote vergleichen:** [Pauschalreisen nach Kreta mit Flug und Hotel bei sonnenklar.TV](anbieter:sonnenklar-tv-kreta). Hinweis …
//
// Das Remark-Plugin macht daraus
//   <aside class="angebotskasten" data-angebot>
//     <span class="angebot-titel">Angebote vergleichen</span>
//     <a class="angebot-button" …>Pauschalreisen … bei sonnenklar.TV*</a>
//     <span class="angebot-hinweis">Hinweis …</span>
//   </aside>
// Es läuft vor remarkAnbieter bzw. remarkProduktLinks, die den Link wie jeden Affiliate-Link mit Tracking-Link,
// rel="sponsored nofollow noopener", data-affiliate und Sternchen versehen. Kein JavaScript, nur CSS des Blogs.

import { toString } from 'mdast-util-to-string';
import { visit } from 'unist-util-visit';
import { ANBIETER_PRAEFIX } from './remark-anbieter.js';
import { PRODUKT_PRAEFIX } from './remark-produkt-links.js';

/** @param {import('mdast').PhrasingContent} k */
const leer = (k) => k.type === 'text' && !k.value.trim();

/**
 * Ist dieser Absatz ein Angebotskasten? Fetter Einstieg (endet auf „:“ oder „?“), direkt danach ein anbieter:- oder
 * produkt:-Link.
 * @param {import('mdast').Nodes} knoten
 * @returns {knoten is import('mdast').Paragraph}
 */
export function istAngebotsAbsatz(knoten) {
	if (knoten.type !== 'paragraph') return false;
	const inhalt = knoten.children.filter((k) => !leer(k));
	const [titel, link] = inhalt;
	if (titel?.type !== 'strong' || !/[:?]$/.test(toString(titel).trim())) return false;
	return link?.type === 'link' && (link.url.startsWith(ANBIETER_PRAEFIX) || link.url.startsWith(PRODUKT_PRAEFIX));
}

/** Remark-Plugin: Angebotsabsätze als Kasten mit Button ausgeben. */
export default function remarkAngebot() {
	/** @param {import('mdast').Root} baum */
	return (baum) => {
		visit(baum, 'paragraph', (absatz) => {
			if (!istAngebotsAbsatz(absatz)) return;
			const inhalt = absatz.children.filter((k) => !leer(k));
			const titel = /** @type {import('mdast').Strong} */ (inhalt[0]);
			const link = /** @type {import('mdast').Link} */ (inhalt[1]);
			const rest = absatz.children.slice(absatz.children.indexOf(link) + 1);
			// Satzzeichen direkt hinter dem Link gehören nicht unter den Button.
			if (rest[0]?.type === 'text') {
				rest[0] = { ...rest[0], value: rest[0].value.replace(/^[.,;:]?\s*/, '') };
				if (!rest[0].value) rest.shift();
			}
			const titelText = toString(titel).trim().replace(/:$/, '');
			titel.children = [{ type: 'text', value: titelText }];
			titel.data = { ...titel.data, hName: 'span', hProperties: { className: ['angebot-titel'] } };
			link.data = {
				...link.data,
				hProperties: { ...(link.data?.hProperties ?? {}), className: ['angebot-button'] },
			};
			/** @type {import('mdast').PhrasingContent[]} */
			const kinder = [titel, link];
			if (rest.length) {
				kinder.push({
					type: 'emphasis',
					children: rest,
					data: { hName: 'span', hProperties: { className: ['angebot-hinweis'] } },
				});
			}
			absatz.children = kinder;
			absatz.data = {
				...absatz.data,
				hName: 'aside',
				hProperties: { ...(absatz.data?.hProperties ?? {}), className: ['angebotskasten'], dataAngebot: '', ariaLabel: titelText },
			};
		});
	};
}
