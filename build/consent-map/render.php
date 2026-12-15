<?php
/**
 * Map that loads on click. The page itself contains no iframe and no request to the map
 * service: the address of the map is kept in a data attribute, and view.js adds the iframe
 * when the visitor presses "Show map". Without JavaScript the button is a plain link to the map.
 * The URLs are built like the editor's (urls.js).
 *
 * @package LocalBusinessBlocks
 *
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$lbb_base    = 'wp-block-kareldigital-consent-map';
$lbb_address = trim( (string) ( $attributes['address'] ?? '' ) );
$lbb_place   = preg_replace( '/\s*\R\s*/', ', ', $lbb_address ); // One line, for searches and titles.
$lbb_lat     = $attributes['latitude'] ?? null;
$lbb_lng     = $attributes['longitude'] ?? null;
$lbb_coords  = is_numeric( $lbb_lat ) && is_numeric( $lbb_lng ) && abs( $lbb_lat ) <= 90 && abs( $lbb_lng ) <= 180;
$lbb_zoom    = min( 19, max( 3, (int) ( $attributes['zoom'] ?? 16 ) ) );
$lbb_height  = min( 800, max( 200, (int) ( $attributes['height'] ?? 360 ) ) );
$lbb_osm     = 'osm' === ( $attributes['provider'] ?? 'google' );

$lbb_embed      = null;
$lbb_open       = null;
$lbb_directions = null;

if ( $lbb_osm && $lbb_coords ) {
	$lbb_lat = (float) $lbb_lat;
	$lbb_lng = (float) $lbb_lng;

	// OpenStreetMap's embed takes a box, not a zoom: the area a map ~800 px wide shows.
	$lbb_per_px     = 360 / ( 256 * pow( 2, $lbb_zoom ) );
	$lbb_half_w     = 400 * $lbb_per_px;
	$lbb_half_h     = ( $lbb_height / 2 ) * $lbb_per_px * cos( deg2rad( $lbb_lat ) );
	$lbb_box        = array_map(
		function ( $n ) {
			return number_format( $n, 6, '.', '' );
		},
		array( $lbb_lng - $lbb_half_w, $lbb_lat - $lbb_half_h, $lbb_lng + $lbb_half_w, $lbb_lat + $lbb_half_h )
	);
	$lbb_embed      = 'https://www.openstreetmap.org/export/embed.html?bbox=' . implode( ',', $lbb_box ) . "&layer=mapnik&marker=$lbb_lat,$lbb_lng";
	$lbb_open       = "https://www.openstreetmap.org/?mlat=$lbb_lat&mlon=$lbb_lng#map=$lbb_zoom/$lbb_lat/$lbb_lng";
	$lbb_directions = "https://www.openstreetmap.org/directions?to=$lbb_lat%2C$lbb_lng";
} elseif ( $lbb_osm && '' !== $lbb_address ) {
	// No coordinates yet: no map, only a search link.
	$lbb_open = 'https://www.openstreetmap.org/search?query=' . rawurlencode( $lbb_place );
} elseif ( ! $lbb_osm ) {
	$lbb_query = '' !== $lbb_place ? $lbb_place : ( $lbb_coords ? "$lbb_lat,$lbb_lng" : '' );
	if ( '' !== $lbb_query ) {
		$lbb_q          = rawurlencode( $lbb_query );
		$lbb_embed      = "https://www.google.com/maps?q=$lbb_q&z=$lbb_zoom&output=embed";
		$lbb_open       = "https://www.google.com/maps/search/?api=1&query=$lbb_q";
		$lbb_directions = "https://www.google.com/maps/dir/?api=1&destination=$lbb_q";
	}
}

if ( ! $lbb_open ) {
	return; // Nothing to show until there is an address.
}

$lbb_wrapper = array( 'style' => "--lbb-map-height:{$lbb_height}px" );
if ( $lbb_embed ) {
	$lbb_wrapper['data-lbb-map'] = $lbb_embed;
	$lbb_wrapper['data-lbb-map-title'] = '' !== $lbb_address
		/* translators: %s: the address shown on the map. */
		? sprintf( __( 'Map: %s', 'local-business-blocks' ), $lbb_place )
		: __( 'Map', 'local-business-blocks' );
}
?>
<div <?php echo get_block_wrapper_attributes( $lbb_wrapper ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by WordPress. ?>>
	<?php if ( $lbb_embed ) : ?>
		<div class="<?php echo esc_attr( $lbb_base ); ?>__placeholder">
			<svg class="<?php echo esc_attr( $lbb_base ); ?>__pin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>
			<a class="<?php echo esc_attr( $lbb_base ); ?>__load wp-element-button" href="<?php echo esc_url( $lbb_open ); ?>"><?php esc_html_e( 'Show map', 'local-business-blocks' ); ?></a>
			<p class="<?php echo esc_attr( $lbb_base ); ?>__note">
				<?php
				echo esc_html(
					$lbb_osm
						? __( 'The map loads from OpenStreetMap only when you press the button.', 'local-business-blocks' )
						: __( 'The map loads from Google Maps only when you press the button. Google may then set cookies.', 'local-business-blocks' )
				);
				?>
			</p>
		</div>
	<?php endif; ?>
	<p class="<?php echo esc_attr( $lbb_base ); ?>__footer">
		<?php if ( '' !== $lbb_address ) : ?>
			<span class="<?php echo esc_attr( $lbb_base ); ?>__address"><?php echo esc_html( $lbb_address ); ?></span>
		<?php endif; ?>
		<?php if ( $lbb_directions ) : ?>
			<a class="<?php echo esc_attr( $lbb_base ); ?>__directions" href="<?php echo esc_url( $lbb_directions ); ?>"><?php esc_html_e( 'Get directions', 'local-business-blocks' ); ?></a>
		<?php elseif ( ! $lbb_embed ) : ?>
			<a class="<?php echo esc_attr( $lbb_base ); ?>__directions" href="<?php echo esc_url( $lbb_open ); ?>"><?php esc_html_e( 'See on the map', 'local-business-blocks' ); ?></a>
		<?php endif; ?>
	</p>
</div>
