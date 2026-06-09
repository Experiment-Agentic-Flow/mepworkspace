import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';
import { PolygonWorkspace } from 'fabric/fabric-impl';
import { workspaceSelectionExtension } from '../utils/workspace-selection.util';

export class FabricExtensionsPolygonWorkspace {
  static initialize(force = false) {
    if (!force && fabric.PolygonWorkspace) {
      return;
    }

    const extension: Partial<PolygonWorkspace> = {
      type: AnnotationType.polygonWorkspace,
      groupType: AnnotationGroupType.polygonWorkspace,

      cacheProperties: fabric.Polygon.prototype.cacheProperties.concat('label'),

      // @ts-ignore: initialize signature is different from fabric.Object
      initialize(points: { x: number; y: number }[], options?) {
        options || (options = {});
        this.callSuper('initialize', points, options);
        this.set('label', options.label || '');
        this.set('fontSize', 20);
        this.set('fontFamily', options.fontFamily || 'Helvetica');
        this.set('fontWeight', options.fontWeight || 'normal');
        this.set('type', AnnotationType.polygonWorkspace);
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

      ...workspaceSelectionExtension,
    };

    fabric.PolygonWorkspace = fabric.util.createClass(fabric.Polygon, extension);

    fabric.PolygonWorkspace.fromObject = function (object, callback?) {
      return fabric.Object._fromObject('PolygonWorkspace', object, callback, 'points') as fabric.Polygon;
    };
  }
}
