/**
 * Front end: marks today's row and writes the "open now" line in the visitor's browser.
 * Doing it here rather than in PHP keeps it right when the page comes from a cache.
 */
import { describe, getStatus, nowIn } from './hours';

const BASE = 'wp-block-kareldigital-opening-hours';

function update( block, data ) {
	const now = nowIn( data.timezone );

	block.querySelectorAll( 'tr[data-day]' ).forEach( ( row ) => {
		const today = Number( row.dataset.day ) === now.day;
		row.classList.toggle( 'is-today', today );
		row.querySelector( `.${ BASE }__today` ).hidden = ! today;
	} );

	const line = block.querySelector( `.${ BASE }__status` );
	if ( line ) {
		const status = getStatus( data.days, now.day, now.minutes );
		line.textContent = describe(
			status,
			data.labels,
			data.dayNames,
			( time ) => data.times[ time ] || time
		);
		line.classList.toggle( 'is-open', status.open );
		line.classList.toggle( 'is-closed', ! status.open );
		line.hidden = false;
	}
}

function init() {
	document
		.querySelectorAll( `.${ BASE }[data-lbb-hours]` )
		.forEach( ( block ) => {
			const data = JSON.parse( block.dataset.lbbHours );
			update( block, data );

			// Again at the start of every minute, so a page left open changes at closing time.
			const tick = () => {
				update( block, data );
				setTimeout( tick, 60000 - ( Date.now() % 60000 ) );
			};
			setTimeout( tick, 60000 - ( Date.now() % 60000 ) );
		} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
