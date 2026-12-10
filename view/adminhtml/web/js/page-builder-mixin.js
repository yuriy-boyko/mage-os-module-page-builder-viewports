/**
 * Adds the width picker to the stage header, after the viewport buttons (and after anything another module, like the
 * CMS Widget previews, already put there).
 */
define([
    'MageOS_PageBuilderViewports/js/viewport/picker'
], function (Picker) {
    'use strict';

    var DEFAULT_TEMPLATE = 'Magento_PageBuilder/viewport/switcher';

    return function (PageBuilder) {
        var previous = Object.getOwnPropertyDescriptor(PageBuilder.prototype, 'viewportTemplate'),
            previousTemplate = previous && previous.get ? previous.get.call(PageBuilder.prototype) : DEFAULT_TEMPLATE;

        Object.defineProperty(PageBuilder.prototype, 'viewportTemplate', {
            configurable: true,

            /**
             * @returns {String}
             */
            get: function () {
                return 'MageOS_PageBuilderViewports/viewport-switcher';
            }
        });
        PageBuilder.prototype.mageosViewportPreviousTemplate = previousTemplate;

        Object.defineProperty(PageBuilder.prototype, 'mageosViewportPicker', {
            configurable: true,

            /**
             * One picker per stage, created when the header is first drawn
             *
             * @returns {Object}
             */
            get: function () {
                if (!this._mageosViewportPicker) {
                    this._mageosViewportPicker = new Picker(this);
                }

                return this._mageosViewportPicker;
            }
        });

        return PageBuilder;
    };
});
