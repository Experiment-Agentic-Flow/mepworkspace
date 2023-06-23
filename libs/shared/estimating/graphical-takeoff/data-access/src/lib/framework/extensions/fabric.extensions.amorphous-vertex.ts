import { fabric } from 'fabric';
import { AmorphousVertex } from 'fabric/fabric-impl';

export class FabricExtensionsAmorphousVertex {
  static initialize() {
    if (fabric.AmorphousVertex) {
      return;
    }

    const extension: Partial<AmorphousVertex> = {
      type: 'amorphousVertex',
      initialize: function (options) {
        options ||= {};
        this.callSuper('initialize', options);
      },
      toObject: function (this: AmorphousVertex) {
        return fabric.util.object.extend(this.callSuper('toObject'), {});
      },
      _render: function (this: AmorphousVertex, ctx) {
        ctx.fillStyle = this.stroke;
        ctx.lineWidth = 2;

        ctx.save();

        if (this.lineEnding === 'singleLine') {
          ctx.beginPath();
          ctx.moveTo(0, -20);

          ctx.lineTo(0, 20);

          ctx.stroke();
          ctx.closePath();
        } else if (this.lineEnding === 'doubleLine') {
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
        } else {
          ctx.fillRect(-5, -5, 10, 10); //square
        }

        ctx.restore();
      },
    };

    fabric.AmorphousVertex = fabric.util.createClass(fabric.Object, extension);

    fabric.AmorphousVertex.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('AmorphousVertex', object, callback, forceAsync) as fabric.AmorphousVertex;
    };
  }
}

declare global {
  namespace fabric {
    class AmorphousVertex extends fabric.Object {
      readonly type: 'amorphousVertex';
      lineEnding: 'singleLine' | 'doubleLine' | 'circle' | 'arrow' | 'reverseArrow';
      static fromObject(object: any, callback?: any, forceAsync?: any): AmorphousVertex;
      constructor(options?: ICircleOptions & { polygon?: any });
      initialize(this: AmorphousVertex, options?: IObjectOptions);
    }
  }
}
