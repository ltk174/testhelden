declare module 'virtual:blog-config' {
	const config: import('@blogs/affiliate/config').SiteConfig;
	export default config;
}

declare module 'virtual:blog-bildnachweise' {
	const nachweise: Record<
		string,
		{ autor: string; quelle: string; plattform: string; lizenz: string; lizenzUrl: string; abgerufen: string; titel?: string; bearbeitung?: string }
	>;
	export default nachweise;
}
