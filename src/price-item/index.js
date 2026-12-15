import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { RichText, useBlockProps } from '@wordpress/block-editor';

import metadata from './block.json';

const BASE = 'wp-block-kareldigital-price-item';

function Edit( { attributes, setAttributes, isSelected } ) {
	const { name, price, description } = attributes;
	return (
		<li { ...useBlockProps() }>
			<div className={ `${ BASE }__line` }>
				<RichText
					tagName="span"
					className={ `${ BASE }__name` }
					placeholder={ __(
						'Service, class or dish',
						'local-business-blocks'
					) }
					value={ name }
					onChange={ ( value ) => setAttributes( { name: value } ) }
					allowedFormats={ [ 'core/bold', 'core/italic' ] }
				/>
				<span className={ `${ BASE }__leader` } aria-hidden="true" />
				<RichText
					tagName="span"
					className={ `${ BASE }__price` }
					placeholder={ __( 'Price', 'local-business-blocks' ) }
					value={ price }
					onChange={ ( value ) => setAttributes( { price: value } ) }
					allowedFormats={ [] }
				/>
			</div>
			{ /* The description only shows while editing the item, or once it has text. */ }
			{ ( isSelected || ! RichText.isEmpty( description ) ) && (
				<RichText
					tagName="p"
					className={ `${ BASE }__description` }
					placeholder={ __(
						'Description (optional)',
						'local-business-blocks'
					) }
					value={ description }
					onChange={ ( value ) =>
						setAttributes( { description: value } )
					}
					allowedFormats={ [
						'core/bold',
						'core/italic',
						'core/link',
					] }
				/>
			) }
		</li>
	);
}

// What the post stores. Changing this markup later needs a `deprecated` entry,
// or posts saved with the old markup show "This block contains unexpected content".
function save( { attributes } ) {
	const { name, price, description } = attributes;
	// An item left empty saves nothing, so the site never shows a dotted line on its own.
	if (
		RichText.isEmpty( name ) &&
		RichText.isEmpty( price ) &&
		RichText.isEmpty( description )
	) {
		return null;
	}
	return (
		<li { ...useBlockProps.save() }>
			<div className={ `${ BASE }__line` }>
				<RichText.Content
					tagName="span"
					className={ `${ BASE }__name` }
					value={ name }
				/>
				<span className={ `${ BASE }__leader` } aria-hidden="true" />
				<RichText.Content
					tagName="span"
					className={ `${ BASE }__price` }
					value={ price }
				/>
			</div>
			{ ! RichText.isEmpty( description ) && (
				<RichText.Content
					tagName="p"
					className={ `${ BASE }__description` }
					value={ description }
				/>
			) }
		</li>
	);
}

registerBlockType( metadata.name, { edit: Edit, save } );
