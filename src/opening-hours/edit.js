import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { Button, PanelBody, ToggleControl } from '@wordpress/components';
import { getSettings, gmdateI18n } from '@wordpress/date';

import { describe, getStatus, nowIn } from './hours';

const BASE = 'wp-block-kareldigital-opening-hours';

const { l10n, formats, timezone } = getSettings();

// WordPress lists weekdays from Sunday; the block stores them from Monday.
const dayName = ( day ) => l10n.weekdays[ ( day + 1 ) % 7 ];
const DAY_NAMES = [ 0, 1, 2, 3, 4, 5, 6 ].map( dayName );
const capitalise = ( text ) => text.charAt( 0 ).toUpperCase() + text.slice( 1 );

// Rows follow the site's "Week starts on" setting, like render.php.
const WEEK = [ 0, 1, 2, 3, 4, 5, 6 ].map(
	( i ) => ( l10n.startOfWeek + i + 6 ) % 7
);

// The site's time zone: a name like Europe/Madrid, or an offset like +01:00.
function siteZone() {
	if ( timezone.string ) {
		return timezone.string;
	}
	const minutes = Math.round( Number( timezone.offset ) * 60 );
	const pad = ( n ) => String( Math.floor( n ) ).padStart( 2, '0' );
	return `${ minutes < 0 ? '-' : '+' }${ pad( Math.abs( minutes ) / 60 ) }:${ pad(
		Math.abs( minutes ) % 60
	) }`;
}

const formatTime = ( time ) =>
	gmdateI18n( formats.time, `2000-01-01T${ time }:00Z` );

const formatRanges = ( ranges ) =>
	[ ...ranges ]
		.sort( ( a, b ) => a.open.localeCompare( b.open ) )
		.map( ( r ) => `${ formatTime( r.open ) }–${ formatTime( r.close ) }` )
		.join( ', ' );

const LABELS = {
	open:
		/* translators: %s: closing time, e.g. 20:00. */
		__( 'Open now · until %s', 'local-business-blocks' ),
	today:
		/* translators: %s: opening time, e.g. 17:00. */
		__( 'Closed now · opens today at %s', 'local-business-blocks' ),
	tomorrow:
		/* translators: %s: opening time, e.g. 09:00. */
		__( 'Closed now · opens tomorrow at %s', 'local-business-blocks' ),
	later:
		/* translators: 1: day of the week, e.g. Monday. 2: opening time, e.g. 09:00. */
		__( 'Closed now · opens %1$s at %2$s', 'local-business-blocks' ),
	closed: __( 'Closed', 'local-business-blocks' ),
};

export default function Edit( { attributes, setAttributes } ) {
	const { days, showStatus } = attributes;
	const now = nowIn( siteZone() );
	const status = getStatus( days, now.day, now.minutes );

	const setDay = ( day, ranges ) =>
		setAttributes( {
			days: days.map( ( current, i ) =>
				i === day ? ranges : current
			),
		} );

	const setTime = ( day, index, field, value ) => {
		// A cleared time input gives '', which isn't a time: keep the old one.
		if ( value ) {
			setDay(
				day,
				days[ day ].map( ( range, i ) =>
					i === index ? { ...range, [ field ]: value } : range
				)
			);
		}
	};

	const addRange = ( day ) =>
		setDay( day, [
			...days[ day ],
			days[ day ].length
				? { open: '17:00', close: '20:00' }
				: { open: '09:00', close: '14:00' },
		] );

	const copyMonday = () =>
		setAttributes( {
			days: days.map( ( current, i ) =>
				i >= 1 && i <= 4
					? days[ 0 ].map( ( r ) => ( { ...r } ) )
					: current
			),
		} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Hours', 'local-business-blocks' ) }>
					{ WEEK.map( ( day ) => (
						<fieldset key={ day } className="lbb-hours-editor__day">
							<legend>{ capitalise( dayName( day ) ) }</legend>
							{ days[ day ].length === 0 && (
								<span className="lbb-hours-editor__closed">
									{ __( 'Closed', 'local-business-blocks' ) }
								</span>
							) }
							{ days[ day ].map( ( range, i ) => (
								<div
									key={ i }
									className="lbb-hours-editor__range"
								>
									<input
										type="time"
										className="components-text-control__input"
										value={ range.open }
										aria-label={ sprintf(
											/* translators: %s: day of the week. */
											__(
												'%s, opens at',
												'local-business-blocks'
											),
											dayName( day )
										) }
										onChange={ ( event ) =>
											setTime(
												day,
												i,
												'open',
												event.target.value
											)
										}
									/>
									<span aria-hidden="true">–</span>
									<input
										type="time"
										className="components-text-control__input"
										value={ range.close }
										aria-label={ sprintf(
											/* translators: %s: day of the week. */
											__(
												'%s, closes at',
												'local-business-blocks'
											),
											dayName( day )
										) }
										onChange={ ( event ) =>
											setTime(
												day,
												i,
												'close',
												event.target.value
											)
										}
									/>
									<Button
										icon="no-alt"
										size="small"
										label={ __(
											'Remove these hours',
											'local-business-blocks'
										) }
										onClick={ () =>
											setDay(
												day,
												days[ day ].filter(
													( _, j ) => j !== i
												)
											)
										}
									/>
								</div>
							) ) }
							<Button
								variant="link"
								onClick={ () => addRange( day ) }
							>
								{ days[ day ].length
									? __(
											'Add more hours',
											'local-business-blocks'
										)
									: __(
											'Add hours',
											'local-business-blocks'
										) }
							</Button>
						</fieldset>
					) ) }
					<Button variant="secondary" onClick={ copyMonday }>
						{ __(
							'Copy Monday to Tuesday–Friday',
							'local-business-blocks'
						) }
					</Button>
				</PanelBody>
				<PanelBody title={ __( 'Settings', 'local-business-blocks' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Show whether it’s open now',
							'local-business-blocks'
						) }
						help={ __(
							'Worked out in the visitor’s browser with the site’s time zone (Settings → General), so it stays right on cached pages.',
							'local-business-blocks'
						) }
						checked={ showStatus }
						onChange={ ( value ) =>
							setAttributes( { showStatus: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...useBlockProps() }>
				{ showStatus && (
					<p
						className={ `${ BASE }__status ${
							status.open ? 'is-open' : 'is-closed'
						}` }
					>
						{ describe( status, LABELS, DAY_NAMES, formatTime ) }
					</p>
				) }
				<table className={ `${ BASE }__table` }>
					<tbody>
						{ WEEK.map( ( day ) => (
							<tr
								key={ day }
								className={
									day === now.day ? 'is-today' : undefined
								}
							>
								<th scope="row">
									{ capitalise( dayName( day ) ) }
									{ day === now.day && (
										<span className={ `${ BASE }__today` }>
											{ __(
												'Today',
												'local-business-blocks'
											) }
										</span>
									) }
								</th>
								<td>
									{ days[ day ].length
										? formatRanges( days[ day ] )
										: __(
												'Closed',
												'local-business-blocks'
											) }
								</td>
							</tr>
						) ) }
					</tbody>
				</table>
			</div>
		</>
	);
}
