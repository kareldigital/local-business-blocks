<?php
// This file is generated. Do not modify it manually.
return array(
	'consent-map' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'kareldigital/consent-map',
		'version' => '1.0.0',
		'title' => 'Map (loads on click)',
		'category' => 'local-business',
		'icon' => 'location-alt',
		'description' => 'A Google Maps or OpenStreetMap map that loads only when the visitor asks for it, so nothing is sent to the map service before that. With the address and a directions link.',
		'keywords' => array(
			'map',
			'address',
			'location',
			'directions',
			'google maps',
			'openstreetmap'
		),
		'textdomain' => 'local-business-blocks',
		'attributes' => array(
			'address' => array(
				'type' => 'string',
				'default' => ''
			),
			'provider' => array(
				'type' => 'string',
				'enum' => array(
					'google',
					'osm'
				),
				'default' => 'google'
			),
			'latitude' => array(
				'type' => 'number'
			),
			'longitude' => array(
				'type' => 'number'
			),
			'zoom' => array(
				'type' => 'number',
				'default' => 16
			),
			'height' => array(
				'type' => 'number',
				'default' => 360
			)
		),
		'example' => array(
			'attributes' => array(
				'address' => 'Plaça de Catalunya, 08002 Barcelona'
			)
		),
		'supports' => array(
			'html' => false,
			'align' => array(
				'wide',
				'full'
			),
			'spacing' => array(
				'margin' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'opening-hours' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'kareldigital/opening-hours',
		'version' => '1.0.0',
		'title' => 'Opening hours',
		'category' => 'local-business',
		'icon' => 'clock',
		'description' => 'Your weekly hours, with today highlighted and an "open now" label that stays right on cached pages.',
		'keywords' => array(
			'hours',
			'timetable',
			'schedule',
			'open'
		),
		'textdomain' => 'local-business-blocks',
		'attributes' => array(
			'days' => array(
				'type' => 'array',
				'default' => array(
					array(
						array(
							'open' => '09:00',
							'close' => '14:00'
						),
						array(
							'open' => '17:00',
							'close' => '20:00'
						)
					),
					array(
						array(
							'open' => '09:00',
							'close' => '14:00'
						),
						array(
							'open' => '17:00',
							'close' => '20:00'
						)
					),
					array(
						array(
							'open' => '09:00',
							'close' => '14:00'
						),
						array(
							'open' => '17:00',
							'close' => '20:00'
						)
					),
					array(
						array(
							'open' => '09:00',
							'close' => '14:00'
						),
						array(
							'open' => '17:00',
							'close' => '20:00'
						)
					),
					array(
						array(
							'open' => '09:00',
							'close' => '14:00'
						),
						array(
							'open' => '17:00',
							'close' => '20:00'
						)
					),
					array(
						array(
							'open' => '10:00',
							'close' => '14:00'
						)
					),
					array(
						
					)
				)
			),
			'showStatus' => array(
				'type' => 'boolean',
				'default' => true
			)
		),
		'example' => array(
			
		),
		'supports' => array(
			'html' => false,
			'align' => array(
				'wide'
			),
			'color' => array(
				'text' => true,
				'background' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'price-item' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'kareldigital/price-item',
		'version' => '1.0.0',
		'title' => 'Price list item',
		'category' => 'local-business',
		'parent' => array(
			'kareldigital/price-list'
		),
		'icon' => 'tag',
		'description' => 'One service, class or dish, with its price.',
		'textdomain' => 'local-business-blocks',
		'attributes' => array(
			'name' => array(
				'type' => 'rich-text',
				'source' => 'rich-text',
				'selector' => '.wp-block-kareldigital-price-item__name',
				'role' => 'content'
			),
			'price' => array(
				'type' => 'rich-text',
				'source' => 'rich-text',
				'selector' => '.wp-block-kareldigital-price-item__price',
				'role' => 'content'
			),
			'description' => array(
				'type' => 'rich-text',
				'source' => 'rich-text',
				'selector' => '.wp-block-kareldigital-price-item__description',
				'role' => 'content'
			)
		),
		'supports' => array(
			'html' => false,
			'reusable' => false
		),
		'editorScript' => 'file:./index.js'
	),
	'price-list' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'kareldigital/price-list',
		'version' => '1.0.0',
		'title' => 'Price list',
		'category' => 'local-business',
		'icon' => 'money-alt',
		'description' => 'Services, classes or dishes with their prices.',
		'keywords' => array(
			'prices',
			'rates',
			'menu',
			'services',
			'tariff'
		),
		'textdomain' => 'local-business-blocks',
		'allowedBlocks' => array(
			'kareldigital/price-item'
		),
		'example' => array(
			'innerBlocks' => array(
				array(
					'name' => 'kareldigital/price-item',
					'attributes' => array(
						'name' => 'Physiotherapy session',
						'price' => '45 €',
						'description' => '50 minutes, one to one.'
					)
				),
				array(
					'name' => 'kareldigital/price-item',
					'attributes' => array(
						'name' => 'Pack of 5 sessions',
						'price' => '200 €'
					)
				)
			)
		),
		'styles' => array(
			array(
				'name' => 'dotted',
				'label' => 'Dotted line',
				'isDefault' => true
			),
			array(
				'name' => 'plain',
				'label' => 'Plain'
			)
		),
		'supports' => array(
			'html' => false,
			'align' => array(
				'wide'
			),
			'color' => array(
				'text' => true,
				'background' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css'
	),
	'whatsapp-button' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'kareldigital/whatsapp-button',
		'version' => '1.0.0',
		'title' => 'WhatsApp button',
		'category' => 'local-business',
		'icon' => 'format-chat',
		'description' => 'Opens a WhatsApp chat with your number, with a first message already written.',
		'keywords' => array(
			'whatsapp',
			'chat',
			'contact',
			'button',
			'phone'
		),
		'textdomain' => 'local-business-blocks',
		'attributes' => array(
			'phone' => array(
				'type' => 'string',
				'default' => ''
			),
			'message' => array(
				'type' => 'string',
				'default' => ''
			),
			'label' => array(
				'type' => 'string',
				'default' => '',
				'role' => 'content'
			),
			'justify' => array(
				'type' => 'string',
				'enum' => array(
					'left',
					'center',
					'right'
				),
				'default' => 'left'
			)
		),
		'example' => array(
			'attributes' => array(
				'phone' => '34600000000'
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Theme button',
				'isDefault' => true
			),
			array(
				'name' => 'whatsapp',
				'label' => 'WhatsApp green'
			)
		),
		'supports' => array(
			'html' => false,
			'spacing' => array(
				'margin' => true
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	)
);
