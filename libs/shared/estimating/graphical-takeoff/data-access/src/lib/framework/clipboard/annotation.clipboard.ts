import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType, ObjectConnectionIds } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { groupBy, sortBy } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import Connection from '../core/connection';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import { PasteManager } from '../core/paste-manager';
import Selector from '../core/selector';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { ClipboardRulesService } from './clipboard.rules.service';

@Injectable({
  providedIn: 'root',
})
export class AnnotationClipboard {
  private _clipboard: any;
  private _groupIdCache: Map<string, string> = new Map();
  private _idsCache: Map<string, string> = new Map();

  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationObjectInfo: AnnotationObjectInfo,
    private connection: Connection,
    private clipboardRulesService: ClipboardRulesService,
    private cursorEventsProcessor: CursorEventsProcessor,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private decoration: Decoration,
    private objectFactory: ObjectFactory,
    private pasteManager: PasteManager,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private translocoService: TranslocoService,
    private workspaceUtil: WorkspaceUtil
  ) {}

  copy() {
    let activeObject = ActiveCanvas.canvas.getActiveObject();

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

    // We also handle pasting images on Ctrl+V. If we don't overwrite the clipboard with text after copying an
    // annotation, when the user presses Ctrl+V we would end up pasting both the annotation and the image from
    // clipboard.
    navigator.clipboard.writeText('Copied Annotation');
  }

  canCopy() {
    const activeObject = ActiveCanvas.canvas.getActiveObject();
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

    if (!this.clipboardRulesService.isValidScale(this.sharedGraphicalTakeoffFacade.loadedDrawingScale()).warn()) {
      return;
    }

    const coords = this.cursorEventsProcessor.getLastCanvasPointer();

    this.pasteManager.queuePasteExecution(() => {
      this._paste(coords);
    }, 'annotation');
  }

  private _paste(coords: { x: number; y: number }) {
    const canvas = ActiveCanvas.canvas;

    // clone again, so you can do multiple copies
    this._clipboard.clone((clonedObj) => {
      const clonedObjects = ObjectUtils.getObjectsOfObject(clonedObj);

      if (clonedObjects.length < 1) {
        return;
      }
      if (
        !this.clipboardRulesService
          .scaleAllowsObjectsPasted(this.sharedGraphicalTakeoffFacade.loadedDrawingScale(), clonedObjects)
          .warn()
      ) {
        return;
      }

      canvas.discardActiveObject();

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

      const objectWithConnections = clonedObjects.filter((item) => item.connectionIds);
      const connectionIds: ObjectConnectionIds[] = objectWithConnections.reduce(
        (acc, item) => [...acc, ...item.connectionIds],
        []
      );

      clonedObjects.forEach((obj: any) => {
        const properties = Object.assign({}, this.getCommonProperties(), {
          id: this.getNewId(obj.id),
          groupId: this.getNewGroupId(obj.groupId),
        });

        obj.set(properties);
        this.setAnnotationCoords(obj, coords);
        canvas.add(obj);
        this.annotationObjectStyler.setSpecialStyle(obj, { renderShadows: true });
        obj.setCoords();
      });

      //update ids in connections
      connectionIds.forEach((connectionId) => {
        connectionId.lineId = this.getNewId(connectionId.lineId);
        connectionId.mirrorObjId = this.getNewId(connectionId.mirrorObjId);
      });
      this.connection.bindConnectedObjects(clonedObjects);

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
      this.decoration.bindObjectDecorations(clonedObjects, this.sharedGraphicalTakeoffFacade.loadedDrawingScale());

      canvas.setActiveObject(target);

      // recalculate all values before saving ("shared-canvas-framework-util -> events -> object" handles these events)
      canvas.fire('object:moving', { target });
      canvas.fire('object:modified', { target, skipSave: true });

      // updateValuesOnClonedObjects() should be called after canvas events
      // on the 'object:modified' canvas event are set the coords of the polygon workspace points
      this.updateValuesOnClonedObjects(clonedObjects);

      canvas.requestRenderAll();

      // clear caches
      this._groupIdCache.clear();
      this._idsCache.clear();

      this.annotationSaveProcessor.saveAnnotationObjects(clonedObjects, { isNew: true, actionType: ActionType.paste });
    });
  }

  getClipboard() {
    return this._clipboard;
  }

  private getCommonProperties() {
    return Object.assign(this.objectFactory.getActiveProperties(), {
      takeoffId: null,
    });
  }

  private getNewGroupId(groupId: string): string {
    if (this._groupIdCache.has(groupId)) {
      return this._groupIdCache.get(groupId);
    }

    const newGroupId = ObjectUtils.generateGuid();

    this._groupIdCache.set(groupId, newGroupId);

    return newGroupId;
  }

  private getNewId(id: string): string {
    if (this._idsCache.has(id)) {
      return this._idsCache.get(id);
    }

    const newId = ObjectUtils.generateGuid();

    this._idsCache.set(id, newId);

    return newId;
  }

  private ensureObjects(activeObject: any) {
    if (!activeObject) {
      return activeObject;
    }
    const objects = ObjectUtils.getObjectsOfObject(activeObject);

    const clonedObjects = [];
    const objectsByGroupId = groupBy(objects, 'groupId');

    Object.keys(objectsByGroupId).forEach((groupId) => {
      const objectsByOrdinal = sortBy(objectsByGroupId[groupId], 'ordinal');

      const firstObject = objectsByOrdinal[0];
      const lastObject = objectsByOrdinal[objectsByOrdinal.length - 1];

      let temp = this._cloneObjects(objectsByOrdinal);

      switch (firstObject.groupType) {
        case MiscFabricGroupType.polygonCircle:
        case MiscFabricGroupType.polygonWorkspaceCircle: {
          temp = [firstObject.polygon];
          break;
        }
        case AnnotationGroupType.arrow:
        case AnnotationGroupType.dimension: {
          const entireGroup = Selector.getObjectGroup(firstObject.groupId);
          const clonedObjs = this._cloneObjects(entireGroup);
          temp = clonedObjs;
          break;
        }
        case AnnotationGroupType.lengthTakeoff:
        case AnnotationGroupType.lineHighlighter: {
          const entireGroup = Selector.getObjectGroup(firstObject.groupId);
          const filteredObjects = entireGroup.filter((a) => {
            const ordinal = 'ordinal' in a ? a.ordinal : undefined;
            return firstObject.ordinal <= ordinal && ordinal <= lastObject.ordinal;
          });
          const clonedObjs = this._cloneObjects(filteredObjects);
          temp = clonedObjs;
          break;
        }
      }

      clonedObjects.push(...temp);
    });

    if (clonedObjects.length > 1) {
      return new fabric.Group(clonedObjects);
    } else {
      return clonedObjects[0];
    }
  }

  private updateValuesOnClonedObjects(clonedObjects: Array<any>) {
    switch (clonedObjects[0].groupType) {
      case AnnotationGroupType.arrow:
      case AnnotationGroupType.lineHighlighter:
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.dimension: {
        this.connection.bindConnectedObjects(clonedObjects);
        this.workspaceUtil.setObjectsWorkspace(clonedObjects);
        break;
      }
      case AnnotationGroupType.polygonWorkspace:
      case AnnotationGroupType.rectangularWorkspace: {
        const workspace = clonedObjects[0];
        let label = this.translocoService.translate(`canvas.${workspace.groupType}Label`);
        label = this.objectFactory.getWorkspaceIndexedLabel(label, workspace.groupType, workspace.id);
        workspace.label = label;

        const collidingObjects = this.workspaceUtil.getCollidingObjects(workspace);

        if (collidingObjects.length > 0) {
          let changedObjects = this.workspaceUtil.updateAnnotationsScale(collidingObjects, workspace.detailScale);

          changedObjects = changedObjects.filter(
            (a) =>
              a.groupType !== AnnotationGroupType.polygonWorkspace &&
              a.groupType !== AnnotationGroupType.rectangularWorkspace
          );

          clonedObjects.push(...changedObjects);
        }

        break;
      }
      case AnnotationGroupType.autoCountTakeoff: {
        clonedObjects.forEach((obj) => {
          obj.groupType = AnnotationGroupType.manualCountTakeoff;
          obj.searchId = null;
        });

        break;
      }
      case AnnotationGroupType.circle: {
        //update detail scale
        this.workspaceUtil.setObjectsWorkspace(clonedObjects);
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

  private _cloneObjects(objects: Array<any>) {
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
