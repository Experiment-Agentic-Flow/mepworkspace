(function (global) {

    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.PolyVertex) {
        fabric.warn('fabric.PolyVertex is already defined');
        return;
    }

    /**
     * PolyVertex class
     * creates a circle that acts as a vertex in a polygon, allows resizing the polygon by dragging the polyvertex
     * @class fabric.PolyVertex
     * @extends fabric.Circle
     */
    fabric.PolyVertex = fabric.util.createClass(fabric.Circle, {

        type: 'polyVertex',

        initialize: function (options) {
            options || (options = {});
            this.callSuper('initialize', options);
                this.set('x', this.left),
                this.set('y', this.top),
                this.set('polygon', options.polygon);
        },

        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'));
        },
        setPointCoordinates: function(newLeft, newTop) {
                this.set('x', newLeft);
                this.set('y', newTop);
                this.set('left', newLeft);
                this.set('top', newTop);

            },
        _render: function (ctx) {
            this.callSuper('_render', ctx);
        }
    });

    fabric.PolyVertex.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('PolyVertex', object, callback, forceAsync);
    };


})(typeof exports !== 'undefined' ? exports : this);