import { registerBlockType } from '@wordpress/blocks';
import {
	InnerBlocks,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

import metadata from './block.json';
import './style.scss';

// Three empty items to start with; their placeholders say what goes where.
const TEMPLATE = [
	[ 'kareldigital/price-item' ],
	[ 'kareldigital/price-item' ],
	[ 'kareldigital/price-item' ],
];

function Edit( { clientId, isSelected } ) {
	const itemSelected = useSelect(
		( select ) =>
			select( blockEditorStore ).hasSelectedInnerBlock( clientId, true ),
		[ clientId ]
	);
	const innerBlocksProps = useInnerBlocksProps( useBlockProps(), {
		template: TEMPLATE,
		// The + adds a price item straight away, and only shows while editing the list.
		defaultBlock: { name: 'kareldigital/price-item' },
		directInsert: true,
		renderAppender:
			isSelected || itemSelected
				? InnerBlocks.ButtonBlockAppender
				: false,
	} );
	return <ul { ...innerBlocksProps } />;
}

// A static block: the list is saved in the post as HTML, and the items inside it are
// separate blocks (allowedBlocks in block.json keeps anything else out).
function save() {
	return <ul { ...useInnerBlocksProps.save( useBlockProps.save() ) } />;
}

registerBlockType( metadata.name, { edit: Edit, save } );
