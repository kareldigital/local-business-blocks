import { describe, expect, it } from 'vitest';

import {
	describe as describeStatus,
	fill,
	getStatus,
	nowIn,
} from '../src/opening-hours/hours';

const split = [
	{ open: '09:00', close: '14:00' },
	{ open: '17:00', close: '20:00' },
];
// Monday to Friday split shift, Saturday morning, Sunday closed.
const WEEK = [ split, split, split, split, split, [ { open: '10:00', close: '14:00' } ], [] ];
const at = ( time ) => {
	const [ h, m ] = time.split( ':' ).map( Number );
	return h * 60 + m;
};

describe( 'getStatus', () => {
	it( 'is open inside a range', () => {
		expect( getStatus( WEEK, 0, at( '10:30' ) ) ).toEqual( { open: true, until: '14:00' } );
	} );

	it( 'opens later today after a lunch break', () => {
		expect( getStatus( WEEK, 0, at( '15:00' ) ) ).toEqual( {
			open: false,
			next: { offset: 0, day: 0, time: '17:00' },
		} );
	} );

	it( 'is closed at the closing minute', () => {
		expect( getStatus( WEEK, 0, at( '14:00' ) ).open ).toBe( false );
	} );

	it( 'opens tomorrow after closing', () => {
		expect( getStatus( WEEK, 4, at( '21:00' ) ).next ).toEqual( {
			offset: 1,
			day: 5,
			time: '10:00',
		} );
	} );

	it( 'skips closed days', () => {
		expect( getStatus( WEEK, 5, at( '15:00' ) ).next ).toEqual( {
			offset: 2,
			day: 0,
			time: '09:00',
		} );
	} );

	it( 'finds the same day next week', () => {
		const mondays = [ [ { open: '09:00', close: '14:00' } ], [], [], [], [], [], [] ];
		expect( getStatus( mondays, 0, at( '15:00' ) ).next ).toEqual( {
			offset: 7,
			day: 0,
			time: '09:00',
		} );
	} );

	it( 'has no next opening when every day is closed', () => {
		expect( getStatus( [ [], [], [], [], [], [], [] ], 2, at( '12:00' ) ) ).toEqual( {
			open: false,
			next: null,
		} );
	} );

	describe( 'ranges past midnight', () => {
		const late = [ [], [], [], [], [ { open: '20:00', close: '02:00' } ], [], [] ];

		it( 'is open before midnight', () => {
			expect( getStatus( late, 4, at( '23:30' ) ) ).toEqual( { open: true, until: '02:00' } );
		} );

		it( 'is still open after midnight, on the next day', () => {
			expect( getStatus( late, 5, at( '01:00' ) ) ).toEqual( { open: true, until: '02:00' } );
		} );

		it( 'is closed once the night is over', () => {
			expect( getStatus( late, 5, at( '02:00' ) ).open ).toBe( false );
		} );
	} );

	it( 'treats 00:00–00:00 as open all day', () => {
		const always = Array( 7 ).fill( [ { open: '00:00', close: '00:00' } ] );
		expect( getStatus( always, 3, at( '04:00' ) ).open ).toBe( true );
	} );
} );

describe( 'describe', () => {
	const labels = {
		open: 'Open now · until %s',
		today: 'Closed now · opens today at %s',
		tomorrow: 'Closed now · opens tomorrow at %s',
		later: 'Closed now · opens %1$s at %2$s',
		closed: 'Closed',
	};
	const days = [ 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday' ];
	const say = ( day, time ) =>
		describeStatus( getStatus( WEEK, day, at( time ) ), labels, days, ( t ) => t );

	it( 'writes each sentence', () => {
		expect( say( 0, '10:00' ) ).toBe( 'Open now · until 14:00' );
		expect( say( 0, '15:00' ) ).toBe( 'Closed now · opens today at 17:00' );
		expect( say( 4, '21:00' ) ).toBe( 'Closed now · opens tomorrow at 10:00' );
		expect( say( 5, '15:00' ) ).toBe( 'Closed now · opens Monday at 09:00' );
	} );

	it( 'fills numbered placeholders in any order', () => {
		expect( fill( '%2$s, %1$s', 'a', 'b' ) ).toBe( 'b, a' );
	} );
} );

describe( 'nowIn', () => {
	// Tuesday 15 December 2026, 12:00 UTC.
	const noon = new Date( Date.UTC( 2026, 11, 15, 12, 0 ) );

	it( 'reads a named time zone', () => {
		expect( nowIn( 'Europe/Madrid', noon ) ).toEqual( { day: 1, minutes: at( '13:00' ) } );
		expect( nowIn( 'America/Lima', noon ) ).toEqual( { day: 1, minutes: at( '07:00' ) } );
	} );

	it( 'reads a fixed offset, including across midnight', () => {
		expect( nowIn( '+05:30', noon ) ).toEqual( { day: 1, minutes: at( '17:30' ) } );
		expect( nowIn( '-13:00', noon ) ).toEqual( { day: 0, minutes: at( '23:00' ) } );
	} );

	it( 'falls back to the visitor’s clock for an unknown zone', () => {
		const result = nowIn( 'Not/AZone', noon );
		expect( result.day ).toBe( ( noon.getDay() + 6 ) % 7 );
	} );
} );
