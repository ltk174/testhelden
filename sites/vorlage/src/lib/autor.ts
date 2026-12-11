import type { Autor } from '@blogs/affiliate/config';
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { site, siteUrl } from '../site';

const fotos = import.meta.glob<{ default: ImageMetadata }>('../inhalte/autoren/*.{jpg,jpeg,png,webp}', { eager: true });

export type AutorMitBild = Autor & { schluessel: string; bild?: ImageMetadata };

/** Alle Autorinnen und Autoren aus site.config.json ("autoren") mit Foto aus src/inhalte/autoren/. */
export const autoren: AutorMitBild[] = Object.entries(site.autoren ?? {}).map(([schluessel, a]) => ({
	...a,
	schluessel,
	bild: fotos[`../inhalte/autoren/${a.foto}`]?.default,
}));

/** Person zu einem Schlüssel aus dem Frontmatter (autor: '…'). */
export const autorVon = (schluessel: string | undefined) => autoren.find((a) => a.schluessel === schluessel);

/** Profilseite einer Person. */
export const autorPfad = (schluessel: string) => `/autoren/${schluessel}/`;

/** Absolute URL des Fotos (quadratisch, 400 px) für die strukturierten Daten. */
export async function autorBildUrl(autor: AutorMitBild | undefined): Promise<string | undefined> {
	if (!autor?.bild) return undefined;
	const bild = await getImage({ src: autor.bild, width: 400, height: 400, fit: 'cover' });
	return new URL(bild.src, siteUrl).href;
}
