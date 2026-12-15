import { defineConfig } from 'vitest/config';

export default defineConfig( {
	test: {
		// Some @wordpress packages import JSON files the way bundlers allow but Node doesn't.
		// Letting Vite process them, instead of Node loading them directly, fixes that.
		server: { deps: { inline: [ /@wordpress\// ] } },
	},
} );
