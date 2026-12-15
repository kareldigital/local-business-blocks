<?php
/**
 * Opening hours: the table is rendered here. view.js then marks today and writes the
 * "open now" line in the visitor's browser, because a cached page would otherwise keep
 * showing the status from when it was cached.
 *
 * @package LocalBusinessBlocks
 *
 * @var array $attributes Block attributes. `days` is Monday first: days[0] is Monday.
 */

defined( 'ABSPATH' ) || exit;

global $wp_locale;

$lbb_base = 'wp-block-kareldigital-opening-hours';

// Keep only well-formed ranges, sorted by opening time.
$lbb_days = array();
for ( $lbb_i = 0; $lbb_i < 7; $lbb_i++ ) {
	$lbb_ranges = array();
	foreach ( (array) ( $attributes['days'][ $lbb_i ] ?? array() ) as $lbb_range ) {
		$lbb_open  = $lbb_range['open'] ?? '';
		$lbb_close = $lbb_range['close'] ?? '';
		if ( preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', $lbb_open ) && preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', $lbb_close ) ) {
			$lbb_ranges[] = array(
				'open'  => $lbb_open,
				'close' => $lbb_close,
			);
		}
	}
	usort(
		$lbb_ranges,
		function ( $a, $b ) {
			return strcmp( $a['open'], $b['open'] );
		}
	);
	$lbb_days[] = $lbb_ranges;
}

// Times in the site's own format (Settings → General): 09:00 in Spain, 9:00 am elsewhere.
$lbb_time_format = get_option( 'time_format' );
$lbb_times       = array();
foreach ( $lbb_days as $lbb_ranges ) {
	foreach ( $lbb_ranges as $lbb_range ) {
		foreach ( $lbb_range as $lbb_time ) {
			$lbb_times[ $lbb_time ] = wp_date( $lbb_time_format, strtotime( "2000-01-01 $lbb_time:00 UTC" ), new DateTimeZone( 'UTC' ) );
		}
	}
}

// $wp_locale counts from Sunday (0); the block counts from Monday (0).
$lbb_day_names = array();
for ( $lbb_i = 0; $lbb_i < 7; $lbb_i++ ) {
	$lbb_day_names[] = $wp_locale->get_weekday( ( $lbb_i + 1 ) % 7 );
}

$lbb_data = array(
	'days'     => $lbb_days,
	'times'    => $lbb_times,
	'dayNames' => $lbb_day_names,
	'timezone' => wp_timezone_string(),
	'labels'   => array(
		/* translators: %s: closing time, e.g. 20:00. */
		'open'     => __( 'Open now · until %s', 'local-business-blocks' ),
		/* translators: %s: opening time, e.g. 17:00. */
		'today'    => __( 'Closed now · opens today at %s', 'local-business-blocks' ),
		/* translators: %s: opening time, e.g. 09:00. */
		'tomorrow' => __( 'Closed now · opens tomorrow at %s', 'local-business-blocks' ),
		/* translators: 1: day of the week, e.g. Monday. 2: opening time, e.g. 09:00. */
		'later'    => __( 'Closed now · opens %1$s at %2$s', 'local-business-blocks' ),
		'closed'   => __( 'Closed', 'local-business-blocks' ),
	),
);

// Rows follow the site's "Week starts on" setting.
$lbb_start = (int) get_option( 'start_of_week', 1 );
?>
<div <?php echo get_block_wrapper_attributes( array( 'data-lbb-hours' => wp_json_encode( $lbb_data ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by WordPress. ?>>
	<?php if ( ! empty( $attributes['showStatus'] ) ) : ?>
		<p class="<?php echo esc_attr( $lbb_base ); ?>__status" hidden></p>
	<?php endif; ?>
	<table class="<?php echo esc_attr( $lbb_base ); ?>__table">
		<caption class="<?php echo esc_attr( $lbb_base ); ?>__caption"><?php esc_html_e( 'Opening hours', 'local-business-blocks' ); ?></caption>
		<tbody>
			<?php
			for ( $lbb_i = 0; $lbb_i < 7; $lbb_i++ ) :
				$lbb_day   = ( $lbb_start + $lbb_i + 6 ) % 7;
				$lbb_hours = array();
				foreach ( $lbb_days[ $lbb_day ] as $lbb_range ) {
					$lbb_hours[] = $lbb_times[ $lbb_range['open'] ] . '–' . $lbb_times[ $lbb_range['close'] ];
				}
				?>
				<tr data-day="<?php echo esc_attr( $lbb_day ); ?>">
					<th scope="row">
						<?php echo esc_html( ucfirst( $lbb_day_names[ $lbb_day ] ) ); ?>
						<span class="<?php echo esc_attr( $lbb_base ); ?>__today" hidden><?php esc_html_e( 'Today', 'local-business-blocks' ); ?></span>
					</th>
					<td><?php echo esc_html( $lbb_hours ? implode( ', ', $lbb_hours ) : __( 'Closed', 'local-business-blocks' ) ); ?></td>
				</tr>
			<?php endfor; ?>
		</tbody>
	</table>
</div>
