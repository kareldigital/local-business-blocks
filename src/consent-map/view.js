/**
 * Front end: swaps the placeholder for the map when the visitor presses "Show map".
 * Until then the page makes no request to the map service.
 */
const BASE = 'wp-block-kareldigital-consent-map';

function init() {
	document
		.querySelectorAll( `.${ BASE }[data-lbb-map]` )
		.forEach( ( block ) => {
			const button = block.querySelector( `.${ BASE }__load` );
			if ( ! button ) {
				return;
			}

			// It's a link so it works without JavaScript; with it, it acts as a button.
			button.setAttribute( 'role', 'button' );

			const show = ( event ) => {
				event.preventDefault();
				const frame = document.createElement( 'iframe' );
				frame.className = `${ BASE }__frame`;
				frame.src = block.dataset.lbbMap;
				frame.title = block.dataset.lbbMapTitle;
				frame.referrerPolicy = 'no-referrer-when-downgrade';
				frame.allowFullscreen = true;
				block
					.querySelector( `.${ BASE }__placeholder` )
					.replaceWith( frame );
				// The button is gone: keep keyboard users where they were.
				frame.focus();
			};

			button.addEventListener( 'click', show );
			button.addEventListener( 'keydown', ( event ) => {
				if ( event.key === ' ' ) {
					show( event );
				}
			} );
		} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
