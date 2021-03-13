(function (global) {
    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.RectangleWorkspace) {
        fabric.warn('fabric.RectangleWorkspace is already defined');
        return;
    }

    var stateProperties = fabric.Object.prototype.stateProperties.concat();
    stateProperties.push('rx', 'ry', 'x', 'y', 'label', 'fontSize', 'fontFamily', 'fontWeight');

    /**
     * WorkSpace class
     * creates a rectangle that supports a label and optional scale
     * @class fabric.RectangleWorkspace
     * @extends fabric.Rect
     */
    fabric.RectangleWorkspace = fabric.util.createClass(fabric.Rect, {
        type: 'rectangleWorkspace',
        groupType: 'rectangleWorkspace',
        initialize: function (options) {
            options || (options = {});
            this.callSuper('initialize', options);
            this.set('label', options.label || '');
            this.set('fontSize', options.fontSize || 10);
            this.set('fontFamily', options.fontFamily || 'Helvetica');
            this.set('fontWeight', options.fontWeight || 'normal');
            this.set('type',  'rectangleWorkspace');
        },
        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'), {
                label: this.get('label'),
                fontSize: this.get('fontSize'),
                fontFamily: this.get('fontFamily'),
                fontWeight: this.get('fontWeight'),
                type:this.get('type')
            });
        },
        _render: function (ctx) {
            this.callSuper('_render', ctx);
            ctx.font = this.fontWeight + ' ' + this.fontSize + 'px ' + this.fontFamily;
            ctx.fillStyle = this.stroke;
            ctx.opacity = 1;
            ctx.fillText(this.label, -this.width / 2 + 5, -this.height / 2 + Number(this.fontSize) +5);
        }
    });

    fabric.RectangleWorkspace.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('RectangleWorkspace', object, callback, forceAsync);
    };

})(typeof exports !== 'undefined' ? exports : this);