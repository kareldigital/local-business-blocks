import { __ } from '@wordpress/i18n';
import {
	BlockControls,
	InspectorControls,
	JustifyContentControl,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	ExternalLink,
	Notice,
	PanelBody,
	TextareaControl,
	TextControl,
} from '@wordpress/components';

import { ChatIcon } from './icon';
import { isValidNumber, waDigits, waLink } from './phone';

const BASE = 'wp-block-kareldigital-whatsapp-button';

export default function Edit( { attributes, setAttributes } ) {
	const { phone, message, label, justify } = attributes;
	const valid = isValidNumber( waDigits( phone ) );
	const blockProps = useBlockProps( {
		className: `is-content-justification-${ justify }`,
	} );

	return (
		<>
			<BlockControls group="block">
				<JustifyContentControl
					allowedControls={ [ 'left', 'center', 'right' ] }
					value={ justify }
					onChange={ ( value ) =>
						setAttributes( { justify: value || 'left' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title="WhatsApp">
					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						type="tel"
						label={ __( 'Phone number', 'local-business-blocks' ) }
						help={ __(
							'With the country code, e.g. +34 600 000 000.',
							'local-business-blocks'
						) }
						value={ phone }
						onChange={ ( value ) =>
							setAttributes( { phone: value } )
						}
					/>
					{ phone && ! valid && (
						<Notice status="warning" isDismissible={ false }>
							{ __(
								'This doesn’t look like a full number with the country code. The button stays hidden on the site until it does.',
								'local-business-blocks'
							) }
						</Notice>
					) }
					<TextareaControl
						__nextHasNoMarginBottom
						label={ __( 'First message', 'local-business-blocks' ) }
						help={ __(
							'Already written in the chat. The visitor can change it before sending.',
							'local-business-blocks'
						) }
						value={ message }
						onChange={ ( value ) =>
							setAttributes( { message: value } )
						}
					/>
					{ valid && (
						<p>
							<ExternalLink href={ waLink( phone, message ) }>
								{ __(
									'Try the link',
									'local-business-blocks'
								) }
							</ExternalLink>
						</p>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<span className={ `${ BASE }__link wp-element-button` }>
					<ChatIcon className={ `${ BASE }__icon` } />
					<RichText
						tagName="span"
						aria-label={ __(
							'Button text',
							'local-business-blocks'
						) }
						placeholder={ __(
							'Chat on WhatsApp',
							'local-business-blocks'
						) }
						value={ label }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
						allowedFormats={ [] }
						withoutInteractiveFormatting
					/>
				</span>
				{ ! valid && (
					<Notice status="info" isDismissible={ false }>
						{ __(
							'Add your WhatsApp number in the sidebar.',
							'local-business-blocks'
						) }
					</Notice>
				) }
			</div>
		</>
	);
}
