/**
 * Opening-hours logic shared by the editor preview (edit.js) and the front end (view.js).
 *
 * `days` has seven entries, Monday first: days[0] is Monday and days[6] is Sunday.
 * Each entry is a list of ranges like { open: '09:00', close: '14:00' }; an empty list means closed.
 * A range that closes at or before its opening time ends the next day (20:00–02:00).
 */

/**
 * @param {string} time 'HH:MM'
 * @return {number} Minutes since midnight.
 */
export function toMinutes( time ) {
	const [ hours, minutes ] = time.split( ':' ).map( Number );
	return hours * 60 + minutes;
}

const isOvernight = ( range ) =>
	toMinutes( range.close ) <= toMinutes( range.open );

/**
 * Whether the business is open at a given moment, and when that changes.
 *
 * @param {Array}  days    Seven lists of ranges, Monday first.
 * @param {number} day     0 (Monday) to 6 (Sunday).
 * @param {number} minutes Minutes since midnight.
 * @return {{open: true, until: string}|{open: false, next: ?{offset: number, day: number, time: string}}}
 *   When closed, `next` is the next opening: `offset` days from now (0 = today, 7 = same day next week).
 */
export function getStatus( days, day, minutes ) {
	for ( const range of days[ day ] || [] ) {
		const started = minutes >= toMinutes( range.open );
		if (
			started &&
			( isOvernight( range ) || minutes < toMinutes( range.close ) )
		) {
			return { open: true, until: range.close };
		}
	}

	// Still inside last night's range, e.g. 01:00 on Saturday after Friday 20:00–02:00.
	for ( const range of days[ ( day + 6 ) % 7 ] || [] ) {
		if ( isOvernight( range ) && minutes < toMinutes( range.close ) ) {
			return { open: true, until: range.close };
		}
	}

	for ( let offset = 0; offset <= 7; offset++ ) {
		const next = ( day + offset ) % 7;
		const opens = ( days[ next ] || [] )
			.map( ( range ) => range.open )
			.filter( ( time ) => offset > 0 || toMinutes( time ) > minutes )
			.sort();
		if ( opens.length ) {
			return {
				open: false,
				next: { offset, day: next, time: opens[ 0 ] },
			};
		}
	}

	return { open: false, next: null };
}

/**
 * Replaces %s, or %1$s and %2$s, in a translated sentence.
 *
 * @param {string}    template Sentence with placeholders.
 * @param {...string} values   Values in order.
 * @return {string} The sentence.
 */
export function fill( template, ...values ) {
	return values.reduce(
		( text, value, i ) =>
			text.replace( `%${ i + 1 }$s`, value ).replace( '%s', value ),
		template
	);
}

/**
 * The status line, e.g. "Closed now · opens tomorrow at 9:00".
 *
 * @param {Object}                   status     From getStatus().
 * @param {Object}                   labels     Translated sentences: open, today, tomorrow, later, closed.
 * @param {string[]}                 dayNames   Monday first, as used inside a sentence.
 * @param {(time: string) => string} formatTime 'HH:MM' → the site's time format.
 * @return {string} The sentence.
 */
export function describe( status, labels, dayNames, formatTime ) {
	if ( status.open ) {
		return fill( labels.open, formatTime( status.until ) );
	}
	if ( ! status.next ) {
		return labels.closed;
	}
	const { offset, day, time } = status.next;
	if ( offset === 0 ) {
		return fill( labels.today, formatTime( time ) );
	}
	if ( offset === 1 ) {
		return fill( labels.tomorrow, formatTime( time ) );
	}
	return fill( labels.later, dayNames[ day ], formatTime( time ) );
}

const WEEKDAYS = [ 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun' ];

/**
 * The day and time in the business's time zone, wherever the visitor is.
 *
 * @param {string} zone An IANA name like 'Europe/Madrid', or an offset like '+01:00'
 *                      (WordPress gives an offset when the site is set to "UTC+1").
 * @param {Date}   date The moment; now by default.
 * @return {{day: number, minutes: number}} Day 0 (Monday) to 6, minutes since midnight.
 */
export function nowIn( zone, date = new Date() ) {
	const offset = /^([+-])(\d{2}):(\d{2})$/.exec( zone || '' );
	if ( offset ) {
		const sign = offset[ 1 ] === '-' ? -1 : 1;
		const shift =
			sign * ( Number( offset[ 2 ] ) * 60 + Number( offset[ 3 ] ) );
		const local = new Date( date.getTime() + shift * 60000 );
		return {
			day: ( local.getUTCDay() + 6 ) % 7,
			minutes: local.getUTCHours() * 60 + local.getUTCMinutes(),
		};
	}
	try {
		const parts = new Intl.DateTimeFormat( 'en-US', {
			timeZone: zone,
			weekday: 'short',
			hour: 'numeric',
			minute: 'numeric',
			hourCycle: 'h23',
		} ).formatToParts( date );
		const part = ( type ) => parts.find( ( p ) => p.type === type ).value;
		return {
			day: WEEKDAYS.indexOf( part( 'weekday' ) ),
			minutes: Number( part( 'hour' ) ) * 60 + Number( part( 'minute' ) ),
		};
	} catch {
		// Unknown zone: the visitor's own clock is the best guess.
		return {
			day: ( date.getDay() + 6 ) % 7,
			minutes: date.getHours() * 60 + date.getMinutes(),
		};
	}
}
