import _ from 'lodash';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import Selector from './selector';
import ActiveCanvas from '../+state/active-canvas';
import Calculate from './calculate';

export default class WorkspaceUtil {
  static updateWorkspaceOnObjects(annotations: any[]) {
    const objectsToSave = new Set();

    let processingObjects = _.groupBy(annotations, 'groupId');

    for (let key in processingObjects) {
      if (processingObjects.hasOwnProperty(key)) {
        let groupedAnnotations = processingObjects[key] as any[];

        if (AnnotationObjectInfo.isWorkspace(groupedAnnotations[0])) {
          const workspace = groupedAnnotations[0];

          const objectsFromWorkspace = Selector.getAnnotationsByWorkspaceId(workspace.id);
          const collidingObjects = WorkspaceUtil.getCollidingObjects(workspace);

          collidingObjects.forEach((ann) => {
            if (!AnnotationObjectInfo.isWorkspace(ann)) {
              ann.workspaceId = workspace.id;
              WorkspaceUtil.updateAnnotationsScale([ann], workspace.detailScale);
            }

            objectsToSave.add(ann);
          });

          objectsFromWorkspace.forEach((outsideWorkspace) => {
            if (collidingObjects.indexOf(outsideWorkspace) === -1) {
              if (!AnnotationObjectInfo.isWorkspace(outsideWorkspace)) {
                outsideWorkspace.workspaceId = null;
                WorkspaceUtil.updateAnnotationsScale([outsideWorkspace], null);
              }

              objectsToSave.add(outsideWorkspace);
            }
          });
        } else {
          WorkspaceUtil.setObjectsWorkspace(groupedAnnotations);

          groupedAnnotations.forEach((annotation: any) => {
            objectsToSave.add(annotation);
          });
        }
      }
    }

    return objectsToSave;
  }

  static setObjectsWorkspace(objects: any[]) {
    // for workspacess the groupType is the same with type
    let workspaces = ActiveCanvas.canvas.getObjects(AnnotationsConstants.GROUP_TYPE.rectangleWorkspace) as any;
    workspaces = workspaces.concat(ActiveCanvas.canvas.getObjects(AnnotationsConstants.GROUP_TYPE.polygonWorkspace));

    const workspace = workspaces.find((w: any) => WorkspaceUtil.areAnnotationsInWorkspace(objects, w));

    objects.forEach((object) => {
      object.workspaceId = workspace ? workspace.id : '';
    });

    WorkspaceUtil.updateAnnotationsScale(objects, workspace?.detailScale);
  }

  static getCollidingObjects(workspace) {
    let objects = ActiveCanvas.canvas.getObjects() as Array<any>;
    // do not identify objects with specialType and groupType !== 'calibrationLine'
    objects = objects.filter((a) => !a.specialType && a.groupType !== 'calibrationLine');

    objects.forEach((o) => o.setCoords());

    let collidingObjects = [],
      groupedObjects = _.groupBy(objects, 'groupId');

    for (let key in groupedObjects) {
      if (groupedObjects.hasOwnProperty(key)) {
        let groupedElems = groupedObjects[key];
        let isContained = WorkspaceUtil.areAnnotationsInWorkspace(groupedElems, workspace);

        if (isContained) {
          collidingObjects = collidingObjects.concat(groupedElems);
        }
      }
    }

    return collidingObjects;
  }

  static areAnnotationsInWorkspace(annotations: any[], workspace) {
    let isInside = false,
      workspacePoints = WorkspaceUtil.getWorkspacePoints(workspace);

    if (annotations.length > 0 && workspacePoints.length > 0) {
      annotations = _.sortBy(annotations, 'ordinal');

      let annotation = annotations[0];
      let length = annotations.length;

      const annotationsToCheck =
        annotation.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine && length > 1
          ? [annotation, annotations[length - 1]] // connectedLine is in workspace if start and end points are both in the workspace (see MEPLE-3985)
          : annotations;
      isInside = annotationsToCheck.every((ann) => {
        const aCoords = { left: ann.left, top: ann.top }; // TODO: annotationObjectInfo.getAbsoluteCoords(ann);
        return WorkspaceUtil.isPointInPolygon({ x: aCoords.left, y: aCoords.top }, workspacePoints);
      });
    }

    return isInside;
  }

  static updateAnnotationsScale(annotations: any[], newScale) {
    let detailScaleMultiplier = newScale ? Calculate.getScaleMultiplier(newScale) : null;

    for (let obj in annotations) {
      if (annotations.hasOwnProperty(obj)) {
        annotations[obj].detailScaleMultiplier = detailScaleMultiplier;

        if (
          annotations[obj].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine ||
          annotations[obj].groupType === AnnotationsConstants.GROUP_TYPE.dimensionLine
        ) {
          const lineLengths = Calculate.getScaledLineLengths(annotations[obj]);
          annotations[obj].length = lineLengths.length;
          annotations[obj].rawLength = lineLengths.rawLength;
        } else if (
          annotations[obj].groupType === AnnotationsConstants.GROUP_TYPE.areaAnnotation ||
          annotations[obj].groupType === AnnotationsConstants.GROUP_TYPE.connectedPolygon
        ) {
          Calculate.setAndRenderPolygonArea(annotations[obj], false);
          Calculate.setAndRenderPolygonPerimeter(annotations[obj], false);
        } else if (
          annotations[obj].groupType === AnnotationsConstants.GROUP_TYPE.rectangle ||
          annotations[obj].groupType === AnnotationsConstants.GROUP_TYPE.rectangleWorkspace
        ) {
          Calculate.setRectangleDimensions(annotations[obj], annotations[obj].width, annotations[obj].height);
        } else if (annotations[obj].groupType === AnnotationsConstants.GROUP_TYPE.circle) {
          Calculate.setCircleDimensions(annotations[obj], annotations[obj].radius);
        }

        if (annotations[obj].decorations && annotations[obj].decorations.length > 0) {
          annotations[obj].updateDecorations(true);
        }
      }
    }

    return annotations;
  }

  private static getWorkspacePoints(workspace: any) {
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

  private static isPointInPolygon(point: { x: number; y: number }, polygonPoints: Array<{ x: number; y: number }>) {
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
