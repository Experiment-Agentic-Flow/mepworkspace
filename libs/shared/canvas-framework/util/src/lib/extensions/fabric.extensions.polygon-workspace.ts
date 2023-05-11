import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { fabric } from 'fabric';
import { PolygonWorkspace } from 'fabric/fabric-impl';

export class FabricExtensionsPolygonWorkspace {
  static initialize(force = false) {
    if (!force && fabric.PolygonWorkspace) {
      return;
    }

    const extension: Partial<PolygonWorkspace> = {
      type: 'polygonWorkspace',
      groupType: 'polygonWorkspace',

      cacheProperties: fabric.Polygon.prototype.cacheProperties.concat('label'),

      initialize(points, options?) {
        options || (options = {});
        this.callSuper('initialize', points, options);
        this.set('label', options.label || '');
        this.set('fontSize', options.fontSize || 10);
        this.set('fontFamily', options.fontFamily || 'Helvetica');
        this.set('fontWeight', options.fontWeight || 'normal');
        this.set('type', 'polygonWorkspace');
      },
      toObject() {
        return fabric.util.object.extend(this.callSuper('toObject'), {
          label: this.get('label'),
          fontSize: this.get('fontSize')?.toString(),
          fontFamily: this.get('fontFamily'),
          fontWeight: this.get('fontWeight'),
          type: this.get('type'),
        });
      },
      _render(ctx) {
        this.callSuper('_render', ctx);
        ctx.font = this.fontWeight + ' ' + this.fontSize + 'px ' + this.fontFamily;
        ctx.fillStyle = this.stroke;
        ctx.fillText(this.label, -this.width / 2 + 5, -this.height / 2 + Number(this.fontSize) + 5);
      },
    };

    fabric.PolygonWorkspace = fabric.util.createClass(fabric.Polygon, extension);

    fabric.PolygonWorkspace.fromObject = function (object, callback?) {
      return fabric.Object._fromObject('PolygonWorkspace', object, callback, 'points') as fabric.PolygonWorkspace;
    };
  }
}

declare global {
  namespace fabric {
    class PolygonWorkspace extends fabric.Polygon {
      readonly type: 'polygonWorkspace';
      readonly groupType: 'polygonWorkspace';
      detailScale: Scale;
      label: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
      constructor(
        points: Array<{ x: number; y: number }>,
        options?: IPolylineOptions & { label?: string; fontSize?: number; fontFamily?: string; fontWeight?: string }
      );
      initialize(
        this: PolygonWorkspace,
        points,
        options?: IPolylineOptions & { label?: string; fontSize?: number; fontFamily?: string; fontWeight?: string }
      );
    }
  }
}
