import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { FabricObject, FabricPathwayLineAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi
  ) {
    this.sharedUserCompanySettingsApi.canvasSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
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

  create(objectArrays: FabricObject[][], forceOutline = false) {
    this.clear();

    if (!Array.isArray(objectArrays) || !this.showOutline) {
      return;
    }

    objectArrays.forEach((objects) => {
      const canvas = objects[0] && objects[0].canvas;
      if (!canvas) {
        return;
      }

      const objectsToOutline: { x: number; y: number; width: number }[] = [];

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

      let pathwayLine: FabricPathwayLineAnnotation;
      const isPathway = 'groupType' in objects[0] && objects[0].groupType === AnnotationGroupType.pathway;
      if (isPathway) {
        pathwayLine = objects.find((obj) => obj.type === AnnotationType.line) as FabricPathwayLineAnnotation;
      }

      objects.forEach((obj) => {
        if ('groupType' in obj && obj.groupType === AnnotationGroupType.lengthTakeoff) {
          if (obj.type === AnnotationType.circle) {
            objectsToOutline.push({
              ...this.coordsFromObject(obj),
              width: obj.radius + obj.strokeWidth / 2,
            });
          } else if (!obj.counted) {
            outlineObjectsToOutline();
          }
        }

        if (forceOutline && isPathway && obj.type === AnnotationType.circle) {
          objectsToOutline.push({
            ...this.coordsFromObject(obj),
            width: pathwayLine.strokeWidth,
          });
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
