import { fabric } from 'fabric';
import { PolyVertex } from 'fabric/fabric-impl';

export class FabricExtensionsPolyVertex {
  static initialize() {
    if (fabric.PolyVertex) {
      return;
    }

    const extension: Partial<PolyVertex> = {
      type: 'polyVertex',

      initialize(options) {
        options || (options = {});
        this.callSuper('initialize', options);
        this.set('x', this.left), this.set('y', this.top), this.set('polygon', options.polygon);
      },

      toObject() {
        return fabric.util.object.extend(this.callSuper('toObject'), undefined);
      },

      setPointCoordinates(newLeft, newTop) {
        this.set('x', newLeft);
        this.set('y', newTop);
        this.set('left', newLeft);
        this.set('top', newTop);
      },

      _render(ctx) {
        this.callSuper('_render', ctx);
      },
    };

    fabric.PolyVertex = fabric.util.createClass(fabric.Circle, extension);

    fabric.PolyVertex.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('PolyVertex', object, callback, forceAsync) as fabric.PolyVertex;
    };
  }
}

declare global {
  namespace fabric {
    class PolyVertex extends fabric.Circle {
      readonly type: 'polyVertex';
      constructor(
        points: Array<{ x: number; y: number }>,
        options?: IPolylineOptions & { label?: string; fontSize?: number; fontFamily?: string; fontWeight?: string }
      );
      initialize(this: PolyVertex, options?: ICircleOptions & { polygon?: any });
      setPointCoordinates(this: PolyVertex, newLeft: number, newTop: number);
      x: number;
      y: number;
      polygon: any;
    }
  }
}
