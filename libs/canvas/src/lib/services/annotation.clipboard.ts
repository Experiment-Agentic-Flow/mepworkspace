import _ from 'lodash';
import { Injectable } from '@angular/core';
import {
  ClipboardRulesService,
  AnnotationsConstants,
  AnnotationObjectStyler,
  AnnotationObjectInfo,
  ObjectUtils,
} from '@hcworkspace/shared/annotations/util';
import {
  CanvasManager,
  ObjectFactory,
  CursorEventsProcessor,
  ObjectConnection,
  WorkspaceUtil,
} from '@hcworkspace/shared/canvas-framework/util';
import { fabric } from 'fabric';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class AnnotationClipboard {
  private _clipboard: any;

  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationObjectInfo: AnnotationObjectInfo,
    private canvasManager: CanvasManager,
    private clipboardRulesService: ClipboardRulesService,
    private cursorEventsProcessor: CursorEventsProcessor,
    private translocoService: TranslocoService,
    private workspaceUtil: WorkspaceUtil
  ) {}

  copy() {
    let activeObject = this.canvasManager.getActiveCanvas().getActiveObject();

    if (!activeObject) {
      return;
    }

    if (!this.clipboardRulesService.groupTypeAllowsCopy(activeObject).warn()) {
      return;
    }

    if (!this.clipboardRulesService.objectsAllowCopy(activeObject).warn()) {
      return;
    }

    activeObject = this.ensureObjects(activeObject);

    activeObject.clone((cloned: any) => {
      this._clipboard = cloned;
    });
  }

  canCopy() {
    let activeObject = this.canvasManager.getActiveCanvas().getActiveObject();
    if (!activeObject) {
      return false;
    }

    if (!this.clipboardRulesService.groupTypeAllowsCopy(activeObject).passed) {
      return false;
    }

    if (!this.clipboardRulesService.objectsAllowCopy(activeObject).passed) {
      return false;
    }

    return true;
  }

  canPaste() {
    return Boolean(this._clipboard);
  }

  paste() {
    if (!this._clipboard) {
      return;
    }

    if (!this.clipboardRulesService.isValidScale(this.canvasManager.getActiveDrawingScale()).warn()) {
      return;
    }

    const canvas = this.canvasManager.getActiveCanvas();

    // clone again, so you can do multiple copies
    this._clipboard.clone((clonedObj) => {
      const clonedObjects = ObjectUtils.getObjectsOfObject(clonedObj);

      if (clonedObjects.length < 1) {
        return;
      }
      if (
        !this.clipboardRulesService
          .scaleAllowsObjectsPasted(this.canvasManager.getActiveDrawingScale(), clonedObjects)
          .warn()
      ) {
        return;
      }

      canvas.discardActiveObject();

      const coords = this.cursorEventsProcessor.getLastCanvasPointer();

      if (clonedObj.originX === 'left') {
        coords.x -= clonedObj.width / 2;
      }
      if (clonedObj.originY === 'top') {
        coords.y -= clonedObj.height / 2;
      }

      clonedObj.set({
        left: coords.x,
        top: coords.y,
      });

      const commonProperties = Object.assign(ObjectFactory.getActiveProperties(), {
        groupId: ObjectUtils.generateGuid(),
        takeoffId: null,
        takeoffItem: null,
      });

      const objectWithConnections = clonedObjects.filter((item) => item.connectionIds);
      const connections = objectWithConnections.reduce((acc, item) => [...acc, ...item.connectionIds], []);

      clonedObjects.forEach((obj: any) => {
        const previousId = obj.id;
        const currentId = ObjectUtils.generateGuid();
        const properties = Object.assign({}, commonProperties, {
          id: currentId,
        });
        obj.set(properties);

        //update ids in connections
        if (connections.length > 0) {
          connections
            .filter((connectionId) => connectionId.lineId === previousId)
            .forEach((connection) => {
              connection.lineId = currentId;
            });
        }

        this.setAnnotationCoords(obj, coords);

        canvas.add(obj);

        this.annotationObjectStyler.setSpecialStyle(obj, { renderShadows: true });

        obj.setCoords();
      });

      if (clonedObj.type === 'activeSelection') {
        clonedObj.canvas = canvas;
        clonedObj.setCoords();
      }

      if (clonedObj.type === 'group') {
        clonedObj.ungroupOnCanvas();
      }

      const target =
        clonedObj.type === 'activeSelection'
          ? clonedObj // e.g. pointGroup
          : clonedObjects.length === 1
          ? clonedObjects[0] // e.g. polygon
          : new fabric.ActiveSelection(clonedObjects, { canvas }); // e.g. connectedLine (only its circles)

      // e.g. adder/elevation decorations are not cloned
      this.canvasManager.bindObjectDecorations(clonedObjects);

      canvas.setActiveObject(target);

      // recalculate all values before saving ("shared-canvas-framework-util -> events -> object" handles these events)
      canvas.fire('object:moving', { target });
      canvas.fire('object:modified', { target, skipSave: true });

      // updateValuesOnClonedObjects() should be called after canvas events
      // on the 'object:modified' canvas event are set the coords of the polygon workspace points
      this.updateValuesOnClonedObjects(clonedObjects);

      canvas.requestRenderAll();

      this.canvasManager.saveObjects(clonedObjects, { isNew: true });
    });
  }

  getClipboard() {
    return this._clipboard;
  }

  private ensureObjects(activeObject: any) {
    if (!activeObject) {
      return activeObject;
    }
    let objects = ObjectUtils.getObjectsOfObject(activeObject);
    objects = _.sortBy(objects, 'ordinal');

    let groupObject = activeObject;
    const firstObject = objects[0];
    const lastObject = objects[objects.length - 1];

    // assuming that all objects has the same group
    switch (firstObject.groupType) {
      case AnnotationsConstants.GROUP_TYPE.polygonCircle:
      case AnnotationsConstants.GROUP_TYPE.polygonWorkspaceCircle: {
        groupObject = firstObject.polygon;
        break;
      }
      case AnnotationsConstants.GROUP_TYPE.dimensionLine: {
        const entireGroup = this.canvasManager.getObjectsByGroupId(firstObject.groupId);
        const clonedObjs = this._cloneObjects(entireGroup);

        groupObject = new fabric.Group(clonedObjs);
        break;
      }
      case AnnotationsConstants.GROUP_TYPE.highlighterLine: {
        const entireGroup = this.canvasManager.getObjectsByGroupId(firstObject.groupId);
        let filteredObjects = entireGroup.filter(
          (a) => firstObject.ordinal <= a.ordinal && a.ordinal <= lastObject.ordinal
        );

        const clonedObjs = this._cloneObjects(filteredObjects);

        groupObject = new fabric.Group(clonedObjs);

        break;
      }
    }

    return groupObject;
  }

  private updateValuesOnClonedObjects(clonedObjects: Array<any>) {
    switch (clonedObjects[0].groupType) {
      case AnnotationsConstants.GROUP_TYPE.arrow: {
        clonedObjects[0].arrow = clonedObjects[2];
        break;
      }
      case AnnotationsConstants.GROUP_TYPE.connectedLine: {
        // TODO: update detail scale
        // TODO: update connections
        break;
      }
      case AnnotationsConstants.GROUP_TYPE.highlighterLine: {
        // update connections
        this.updateConnections(clonedObjects, AnnotationsConstants.TYPE.circle);

        //update detail scale
        this.workspaceUtil.setObjectsWorkspace(clonedObjects);
        break;
      }
      case AnnotationsConstants.GROUP_TYPE.dimensionLine: {
        const startVertex = clonedObjects[0];
        const line = clonedObjects[1];
        const endVertex = clonedObjects[clonedObjects.length - 1];

        startVertex.connectionIds = [];        
        line.connectionIds = [];
        endVertex.connectionIds = [];

        const connectionStart: ObjectConnection[] = [{ attach: 'start', line: line, mirrorObj: endVertex }];
        const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: line, mirrorObj: startVertex }];

        this.canvasManager.connectObject(startVertex, connectionStart);
        this.canvasManager.connectObject(endVertex, connectionEnd);
        //update detail scale
        this.workspaceUtil.setObjectsWorkspace(clonedObjects);

        break;
      }
      case AnnotationsConstants.GROUP_TYPE.polygonWorkspace:
      case AnnotationsConstants.GROUP_TYPE.rectangleWorkspace: {
        const workspace = clonedObjects[0];
        let label = this.translocoService.translate(`canvas.${workspace.groupType}Label`);
        label = ObjectFactory.getWorkspaceIndexedLabel(label, workspace.groupType, workspace.id);
        workspace.label = label;

        const collidingObjects = this.workspaceUtil.getCollidingObjects(workspace);

        if (collidingObjects.length > 0) {
          let changedObjects = this.workspaceUtil.updateAnnotationsScale(collidingObjects, workspace.detailScale);

          changedObjects = changedObjects.filter(
            (a) =>
              a.groupType !== AnnotationsConstants.GROUP_TYPE.polygonWorkspace &&
              a.groupType !== AnnotationsConstants.GROUP_TYPE.rectangleWorkspace
          );

          clonedObjects.push(...changedObjects);
        }

        break;
      }
      case AnnotationsConstants.GROUP_TYPE.searchResults: {
        clonedObjects.forEach((obj) => {
          obj.groupType = AnnotationsConstants.GROUP_TYPE.pointGroup;
          obj.searchId = null;
        });

        break;
      }
      case AnnotationsConstants.GROUP_TYPE.circle: {
        //update detail scale
        this.workspaceUtil.setObjectsWorkspace(clonedObjects);
      }
    }
  }

  private updateConnections(clonedObjects: Array<any>, objectType: string) {
    const objectsByType = clonedObjects.filter((item) => item.type === objectType);
    objectsByType.forEach((objectByType) => {
      const startLineId = objectByType.connectionIds.find((connection) => connection.attach === 'start')?.lineId;
      let stratLine;
      if (startLineId) {
        stratLine = clonedObjects.find((item) => item.id === startLineId);
      }
      const endLineId = objectByType.connectionIds.find((connection) => connection.attach === 'end')?.lineId;
      let endLine;
      if (endLineId) {
        endLine = clonedObjects.find((item) => item.id === endLineId);
      }

      objectByType.connectionIds = [];
      const connections: ObjectConnection[] = [];
      if (stratLine) {
        connections.push({ attach: 'start', line: stratLine });
      }
      if (endLine) {
        connections.push({ attach: 'end', line: endLine });
      }
      this.canvasManager.connectObject(objectByType, connections);
    });
  }

  private setAnnotationCoords(obj: any, coords: { x: number; y: number }) {
    if (obj.x1 || obj.x1 === 0) {
      obj.x1 += coords.x;
    }
    if (obj.x2 || obj.x2 === 0) {
      obj.x2 += coords.x;
    }
    if (obj.y1 || obj.y1 === 0) {
      obj.y1 += coords.y;
    }
    if (obj.y2 || obj.y2 === 0) {
      obj.y2 += coords.y;
    }
  }

  private _cloneObjects(objects) {
    const clonedObjs = [];

    objects.forEach((annotation) => {
      annotation.clone((clone) => {
        const offset = this.annotationObjectInfo.getAbsoluteCoordsOffset(annotation);
        clone.left += offset.left;
        clone.top += offset.top;

        clonedObjs.push(clone);
      });
    });

    return clonedObjs;
  }
}
