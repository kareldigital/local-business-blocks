<?php
/**
 * WhatsApp button: a wa.me link with the number and an optional first message.
 * Hidden until the number looks complete, so a half-typed one never reaches visitors.
 *
 * @package LocalBusinessBlocks
 *
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

// wa.me wants digits only, country code first: "+34 600 00 00 00" → 34600000000.
$lbb_digits = preg_replace( '/^00/', '', preg_replace( '/\D+/', '', (string) ( $attributes['phone'] ?? '' ) ) );
if ( strlen( $lbb_digits ) < 8 || strlen( $lbb_digits ) > 15 ) {
	return;
}

$lbb_message = trim( (string) ( $attributes['message'] ?? '' ) );
$lbb_url     = 'https://wa.me/' . $lbb_digits . ( '' !== $lbb_message ? '?text=' . rawurlencode( $lbb_message ) : '' );

// The text comes from a RichText without formats: strip any tag, keep the entities.
$lbb_label = trim( wp_kses( (string) ( $attributes['label'] ?? '' ), array() ) );
if ( '' === $lbb_label ) {
	$lbb_label = esc_html__( 'Chat on WhatsApp', 'local-business-blocks' );
}

$lbb_justify = in_array( $attributes['justify'] ?? '', array( 'left', 'center', 'right' ), true ) ? $attributes['justify'] : 'left';
$lbb_base    = 'wp-block-kareldigital-whatsapp-button';
?>
<div <?php echo get_block_wrapper_attributes( array( 'class' => "is-content-justification-$lbb_justify" ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by WordPress. ?>>
	<a class="<?php echo esc_attr( $lbb_base ); ?>__link wp-element-button" href="<?php echo esc_url( $lbb_url ); ?>">
		<svg class="<?php echo esc_attr( $lbb_base ); ?>__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3C6.9 3 3 6.6 3 11c0 1.6.5 3.1 1.4 4.3L3.5 20l4.9-1.6c1.1.4 2.3.6 3.6.6 5.1 0 9-3.6 9-8s-3.9-8-9-8Zm-4 9.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z"/></svg>
		<span><?php echo $lbb_label; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_kses() above, or esc_html__(). ?></span>
	</a>
</div>
