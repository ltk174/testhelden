// @ts-check
// Astro-Integration: liest site.config.json, affiliate/anbieter.json und affiliate/produkte.json des Blogs
// und hängt die Remark-Plugins für anbieter:-Links, vergleich:-Tabellen und produkt:-Links (Amazon) ein.
//
// Seit Astro 7 ist Sätteri der Standard-Prozessor für Markdown; Remark-Plugins laufen nur im
// unified-Prozessor aus @astrojs/markdown-remark. Die Integration setzt ihn deshalb selbst
// (bzw. ergänzt einen bereits konfigurierten unified-Prozessor).

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isUnifiedProcessor, unified } from '@astrojs/markdown-remark';
import { findeBetreiberDatei, ladeAnbieter, ladeProdukte, ladeSiteConfig } from './config.js';
import remarkAngebot from './angebot.js';
import remarkBewertung from './bewertung.js';
import remarkFaq from './faq.js';
import remarkBildnachweis, { NACHWEISE_PFAD, ladeBildnachweise } from './fotos.js';
import remarkPraxisNotiz from './praxis.js';
import remarkAnbieter from './remark-anbieter.js';
import remarkProduktLinks from './remark-produkt-links.js';

/** Deutsche Anführungszeichen für SmartyPants: „doppelt“ und ‚einfach‘. */
export const DEUTSCHE_ANFUEHRUNGSZEICHEN = {
	openingQuotes: { double: '„', single: '‚' },
	closingQuotes: { double: '“', single: '‘' },
};

/** Virtuelles Modul mit der geprüften Konfiguration (site.config.json + betreiber.json). */
export const CONFIG_MODUL = 'virtual:blog-config';
/** Virtuelles Modul mit den Bildnachweisen echter Fotos (src/content/blog/bilder/nachweise.json). */
export const NACHWEISE_MODUL = 'virtual:blog-bildnachweise';

/** @returns {import('astro').AstroIntegration} */
export default function affiliate() {
	return {
		name: '@blogs/affiliate',
		hooks: {
			'astro:config:setup': ({ config, updateConfig, addWatchFile }) => {
				const wurzel = fileURLToPath(config.root);
				const site = ladeSiteConfig(wurzel);
				const anbieter = ladeAnbieter(wurzel);
				const produkte = ladeProdukte(wurzel);
				const nachweise = ladeBildnachweise(wurzel);
				addWatchFile(path.join(wurzel, 'site.config.json'));
				addWatchFile(path.join(wurzel, NACHWEISE_PFAD));
				addWatchFile(path.join(wurzel, 'affiliate', 'anbieter.json'));
				addWatchFile(path.join(wurzel, 'affiliate', 'produkte.json'));
				const betreiberDatei = findeBetreiberDatei(wurzel);
				if (betreiberDatei) addWatchFile(betreiberDatei);

				const module = { [CONFIG_MODUL]: site, [NACHWEISE_MODUL]: nachweise };
				updateConfig({
					vite: {
						plugins: [
							{
								name: 'blogs-affiliate-config',
								resolveId: (id) => (Object.hasOwn(module, id) ? `\0${id}` : undefined),
								load: (id) =>
									id.startsWith('\0') && Object.hasOwn(module, id.slice(1))
										? `export default ${JSON.stringify(module[/** @type {keyof typeof module} */ (id.slice(1))])};`
										: undefined,
							},
						],
					},
				});

				// FAQ zuerst auslesen (strukturierte Daten), dann Angebotskästen markieren, Vergleichstabellen, anbieter:- und
				// produkt:-Links einsetzen.
				/** @type {any[]} */
				const plugins = [
					remarkFaq,
					remarkPraxisNotiz,
					[remarkBildnachweis, { nachweise }],
					[remarkBewertung, { name: site.name }],
					remarkAngebot,
					[remarkAnbieter, { anbieter }],
					[remarkProduktLinks, { produkte, tag: site.amazonTag }],
				];
				const vorhanden = config.markdown.processor;
				if (isUnifiedProcessor(vorhanden)) {
					vorhanden.options.remarkPlugins.push(...plugins);
				} else {
					updateConfig({
						markdown: {
							processor: unified({ remarkPlugins: plugins, smartypants: DEUTSCHE_ANFUEHRUNGSZEICHEN }),
						},
					});
				}
			},
		},
	};
}
