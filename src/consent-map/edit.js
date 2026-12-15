import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	Button,
	Notice,
	PanelBody,
	RangeControl,
	SelectControl,
	TextareaControl,
	TextControl,
	Placeholder,
} from '@wordpress/components';
import { useState } from '@wordpress/element';

import { hasCoordinates, mapUrls, oneLine } from './urls';

const BASE = 'wp-block-kareldigital-consent-map';

/**
 * Looks up the address on OpenStreetMap's Nominatim. Only runs when the editor presses the
 * button, never for visitors (Nominatim allows light use like this, one search at a time).
 *
 * @param {string} address The address.
 * @return {Promise<?{latitude: number, longitude: number}>} Null if nothing was found.
 */
async function findCoordinates( address ) {
	const response = await fetch(
		`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${ encodeURIComponent(
			address
		) }`
	);
	if ( ! response.ok ) {
		throw new Error( response.statusText );
	}
	const [ place ] = await response.json();
	return place
		? { latitude: Number( place.lat ), longitude: Number( place.lon ) }
		: null;
}

export default function Edit( { attributes, setAttributes } ) {
	const { address, provider, latitude, longitude, zoom, height } = attributes;
	const [ preview, setPreview ] = useState( false );
	const [ searching, setSearching ] = useState( false );
	const [ searchError, setSearchError ] = useState( '' );
	const urls = mapUrls( attributes );
	const blockProps = useBlockProps( {
		style: { '--lbb-map-height': `${ height }px` },
	} );

	const search = async () => {
		setSearching( true );
		setSearchError( '' );
		try {
			const found = await findCoordinates( oneLine( address ) );
			if ( found ) {
				setAttributes( found );
			} else {
				setSearchError(
					__(
						'That address wasn’t found. Try it without the floor or door, or type the coordinates.',
						'local-business-blocks'
					)
				);
			}
		} catch {
			setSearchError(
				__(
					'The search didn’t work. Try again in a moment, or type the coordinates.',
					'local-business-blocks'
				)
			);
		}
		setSearching( false );
	};

	const setNumber = ( key ) => ( value ) =>
		setAttributes( {
			[ key ]: value === '' ? undefined : Number( value ),
		} );

	const sidebar = (
		<InspectorControls>
			<PanelBody title={ __( 'Place', 'local-business-blocks' ) }>
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __( 'Address', 'local-business-blocks' ) }
					help={ __(
						'Shown under the map. Line breaks are kept.',
						'local-business-blocks'
					) }
					rows={ 3 }
					value={ address }
					onChange={ ( value ) =>
						setAttributes( { address: value } )
					}
				/>
				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Map service', 'local-business-blocks' ) }
					value={ provider }
					options={ [
						{ label: 'Google Maps', value: 'google' },
						{ label: 'OpenStreetMap', value: 'osm' },
					] }
					help={
						provider === 'osm'
							? __(
									'OpenStreetMap needs the coordinates: find them from the address, or copy them from any map.',
									'local-business-blocks'
								)
							: __(
									'Google Maps finds the place from the address. It may set cookies once the visitor loads the map.',
									'local-business-blocks'
								)
					}
				/>
				{ provider === 'osm' && (
					<>
						<div className="lbb-map-editor__coords">
							<TextControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								type="number"
								step="any"
								label={ __(
									'Latitude',
									'local-business-blocks'
								) }
								value={ latitude ?? '' }
								onChange={ setNumber( 'latitude' ) }
							/>
							<TextControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								type="number"
								step="any"
								label={ __(
									'Longitude',
									'local-business-blocks'
								) }
								value={ longitude ?? '' }
								onChange={ setNumber( 'longitude' ) }
							/>
						</div>
						<Button
							variant="secondary"
							isBusy={ searching }
							disabled={ searching || ! address.trim() }
							onClick={ search }
						>
							{ __(
								'Find from the address',
								'local-business-blocks'
							) }
						</Button>
						{ searchError && (
							<Notice status="warning" isDismissible={ false }>
								{ searchError }
							</Notice>
						) }
					</>
				) }
			</PanelBody>
			<PanelBody title={ __( 'Size', 'local-business-blocks' ) }>
				<RangeControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Zoom', 'local-business-blocks' ) }
					value={ zoom }
					min={ 3 }
					max={ 19 }
					onChange={ ( value ) => setAttributes( { zoom: value } ) }
				/>
				<RangeControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Height (px)', 'local-business-blocks' ) }
					value={ height }
					min={ 200 }
					max={ 800 }
					step={ 10 }
					onChange={ ( value ) => setAttributes( { height: value } ) }
				/>
			</PanelBody>
		</InspectorControls>
	);

	if ( ! urls ) {
		return (
			<>
				{ sidebar }
				<div { ...blockProps }>
					<Placeholder
						icon="location-alt"
						label={ __(
							'Map (loads on click)',
							'local-business-blocks'
						) }
						instructions={ __(
							'Write the address in the sidebar.',
							'local-business-blocks'
						) }
					/>
				</div>
			</>
		);
	}

	return (
		<>
			{ sidebar }
			<div { ...blockProps }>
				{ urls.embed && preview && (
					<iframe
						className={ `${ BASE }__frame` }
						src={ urls.embed }
						title={ sprintf(
							/* translators: %s: the address shown on the map. */
							__( 'Map: %s', 'local-business-blocks' ),
							oneLine( address )
						) }
					/>
				) }
				{ urls.embed && ! preview && (
					<div className={ `${ BASE }__placeholder` }>
						<svg
							className={ `${ BASE }__pin` }
							viewBox="0 0 24 24"
							aria-hidden="true"
							focusable="false"
						>
							<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
						</svg>
						{ /* In the editor the button really loads the map, to check the place. */ }
						<button
							type="button"
							className={ `${ BASE }__load wp-element-button` }
							onClick={ () => setPreview( true ) }
						>
							{ __( 'Show map', 'local-business-blocks' ) }
						</button>
						<p className={ `${ BASE }__note` }>
							{ provider === 'osm'
								? __(
										'The map loads from OpenStreetMap only when you press the button.',
										'local-business-blocks'
									)
								: __(
										'The map loads from Google Maps only when you press the button. Google may then set cookies.',
										'local-business-blocks'
									) }
						</p>
					</div>
				) }
				{ provider === 'osm' && ! hasCoordinates( attributes ) && (
					<Notice status="info" isDismissible={ false }>
						{ __(
							'No map yet: add the coordinates in the sidebar. Until then visitors get a link to search the address.',
							'local-business-blocks'
						) }
					</Notice>
				) }
				<p className={ `${ BASE }__footer` }>
					{ address.trim() && (
						<span className={ `${ BASE }__address` }>
							{ address }
						</span>
					) }
					<span className={ `${ BASE }__directions` }>
						{ urls.directions
							? __( 'Get directions', 'local-business-blocks' )
							: __( 'See on the map', 'local-business-blocks' ) }
					</span>
				</p>
			</div>
		</>
	);
}
