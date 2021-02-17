(function (global) {

    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.StickyNote) {
        fabric.warn('fabric.StickyNote is already defined');
        return;
    }

    var stateProperties = fabric.Object.prototype.stateProperties.concat();
    stateProperties.push('rx', 'ry', 'x', 'y', 'text');

    /**
     * StickyNote class
     * Creates a rectangle with text
     * @class fabric.StickyNote
     * @extends fabric.Textbox
     */

    fabric.StickyNote = fabric.util.createClass(fabric.Textbox, {
        type: 'stickyNote',
        groupType: 'stickyNote',
        initialize: function (options) {
            options || (options = {});
            options.textBackgroundColor = options.backgroundColor;
            options.fill = options.stroke; //text box uses fill for the text color we use stroke in the color picker ui, yay for confusion
            options.padding = 5;
            this.callSuper('initialize', options.text, options);         
        },
        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'));
        },
        _render: function (ctx) {
            this.textBackgroundColor = this.backgroundColor;
            
            this.fill = this.stroke;
            this.padding = 5;
            this.callSuper('_render', ctx);
        }
    });

    fabric.StickyNote.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('StickyNote', object, callback, forceAsync);
    };

})(typeof exports !== 'undefined' ? exports : this);