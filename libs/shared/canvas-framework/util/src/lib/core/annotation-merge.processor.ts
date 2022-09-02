import { Injectable } from "@angular/core";
import { ActionType } from "@hcworkspace/shared/annotations/model";
import { AnnotationObjectInfo } from "@hcworkspace/shared/annotations/util";
import { ToastService } from "@hcworkspace/shared/legacy/utils-common";
import { TranslocoService } from "@ngneat/transloco";
import DataSerializer from "./data-serializer";
import { ObjectFactory } from "./object-factory";
import PendingSelectionManager from "./pending-selection.manager";
import Selector from "./selector";
import Utilities from "./utilities";
import { AttachPoint } from '../models/attach-point';

@Injectable({
  providedIn: 'root',
})
export class AnnotationMergeProcessor {
  subscription;
  listenerDeregisterers = [];
  pendingSelection;
  private _mergedAnnotationId = '';

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private dataSerializer: DataSerializer,
    private pendingSelectionManager: PendingSelectionManager,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private utilities: Utilities
  ) {}

  getMergedAnnotationId() {
    return this._mergedAnnotationId;
  }

  clearMergedAnnotationId() {
    this._mergedAnnotationId = '';
  }

  startMerge(firstItemSelection) {
    this.subscription = this.pendingSelectionManager.annotationsSelected$.subscribe((selections) => {
      const { firstItemSelected, secondItemSelected } = selections;
      if (secondItemSelected.takeoffId && !firstItemSelected.takeoffId) {
        this.mergeAnnotationGroups(secondItemSelected, firstItemSelected);
      } else {
        this.mergeAnnotationGroups(firstItemSelected, secondItemSelected);
      }
      
    });

    this.pendingSelectionManager.startSelection(firstItemSelection);
  }

  endMerge() {
    this.pendingSelectionManager.cancelSelection();
    this.subscription?.unsubscribe();
  }

  isMergeSelectionValid(firstGroupSelected, secondGroupSelected) {
    if (!firstGroupSelected || firstGroupSelected.length < 1) {
      return false;
    }

    if (!secondGroupSelected || secondGroupSelected.length < 1) {
      return false;
    }

    if (firstGroupSelected[0].groupId === secondGroupSelected[0].groupId){
      this.toastService.warning(this.translocoService.translate('canvas.toast.warning.cannotBeSelf'));
      return false;
    }

    if (firstGroupSelected[0].groupType !== secondGroupSelected[0].groupType) {
      this.toastService.warning(this.translocoService.translate('canvas.toast.warning.mustBeSameType'));
      return false;
    }

    if (firstGroupSelected[0].takeoffId && secondGroupSelected[0].takeoffId) {
      this.toastService.warning(this.translocoService.translate('canvas.toast.warning.cannotBothBeLinked'));
      return false;
    }

    if (!AnnotationObjectInfo.supportMerge(firstGroupSelected)) {
      return false;
    }

    return AnnotationObjectInfo.supportMerge(secondGroupSelected);
  }

  mergeAnnotationGroups(firstItemSelected, secondItemSelected) {

    const firstGroupSelected = Selector.getObjectGroup(firstItemSelected?.groupId);
    const secondGroupSelected = Selector.getObjectGroup(secondItemSelected?.groupId);

    if (!this.isMergeSelectionValid(firstGroupSelected, secondGroupSelected)) {
      return;
    }

    this.mergeGroups(firstGroupSelected, secondGroupSelected);
    this.endMerge();
  }

  mergeGroups(firstGroupSelected, secondGroupSelected) {
    const lastPointOfStartGroup = firstGroupSelected[firstGroupSelected.length - 1];
    const firstPointOfEndGroup = secondGroupSelected[0];
    const groupToDeleteId = firstPointOfEndGroup.groupId;

    const commonPropertySet = ObjectFactory.getActiveProperties();
    const propertySetSource = firstPointOfEndGroup.takeoffId && !lastPointOfStartGroup.takeoffId ? firstPointOfEndGroup : lastPointOfStartGroup;
    ['groupId', 'industry', 'layer', 'layerId', 'opacity', 'subJobId', 'takeoffId', 'takeoffItem', 'description'].forEach((prop) => {
      commonPropertySet[prop] = propertySetSource[prop];
    });

    const mergedObjectGroup = [];
    if (
      propertySetSource === firstPointOfEndGroup ||
      Object.keys(commonPropertySet).some((prop) => lastPointOfStartGroup[prop] !== commonPropertySet[prop])
    ) {
      firstGroupSelected.forEach((startObj) => {
        startObj.set(commonPropertySet);
        this.utilities.setObjectSpecialStyle(startObj);
        mergedObjectGroup.push(startObj);
      });
    }

    if (lastPointOfStartGroup.groupType === 'connectedLine') {
      const lastLineInFirstGroup = firstGroupSelected[firstGroupSelected.length - 2];
      const newLine = this.utilities.cloneDistinct(lastLineInFirstGroup);

      // groups are merged with a disconnected line (per MEPLE-5423)
      newLine.counted = false;
      newLine.totalIsoLength = 0;
      newLine.isoText = undefined;

      if (lastPointOfStartGroup.canvas) {
        lastPointOfStartGroup.canvas.add(newLine);
      }

      newLine.ordinal = lastPointOfStartGroup.ordinal + 1;

      mergedObjectGroup.push(newLine);

      // add the new connections
      this.utilities.connectLineToCircle(newLine, lastPointOfStartGroup, AttachPoint.start);
      Utilities.recalculateLineFromPoint(lastPointOfStartGroup, this.annotationObjectInfo);

      this.utilities.connectLineToCircle(newLine, firstPointOfEndGroup, AttachPoint.end);
      Utilities.recalculateLineFromPoint(firstPointOfEndGroup, this.annotationObjectInfo);
    }

    secondGroupSelected.forEach((endObj, i) => {
      endObj.ordinal = lastPointOfStartGroup.ordinal + i + 2;
      endObj.set(commonPropertySet);
      this.utilities.setObjectSpecialStyle(endObj);
      mergedObjectGroup.push(endObj);
    });

    const saveObjects = [
      { group: mergedObjectGroup, crudOperation: 'save' },
      { group: [{ groupId: groupToDeleteId }], crudOperation: 'delete' },
    ];

    if (mergedObjectGroup.length > 0) {
      this.dataSerializer.saveAnnotationGroups([...saveObjects], {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.merge,
      });
      this._mergedAnnotationId = lastPointOfStartGroup.id;
    }
  }
}
