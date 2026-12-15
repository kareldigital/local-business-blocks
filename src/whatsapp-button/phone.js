/**
 * wa.me links take the full international number as digits only: 34600000000.
 *
 * @param {string} phone As typed: "+34 600 00 00 00", "0034 600-000-000"…
 * @return {string} Digits, without the 00 that some people type instead of +.
 */
export function waDigits( phone ) {
	return phone.replace( /\D+/g, '' ).replace( /^00/, '' );
}

/**
 * E.164 numbers have at most 15 digits; with the country code, 8 is a fair minimum.
 *
 * @param {string} digits From waDigits().
 * @return {boolean} Whether it looks like a full international number.
 */
export const isValidNumber = ( digits ) =>
	digits.length >= 8 && digits.length <= 15;

export function waLink( phone, message ) {
	const text = message.trim();
	return `https://wa.me/${ waDigits( phone ) }${
		text ? `?text=${ encodeURIComponent( text ) }` : ''
	}`;
}
