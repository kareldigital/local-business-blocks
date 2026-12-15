# Local Business Blocks

WordPress blocks for the websites of shops, clinics, cafés and academies: the things their visitors look for first.

| Block | What it does |
|---|---|
| **Opening hours** | The week's hours, including split shifts (09:00–14:00 and 17:00–20:00) and hours past midnight (20:00–02:00). Today is highlighted, and a line says "Open now · until 14:00" or "Closed now · opens tomorrow at 09:00". |
| **Map (loads on click)** | A Google Maps or OpenStreetMap map that loads only when the visitor presses "Show map". Until then the page sends nothing to the map service. With the address and a directions link. |
| **WhatsApp button** | Opens a WhatsApp chat with the business, with a first message already written. It stays hidden until the number is complete. |
| **Price list** | Services, classes or dishes with their prices, optional descriptions and a dotted line between name and price, like a printed menu. Each item is its own block inside the list. |

![The four blocks on a page: opening hours with "Open now · until 14:00", a price list, a WhatsApp button and a map waiting for a click](docs/screenshot.png)

In the editor, the hours are set in the sidebar, and the block shows the same table and status line as the site:

![The block editor with the Opening hours block selected: the table in the page, and in the sidebar each day's opening and closing times with buttons to add or remove hours](docs/editor.png)

**Try it without installing anything:** [open it in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/kareldigital/local-business-blocks/main/playground/blueprint.json). It's a full WordPress running in your browser, with the plugin and a sample page.

Requires WordPress 6.8 or later and PHP 7.4 or later.

## Install

Download the ZIP (Code → Download ZIP) and upload it in Plugins → Add New → Upload Plugin. The built files are in the repository, so it works as it is. The blocks are in the inserter under "Local business".

## How it's built

Each block has its own folder in `src/` with a `block.json`, the editor code in React, and either a `render.php` or a `save()` function. `npm run build` (`@wordpress/scripts`) compiles them into `build/` and writes `build/blocks-manifest.php`. The plugin registers all of them with one call, `wp_register_block_types_from_metadata_collection()`, so WordPress reads one PHP file instead of parsing five JSON files on every request.

**Dynamic or static.** Opening hours, the map and the WhatsApp button are rendered in PHP. Their output depends on the site's settings (time format, first day of the week, time zone) or on a check (is the phone number complete?), and their markup can change in an update without touching saved posts. The price list is static. Its content is just text, so it's saved in the post as HTML, with `rich-text` attributes. Changing its markup later would need a `deprecated` entry, and a test checks that saved posts still validate (see below).

### Why "open now" is worked out in the browser

Most WordPress sites serve cached pages. A status written by PHP is the status when the page was cached: a visitor at 21:00 could see "Open" because someone loaded the page at 13:00. So PHP writes the table and the data the browser needs: the hours, the site's time zone, the time format and the translated sentences. Then `view.js` (2 KB) does the rest in the visitor's browser:

- it works out the day and time in the business's time zone, wherever the visitor is;
- it marks today and writes the status line;
- it updates both at the start of every minute.

The rules live in one pure function, `getStatus()` in `src/opening-hours/hours.js`. The editor preview and the front end share it.

### Why the map waits for a click

An embedded Google map loads Google's code, and Google may set cookies, as soon as the page opens. Under GDPR that needs consent first. This block's page has no iframe: the map's URL sits in a data attribute, and a 0.7 KB script adds the iframe when the visitor presses the button. Without JavaScript the button is an ordinary link to the map. The placeholder's street grid is drawn in CSS, so nothing at all comes from the map service before the click.

OpenStreetMap's embed needs coordinates. In the editor, "Find from the address" looks them up on OpenStreetMap's Nominatim, only when the editor presses it.

### Other details

- Times follow the site's time format and the rows follow "Week starts on" (Settings → General). Day names come from WordPress's own translations.
- Translated into Spanish (`languages/`), in the editor and on the site. All text goes through WordPress's i18n functions (text domain `local-business-blocks`). The front-end script gets its sentences already translated from PHP, so it doesn't need to load `wp-i18n`.
- The blocks support colours, spacing and font size where it makes sense. The WhatsApp button takes the theme's button style, or a "WhatsApp green" style with dark text (white text on that green is under 2:1 contrast).
- Accessibility: the hours are a real table with row headers and a caption for screen readers, the open/closed dot is never the only sign, and focus moves into the map once it loads.

## Development

```
npm install
npm run start        # rebuild on every change
npm run build
npm test             # builds, then runs the tests
npm run lint:js
npm run lint:css
npm run plugin-zip   # a ZIP with only what WordPress needs
```

Translations need [WP-CLI](https://wp-cli.org/) as `wp`. After changing any text, run `npm run build` and `npm run i18n:pot` (updates the template and the .po files), translate the new strings in the .po (Poedit or a text editor), then run `npm run i18n:compile`. It writes the .mo and .l10n.php files for PHP and one JSON file per editor script.

The tests use Vitest:

- `test/hours.test.js` covers the opening-hours rules: lunch breaks, closed days, the same day next week, hours past midnight and time zones.
- `test/blocks.test.js` loads the built editor scripts with WordPress's own packages and runs WordPress's block validator over `test/fixtures/sample-content.html`. If a change to the price list's `save()` would break posts already saved, it fails here first.

On Windows, run `npm test` from a path with an uppercase drive letter (`C:\…`, not `c:\…`): Vite fails with a lowercase one.

## Code

```
local-business-blocks.php    registers the blocks and the "Local business" inserter group
src/
  opening-hours/   block.json, edit.js, render.php, view.js, hours.js (the rules)
  consent-map/     block.json, edit.js, render.php, view.js, urls.js (same URLs as render.php)
  whatsapp-button/ block.json, edit.js, render.php, phone.js
  price-list/      block.json, index.js (edit + save with InnerBlocks)
  price-item/      block.json, index.js (edit + save with RichText)
build/             what WordPress loads (committed, so the ZIP installs as it is)
languages/         .pot template, Spanish .po and the compiled files
test/              Vitest tests and the sample content
playground/        blueprint and sample page for the Playground link
```

## Licence

GPL-2.0-or-later, like WordPress. See [LICENSE.md](LICENSE.md).

Made by [Karel Dammert](https://kareldigital.com).
