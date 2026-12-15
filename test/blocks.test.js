// @vitest-environment jsdom
/**
 * Runs WordPress's own block validator over sample content, using the built scripts from
 * build/ (what the plugin ships), so a change to a save() function that would break posts
 * already written shows up here as "invalid".
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import * as React from 'react';
import * as ReactJSXRuntime from 'react/jsx-runtime';
import * as blocks from '@wordpress/blocks';
import * as blockEditor from '@wordpress/block-editor';
import * as components from '@wordpress/components';
import * as date from '@wordpress/date';
import * as element from '@wordpress/element';
import * as i18n from '@wordpress/i18n';

const NAMES = [
	'opening-hours',
	'consent-map',
	'whatsapp-button',
	'price-list',
	'price-item',
];

const flatten = ( list ) =>
	list.flatMap( ( block ) => [ block, ...flatten( block.innerBlocks ) ] );

beforeAll( async () => {
	// What WordPress puts on the page before the block scripts run.
	Object.assign( window, { React, ReactJSXRuntime } );
	window.wp = { blocks, blockEditor, components, date, element, i18n };

	// WordPress hands the block.json data to the editor from PHP; do the same here.
	blocks.unstable__bootstrapServerSideBlockDefinitions(
		Object.fromEntries(
			NAMES.map( ( name ) => {
				const json = JSON.parse(
					readFileSync( `build/${ name }/block.json`, 'utf8' )
				);
				return [ json.name, json ];
			} )
		)
	);

	for ( const name of NAMES ) {
		await import( `../build/${ name }/index.js` );
	}
} );

describe( 'blocks', () => {
	it( 'registers all five', () => {
		expect(
			NAMES.every( ( name ) =>
				blocks.getBlockType( `kareldigital/${ name }` )
			)
		).toBe( true );
	} );

	it( 'parses the sample content without invalid blocks', () => {
		const parsed = flatten(
			blocks.parse(
				readFileSync( 'test/fixtures/sample-content.html', 'utf8' )
			)
		);
		expect( parsed.map( ( b ) => b.name ) ).toContain(
			'kareldigital/price-item'
		);
		for ( const block of parsed ) {
			expect(
				block.isValid,
				`${ block.name }: ${ JSON.stringify( block.validationIssues ) }`
			).toBe( true );
		}
	} );

	it( 'saves a new price list that parses back the same', () => {
		const list = blocks.createBlock( 'kareldigital/price-list', {}, [
			blocks.createBlock( 'kareldigital/price-item', {
				name: 'Haircut',
				price: '18 €',
			} ),
			blocks.createBlock( 'kareldigital/price-item', {
				name: 'Colour',
				price: 'from 40 €',
				description: 'Depends on <em>length</em>.',
			} ),
		] );
		const html = blocks.serialize( [ list ] );
		const [ again ] = blocks.parse( html );

		expect( again.isValid ).toBe( true );
		expect( again.innerBlocks ).toHaveLength( 2 );
		expect( String( again.innerBlocks[ 1 ].attributes.description ) ).toBe(
			'Depends on <em>length</em>.'
		);
		// An empty description leaves no empty paragraph behind.
		expect( html.match( /__description/g ) ).toHaveLength( 1 );
	} );

	it( 'saves nothing for an empty price item', () => {
		const html = blocks.serialize( [
			blocks.createBlock( 'kareldigital/price-list', {}, [
				blocks.createBlock( 'kareldigital/price-item' ),
			] ),
		] );
		expect( html ).not.toMatch( /<li/ );
		expect( blocks.parse( html )[ 0 ].innerBlocks[ 0 ].isValid ).toBe( true );
	} );

	it( 'saves the dynamic blocks as comments only', () => {
		const html = blocks.serialize( [
			blocks.createBlock( 'kareldigital/opening-hours' ),
			blocks.createBlock( 'kareldigital/consent-map', { address: 'x' } ),
			blocks.createBlock( 'kareldigital/whatsapp-button', {
				phone: '34600000000',
			} ),
		] );
		expect( html ).not.toMatch( /<(div|a|table)/ );
	} );
} );
