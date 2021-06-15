import { fabric } from 'fabric';
import { RectangleWorkspace } from 'fabric/fabric-impl';

export class FabricExtensionsRectangleWorkspace {
  /**
   * @param force if true, reinitializes even if it is already initialized
   */
  static initialize(force = false) {
    if (!force && fabric.RectangleWorkspace) {
      return;
    }

    const extension: Partial<RectangleWorkspace> = {
      type: 'rectangleWorkspace',
      groupType: 'rectangleWorkspace',

      cacheProperties: fabric.Rect.prototype.cacheProperties.concat('label'),

      initialize(options) {
        options || (options = {});
        this.callSuper('initialize', options);
        this.set('label', options.label || '');
        this.set('fontSize', options.fontSize || 10);
        this.set('fontFamily', options.fontFamily || 'Helvetica');
        this.set('fontWeight', options.fontWeight || 'normal');
        this.set('type', 'rectangleWorkspace');
      },

      toObject() {
        return fabric.util.object.extend(this.callSuper('toObject'), {
          label: this.get('label'),
          fontSize: this.get('fontSize'),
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

    fabric.RectangleWorkspace = fabric.util.createClass(fabric.Rect, extension);

    fabric.RectangleWorkspace.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('RectangleWorkspace', object, callback, forceAsync) as fabric.RectangleWorkspace;
    };
  }
}

declare global {
  namespace fabric {
    class RectangleWorkspace extends fabric.Rect {
      readonly type: 'rectangleWorkspace';
      readonly groupType: 'rectangleWorkspace';
      constructor(
        options?: IRectOptions & { label?: string; fontSize?: number; fontFamily?: string; fontWeight?: string }
      );
      initialize(
        this: RectangleWorkspace,
        options?: IRectOptions & { label?: string; fontSize?: number; fontFamily?: string; fontWeight?: string }
      );
      label: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
    }
  }
}
