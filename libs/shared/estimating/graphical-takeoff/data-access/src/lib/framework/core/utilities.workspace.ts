import { Injectable } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  FabricObjectWith,
  FabricWorkspaceAnnotation,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { groupBy, sortBy } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import Calculate from './calculate';
import Selector from './selector';

@Injectable({
  providedIn: 'root',
})
export default class WorkspaceUtil {
  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private calculate: Calculate
  ) {}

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
          detailScale.detailScaleMultiplier = this.calculate.getScaleMultiplier(workspace.detailScale);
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

  getWorkspaceByPatternPoint(patternX: number, patternY: number) {
    const canvasCoords = this.calculate.getCanvasCoordsFromPatternCoords(patternX, patternY);
    const workspaces = this.getWorkspaces();

    return workspaces.find((workspace) => {
      const workspacePoints = this.getWorkspacePoints(workspace);
      return workspacePoints.length > 0 && Calculate.isPointInPolygon(canvasCoords, workspacePoints);
    });
  }

  updateWorkspaceOnObjects(annotations: FabricObjectWith<'groupId'>[]) {
    const objectsToSave = new Set<FabricObjectWith<'groupId'>>();

    const annotationsByGroupId: Record<string, any[]> = groupBy(annotations, 'groupId');

    Object.values(annotationsByGroupId).forEach((groupedAnnotations) => {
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
    });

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
    // do not identify objects with specialType (decorations) and calibration line
    objects = objects.filter((a) => !a.specialType && a.groupType !== MiscFabricGroupType.scaleCalibration);

    objects.forEach((o) => o.setCoords());

    let collidingObjects = [];
    const objectsByGroupId: Record<string, any[]> = groupBy(objects, 'groupId');

    Object.values(objectsByGroupId).forEach((groupedElems) => {
      let isContained = this.areAnnotationsInWorkspace(groupedElems, workspace);

      if (isContained) {
        collidingObjects = collidingObjects.concat(groupedElems);
      }
    });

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
        annotation.groupType === AnnotationGroupType.lengthTakeoff && length > 1
          ? [annotation, annotations[length - 1]] // connectedLine is in workspace if start and end points are both in the workspace (see MEPLE-3985)
          : annotations;
      isInside = annotationsToCheck.every((ann) => {
        const aCoords = this.annotationObjectInfo.getAbsoluteCoords(ann);
        return Calculate.isPointInPolygon({ x: aCoords.left, y: aCoords.top }, workspacePoints);
      });
    }

    return isInside;
  }

  updateAnnotationsScale(annotations: any[], newScale) {
    let detailScaleMultiplier = newScale ? this.calculate.getScaleMultiplier(newScale) : null;

    annotations.forEach((annotation) => {
      annotation.detailScaleMultiplier = detailScaleMultiplier;

      if (
        annotation.type === 'line' &&
        (annotation.groupType === AnnotationGroupType.lengthTakeoff ||
          annotation.groupType === AnnotationGroupType.dimension)
      ) {
        const lineLengths = this.calculate.getScaledLineLengths(annotation);
        annotation.length = lineLengths.length;
        annotation.rawLength = lineLengths.rawLength;
      } else if (
        annotation.groupType === AnnotationGroupType.areaTakeoff ||
        annotation.groupType === AnnotationGroupType.polygon
      ) {
        this.calculate.setAndRenderPolygonArea(annotation, false);
        this.calculate.setAndRenderPolygonPerimeter(annotation, false);
      } else if (
        annotation.groupType === AnnotationGroupType.rectangle ||
        annotation.groupType === AnnotationGroupType.rectangularWorkspace
      ) {
        this.calculate.setRectangleDimensions(annotation, annotation.width, annotation.height);
      } else if (annotation.groupType === AnnotationGroupType.circle) {
        this.calculate.setCircleDimensions(annotation, annotation.radius);
      }

      if (annotation.decorations && annotation.decorations.length > 0) {
        annotation.updateDecorations(true);
      }
    });

    return annotations;
  }

  private getWorkspaces() {
    let workspaces: FabricWorkspaceAnnotation[] = ActiveCanvas.canvas.getObjects(AnnotationType.rectangularWorkspace);
    workspaces = workspaces.concat(ActiveCanvas.canvas.getObjects(AnnotationType.polygonWorkspace));
    return workspaces;
  }

  private getWorkspacePoints(workspace: any) {
    let workspacePoints = [],
      isRectangleWorkspace = workspace.groupType === AnnotationGroupType.rectangularWorkspace;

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
}
