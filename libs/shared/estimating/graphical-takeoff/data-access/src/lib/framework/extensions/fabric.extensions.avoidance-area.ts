import { Injectable } from '@angular/core';
import {
  AnnotationGroupType,
  AnnotationType,
  AvoidanceAreaAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsAvoidanceArea {
  initialize() {
    const extension: Partial<AvoidanceAreaAnnotation> = {
      type: AnnotationType.avoidanceArea,
      groupType: AnnotationGroupType.avoidanceArea,

      // @ts-ignore: initialize signature is different from fabric.Object
      initialize(points: { x: number; y: number }[], options?) {
        options || (options = {});
        this.callSuper('initialize', points, options);
        this.set('customDescription', options.customDescription || '');
        this.set('fontSize', 20);
        this.set('fontFamily', options.fontFamily || 'Helvetica');
        this.set('fontWeight', options.fontWeight || 'normal');
        this.set('type', AnnotationType.avoidanceArea);
      },

      toObject() {
        return fabric.util.object.extend(this.callSuper('toObject'), {
          customDescription: this.get('customDescription'),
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
        ctx.fillText(this.customDescription, -this.width / 2 + 5, -this.height / 2 + Number(this.fontSize) + 5);
      },
    };

    fabric.AvoidanceArea = fabric.util.createClass(fabric.Polygon, extension);

    fabric.AvoidanceArea.fromObject = function (object, callback?) {
      return fabric.Object._fromObject('AvoidanceArea', object, callback, 'points') as fabric.AvoidanceArea;
    };
  }
}
