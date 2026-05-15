import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricObject,
  FabricObjectWith,
  MiscFabricGroupType,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
  ) {}

  buildContextInfo(pointer: { x: number; y: number }) {
    if (this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan || ActiveMode.isPanning) {
      return null;
    }

    const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();

    const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    const activeRun = Boolean(
      this.currentAnnotationGroup() ||
        canvasTool ||
        takeoffInProgress ||
        this.sharedGraphicalTakeoffFacade.isMultiPageRunInProgress()
    );
    const runLength =
      canvasTool?.name === MiscFabricGroupType.manualDrawingAlign
        ? canvasTool.points.length
        : this.currentAnnotationGroup()?.annotations.length || 0;

    const objects: FabricObject[] = [];
    const groups: FabricObjectWith<'groupId'>[][] = [];
    let selectedObject;

    if (!canvasTool) {
      selectedObject = this.findSelectionObj(pointer, ActiveCanvas.canvas);
      if (selectedObject) {
        if (!this.objectAllowsContextMenu(selectedObject)) {
          return null;
        }

        objects.push(...this.getObjectWithActiveSelection(selectedObject));

        const uniqueGroupIds = new Set<string>(objects.map((obj) => 'groupId' in obj && obj.groupId));
        uniqueGroupIds.forEach((groupId) => {
          const group = Selector.getObjectGroup(groupId);
          groups.push(group);
        });
      }
    }

    return {
      objects,
      groups,
      selectedObject,
      activeRun,
      takeoffInProgress,
      runLength,
      runType: canvasTool?.name,
      canvasClickPoint: null,
    };
  }

  canCommit(contextInfo: ContextInfo): boolean {
    return this.canEndRun(contextInfo) || this.canCommitLinkToEstimating(contextInfo);
  }

  private canEndRun(contextInfo: ContextInfo): boolean {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case AnnotationGroupType.lineHighlighter:
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.pathway:
      case AnnotationGroupType.freehandHighlighter:
      case AnnotationGroupType.pen:
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.autoCountTakeoff:
      case AnnotationGroupType.avoidanceArea:
      case AnnotationGroupType.polygonWorkspace:
      case AnnotationGroupType.polygon:
      case AnnotationGroupType.areaTakeoff: {
        return contextInfo.runLength > 0;
      }
      default: {
        return false;
      }
    }
  }

  private canCommitLinkToEstimating(contextInfo: ContextInfo): boolean {
    const { takeoffInProgress } = contextInfo;
    return takeoffInProgress?.presentation === 'secondary' && takeoffInProgress.isLinkToEstimatingStep;
  }

  canToggleAddersAndElevations(contextInfo: ContextInfo): boolean {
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

  canMultiPageRun(contextInfo: ContextInfo): boolean {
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

  canNextInDrawingCompare(contextInfo: ContextInfo): boolean {
    if (!contextInfo.activeRun) {
      return false;
    }

    return contextInfo.runType === MiscFabricGroupType.manualDrawingAlign;
  }

  nextDisabledInDrawingCompare(contextInfo: ContextInfo): boolean {
    if (contextInfo.runType === MiscFabricGroupType.manualDrawingAlign) {
      return contextInfo.runLength < 2;
    }
    return true;
  }

  canCancel(contextInfo: ContextInfo): boolean {
    return contextInfo.activeRun;
  }

  canUndoInRun(contextInfo: ContextInfo): boolean {
    if (!contextInfo.activeRun) {
      return false;
    }

    switch (contextInfo.runType) {
      case AnnotationGroupType.areaTakeoff:
      case AnnotationGroupType.avoidanceArea:
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.pathway:
      case AnnotationGroupType.polygon:
      case AnnotationGroupType.polygonWorkspace:
      case MiscFabricGroupType.manualDrawingAlign:
        return true;
      default:
        return false;
    }
  }

  undoDisabled(contextInfo: ContextInfo): boolean {
    if (contextInfo.runType === MiscFabricGroupType.manualDrawingAlign) {
      return contextInfo.runLength < 1;
    }

    return false;
  }

  canChangeZOrder(contextInfo: ContextInfo): boolean {
    const { selectedObject, groups, takeoffInProgress } = contextInfo;

    if (!selectedObject || groups.length !== 1 || takeoffInProgress) {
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

  canToggleLock(contextInfo: ContextInfo): boolean {
    const { selectedObject, takeoffInProgress } = contextInfo;
    return !takeoffInProgress && this.annotationObjectInfo.supportsLock(selectedObject);
  }

  canAddToRun(contextInfo: ContextInfo): boolean {
    const { selectedObject, groups } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.takeoffInProgress &&
      groups.length === 1 &&
      AnnotationObjectInfo.supportAddToRun(selectedObject)
    );
  }

  canAddPointToLine(contextInfo: ContextInfo): boolean {
    const { activeRun, takeoffInProgress, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !takeoffInProgress &&
      groups.length === 1 &&
      AnnotationObjectInfo.supportAddPointToLine(selectedObject)
    );
  }

  canSplit(contextInfo: ContextInfo): boolean {
    const { activeRun, takeoffInProgress, selectedObject, objects, groups } = contextInfo;

    return (
      !activeRun &&
      !takeoffInProgress &&
      groups.length === 1 &&
      this.annotationObjectInfo.supportSplit(selectedObject, groups[0], objects)
    );
  }

  canMerge(contextInfo: ContextInfo): boolean {
    const { activeRun, takeoffInProgress, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !takeoffInProgress &&
      Boolean(selectedObject) &&
      groups.length === 1 &&
      this.annotationObjectInfo.supportMerge(groups[0])
    );
  }

  canDelete(contextInfo: ContextInfo): boolean {
    const { activeRun, takeoffInProgress, selectedObject, groups } = contextInfo;

    return !activeRun && !takeoffInProgress && groups.length === 1 && Boolean(selectedObject);
  }

  canCopy(contextInfo: ContextInfo): { visible: boolean; disabled: boolean } {
    const { activeRun, takeoffInProgress, selectedObject } = contextInfo;

    const visible =
      !activeRun &&
      !takeoffInProgress &&
      Boolean(selectedObject) &&
      this.clipboardRulesService.groupTypeAllowsCopy(selectedObject).passed;

    const disabled = !this.annotationClipboard.canCopy();

    return { visible, disabled };
  }

  canPaste(contextInfo: ContextInfo): boolean {
    const { selectedObject } = contextInfo;

    return (
      !contextInfo.activeRun &&
      !contextInfo.takeoffInProgress &&
      !Boolean(selectedObject) &&
      this.annotationClipboard.canPaste()
    );
  }

  canToggleIncludeInCount(contextInfo: ContextInfo): boolean {
    const { activeRun, takeoffInProgress, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !takeoffInProgress &&
      groups.length === 1 &&
      this.annotationObjectInfo.supportIncludeInCount(selectedObject)
    );
  }

  canFindInMeasurementSummary(contextInfo: ContextInfo): boolean {
    const { activeRun, takeoffInProgress, selectedObject, groups } = contextInfo;

    return (
      !activeRun &&
      !takeoffInProgress &&
      groups.length === 1 &&
      Boolean(selectedObject) &&
      this.annotationObjectInfo.isTakeoffType(selectedObject)
    );
  }

  canConnectToEndpoint(contextInfo: ContextInfo): boolean {
    const { activeRun, objects } = contextInfo;

    return (
      this.sharedGraphicalTakeoffFeatures.autoBranching() &&
      !activeRun &&
      Boolean(objects.length) &&
      objects.every((selectedObject) => this.annotationObjectInfo.supportConnectToEndpoint(selectedObject)) &&
      !(this.sharedGraphicalTakeoffFacade.loadedDrawingScale()?.scaleType === ScaleType.NoScale)
    );
  }

  canSetAsEndpoint(contextInfo: ContextInfo): boolean {
    const { activeRun, selectedObject } = contextInfo;

    return (
      this.sharedGraphicalTakeoffFeatures.autoBranching() &&
      !activeRun &&
      this.annotationsApi.selectedAnnotationIds().length === 1 &&
      Boolean(selectedObject) &&
      !selectedObject.endPoint?.name &&
      this.annotationObjectInfo.supportSetEndpoint(selectedObject) &&
      !(this.sharedGraphicalTakeoffFacade.loadedDrawingScale()?.scaleType === ScaleType.NoScale)
    );
  }

  private findSelectionObj(pointer: { x: number; y: number }, canvas: MepCanvas) {
    let object: FabricObject;

    canvas.forEachObject((obj) => {
      if (canvas.searchPossibleTarget(obj, pointer)) {
        const isCountedLine = !(obj.type === 'line' && !obj.counted && obj.length === 0);

        if ('id' in obj && obj.id && isCountedLine && obj.visible && !ActiveCanvas.readOnly) {
          obj.lastContextMenuPointer = pointer;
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
  private getObjectWithActiveSelection(object: FabricObjectWith<'groupId'>): FabricObject[] {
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

    const objects: FabricObject[] = [];

    activeObjects.forEach((activeObject) => {
      objects.push(activeObject);
    });

    return objects;
  }

  private isObjectAmongObjects(object, objects: any[]) {
    return Array.isArray(objects) && objects.length > 1 && objects.includes(object);
  }
}
