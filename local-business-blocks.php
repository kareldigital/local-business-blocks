<?php
/**
 * Plugin Name:       Local Business Blocks
 * Plugin URI:        https://github.com/kareldigital/local-business-blocks
 * Description:       Blocks for shops, clinics, cafés and academies: opening hours with an "open now" label, a map that loads only on click, a WhatsApp button and a price list.
 * Version:           1.0.0
 * Requires at least: 6.8
 * Requires PHP:      7.4
 * Author:            Karel Dammert
 * Author URI:        https://kareldigital.com
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       local-business-blocks
 * Domain Path:       /languages
 *
 * @package LocalBusinessBlocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers every block in build/ from the manifest that `npm run build` writes,
 * so WordPress reads one PHP file instead of parsing each block.json on every request.
 */
function lbb_register_blocks() {
	load_plugin_textdomain( 'local-business-blocks', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );

	wp_register_block_types_from_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );

	// Editor strings in JavaScript are translated from the JSON files in languages/.
	// WordPress only looks for them in wp-content/languages unless it's told the path.
	$manifest = require __DIR__ . '/build/blocks-manifest.php';
	foreach ( $manifest as $metadata ) {
		if ( isset( $metadata['editorScript'] ) ) {
			$handle = generate_block_asset_handle( $metadata['name'], 'editorScript' );
			wp_set_script_translations( $handle, 'local-business-blocks', __DIR__ . '/languages' );
		}
	}
}
add_action( 'init', 'lbb_register_blocks' );

/**
 * Puts the blocks in their own group in the inserter.
 *
 * @param array[] $categories Block categories.
 * @return array[]
 */
function lbb_block_category( $categories ) {
	array_unshift(
		$categories,
		array(
			'slug'  => 'local-business',
			'title' => __( 'Local business', 'local-business-blocks' ),
			'icon'  => null,
		)
	);
	return $categories;
}
add_filter( 'block_categories_all', 'lbb_block_category' );
