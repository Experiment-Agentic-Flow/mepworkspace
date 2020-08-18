(function (global) {
    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.AmorphousVertex) {
        fabric.warn('fabric.AmorphousVertex is already defined');
        return;
    }

    var stateProperties = fabric.Object.prototype.stateProperties.concat();
    stateProperties.push('rx', 'ry', 'x', 'y');

    /**
     * AmorphousVertex class
     * custom shape with the behavioral properties of a circle, can be attached to lines
     * lineEnding property determines what shape to draw: 'singleLine', 'doubleLine', 'circle', 'arrow', 'reverseArrow'
     * if no lineEnding provided, vertex will default to a square
     * @class fabric.AmorphousVertex
     * @extends fabric.Object
     */
    fabric.AmorphousVertex = fabric.util.createClass(fabric.Object, {
        type: 'amorphousVertex',
        initialize: function (options) {
            options || (options = {});
            this.callSuper('initialize', options);

        },
        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'), {});
        },
        _render: function (ctx) {
      
            ctx.fillStyle = this.stroke;
            ctx.stokeStyle = this.stroke;
            ctx.lineWidth = 2;

            ctx.save();

            if (this.lineEnding === 'singleLine') {
                ctx.beginPath();
                ctx.moveTo(0, -20);

                ctx.lineTo(0, 20);

                ctx.stroke();
                ctx.closePath();
            } else if(this.lineEnding === 'doubleLine') {
                ctx.beginPath();
                ctx.moveTo(0, -20);

                ctx.lineTo(0, 20);

                ctx.stroke();
                ctx.closePath();

                ctx.beginPath();
                ctx.moveTo(-7, 7);
                ctx.lineTo(7, -7);
                ctx.stroke();
                ctx.closePath(); 
            } else if (this.lineEnding === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, 4, 0, 2 * Math.PI, false);
                ctx.fill();
                ctx.stroke();
                ctx.closePath();
            } else if (this.lineEnding === 'arrow') {
                ctx.beginPath();
                ctx.moveTo(0, -4);
                ctx.lineTo(0, 4);
                ctx.stroke();
                ctx.closePath();

                ctx.beginPath();
                ctx.moveTo(0, 1.5);
                ctx.lineTo(-20, 8);
                ctx.lineTo(-20, -8);
                ctx.lineTo(0, -1.5);
                ctx.closePath();

                ctx.fillStyle = this.stroke;
                ctx.fill();
            } else if (this.lineEnding === 'reverseArrow') {
                ctx.beginPath();
                ctx.moveTo(0, -4);
                ctx.lineTo(0, 4);
                ctx.stroke();
                ctx.closePath();

                ctx.beginPath();
                ctx.moveTo(0, 1.5);
                ctx.lineTo(20, 8);
                ctx.lineTo(20, -8);
                ctx.lineTo(0, -1.5);
                ctx.closePath();

                ctx.fillStyle = this.stroke;
                ctx.fill();
            }
            else {
                ctx.fillRect(-5, -5, 10, 10); //square
            }
     

            ctx.restore();

        }
    });

    fabric.AmorphousVertex.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('AmorphousVertex', object, callback, forceAsync);
    }

})(typeof exports !== 'undefined' ? exports : this);