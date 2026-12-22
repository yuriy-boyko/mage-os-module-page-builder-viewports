# MageOS_PageBuilderViewports

More preview widths for the Page Builder stage. **Preview only**: it does not change the saved content and does not
add Page Builder viewports (no per-size styles, no "hide on tablet").

## Compatibility
| | |
|---|---|
| Magento Open Source | 2.4.7 to 2.4.9, and the Mage-OS releases based on them |
| PHP | 8.2 to 8.5 |
| Where | Admin only (the Page Builder stage); nothing changes on the storefront, so Hyvä, Luma and headless stores are all fine |
| Optional | `mage-os/module-page-builder-widget` 2.0: its CMS Widget previews follow the chosen width |

Developed and tested on Magento Open Source 2.4.9 with PHP 8.5; the other versions are checked by CI (compile, coding
standard, PHPStan, unit tests).

## What it does
- Adds a **Width** list to the stage header (after the Desktop/Mobile buttons) with the configured presets, a field for
  any width (320–3840 px, confirm with Enter; a message shows when the width is out of range) and a **×** button that
  goes back to the default desktop view.
- A width wider than the stage is not cut off: the stage scrolls sideways (Shift + mouse wheel, a trackpad, or the
  scrollbar at the end of the content).
- The canvas width comes from a CSS variable (`--mageos-pbv-width`) instead of Page Builder's hard-coded 768 px. The
  canvas is made wider by the frame the stage draws around full-width and full-bleed rows (`--mageos-pbv-chrome`,
  about 34 px), so the content of such a row has exactly the chosen width, like the page on the storefront. The frame
  is measured from the stage when a width is chosen, not hard-coded (34 px is only the fallback).
- Up to 767 px (Page Builder's mobile maximum) the stage switches to Page Builder's *mobile* viewport, wider widths use
  *desktop*. Page Builder's real media queries and per-viewport styles therefore keep working.
- Page Builder's own Desktop and Mobile buttons reset the picker. Page Builder disables the button of the active view, so
  use **×** to go back from a desktop width to the default.
- The stage header is aligned to the left instead of centered, so the added controls fit. In a window up to 1750 px wide
  the selectors move to a second line.

## Known limits
- Contained rows keep the maximum width the stage gives them, so on wide widths their content can be narrower than the
  chosen width (for example 1248 px at 1280 px while the element frames are shown).
- CMS Widgets in columns (row > column group > column line > column) are laid out by the CMS Widget previews at the
  width they have on the storefront (the share of their column in the chosen page width) and shown scaled down to fit
  the narrower element, so text wraps like on the storefront but looks smaller. Page Builder does not let a column
  group be dropped into a column, so this is the deepest nesting that is covered. Anything nested deeper, and other
  Page Builder elements in columns, is shown at the width the stage gives it (about 62 px narrower per level).

## Configuration
Stores → Configuration → General → Content Management → **Page Builder Preview Widths**
(`cms/pagebuilder_viewports/presets`): one preset per line, `Label|width in px`. Invalid or duplicate lines are ignored.
Default: Desktop large 2560, Desktop wide 1920, Desktop 1536, Laptop 1280, Tablet landscape 1024, Tablet portrait 768,
Mobile large 430, Mobile 390, Mobile small 360.

## How it works
- `Plugin\StageConfigPlugin` adds the presets to Page Builder's JS config (`mageosViewportPresets`).
- A RequireJS mixin on `Magento_PageBuilder/js/page-builder` replaces `viewportTemplate`. The new template renders the
  previously configured template first (Page Builder's switcher, or the CMS Widget previews' one with its
  "Preview widgets as" store selector) and appends the picker, so both can coexist. The module is loaded after
  `MageOS_PageBuilderWidget` (see `etc/module.xml`) so that its mixin is applied last.
- `js/viewport/picker.js` holds the state. It sets the config value `viewportWidth` and triggers the event
  `stage:viewportWidthChangeAfter` whenever the width changes. When the "Hide element frames" button of
  `mage-os/module-page-builder-widget` triggers `stage:framesHiddenChangeAfter`, it measures the stage frame again
  (0 px while the frames are hidden).

## Integration with MageOS_PageBuilderWidget
The CMS Widget previews are rendered in iframes. To follow the chosen width, `mage-os/module-page-builder-widget` 2.0
reads `viewportWidth` in `preview/frame.js` and listens to `stage:viewportWidthChangeAfter` in
`content-type/widget/preview.js`. Its "Hide element frames" button hides the stage frames; the width picker then
measures the frame again, so the content keeps exactly the chosen width. With an older version the module still works, but the widget iframes stay at 767 px
below 768 px.

## Installation
```
composer require mage-os/module-page-builder-viewports
bin/magento module:enable MageOS_PageBuilderViewports
bin/magento setup:upgrade
bin/magento cache:flush
```
In production mode also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

## Troubleshooting
- **The Width list is not in the stage header.** The browser or the store still serves the old admin scripts. In
  developer mode delete `pub/static/adminhtml/*/*/*/requirejs-config.js` and `css/styles.css` (or the whole
  `pub/static/adminhtml` and `var/view_preprocessed`), then reload the admin page with the browser cache bypassed. In
  production mode deploy the static content again.
- **A width is chosen but the stage keeps its old width.** Same cause: an old `styles.css` without the module's
  styles. Clear it as above.
- **The content is narrower than a wide chosen width.** The row is a contained row; see "Known limits".
- **The CMS Widget previews stay narrow.** They follow the width only with `mage-os/module-page-builder-widget` 2.0.

## Tests
In a store: `vendor/bin/phpunit -c dev/tests/unit/phpunit.xml.dist vendor/mage-os/module-page-builder-viewports/Test/Unit`.
On their own: `composer install` in the module folder, then `vendor/bin/phpunit` (and `vendor/bin/phpstan`,
`vendor/bin/phpcs` for the checks CI runs).

## Changelog, security and license
- Changes: [CHANGELOG](CHANGELOG.md)
- Reporting a vulnerability: [SECURITY](SECURITY.md)
- License: [OSL-3.0](LICENSE)
