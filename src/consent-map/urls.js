/**
 * Map URLs for the editor preview. render.php builds the same ones for the front end.
 */

// A multi-line address on one line, for searches and titles.
export const oneLine = ( address ) =>
	address.trim().replace( /\s*\n\s*/g, ', ' );

export const hasCoordinates = ( { latitude: lat, longitude: lng } ) =>
	Number.isFinite( lat ) &&
	Number.isFinite( lng ) &&
	Math.abs( lat ) <= 90 &&
	Math.abs( lng ) <= 180;

/**
 * The area around the point for OpenStreetMap's embed, which takes a box rather than a zoom.
 * Worked out for a map about 800 px wide: 256 px tiles, 360° across at zoom 0.
 *
 * @param {Object} attributes           Block attributes.
 * @param {number} attributes.latitude  Latitude of the place.
 * @param {number} attributes.longitude Longitude of the place.
 * @param {number} attributes.zoom      Zoom level, 3 to 19.
 * @param {number} attributes.height    Height of the map in pixels.
 * @return {string} minLon,minLat,maxLon,maxLat
 */
function boundingBox( { latitude: lat, longitude: lng, zoom, height } ) {
	const degreesPerPixel = 360 / ( 256 * 2 ** zoom );
	const halfWidth = 400 * degreesPerPixel;
	const halfHeight =
		( height / 2 ) * degreesPerPixel * Math.cos( ( lat * Math.PI ) / 180 );
	return [
		lng - halfWidth,
		lat - halfHeight,
		lng + halfWidth,
		lat + halfHeight,
	]
		.map( ( n ) => n.toFixed( 6 ) )
		.join( ',' );
}

/**
 * @param {Object} attributes Block attributes.
 * @return {?{embed: ?string, open: string, directions: string}} Null when there is nothing to show.
 */
export function mapUrls( attributes ) {
	const {
		address,
		provider,
		latitude: lat,
		longitude: lng,
		zoom,
	} = attributes;
	const coords = hasCoordinates( attributes );
	const place = oneLine( address );

	if ( provider === 'osm' ) {
		if ( ! coords ) {
			return place
				? {
						embed: null,
						open: `https://www.openstreetmap.org/search?query=${ encodeURIComponent( place ) }`,
						directions: null,
					}
				: null;
		}
		return {
			embed: `https://www.openstreetmap.org/export/embed.html?bbox=${ boundingBox(
				attributes
			) }&layer=mapnik&marker=${ lat },${ lng }`,
			open: `https://www.openstreetmap.org/?mlat=${ lat }&mlon=${ lng }#map=${ zoom }/${ lat }/${ lng }`,
			directions: `https://www.openstreetmap.org/directions?to=${ lat }%2C${ lng }`,
		};
	}

	const query = place || ( coords ? `${ lat },${ lng }` : '' );
	if ( ! query ) {
		return null;
	}
	const q = encodeURIComponent( query );
	return {
		embed: `https://www.google.com/maps?q=${ q }&z=${ zoom }&output=embed`,
		open: `https://www.google.com/maps/search/?api=1&query=${ q }`,
		directions: `https://www.google.com/maps/dir/?api=1&destination=${ q }`,
	};
}
