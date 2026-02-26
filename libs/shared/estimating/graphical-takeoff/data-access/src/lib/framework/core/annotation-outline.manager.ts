import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  ConnectableLine,
  FabricLengthTakeoffLineAnnotation,
  FabricObject,
  FabricObjectWith,
  FabricPathwayLineAnnotation,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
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

  create(objectArrays: FabricObject[][]) {
    this.clear();

    if (!Array.isArray(objectArrays) || !this.showOutline) {
      return;
    }

    objectArrays.forEach((objectArray) => {
      const canvas = objectArray[0] && objectArray[0].canvas;
      if (!canvas) {
        return;
      }

      const objectsToOutline: { x: number; y: number; width: number }[] = [];
      const objectsGroupedByConnections = this.groupObjectsByConnections(objectArray);
      objectsGroupedByConnections.forEach((objects) => {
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

        const isLength = 'groupType' in objects[0] && objects[0].groupType === AnnotationGroupType.lengthTakeoff;
        const isPathway = 'groupType' in objects[0] && objects[0].groupType === AnnotationGroupType.pathway;

        let pathwayLine: FabricPathwayLineAnnotation;
        if (isPathway) {
          pathwayLine = objects.find((obj) => obj.type === AnnotationType.line) as FabricPathwayLineAnnotation;
        }

        objects.forEach((obj) => {
          if (isLength) {
            if (obj.type === AnnotationType.circle) {
              objectsToOutline.push({
                ...this.coordsFromObject(obj),
                width: obj.radius + obj.strokeWidth / 2,
              });
            } else if (!(obj as FabricLengthTakeoffLineAnnotation).counted) {
              outlineObjectsToOutline();
            }
          }

          if (isPathway && obj.type === AnnotationType.circle) {
            objectsToOutline.push({
              ...this.coordsFromObject(obj),
              width: pathwayLine.strokeWidth / 2 + 2,
            });
          }
        });
        outlineObjectsToOutline();
      });
    });
  }

  private coordsFromObject(obj: fabric.Object) {
    const coords = this.annotationObjectInfo.getAbsoluteCoords(obj);
    return { x: coords.left, y: coords.top };
  }

  /**
   * When a point has 2+ 'start' attachments, it's a junction that creates multiple branches.
   * Each branch is traced and returned as a separate array.
   */
  private groupObjectsByConnections(objects: FabricObject[]): FabricObject[][] {
    const result: FabricObject[][] = [];

    const pointsWithConnections = objects.filter(
      (obj): obj is FabricObjectWith<'connections'> => 'connections' in obj && obj.connections.length > 0
    );
    const pointsWithMultipleStartConnections = pointsWithConnections.filter(
      (obj) => obj.connections.filter((c) => c.attach === 'start').length >= 2
    );
    pointsWithMultipleStartConnections.forEach((point) => {
      const startConnections = point.connections.filter((c) => c.attach === 'start');
      const endConnections = point.connections.filter((c) => c.attach === 'end');

      startConnections.forEach((conn) => {
        const segments = this.traceSection(point, conn, 'forward', pointsWithConnections);
        result.push(segments);
      });

      endConnections.forEach((conn) => {
        const segments = this.traceSection(point, conn, 'backward', pointsWithConnections);
        result.push(segments);
      });
    });

    return result.length > 0 ? result : [objects];
  }

  private traceSection(
    startPoint: FabricObjectWith<'connections'>,
    connectionToTrace: ObjectConnection<FabricObject & ConnectableLine>,
    direction: 'forward' | 'backward',
    pointsWithConnections: FabricObjectWith<'connections'>[]
  ): FabricObject[] {
    const result: FabricObject[] = [];

    let currentPoint = startPoint;
    let currentConnection = connectionToTrace;

    while (currentConnection) {
      result.push(currentPoint);
      result.push(currentConnection.line);

      const oppositeAttach = currentConnection.attach === 'start' ? 'end' : 'start';

      const nextPoint = pointsWithConnections.find(
        (obj) =>
          obj.id !== currentPoint.id &&
          obj.connections.some(
            (c: ObjectConnection<FabricObject & ConnectableLine>) =>
              c.line === currentConnection.line && c.attach === oppositeAttach
          )
      );

      currentPoint = nextPoint;
      currentConnection =
        direction === 'forward'
          ? nextPoint.connections.find((c) => c.attach === 'start' && c.line !== currentConnection.line)
          : nextPoint.connections.find((c) => c.attach === 'end' && c.line !== currentConnection.line);
    }

    // reached the end of the section
    result.push(currentPoint);

    return result;
  }
}
