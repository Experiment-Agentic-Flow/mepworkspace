import { Injectable } from '@angular/core';
import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { IObjectOptions } from 'fabric/fabric-impl';
import Connection from '../core/connection';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsActiveSelection {
  private base: {
    initialize?: Function;
    addWithUpdate?: Function;
  } = {};

  constructor(
    private connection: Connection,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  initializeExtension() {
    if (this.base.initialize) {
      // already initialized
      return;
    }

    const base = this.base;
    const connection = this.connection;
    const toastService = this.toastService;
    const translocoService = this.translocoService;

    this.tryRegister(initialize, 'initialize');
    this.tryRegister(addWithUpdate, 'addWithUpdate');
    this.tryRegister(containsPoint, 'containsPoint');

    return;

    function initialize(objects: any[], options: IObjectOptions) {
      const objectsToSelect = filterObjectsToSelect(objects, options.canvas);
      options = initializeOptions(options);

      if (objectsToSelect.some((obj) => obj.locked)) {
        options.lockMovementX = true;
        options.lockMovementY = true;
      }

      base.initialize.call(this, objectsToSelect, options);
    }

    function filterObjectsToSelect(objects: any[], canvas?: fabric.Canvas) {
      let warning = null;

      const selectableObjects = filterSelectableObjects(objects);

      // filter existing because it can be a valid single-selection, but not a valid multi-selection (e.g. line)
      const existing = filterSelectableObjects(canvas?.getActiveObjects());
      canvas?.discardActiveObject();

      let groupId;
      if (existing[0] && existing[0].groupId) {
        groupId = existing[0].groupId;
      } else {
        groupId = selectableObjects.length && selectableObjects[selectableObjects.length - 1].groupId;
      }

      const newObjectsToSelect = selectableObjects.filter((obj) => {
        if (obj.groupId !== groupId) {
          warning = translocoService.translate('canvas.selection.onlyPointsFromSameGroup');
          return false;
        }

        return true;
      });

      if (warning) {
        toastService.warning(warning);
      }

      const distinctObjectsToSelect = [...new Set([...existing, ...newObjectsToSelect])];
      return distinctObjectsToSelect;
    }

    function filterSelectableObjects(objects: any[]) {
      if (!Array.isArray(objects)) {
        return [];
      }

      return objects.filter((obj) => {
        return obj?.selectable && obj.visible && obj.type !== 'line';
      });
    }

    /**
     * @returns overridden options
     */
    function initializeOptions(options: IObjectOptions) {
      return Object.assign(options, {
        hasBorders: false,
        hasControls: false,
      });
    }

    function addWithUpdate(object) {
      const groupId = this._objects[0].groupId;

      let warning = null;
      if (object.groupId !== groupId) {
        warning = translocoService.translate('canvas.selection.onlyPointsFromSameGroup');
      } else if (object.type === 'line') {
        warning = translocoService.translate('canvas.selection.onlyPoints');
      }

      if (warning) {
        toastService.warning(warning);
        return;
      }

      base.addWithUpdate.call(this, object);
    }

    function containsPoint(point: fabric.Point) {
      const canvas = this.canvas as fabric.AnnotationCanvas;
      const selectedObjects = this._objects as fabric.Object[];

      const containsSelectedObject = selectedObjects.some((obj) => {
        const contains = canvas.searchPossibleTarget(obj, point);
        return contains;
      });
      if (containsSelectedObject) {
        return true;
      }

      const containsLineConnectedToSelectedObjects = canvas.getObjects(AnnotationType.line).some((line: ConnectableLine) => {
        const isBetween =
          line && connection.isLineFullyConnectedToObjects(line, selectedObjects as Partial<ConnectedObject>[]);
        const contains = isBetween && canvas.searchPossibleTarget(line, point);
        return contains;
      });
      return containsLineConnectedToSelectedObjects;
    }
  }

  private tryRegister(func: Function, funcName: string) {
    const proto = fabric.ActiveSelection.prototype;
    if (proto[funcName] !== func) {
      this.base[funcName] = proto[funcName];
      proto[funcName] = func;
    }
  }
}
