import { registerBlockType } from '@wordpress/blocks';

import metadata from './block.json';
import Edit from './edit';
import './style.scss';
import './editor.scss';

// Rendered in PHP (render.php), so there is nothing to save in the post.
registerBlockType( metadata.name, { edit: Edit } );
