import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MepCanvas } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { ActiveCanvasService } from '../+state/active.canvas.service';
import { MODES } from '../config/constants';
import Selector from '../core/selector';
const { GROUP_TYPE } = AnnotationsConstants;

export type ContextInfo = ReturnType<ContextProcessor['buildContextInfo']>;

@Injectable({
  providedIn: 'root',
})
export class ContextProcessor {
  constructor(private activeCanvasService: ActiveCanvasService, private annotationObjectInfo: AnnotationObjectInfo) {}

  buildContextInfo(pointer: { x: number; y: number }) {
    if (ActiveMode.mode.name === MODES.pan || ActiveMode.isPanning) {
      return null;
    }

    const canvas = ActiveCanvas.canvas;

    const runLength = ActiveRun.run.length;
    const activeRun = runLength > 0 || ActiveRun.inProgress;

    const objects = [];
    const group = [];
    let selectedObject;

    if (!activeRun) {
      const object = this.findSelectionObj(pointer, canvas);
      if (object) {
        if (!this.objectAllowsContextMenu(object)) {
          return null;
        }

        selectedObject = object;

        objects.push(...this.getObjectWithActiveSelection(object));
        group.push(...Selector.getObjectGroup(object.groupId));
      }
    }

    return {
      objects,
      group,
      selectedObject,
      activeRun,
      runLength,
      runType: ActiveTool.tool.name,
      estimatingGroupType: this.activeCanvasService.nextTakeoff?.command.tool.name,
      isLinkToEstimatingStep: Boolean(this.activeCanvasService.nextTakeoff?.isLinkToEstimatingStep),
      canvasClickPoint: null,
      canDrawNextTakeoff:  Boolean(this.activeCanvasService.nextTakeoff?.canDraw)
    };
  }

  canEndRun(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case GROUP_TYPE.highlighterLine:
      case GROUP_TYPE.connectedLine:
        return contextInfo.runLength >= 3;
      case GROUP_TYPE.highlighter:
      case GROUP_TYPE.pointGroup:
      case GROUP_TYPE.searchResults:
        return contextInfo.runLength >= 1;
      case GROUP_TYPE.polygonWorkspace:
      case GROUP_TYPE.connectedPolygon:
      case GROUP_TYPE.areaAnnotation:
        return true;

      default:
        return false;
    }
  }

  canToggleAddersAndElevations(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case GROUP_TYPE.connectedLine:
        return true;
      case GROUP_TYPE.pointGroup:
      default:
        return false;
    }
  }

  canMultiPageRun(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case GROUP_TYPE.connectedLine:
        return contextInfo.runLength >= 3;
      case GROUP_TYPE.pointGroup:
        return contextInfo.runLength > 0;
      default:
        return false;
    }
  }

  canNextInDrawingCompare(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return false;
    }

    return contextInfo.runType === MiscFabricGroupType.manualDrawingAlign;
  }

  nextDisabledInDrawingCompare(contextInfo: ContextInfo) {
    if (contextInfo.runType === MiscFabricGroupType.manualDrawingAlign) {
      return contextInfo.runLength < 2;
    }
    return true;
  }

  canCancelRun(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case GROUP_TYPE.connectedLine:
      case GROUP_TYPE.pointGroup:
      case GROUP_TYPE.polygonWorkspace:
      case GROUP_TYPE.connectedPolygon:
      case GROUP_TYPE.areaAnnotation:
      case GROUP_TYPE.highlighterLine:
      case GROUP_TYPE.highlighter:
      case GROUP_TYPE.searchResults:
      case MiscFabricGroupType.manualDrawingAlign:
        return true;
      default:
        return false;
    }
  }

  canUndoInRun(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case GROUP_TYPE.connectedLine:
      case GROUP_TYPE.pointGroup:
      case MiscFabricGroupType.manualDrawingAlign:
        return true;
      default:
        return false;
    }
  }

  undoDisabled(contextInfo: ContextInfo) {
    if (contextInfo.runType === MiscFabricGroupType.manualDrawingAlign) {
      return contextInfo.runLength < 1;
    }

    return false;
  }

  canChangeZOrder(contextInfo: ContextInfo) {
    const { selectedObject, isLinkToEstimatingStep } = contextInfo;

    if (!selectedObject || isLinkToEstimatingStep) {
      return false;
    }

    switch (selectedObject.groupType) {
      case MiscFabricGroupType.legend:
      case GROUP_TYPE.linkedView:
        return false;
      default:
        return true;
    }
  }

  canToggleLock(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;
    return this.annotationObjectInfo.supportsLock(selectedObject);
  }

  canAddToRun(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      AnnotationObjectInfo.supportAddToRun(selectedObject)
    );
  }

  canAddPointToLine(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      AnnotationObjectInfo.supportAddPointToLine(selectedObject)
    );
  }

  canSplit(contextInfo: ContextInfo) {
    const { selectedObject, objects, group } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      this.annotationObjectInfo.supportSplit(selectedObject, group, objects)
    );
  }

  canMerge(contextInfo: ContextInfo) {
    const { selectedObject, group } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      Boolean(selectedObject) &&
      this.annotationObjectInfo.supportMerge(group)
    );
  }

  canDelete(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;

    return !contextInfo.activeRun && !contextInfo.isLinkToEstimatingStep && Boolean(selectedObject);
  }

  canCopy(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      Boolean(selectedObject) &&
      selectedObject.groupType !== GROUP_TYPE.linkedView
    );
  }

  canPaste(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;

    return !contextInfo.activeRun && !contextInfo.isLinkToEstimatingStep && !Boolean(selectedObject);
  }

  canLinkToEstimating(contextInfo: ContextInfo) {
    if (!contextInfo.isLinkToEstimatingStep || !contextInfo.canDrawNextTakeoff) {
      return false;
    }

    const { estimatingGroupType: nextTakeoffToolName, selectedObject } = contextInfo;
    return this.annotationObjectInfo.canBeLinkedWithEstimating(
      selectedObject,
      nextTakeoffToolName as AnnotationGroupType
    );
  }

  canCancelLinkToEstimating(contextInfo: ContextInfo) {
    if (contextInfo.canDrawNextTakeoff) {
      return contextInfo.isLinkToEstimatingStep;
    }
    return false;
  }

  canToggleIncludeInCount(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      this.annotationObjectInfo.supportIncludeInCount(selectedObject)
    );
  }

  private findSelectionObj(pointer: { x: number; y: number }, canvas: MepCanvas) {
    const objectsFound = [];
    let object: any;

    canvas.forEachObject((obj: any) => {
      if (canvas.searchPossibleTarget(obj, pointer)) {
        const isCountedLine = !(obj.type === 'line' && !obj.counted && obj.length === 0);

        if (obj.id && isCountedLine && obj.visible && !(ActiveCanvas.readOnly || obj.lockedOnCanvas)) {
          obj.clickPoint = pointer;
          objectsFound.push(obj);
        }
      }
    });

    if (objectsFound.length > 0) {
      this.sortByTypePriority(objectsFound);
      object = objectsFound[0];
    }

    return object;
  }

  private objectAllowsContextMenu(obj) {
    if (obj.specialType === 'textDecoration') {
      return false;
    }

    if (!obj.selectable) {
      return false;
    }

    return true;
  }

  /**
   * @returns array including the given object and, if the given object is among actively selected objects, the other objects in the active selection.
   */
  private getObjectWithActiveSelection(object) {
    if (!object.groupId) {
      return [];
    }

    const activeObjects = ActiveCanvas.canvas.getActiveObjects();
    if (!this.isObjectAmongObjects(object, activeObjects)) {
      if (object.canvas) {
        object.canvas.setActiveObject(object);
        object.canvas.requestRenderAll();
      }

      return [object];
    }

    const objects = [];

    activeObjects.forEach((activeObject: any) => {
      objects.push(activeObject);
    });

    return objects;
  }

  private isObjectAmongObjects(object, objects: any[]) {
    return Array.isArray(objects) && objects.length > 1 && objects.includes(object);
  }

  private sortByTypePriority(objects: any[]) {
    const typesAndPriorities = [
      { type: 'circle', priority: 10 },
      { type: 'amorphousVertex', priority: 15 },
      { type: 'line', priority: 20 },
      { type: 'rect', priority: 30 },
      { type: 'area', priority: 39 },
      { type: 'polygon', priority: 40 },
      { type: 'stickyNote', priority: 50 },
      { type: 'rectangleWorkspace', priority: 60 },
      { type: 'polygonWorkspace', priority: 70 },
    ];

    objects.sort((x, y) => {
      const xRule = typesAndPriorities.find((rule) => rule.type === x.type);
      if (!xRule) {
        return 1;
      }

      const yRule = typesAndPriorities.find((rule) => rule.type === y.type);
      if (!yRule) {
        return -1;
      }

      if (xRule.priority === yRule.priority) {
        return 0;
      }

      return xRule.priority > yRule.priority ? 1 : -1;
    });
  }
}
