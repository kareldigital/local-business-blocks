import { registerBlockType } from '@wordpress/blocks';
import {
	InnerBlocks,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';

import metadata from './block.json';
import './style.scss';

// Three empty items to start with; their placeholders say what goes where.
const TEMPLATE = [
	[ 'kareldigital/price-item' ],
	[ 'kareldigital/price-item' ],
	[ 'kareldigital/price-item' ],
];

function Edit() {
	const innerBlocksProps = useInnerBlocksProps( useBlockProps(), {
		template: TEMPLATE,
		renderAppender: InnerBlocks.ButtonBlockAppender,
	} );
	return <ul { ...innerBlocksProps } />;
}

// A static block: the list is saved in the post as HTML, and the items inside it are
// separate blocks (allowedBlocks in block.json keeps anything else out).
function save() {
	return <ul { ...useInnerBlocksProps.save( useBlockProps.save() ) } />;
}

registerBlockType( metadata.name, { edit: Edit, save } );
