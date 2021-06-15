import _ from 'lodash';
import { Injectable } from '@angular/core';
import { IMEPCanvas } from '@hcworkspace/data-models/estimate-models';
import {
  AnnotationClipboardGuard,
  AnnotationsConstants,
  AnnotationObjectStyler,
} from '@hcworkspace/shared/annotations/util';
import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ObjectFactory from 'libs/shared/canvas-framework/util/src/lib/core/object-factory';
import { fabric } from 'fabric';

@Injectable({
  providedIn: 'root',
})
export class AnnotationClipboard {
  private _clipboard: any;

  constructor(private guard: AnnotationClipboardGuard, private annotationObjectStyler: AnnotationObjectStyler) {}

  copy(canvasManager: IMEPCanvas) {
    let activeObject = canvasManager.getActiveCanvas().getActiveObject();

    if (!activeObject) {
      return;
    }

    if (!this.guard.groupTypeAllowsCopy(activeObject).warn()) {
      return;
    }

    if (!this.guard.objectsAllowCopy(activeObject).warn()) {
      return;
    }

    activeObject = this.ensureObjects(activeObject);

    activeObject.clone((cloned: any) => {
      this._clipboard = cloned;
    });
  }

  paste(canvasManager: IMEPCanvas) {
    if (!this._clipboard) {
      return;
    }

    if (!this.guard.againstInvalidScale(canvasManager.getActiveDrawingScale()).warn()) {
      return;
    }

    //TODO
    // if (permissionService.isReviewOnDrawingInProgress()) {
    //   return;
    // }

    //TODO
    // if (it.runInProgress) {
    //   return;
    // }

    const canvas = canvasManager.getActiveCanvas();

    // // clone again, so you can do multiple copies
    this._clipboard.clone((clonedObj) => {
      const clonedObjects = ObjectUtils.getObjectsOfObject(clonedObj);

      if (clonedObjects.length < 1) {
        return;
      }
      if (!this.guard.scaleAllowsObjectsPasted(canvasManager.getActiveDrawingScale(), clonedObjects).warn()) {
        return;
      }

      canvas.discardActiveObject();

      let coords = { x: clonedObj.left + 50, y: clonedObj.top + 50 }; //TODO: cursor.getLastCanvasPointer();

      // if (clonedObj.originX === 'left') {
      //   coords.x -= clonedObj.width / 2;
      // }
      // if (clonedObj.originY === 'top') {
      //   coords.y -= clonedObj.height / 2;
      // }
      clonedObj.set({
        left: coords.x,
        top: coords.y,
      });

      const commonProperties = Object.assign(ObjectFactory.getActiveProperties(), {
        groupId: ObjectUtils.generateGuid(),
        takeoffId: null,
        takeoffItem: null,
      });
      clonedObjects.forEach((obj, i) => {
        const properties = Object.assign({}, commonProperties, {
          id: ObjectUtils.generateGuid(),
        });
        obj.set(properties);

        obj.x1 || obj.x1 === 0 ? (obj.x1 += coords.x) : true;
        obj.x2 || obj.x2 === 0 ? (obj.x2 += coords.x) : true;
        obj.y1 || obj.y1 === 0 ? (obj.y1 += coords.y) : true;
        obj.y2 || obj.y2 === 0 ? (obj.y2 += coords.y) : true;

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
      canvasManager.bindObjectDecorations(clonedObjects);

      canvas.setActiveObject(target);

      // recalculate all values before saving (event.object.js handles these events)
      canvas.fire('object:moving', { target });
      canvas.fire('object:modified', { target, skipSave: true });

      canvas.requestRenderAll();

      canvasManager.saveObjects(clonedObjects, { isNew: true });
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
}
