import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { AnnotationOutline } from 'fabric/fabric-impl';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import AnnotationOutlineBuilder from './annotation-outline.builder';

@Injectable({
  providedIn: 'root',
})
export default class AnnotationOutlineManager implements OnDestroy {
  readonly unsubscribe$ = new Subject<void>();
  private outlines: AnnotationOutline[] = [];
  private showOutline = false;

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationOutlineBuilder: AnnotationOutlineBuilder,
    private graphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi
  ) {
    this.graphicalTakeoffSettingsApi.canvasSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.showOutline = settings.showOutline;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  clear() {
    this.outlines.forEach((outline) => {
      const canvas = outline.canvas;
      if (canvas) {
        canvas.remove(outline);
        canvas.requestRenderAll();
      }
    });
    this.outlines = [];
  }

  create(objectArrays: FabricObject[][]) {
    this.clear();

    if (!Array.isArray(objectArrays) || !this.showOutline) {
      return;
    }

    objectArrays.forEach((objects) => {
      const canvas = objects[0] && objects[0].canvas;
      if (!canvas) {
        return;
      }

      const objectsToOutline = [] as any;

      const outlineObjectsToOutline = () => {
        if (objectsToOutline.length < 1) {
          return;
        }

        const outline = this.annotationOutlineBuilder.build(objectsToOutline, canvas);
        if (outline) {
          this.outlines.push(outline);
        }

        objectsToOutline.length = 0;
      };

      objects.forEach((obj) => {
        if ('groupType' in obj && obj.groupType === AnnotationGroupType.lengthTakeoff) {
          if (obj.type === AnnotationType.circle) {
            const outlinable = this.coordsFromObject(obj) as any;
            outlinable.width = obj.radius + obj.strokeWidth / 2;
            objectsToOutline.push(outlinable);
          } else if (!obj.counted) {
            outlineObjectsToOutline();
          }
        }
      });
      outlineObjectsToOutline();
    });
  }

  private coordsFromObject(obj: fabric.Object) {
    const coords = this.annotationObjectInfo.getAbsoluteCoords(obj);
    return { x: coords.left, y: coords.top };
  }
}
