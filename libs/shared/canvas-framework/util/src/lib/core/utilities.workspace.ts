import sortBy from 'lodash/sortBy';
import groupBy from 'lodash/groupBy';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import Selector from './selector';
import ActiveCanvas from '../+state/active-canvas';
import Calculate from './calculate';
import { Injectable } from '@angular/core';
import { fabric } from 'fabric';

@Injectable({
  providedIn: 'root',
})
export default class WorkspaceUtil {
  constructor(private annotationObjectInfo: AnnotationObjectInfo) {}

  getDetailScale(object: any): {
    detailScaleMultiplier?: number;
    workspaceId: string;
  } {
    const detailScale = {
      detailScaleMultiplier: null,
      workspaceId: '',
    };
    const workspaces = this.getWorkspaces();

    workspaces.forEach((workspace) => {
      if (this.areAnnotationsInWorkspace([object], workspace)) {
        if (workspace.detailScale && workspace.detailScale.screenUoM) {
          detailScale.detailScaleMultiplier = Calculate.getScaleMultiplier(workspace.detailScale);
          detailScale.workspaceId = workspace.id;
        }
      }
    });

    return detailScale;
  }

  getWorkspaceForAnnotation(annotation: fabric.Object) {
    const workspaces = this.getWorkspaces();

    return workspaces.find((workspace) => this.areAnnotationsInWorkspace([annotation], workspace));
  }

  updateWorkspaceOnObjects(annotations: any[]) {
    const objectsToSave = new Set();

    let processingObjects = groupBy(annotations, 'groupId');

    for (let key in processingObjects) {
      if (processingObjects.hasOwnProperty(key)) {
        let groupedAnnotations = processingObjects[key] as any[];

        if (this.annotationObjectInfo.isWorkspace(groupedAnnotations[0])) {
          const workspace = groupedAnnotations[0];

          objectsToSave.add(workspace);

          const objectsFromWorkspace = Selector.getAnnotationsByWorkspaceId(workspace.id);
          const collidingObjects = this.getCollidingObjects(workspace); // get at least the workspace

          const toUpdateScale = collidingObjects.filter((ann) => {
            objectsToSave.add(ann);

            if (!this.annotationObjectInfo.isWorkspace(ann)) {
              ann.workspaceId = workspace.id;
              return true;
            }
            return false;
          });

          this.updateAnnotationsScale(toUpdateScale, workspace.detailScale);

          const toRemoveScale = objectsFromWorkspace.filter((outsideWorkspace) => {
            if (collidingObjects.indexOf(outsideWorkspace) === -1) {
              objectsToSave.add(outsideWorkspace);

              if (!this.annotationObjectInfo.isWorkspace(outsideWorkspace)) {
                outsideWorkspace.workspaceId = null;

                return true;
              }
            }
            return false;
          });

          this.updateAnnotationsScale(toRemoveScale, null);
        } else {
          this.setObjectsWorkspace(groupedAnnotations);

          groupedAnnotations.forEach((annotation: any) => {
            objectsToSave.add(annotation);
          });
        }
      }
    }

    return objectsToSave;
  }

  setObjectsWorkspace(objects: any[]) {
    const workspaces = this.getWorkspaces();

    const workspace = workspaces.find((w: any) => this.areAnnotationsInWorkspace(objects, w));

    objects.forEach((object) => {
      object.workspaceId = workspace ? workspace.id : '';
    });

    this.updateAnnotationsScale(objects, workspace?.detailScale);
  }

  getCollidingObjects(workspace) {
    let objects = ActiveCanvas.canvas.getObjects() as Array<any>;
    // do not identify objects with specialType and groupType !== 'calibrationLine'
    objects = objects.filter((a) => !a.specialType && a.groupType !== 'calibrationLine');

    objects.forEach((o) => o.setCoords());

    let collidingObjects = [],
      groupedObjects = groupBy(objects, 'groupId');

    for (let key in groupedObjects) {
      if (groupedObjects.hasOwnProperty(key)) {
        let groupedElems = groupedObjects[key];
        let isContained = this.areAnnotationsInWorkspace(groupedElems, workspace);

        if (isContained) {
          collidingObjects = collidingObjects.concat(groupedElems);
        }
      }
    }

    return collidingObjects;
  }

  areAnnotationsInWorkspace(annotations: any[], workspace) {
    let isInside = false;
    const workspacePoints = this.getWorkspacePoints(workspace);

    if (annotations.length > 0 && workspacePoints.length > 0) {
      annotations = sortBy(annotations, 'ordinal');

      let annotation = annotations[0];
      let length = annotations.length;

      const annotationsToCheck =
        annotation.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine && length > 1
          ? [annotation, annotations[length - 1]] // connectedLine is in workspace if start and end points are both in the workspace (see MEPLE-3985)
          : annotations;
      isInside = annotationsToCheck.every((ann) => {
        const aCoords = this.annotationObjectInfo.getAbsoluteCoords(ann);
        return this.isPointInPolygon({ x: aCoords.left, y: aCoords.top }, workspacePoints);
      });
    }

    return isInside;
  }

  updateAnnotationsScale(annotations: any[], newScale) {
    let detailScaleMultiplier = newScale ? Calculate.getScaleMultiplier(newScale) : null;

    annotations.forEach((annotation) => {
      annotation.detailScaleMultiplier = detailScaleMultiplier;

      if (
        annotation.type === 'line' &&
        (annotation.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine ||
          annotation.groupType === AnnotationsConstants.GROUP_TYPE.dimensionLine)
      ) {
        const lineLengths = Calculate.getScaledLineLengths(annotation);
        annotation.length = lineLengths.length;
        annotation.rawLength = lineLengths.rawLength;
      } else if (
        annotation.groupType === AnnotationsConstants.GROUP_TYPE.areaAnnotation ||
        annotation.groupType === AnnotationsConstants.GROUP_TYPE.connectedPolygon
      ) {
        Calculate.setAndRenderPolygonArea(annotation, false);
        Calculate.setAndRenderPolygonPerimeter(annotation, false);
      } else if (
        annotation.groupType === AnnotationsConstants.GROUP_TYPE.rectangle ||
        annotation.groupType === AnnotationsConstants.GROUP_TYPE.rectangleWorkspace
      ) {
        Calculate.setRectangleDimensions(annotation, annotation.width, annotation.height);
      } else if (annotation.groupType === AnnotationsConstants.GROUP_TYPE.circle) {
        Calculate.setCircleDimensions(annotation, annotation.radius);
      }

      if (annotation.decorations && annotation.decorations.length > 0) {
        annotation.updateDecorations(true);
      }
    });

    return annotations;
  }

  private getWorkspaces(): any[] {
    // for workspaces the groupType is the same with type
    let workspaces = ActiveCanvas.canvas.getObjects(AnnotationsConstants.GROUP_TYPE.rectangleWorkspace) as any;
    workspaces = workspaces.concat(ActiveCanvas.canvas.getObjects(AnnotationsConstants.GROUP_TYPE.polygonWorkspace));

    return workspaces;
  }
  
  private getWorkspacePoints(workspace: any) {
    let workspacePoints = [],
      isRectangleWorkspace = workspace.groupType === AnnotationsConstants.GROUP_TYPE.rectangleWorkspace;

    if (workspace.points) {
      workspacePoints = workspace.points;
    }

    if (isRectangleWorkspace) {
      const aCoords = workspace.aCoords;

      workspacePoints = [
        { x: aCoords.tl.x, y: aCoords.tl.y },
        { x: aCoords.bl.x, y: aCoords.bl.y },
        { x: aCoords.br.x, y: aCoords.br.y },
        { x: aCoords.tr.x, y: aCoords.tr.y },
      ];
    }

    return workspacePoints;
  }

  private isPointInPolygon(point: { x: number; y: number }, polygonPoints: Array<{ x: number; y: number }>) {
    let isInside = false;
    let minX = polygonPoints[0].x,
      maxX = polygonPoints[0].x,
      minY = polygonPoints[0].y,
      maxY = polygonPoints[0].y;

    for (var n = 1; n < polygonPoints.length; n++) {
      var q = polygonPoints[n];
      minX = Math.min(q.x, minX);
      maxX = Math.max(q.x, maxX);
      minY = Math.min(q.y, minY);
      maxY = Math.max(q.y, maxY);
    }

    if (point.x < minX || point.x > maxX || point.y < minY || point.y > maxY) {
      return false;
    }

    for (let i = 0, j = polygonPoints.length - 1; i < polygonPoints.length; j = i++) {
      const xi = polygonPoints[i].x,
        yi = polygonPoints[i].y,
        xj = polygonPoints[j].x,
        yj = polygonPoints[j].y,
        yiCond = yi > point.y,
        yjCond = yj > point.y;

      let intersect = yiCond !== yjCond && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

      if (intersect) {
        isInside = !isInside;
      }
    }

    return isInside;
  }
}
