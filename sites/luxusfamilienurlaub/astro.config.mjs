// @ts-check
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { affiliate, ladeSiteConfig } from '@blogs/affiliate';
import { defineConfig } from 'astro/config';

// Name, Domain, Sprache und Farben stehen in site.config.json, Anbieter in affiliate/anbieter.json.
const site = ladeSiteConfig(path.dirname(fileURLToPath(import.meta.url)));

// https://astro.build/config
export default defineConfig({
	site: `https://${site.domain}`,
	// affiliate() vor mdx(), damit anbieter:-Links und vergleich:-Tabellen auch in MDX greifen.
	// Seiten mit noindex (Tags, Impressum, Datenschutz) gehören nicht in die Sitemap.
	integrations: [affiliate(), mdx(), sitemap({ filter: (seite) => !/\/(tag|impressum|datenschutz)\//.test(seite) })],
});
