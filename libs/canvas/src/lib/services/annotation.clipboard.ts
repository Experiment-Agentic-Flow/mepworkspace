import _ from 'lodash';
import { Injectable } from '@angular/core';
import {
  ClipboardRulesService,
  AnnotationsConstants,
  AnnotationObjectStyler,
} from '@hcworkspace/shared/annotations/util';
import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { CanvasManager, ObjectFactory, CursorEventsProcessor } from '@hcworkspace/shared/canvas-framework/util';
import { fabric } from 'fabric';

@Injectable({
  providedIn: 'root',
})
export class AnnotationClipboard {
  private _clipboard: any;

  constructor(
    private clipboardRulesService: ClipboardRulesService,
    private annotationObjectStyler: AnnotationObjectStyler,
    private cursorEventsProcessor: CursorEventsProcessor,
    private canvasManager: CanvasManager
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

  canCopy(activeObject: any) {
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
      clonedObjects.forEach((obj: any) => {
        const properties = Object.assign({}, commonProperties, {
          id: ObjectUtils.generateGuid(),
        });
        obj.set(properties);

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

      this.updateValuesOnClonedObjects(clonedObjects);

      // e.g. adder/elevation decorations are not cloned
      this.canvasManager.bindObjectDecorations(clonedObjects);

      canvas.setActiveObject(target);

      // recalculate all values before saving ("shared-canvas-framework-util -> events -> object" handles these events)
      canvas.fire('object:moving', { target });
      canvas.fire('object:modified', { target, skipSave: true });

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

    // assuming that all objects has the same group
    switch (firstObject.groupType) {
      case 'polygonCircle':
      case 'polygonWorkspaceCircle': {
        groupObject = firstObject.polygon;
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
      case AnnotationsConstants.GROUP_TYPE.dimensionLine: {
        // TODO: update detail scale

        clonedObjects[0].relatedVertex = clonedObjects[2];
        clonedObjects[0].relatedVertexId = clonedObjects[2].id;

        clonedObjects[2].relatedVertex = clonedObjects[0];
        clonedObjects[2].relatedVertexId = clonedObjects[0].id;
        break;
      }
      case AnnotationsConstants.GROUP_TYPE.polygonWorkspace:
      case AnnotationsConstants.GROUP_TYPE.rectangleWorkspace: {
        // TODO: set new label for workspace
        // TODO: update scale on annotations which are in colliding with pasted workspace
        break;
      }
      case AnnotationsConstants.GROUP_TYPE.searchResults: {
        clonedObjects.forEach((obj) => {
          obj.groupType = AnnotationsConstants.GROUP_TYPE.pointGroup;
          obj.searchId = null;
        });

        break;
      }
    }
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
}
