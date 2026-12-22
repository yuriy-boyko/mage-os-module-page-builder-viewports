# Changelog

All notable changes to this module are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.2] - 2026-12-22

### Added
- A message under the width field when the typed width is out of range (320 to 3840 px). It was ignored silently.
- Translations of the "Page Builder Preview Widths" setting.
- Default preset "Desktop large" (2560 px). Presets already saved in a store do not change.

### Changed
- The smallest width is 320 px instead of 240 px, which no common phone needs. Presets below 320 px are ignored.

### Fixed
- On narrower screens the template buttons of the stage header covered the width picker. The header now wraps.
- A width wider than the stage cut off the CMS Widget previews. The canvas now has the chosen width and the stage
  scrolls sideways.
- With the Mage-OS admin theme (M137) the content was narrower than the chosen width, because the theme pads the stage
  canvas.

## [0.1.1] - 2026-12-16

### Added
- The width picker measures the stage frame again when the "Hide element frames" button of
  `mage-os/module-page-builder-widget` hides or shows the frames (event `stage:framesHiddenChangeAfter`), so the content
  keeps exactly the chosen width.

### Changed
- The stage header is aligned to the left instead of centered, so the controls added to it fit.

## [0.1.0] - 2026-12-12

### Added
- A **Width** list in the header of the Page Builder stage with configurable presets, a field for any width
  (240 to 3840 px) and a button back to the default view. Preview only: nothing is saved in the content.
- The stage frame around full-width and full-bleed rows is measured, so their content has exactly the chosen width.
- Presets in Stores > Configuration > General > Content Management > Page Builder Preview Widths.
- CMS Widget previews of `mage-os/module-page-builder-widget` 2.0 follow the chosen width.
- CI (`.github/workflows/check-extension.yaml`): the check-extension workflow of `graycoreio/github-actions-magento2`
  on the supported Magento and Mage-OS versions and on the lowest allowed one (Magento 2.4.7-p10, the latest patch
  of 2.4.7, with PHP 8.2), PHPStan level 8 and `composer audit`; Dependabot for Composer and the actions.
- `LICENSE` (OSL-3.0), `SECURITY.md`, `phpstan.neon`, `phpcs.xml.dist`, `phpunit.xml.dist`, `.gitattributes`.
- Requires Magento 2.4.7 or later and PHP 8.2 or later.
- The width picker has its own light surface with dark text, readable on the dark stage header of `Magento/backend`
  and on the light one of the Mage-OS admin theme.

[Unreleased]: https://github.com/yuriy-boyko/mage-os-module-page-builder-viewports/compare/0.1.2...HEAD
[0.1.2]: https://github.com/yuriy-boyko/mage-os-module-page-builder-viewports/compare/0.1.1...0.1.2
[0.1.1]: https://github.com/yuriy-boyko/mage-os-module-page-builder-viewports/compare/0.1.0...0.1.1
[0.1.0]: https://github.com/yuriy-boyko/mage-os-module-page-builder-viewports/releases/tag/0.1.0
