import { Injectable, effect } from '@angular/core';
import { ActionType, AnnotationGroupType, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricObject,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { filter } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { AttachPoint } from '../models/attach-point';
import DataSerializer from './data-serializer';
import { ObjectFactory } from './object-factory';
import { PendingSelectionManager } from './pending-selection.manager';
import Selector from './selector';
import Utilities from './utilities';

@Injectable({
  providedIn: 'root',
})
export class AnnotationMergeProcessor {
  annotationsSelectedSubscription;
  listenerDeregisterers = [];
  pendingSelection;

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private dataSerializer: DataSerializer,
    private objectFactory: ObjectFactory,
    private pendingSelectionManager: PendingSelectionManager,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private utilities: Utilities,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    effect(() => {
      if (!this.sharedGraphicalTakeoffFacade.mergeMode()) {
        this.endMerge();
      }
    });
  }

  startMerge(startObj: FabricObject) {
    this.sharedGraphicalTakeoffFacade.setMergeMode(true);
    this.annotationsSelectedSubscription = this.pendingSelectionManager.annotationsSelected$
      .pipe(filter((selections) => Boolean(selections.firstItemSelected && selections.secondItemSelected)))
      .subscribe((selections) => {
        const { firstItemSelected, secondItemSelected } = selections;
        this.mergeGroupsFromObjects(firstItemSelected, secondItemSelected);
      });

    this.pendingSelectionManager.startSelection({
      firstItemSelected: startObj,
      verifySelectionCallback: this.verifySelection.bind(this),
    });
  }

  verifySelection(firstItemSelected: FabricObject, secondSelections: FabricObject[]): boolean {
    if (!secondSelections) {
      return false;
    }

    if (secondSelections.length < 1) {
      return false;
    }

    const groupId = 'groupId' in secondSelections[0] && secondSelections[0].groupId;

    if (!groupId) {
      return false;
    }

    const isSameGroup = secondSelections.every((selection) => 'groupId' in selection && selection.groupId === groupId);

    if (!isSameGroup) {
      this.toastService.warning(
        this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.selection.onlyPointsFromSameGroup')
      );
    }

    return isSameGroup;
  }

  private endMerge() {
    this.pendingSelectionManager.cancelSelection();
    this.annotationsSelectedSubscription?.unsubscribe();
  }

  isMergeSelectionValid(startGroup: any[], endGroup: any[]) {
    if (!startGroup || startGroup.length < 1) {
      return false;
    }

    if (!endGroup || endGroup.length < 1) {
      return false;
    }

    if (startGroup[0].groupId === endGroup[0].groupId) {
      this.toastService.warning(
        this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.toast.warning.cannotBeSelf')
      );
      return false;
    }

    if (!this.areGroupTypesCompatible(startGroup[0].groupType, endGroup[0].groupType)) {
      this.toastService.warning(
        this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.toast.warning.mustBeSameType')
      );
      return false;
    }

    if (startGroup[0].takeoffId && endGroup[0].takeoffId) {
      this.toastService.warning(
        this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.toast.warning.cannotBothBeLinked')
      );
      return false;
    }

    if (!this.annotationObjectInfo.supportMerge(startGroup)) {
      return false;
    }

    return this.annotationObjectInfo.supportMerge(endGroup);
  }

  private areGroupTypesCompatible(startGroupType: AnnotationGroupType, endGroupType: AnnotationGroupType) {
    const startCategory = this.getMergeGroupCategory(startGroupType);
    const endCategory = this.getMergeGroupCategory(endGroupType);
    return startCategory === endCategory;
  }

  /** @returns the same category for group types that can be merged with one another */
  private getMergeGroupCategory(annotationGroupType: AnnotationGroupType) {
    switch (annotationGroupType) {
      case AnnotationGroupType.lengthTakeoff: {
        return 'length';
      }
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.autoCountTakeoff: {
        return 'count';
      }
    }
  }

  mergeGroupsFromObjects(startObj, endObj) {
    const startGroup = Selector.getObjectGroup(startObj?.groupId);
    const endGroup = Selector.getObjectGroup(endObj?.groupId);

    if (!this.isMergeSelectionValid(startGroup, endGroup)) {
      return;
    }

    this.mergeGroups(startGroup, endGroup);
    this.sharedGraphicalTakeoffFacade.setMergeMode(false);
  }

  mergeGroups(startGroup: any[], endGroup: any[]) {
    const lastPointOfStartGroup = startGroup[startGroup.length - 1];
    const firstPointOfEndGroup = endGroup[0];

    const commonPropertySet = this.objectFactory.getActiveProperties();
    const propertySetSource = firstPointOfEndGroup.takeoffId ? firstPointOfEndGroup : lastPointOfStartGroup;
    const groupToDeleteId = firstPointOfEndGroup.takeoffId
      ? lastPointOfStartGroup.groupId
      : firstPointOfEndGroup.groupId;
    [
      'description',
      'groupId',
      'groupType',
      'industry',
      'layer',
      'layerId',
      'locked',
      'opacity',
      'subJobId',
      'takeoffId',
    ].forEach((prop) => {
      commonPropertySet[prop] = propertySetSource[prop];
    });

    const mergedObjectGroup = [];

    startGroup.forEach((startObj) => {
      startObj.set(commonPropertySet);
      this.utilities.setObjectSpecialStyle(startObj);
      mergedObjectGroup.push(startObj);
    });

    if (lastPointOfStartGroup.groupType === AnnotationGroupType.lengthTakeoff) {
      const lastLineInStartGroup = startGroup[startGroup.length - 2];
      const newLine = this.createDisconnectedLine(lastLineInStartGroup, lastPointOfStartGroup, firstPointOfEndGroup);
      mergedObjectGroup.push(newLine);
    }

    endGroup.forEach((endObj, i) => {
      endObj.ordinal = lastPointOfStartGroup.ordinal + i + 2;
      endObj.set(commonPropertySet);
      this.utilities.setObjectSpecialStyle(endObj);
      mergedObjectGroup.push(endObj);
    });

    const saveObjects = [
      { group: mergedObjectGroup, crudOperation: CrudOperation.save },
      { group: [{ groupId: groupToDeleteId }], crudOperation: CrudOperation.delete },
    ];
    this.dataSerializer.saveAnnotationGroups(saveObjects, {
      isNew: false,
      unCount: false,
      notify: true,
      context: null,
      actionType: ActionType.merge,
    });
  }

  private createDisconnectedLine(
    lastLineInFirstGroup: FabricLengthTakeoffLineAnnotation,
    lastPointOfStartGroup: FabricLengthTakeoffCircleAnnotation,
    firstPointOfEndGroup: FabricLengthTakeoffCircleAnnotation
  ) {
    const newLine = this.utilities.cloneDistinct(lastLineInFirstGroup);

    // groups are merged with a disconnected line (per MEPLE-5423)
    newLine.counted = false;
    newLine.totalIsoLength = 0;

    if (lastPointOfStartGroup.canvas) {
      lastPointOfStartGroup.canvas.add(newLine);
    }

    newLine.ordinal = lastPointOfStartGroup.ordinal + 1;

    // add the new connections
    this.utilities.connectLineToCircle(newLine, lastPointOfStartGroup, AttachPoint.start);
    this.utilities.recalculateLineFromPoint(lastPointOfStartGroup, this.annotationObjectInfo);

    this.utilities.connectLineToCircle(newLine, firstPointOfEndGroup, AttachPoint.end);
    this.utilities.recalculateLineFromPoint(firstPointOfEndGroup, this.annotationObjectInfo);
    return newLine;
  }
}
