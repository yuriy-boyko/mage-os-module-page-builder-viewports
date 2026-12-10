# MageOS_PageBuilderViewports

More preview widths for the Page Builder stage. **Preview only**: it does not change the saved content and does not
add Page Builder viewports (no per-size styles, no "hide on tablet").

## What it does
- Adds a **Width** list to the stage header (after the Desktop/Mobile buttons) with the configured presets, a field for
  any width (240–3840 px, confirm with Enter) and a **×** button that goes back to the default desktop view.
- The canvas width comes from a CSS variable (`--mageos-pbv-width`) instead of Page Builder's hard-coded 768 px. The
  canvas is made wider by the frame the stage draws around full-width and full-bleed rows (`--mageos-pbv-chrome`,
  about 34 px), so the content of such a row has exactly the chosen width, like the page on the storefront. The frame
  is measured from the stage when a width is chosen, not hard-coded (34 px is only the fallback).
- Up to 767 px (Page Builder's mobile maximum) the stage switches to Page Builder's *mobile* viewport, wider widths use
  *desktop*. Page Builder's real media queries and per-viewport styles therefore keep working.
- Page Builder's own Desktop and Mobile buttons reset the picker.

## Known limits
- Contained rows have almost no frame, so they are about 32 px wider than the chosen width.
- CMS Widgets in columns (row > column group > column line > column) are laid out by the CMS Widget previews at the
  width they have on the storefront (the share of their column in the chosen page width) and shown scaled down to fit
  the narrower element, so text wraps like on the storefront but looks smaller. Page Builder does not let a column
  group be dropped into a column, so this is the deepest nesting that is covered. Anything nested deeper, and other
  Page Builder elements in columns, is shown at the width the stage gives it (about 62 px narrower per level).

## Configuration
Stores → Configuration → General → Content Management → **Page Builder Preview Widths**
(`cms/pagebuilder_viewports/presets`): one preset per line, `Label|width in px`. Invalid or duplicate lines are ignored.
Default: Desktop wide 1920, Desktop 1536, Laptop 1280, Tablet landscape 1024, Tablet portrait 768, Mobile large 430,
Mobile 390, Mobile small 360.

## How it works
- `Plugin\StageConfigPlugin` adds the presets to Page Builder's JS config (`mageosViewportPresets`).
- A RequireJS mixin on `Magento_PageBuilder/js/page-builder` replaces `viewportTemplate`. The new template renders the
  previously configured template first (Page Builder's switcher, or the CMS Widget previews' one with its
  "Preview widgets as" store selector) and appends the picker, so both can coexist. The module is loaded after
  `MageOS_PageBuilderWidget` (see `etc/module.xml`) so that its mixin is applied last.
- `js/viewport/picker.js` holds the state. It sets the config value `viewportWidth` and triggers the event
  `stage:viewportWidthChangeAfter` whenever the width changes.

## Integration with MageOS_PageBuilderWidget
The CMS Widget previews are rendered in iframes. To follow the chosen width, the fork of `module-page-builder-widget`
reads `viewportWidth` in `preview/frame.js` and listens to `stage:viewportWidthChangeAfter` in
`content-type/widget/preview.js`. Without that version the module still works, but the widget iframes stay at 767 px
below 768 px.

## Installation and notes
- `bin/magento setup:upgrade`, `setup:di:compile`, `cache:flush`.
- In developer mode, if the picker or its styles do not appear, delete
  `pub/static/adminhtml/*/*/*/requirejs-config.js` and `css/styles.css`, then reload the admin page with the browser
  cache bypassed.
- Tests: `vendor/bin/phpunit app/code/MageOS/PageBuilderViewports/Test/Unit`.
