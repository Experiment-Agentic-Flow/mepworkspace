import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { FabricObjectWith, MiscFabricGroupType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MepCanvas } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { AnnotationClipboard } from '../clipboard/annotation.clipboard';
import { ClipboardRulesService } from '../clipboard/clipboard.rules.service';
import Selector from '../core/selector';

export type ContextInfo = ReturnType<ContextProcessor['buildContextInfo']>;

@Injectable({
  providedIn: 'root',
})
export class ContextProcessor {
  private readonly currentAnnotationGroup = toSignal(this.annotationsApi.currentAnnotation$);

  constructor(
    private annotationClipboard: AnnotationClipboard,
    private clipboardRulesService: ClipboardRulesService,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationsApi: AnnotationsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  buildContextInfo(pointer: { x: number; y: number }) {
    if (this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan || ActiveMode.isPanning) {
      return null;
    }

    const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    const activeRun = Boolean(
      this.currentAnnotationGroup() || canvasTool || this.sharedGraphicalTakeoffFacade.isMultiPageRunInProgress()
    );

    const objects = [];
    const groups: FabricObjectWith<'groupId'>[][] = [];
    let selectedObject;

    if (!activeRun) {
      selectedObject = this.findSelectionObj(pointer, ActiveCanvas.canvas);
      if (selectedObject) {
        if (!this.objectAllowsContextMenu(selectedObject)) {
          return null;
        }

        objects.push(...this.getObjectWithActiveSelection(selectedObject));

        const uniqueGroupIds = new Set<string>(objects.map((x) => x.groupId));
        uniqueGroupIds.forEach((groupId) => {
          const group = Selector.getObjectGroup(groupId);
          groups.push(group);
        });
      }
    }

    const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
    const currentDrawingId = this.sharedGraphicalTakeoffFacade.loadedDrawingId();

    // Calculate the number of annotations on the current drawing only
    const currentGroup = this.currentAnnotationGroup();
    const runLength = currentGroup?.annotations
      ? currentGroup.annotations.filter((annotation) => annotation.drawingId === currentDrawingId).length
      : 0;

    return {
      objects,
      groups,
      selectedObject,
      activeRun,
      runLength,
      runType: canvasTool?.name,
      estimatingGroupType: takeoffInProgress?.annotationGroupType,
      isLinkToEstimatingStep: Boolean(takeoffInProgress?.isLinkToEstimatingStep),
      canvasClickPoint: null,
      canDrawTakeoffInProgress: Boolean(takeoffInProgress?.canDraw),
    };
  }

  canEndRun(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case AnnotationGroupType.lineHighlighter:
      case AnnotationGroupType.lengthTakeoff:
        return contextInfo.runLength >= 3;
      case AnnotationGroupType.freehandHighlighter:
      case AnnotationGroupType.pen:
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.autoCountTakeoff:
        return contextInfo.runLength >= 1;
      case AnnotationGroupType.polygonWorkspace:
      case AnnotationGroupType.polygon:
      case AnnotationGroupType.areaTakeoff:
        return true;

      default:
        return false;
    }
  }

  canToggleAddersAndElevations(contextInfo: ContextInfo) {
    if (window['stateOptions']?.isDetached) {
      return false;
    }

    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case AnnotationGroupType.lengthTakeoff:
        return true;
      case AnnotationGroupType.manualCountTakeoff:
      default:
        return false;
    }
  }

  canMultiPageRun(contextInfo: ContextInfo) {
    if (window['stateOptions']?.isDetached) {
      return false;
    }

    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case AnnotationGroupType.lengthTakeoff:
        return contextInfo.runLength >= 3;
      case AnnotationGroupType.manualCountTakeoff:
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
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.polygonWorkspace:
      case AnnotationGroupType.polygon:
      case AnnotationGroupType.areaTakeoff:
      case AnnotationGroupType.lineHighlighter:
      case AnnotationGroupType.freehandHighlighter:
      case AnnotationGroupType.pen:
      case AnnotationGroupType.autoCountTakeoff:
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
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.manualCountTakeoff:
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
    const { selectedObject, groups, isLinkToEstimatingStep } = contextInfo;

    if (!selectedObject || groups.length !== 1 || isLinkToEstimatingStep) {
      return false;
    }

    switch (selectedObject.groupType) {
      case MiscFabricGroupType.legend:
      case AnnotationGroupType.linkedView:
        return false;
      default:
        return true;
    }
  }

  canToggleLock(contextInfo: ContextInfo) {
    const { selectedObject, isLinkToEstimatingStep } = contextInfo;
    return !isLinkToEstimatingStep && this.annotationObjectInfo.supportsLock(selectedObject);
  }

  canAddToRun(contextInfo: ContextInfo) {
    const { selectedObject, groups } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      groups.length === 1 &&
      AnnotationObjectInfo.supportAddToRun(selectedObject)
    );
  }

  canAddPointToLine(contextInfo: ContextInfo) {
    const { activeRun, isLinkToEstimatingStep, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !isLinkToEstimatingStep &&
      groups.length === 1 &&
      AnnotationObjectInfo.supportAddPointToLine(selectedObject)
    );
  }

  canSplit(contextInfo: ContextInfo) {
    const { activeRun, isLinkToEstimatingStep, selectedObject, objects, groups } = contextInfo;

    return (
      !activeRun &&
      !isLinkToEstimatingStep &&
      groups.length === 1 &&
      this.annotationObjectInfo.supportSplit(selectedObject, groups[0], objects)
    );
  }

  canMerge(contextInfo: ContextInfo) {
    const { activeRun, isLinkToEstimatingStep, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !isLinkToEstimatingStep &&
      Boolean(selectedObject) &&
      groups.length === 1 &&
      this.annotationObjectInfo.supportMerge(groups[0])
    );
  }

  canDelete(contextInfo: ContextInfo) {
    const { activeRun, isLinkToEstimatingStep, selectedObject, groups } = contextInfo;

    return !activeRun && !isLinkToEstimatingStep && groups.length === 1 && Boolean(selectedObject);
  }

  canCopy(contextInfo: ContextInfo) {
    const { activeRun, isLinkToEstimatingStep, selectedObject } = contextInfo;

    const visible =
      !activeRun &&
      !isLinkToEstimatingStep &&
      Boolean(selectedObject) &&
      this.clipboardRulesService.groupTypeAllowsCopy(selectedObject).passed;

    const disabled = !this.annotationClipboard.canCopy();

    return { visible, disabled };
  }

  canPaste(contextInfo: ContextInfo) {
    const { selectedObject } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.isLinkToEstimatingStep &&
      !Boolean(selectedObject) &&
      this.annotationClipboard.canPaste()
    );
  }

  canLinkToEstimating(contextInfo: ContextInfo) {
    const { isLinkToEstimatingStep, canDrawTakeoffInProgress, groups } = contextInfo;
    if (!isLinkToEstimatingStep || !canDrawTakeoffInProgress || groups.length !== 1) {
      return false;
    }

    const { estimatingGroupType, selectedObject } = contextInfo;
    return this.annotationObjectInfo.canBeLinkedWithEstimating(
      selectedObject,
      estimatingGroupType as AnnotationGroupType
    );
  }

  canCancelLinkToEstimating(contextInfo: ContextInfo) {
    if (contextInfo.canDrawTakeoffInProgress) {
      return contextInfo.isLinkToEstimatingStep;
    }
    return false;
  }

  canToggleIncludeInCount(contextInfo: ContextInfo) {
    const { activeRun, isLinkToEstimatingStep, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !isLinkToEstimatingStep &&
      groups.length === 1 &&
      this.annotationObjectInfo.supportIncludeInCount(selectedObject)
    );
  }

  canFindInMeasurementSummary(contextInfo: ContextInfo) {
    const { activeRun, isLinkToEstimatingStep, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !isLinkToEstimatingStep &&
      groups.length === 1 &&
      Boolean(selectedObject) &&
      this.annotationObjectInfo.isTakeoffType(selectedObject)
    );
  }

  private findSelectionObj(pointer: { x: number; y: number }, canvas: MepCanvas) {
    let object: any;

    canvas.forEachObject((obj: any) => {
      if (canvas.searchPossibleTarget(obj, pointer)) {
        const isCountedLine = !(obj.type === 'line' && !obj.counted && obj.length === 0);

        if (obj.id && isCountedLine && obj.visible && !(ActiveCanvas.readOnly || obj.lockedOnCanvas)) {
          obj.clickPoint = pointer;
          // remember the last object found (the one that is in front - are sorted on annotations state)
          object = obj;
        }
      }
    });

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
}
