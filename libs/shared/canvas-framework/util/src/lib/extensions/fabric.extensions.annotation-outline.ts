import { Injectable, OnDestroy } from '@angular/core';
import { fabric } from 'fabric';
import { AnnotationOutline, IPolylineOptions } from 'fabric/fabric-impl';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsAnnotationOutline implements OnDestroy {
  private outlineConfig = {
    fill: '',
    strokeDashArray: [4, 4],
    stroke: 'rgba(255, 0, 0, 0.5)',
    strokeWidth: 3,
    selectable: false,
  };
  private readonly unsubscribe = new Subject();

  constructor(stateService: StateService) {
    stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((setting) => {
      this.outlineConfig.stroke = setting.outlineColor;
      this.outlineConfig.strokeWidth = setting.strokeWidth;
    });
  }
  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  initializeExtension() {
    const outlineConfig = this.outlineConfig;

    if (fabric.AnnotationOutline) {
      return;
    }

    const extension: Partial<AnnotationOutline> = {
      type: 'outline',

      initialize(points) {
        this.callSuper('initialize', points, getOptions());
        if (this.canvas) {
          this.setCoords();
        }
      },

      toObject() {
        return fabric.util.object.extend(this.callSuper('toObject'), undefined);
      },

      _render(ctx) {
        try {
          const zoomValue = this.canvas.getCanvasPanZoom().zoomValue;
          const scaledStrokeWidth = getOptions().strokeWidth / zoomValue;

          if (this.strokeWidth !== scaledStrokeWidth) {
            this.strokeWidth = scaledStrokeWidth;
            this.dirty = true;
          }
        } catch (err) {
          this.strokeWidth = this.defaultStrokeWidth;
        }
        return this.callSuper('_render', ctx);
      },
    };

    fabric.AnnotationOutline = fabric.util.createClass(fabric.Polygon, extension);

    fabric.AnnotationOutline.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('AnnotationOutline', object, callback, forceAsync) as fabric.AnnotationOutline;
    };
    
    function getOptions() {
      return outlineConfig;
    }

  }
}

declare global {
  namespace fabric {
    class AnnotationOutline extends fabric.Polygon {
      readonly type: 'outline';
      constructor(points: Array<{ x: number; y: number }>, options?: IPolylineOptions);
      initialize(this: AnnotationOutline, points);
    }
  }
}
