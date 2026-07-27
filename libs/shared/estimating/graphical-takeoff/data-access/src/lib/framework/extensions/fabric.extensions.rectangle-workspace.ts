import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';
import { workspaceSelectionExtension } from '../utils/workspace-selection.util';

export class FabricExtensionsRectangleWorkspace {
  /**
   * @param force if true, reinitializes even if it is already initialized
   */
  static initialize(force = false) {
    if (!force && fabric.RectangleWorkspace) {
      return;
    }

    const extension: Partial<fabric.RectangleWorkspace> = {
      type: AnnotationType.rectangularWorkspace,
      groupType: AnnotationGroupType.rectangularWorkspace,

      cacheProperties: fabric.Rect.prototype.cacheProperties.concat('label'),

      initialize(this: fabric.RectangleWorkspace, options: Partial<fabric.RectangleWorkspace>) {
        options || (options = {});
        this.callSuper('initialize', options);
        this.set('label', options.label || '');
        this.set('fontSize', 20);
        this.set('fontFamily', options.fontFamily || 'Helvetica');
        this.set('fontWeight', options.fontWeight || 'normal');
        this.set('type', AnnotationType.rectangularWorkspace);
        return this;
      },

      toObject(this: fabric.RectangleWorkspace) {
        return fabric.util.object.extend(this.callSuper('toObject'), {
          label: this.get('label'),
          fontSize: this.get('fontSize'),
          fontFamily: this.get('fontFamily'),
          fontWeight: this.get('fontWeight'),
          type: this.get('type'),
        });
      },

      _render(this: fabric.RectangleWorkspace, ctx) {
        this.callSuper('_render', ctx);
        if (this.isValidSize()) {
          ctx.font = this.fontWeight + ' ' + this.fontSize + 'px ' + this.fontFamily;
          ctx.fillStyle = this.stroke;
          ctx.fillText(this.label, -this.width / 2 + 5, -this.height / 2 + Number(this.fontSize) + 5);
        }
      },

      ...workspaceSelectionExtension,
    };

    fabric.RectangleWorkspace = fabric.util.createClass(fabric.Rect, extension);

    fabric.RectangleWorkspace.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('RectangleWorkspace', object, callback, forceAsync) as fabric.Rect;
    };
  }
}
