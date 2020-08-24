(function (global) {

    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.DoubleArrowLine) {
        fabric.warn('fabric.DoubleArrowLine is already defined');
        return;
    }

    /**
     * DoubleArrowLine class
     * @class fabric.DoubleArrowLine
     * @extends fabric.Line
     */
    fabric.DoubleArrowLine = fabric.util.createClass(fabric.Line, {

        type: 'doubleArrowLine',

        initialize: function (element, options) {
            options || (options = {});
            this.callSuper('initialize', element, options);
        },

        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'));
        },

        _render: function (ctx) {

            this.callSuper('_render', ctx);

            ctx.save();

            var xDiff = this.x2 - this.x1;
            var yDiff = this.y2 - this.y1;
            var angle = Math.atan2(yDiff, xDiff);
            ctx.translate((this.x2 - this.x1) / 2, (this.y2 - this.y1) / 2);
            ctx.rotate(angle);

            ctx.beginPath();
            ctx.moveTo(5, 0);
            ctx.lineTo(-10, 5);
            ctx.lineTo(-10, -5);
            ctx.closePath();
            ctx.fillStyle = this.stroke;
            ctx.fill();

            ctx.restore();

        }
    });

    fabric.DoubleArrowLine.fromObject = function (object) {
        return new fabric.DoubleArrowLine([object.x1, object.y1, object.x2, object.y2], object);
    };



})(typeof exports !== 'undefined' ? exports : this);