/**
 * Width picker of the Page Builder stage.
 *
 * It only changes how wide the stage canvas is. Page Builder keeps its own two viewports: a width up to its mobile
 * maximum (767 px) switches it to "mobile", anything wider to "desktop", so the stage shows what the storefront shows
 * at that width and nothing new is stored in the content. Page Builder's own Desktop and Mobile buttons reset the
 * picker. The chosen width is also published as config "viewportWidth" and the event
 * "stage:viewportWidthChangeAfter", so content that renders itself (the CMS Widget previews) can follow it.
 *
 * When the stage frames are hidden or shown ("Hide element frames" of mage-os/module-page-builder-widget, event
 * "stage:framesHiddenChangeAfter"), the frame around the content is measured again so it keeps the chosen width.
 */
define([
    'knockout',
    'mage/translate',
    'Magento_PageBuilder/js/config',
    'Magento_PageBuilder/js/events'
], function (ko, $t, Config, events) {
    'use strict';

    var MIN_WIDTH = 320,
        MAX_WIDTH = 3840,
        DEFAULT_MOBILE_MAX = 767;

    /**
     * @param {HTMLElement} element
     * @returns {Number} width of the left and right borders of the element
     */
    function borderWidth(element) {
        var style = window.getComputedStyle(element);

        return (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);
    }

    /**
     * @param {HTMLElement|null} row element with data-content-type="row"
     * @returns {Boolean} whether the row spans the whole canvas (full-width or full-bleed appearance)
     */
    function isFullWidthRow(row) {
        var appearance = row ? row.getAttribute('data-appearance') : null;

        return appearance === 'full-width' || appearance === 'full-bleed';
    }

    /**
     * Width the stage itself takes around the content of a full-width or full-bleed row: the frame of the canvas, of
     * the row (affordance) and of the element. The canvas is made that much wider, so the content has the chosen
     * width, like the page on the storefront. Measured from the stage, not assumed, because it depends on the Page
     * Builder version and the admin theme.
     *
     * @param {HTMLElement} wrapper stage wrapper
     * @returns {Number|null} null when the stage has no CMS Widget placed directly in such a row yet
     */
    function measureChrome(wrapper) {
        var canvas = wrapper.querySelector('.pagebuilder-canvas'),
            widgets = wrapper.querySelectorAll('[data-content-type="widget"]'),
            i,
            row,
            item;

        for (i = 0; i < widgets.length; i++) {
            item = widgets[i].closest('.pagebuilder-content-type') || widgets[i];
            row = item.closest('.pagebuilder-affordance-row');
            // an element placed directly in the row (not in columns, which add frames of their own), in a full-width
            // or full-bleed row: a contained row has a maximum width, so it gives a wrong frame on a wide canvas
            if (row && canvas && row.clientWidth && !item.closest('[data-content-type="column-group"]')
                && isFullWidthRow(item.closest('[data-content-type="row"]'))) {
                return Math.round(canvas.getBoundingClientRect().width - row.clientWidth + borderWidth(item));
            }
        }

        return null;
    }

    /**
     * Measures the frame again (it changes when the frames are hidden or shown). Without a CMS Widget to measure from:
     * no frame while the frames are hidden ('Hide element frames' of mage-os/module-page-builder-widget), otherwise the
     * style sheet's default.
     *
     * @param {HTMLElement} wrapper stage wrapper
     */
    function updateChrome(wrapper) {
        var chrome = measureChrome(wrapper);

        if (chrome === null && wrapper.classList.contains('mageos-pbw-frameless')) {
            chrome = 0;
        }
        if (chrome !== null) {
            wrapper.style.setProperty('--mageos-pbv-chrome', chrome + 'px');
        } else {
            wrapper.style.removeProperty('--mageos-pbv-chrome');
        }
    }

    /**
     * Puts the chosen width on the stage wrapper: the style sheet reads it from a CSS variable
     */
    ko.bindingHandlers.mageosPbvStage = {
        /**
         * @param {HTMLElement} element
         * @param {Function} valueAccessor
         */
        update: function (element, valueAccessor) {
            var width = parseInt(ko.unwrap(valueAccessor()), 10) || 0,
                wrapper = element.closest('.pagebuilder-stage-wrapper');

            if (!wrapper) {
                return;
            }
            wrapper.classList.toggle('mageos-pbv-custom', width > 0);
            if (width > 0) {
                wrapper.style.setProperty('--mageos-pbv-width', width + 'px');
                updateChrome(wrapper);
            } else {
                wrapper.style.removeProperty('--mageos-pbv-width');
            }
        }
    };

    // stage frames hidden or shown (mage-os/module-page-builder-widget): measure the frame again, after the change
    events.on('stage:framesHiddenChangeAfter', function () {
        document.querySelectorAll('.pagebuilder-stage-wrapper.mageos-pbv-custom').forEach(updateChrome);
    });

    /**
     * @param {*} presets from the stage configuration
     * @returns {Array} valid presets: {label, width}
     */
    function normalizePresets(presets) {
        var seen = {};

        return (Array.isArray(presets) ? presets : []).filter(function (preset) {
            var width = parseInt(preset && preset.width, 10);

            if (!preset || !preset.label || !width || width < MIN_WIDTH || width > MAX_WIDTH || seen[width]) {
                return false;
            }
            seen[width] = true;
            preset.width = width;

            return true;
        });
    }

    /**
     * @param {PageBuilder} pageBuilder
     * @constructor
     */
    function Picker(pageBuilder) {
        var self = this,
            presets = normalizePresets(Config.getConfig('mageosViewportPresets'));

        this.pageBuilder = pageBuilder;
        this.minWidth = MIN_WIDTH;
        this.maxWidth = MAX_WIDTH;
        this.width = ko.observable(0);
        this.customValue = ko.observable('');
        // message under the field while the width typed in it is out of range
        this.customError = ko.observable('');
        this.customValue.subscribe(function () {
            self.customError('');
        });
        this.applying = false;

        this.options = ko.pureComputed(function () {
            var width = self.width(),
                list = [{label: $t('Page Builder default'), value: '0'}];

            presets.forEach(function (preset) {
                list.push({label: preset.label + ' · ' + preset.width + ' px', value: String(preset.width)});
            });
            if (width && !presets.some(function (preset) {
                return preset.width === width;
            })) {
                list.push({label: $t('Custom') + ' · ' + width + ' px', value: String(width)});
            }

            return list;
        });

        this.selected = ko.pureComputed({
            /**
             * @returns {String}
             */
            read: function () {
                return String(self.width());
            },

            /**
             * @param {String} value
             */
            write: function (value) {
                self.setWidth(parseInt(value, 10) || 0);
            }
        });

        // Page Builder's own Desktop / Mobile buttons: back to its normal sizes
        events.on('stage:' + pageBuilder.id + ':viewportChangeAfter', function () {
            if (self.applying) {
                return;
            }
            self.customValue('');
            if (self.width()) {
                self.width(0);
                Config.setConfig({viewportWidth: 0});
                events.trigger('stage:viewportWidthChangeAfter', {width: 0});
            }
        });
    }

    /**
     * @returns {Number} widest width that Page Builder treats as mobile
     */
    Picker.prototype.getMobileMax = function () {
        var viewports = Config.getConfig('viewports') || {},
            max = parseInt((((viewports.mobile || {}).conditions) || {})['max-width'], 10);

        return max || DEFAULT_MOBILE_MAX;
    };

    /**
     * @param {Number} width in px; 0 for Page Builder's default
     */
    Picker.prototype.setWidth = function (width) {
        var viewports = Config.getConfig('viewports') || {},
            viewport;

        width = parseInt(width, 10) || 0;
        if (width && (width < MIN_WIDTH || width > MAX_WIDTH)) {
            return;
        }
        this.customValue('');
        this.applying = true;
        try {
            this.width(width);
            // before the viewport switch: content that renders itself on the switch must already see the width
            Config.setConfig({viewportWidth: width});
            // 0 (Page Builder default) is the desktop view
            viewport = width && width <= this.getMobileMax() ? 'mobile' : this.pageBuilder.defaultViewport;
            if (viewports[viewport] && this.pageBuilder.viewport() !== viewport) {
                this.pageBuilder.toggleViewport(viewport);
            }
        } finally {
            this.applying = false;
        }
        // other modules (CMS Widget previews) size their content from this
        events.trigger('stage:viewportWidthChangeAfter', {width: width});
    };

    /**
     * Width typed in the field; out of range it stays in the field, with a message
     */
    Picker.prototype.applyCustom = function () {
        var width = parseInt(this.customValue(), 10);

        if (isNaN(width)) {
            return;
        }
        if (width < MIN_WIDTH || width > MAX_WIDTH) {
            this.customError($t('Enter a width from %1 to %2 px.').replace('%1', MIN_WIDTH).replace('%2', MAX_WIDTH));

            return;
        }
        this.setWidth(width);
    };

    /**
     * @param {Object} data
     * @param {KeyboardEvent} event
     * @returns {Boolean} true to let the browser handle the key
     */
    Picker.prototype.onCustomKey = function (data, event) {
        if (event.key === 'Enter') {
            this.applyCustom();

            return false;
        }

        return true;
    };

    Picker.prototype.reset = function () {
        this.setWidth(0);
    };

    return Picker;
});
