import { Injectable, OnDestroy } from '@angular/core';
import { CANVAS_OBJECT_GROUP_TYPE, CANVAS_OBJECT_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { AnnotationOutline } from 'fabric/fabric-impl';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import AnnotationOutlineBuilder from './annotation-outline.builder';

@Injectable({
  providedIn: 'root',
})
export default class AnnotationOutlineManager implements OnDestroy {
  readonly unsubscribe$ = new Subject();
  private outlines: AnnotationOutline[] = [];
  private showOutline = false;

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationOutlineBuilder: AnnotationOutlineBuilder,
    stateService: StateService
  ) {
    stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((setting) => {
      this.showOutline = setting.showOutline;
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

  /**
   * @param {any[][]} objectArrays
   */
  create(objectArrays) {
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

      objects.forEach((obj, index) => {
        if (obj.type === CANVAS_OBJECT_TYPE.circle && obj.groupType === CANVAS_OBJECT_GROUP_TYPE.connectedLine) {
          const outlinable = this.coordsFromObject(obj) as any;
          outlinable.width = obj.radius + obj.strokeWidth / 2;
          objectsToOutline.push(outlinable);

          // should create outline for the latest counted segments
          // O------O     O      O------O-------O
          // OR                  ^--------------^
          // should create outline for the latest counted circle 
          // O------O       O
          //                ^
          if (index === objects.length - 1) {
            const outline =
              objectsToOutline.length > 1
                ? this.annotationOutlineBuilder.build(objectsToOutline, canvas)
                : this.annotationOutlineBuilder.buildOutlineForAnnotation(objects[index], canvas);

            if (outline) {
              this.outlines.push(outline);
            }
          }
        }
        // if the segment is un-counted then we should create an outline for segments until to it
        // O------O     O      O------O
        // ^------^
        else if (
          !obj.counted &&
          obj.type === CANVAS_OBJECT_TYPE.line &&
          obj.groupType === CANVAS_OBJECT_GROUP_TYPE.connectedLine
        ) {
          const outline =
            objectsToOutline.length > 1
              ? this.annotationOutlineBuilder.build(objectsToOutline, canvas)
              : this.annotationOutlineBuilder.buildOutlineForAnnotation(objects[index - 1], canvas);

          if (outline) {
            this.outlines.push(outline);
          }

          // reset the collection
          objectsToOutline.length = 0;
        }
      });
    });
  }

  /**
   * @param {fabric.Object} obj
   */
  private coordsFromObject(obj: fabric.Object) {
    const coords = this.annotationObjectInfo.getAbsoluteCoords(obj);
    return { x: coords.left, y: coords.top };
  }
}
