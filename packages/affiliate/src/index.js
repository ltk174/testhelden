// @ts-check
export {
	AFFILIATE_FUSSZEILE,
	AMAZON_PFLICHTSATZ,
	amazonLink,
	ERGAENZEN,
	alterInTagen,
	datumText,
	kontrast,
	ladeAnbieter,
	ladeProdukte,
	ladeSiteConfig,
	preisText,
	pruefeAnbieter,
	pruefeProdukte,
	pruefeSiteConfig,
	slugify,
} from './config.js';
export { default as affiliate } from './integration.js';
export {
	FOTO_LIZENZEN,
	NACHWEIS_REL,
	NACHWEISE_PFAD,
	fotoLizenz,
	fotoSchluessel,
	ladeBildnachweise,
	nachweisTeile,
	pruefeNachweis,
	default as remarkBildnachweis,
} from './fotos.js';
export {
	AFFILIATE_REL,
	ANBIETER_PRAEFIX,
	VERGLEICH_PRAEFIX,
	default as remarkAnbieter,
	vergleichsAnbieter,
	vergleichsTabelle,
} from './remark-anbieter.js';
export { PRODUKT_PRAEFIX, default as remarkProduktLinks } from './remark-produkt-links.js';
export { istAngebotsAbsatz, default as remarkAngebot } from './angebot.js';
export { pruefeBlog } from './check.js';
export { TITELBILD_BREITE, TITELBILD_HOEHE, bildGroesse, pruefeTitelbildMasse } from './bild.js';
export { FAQ_MAX, FAQ_MIN, findeFaq, default as remarkFaq } from './faq.js';
export { alsJsonLd, artikelSchema, webseiteSchema } from './schema.js';
export { PRAXIS_LABEL, istPraxisNotiz, praxisText, default as remarkPraxisNotiz } from './praxis.js';
export {
	BEWERTUNG_PRAEFIX,
	SIEGEL,
	SIEGEL_PRAEFIX,
	URTEILE,
	bewertungsKasten,
	istBewertungsAbsatz,
	leseBewertung,
	leseSiegel,
	default as remarkBewertung,
} from './bewertung.js';
