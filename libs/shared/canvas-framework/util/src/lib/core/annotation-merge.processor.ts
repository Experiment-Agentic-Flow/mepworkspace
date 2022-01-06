import { Injectable } from "@angular/core";
import { ActionType } from "@hcworkspace/shared/annotations/model";
import { AnnotationObjectInfo } from "@hcworkspace/shared/annotations/util";
import { ToastService } from "@hcworkspace/utils-common";
import { TranslocoService } from "@ngneat/transloco";
import { take } from "rxjs/operators";
import DataSerializer from "./data-serializer";
import { ObjectFactory } from "./object-factory";
import PendingSelectionManager from "./pending-selection.manager";
import Selector from "./selector";
import Utilities from "./utilities";


@Injectable({
    providedIn: 'root',
})
export class AnnotationMergeProcessor {

  listenerDeregisterers = [];
  pendingSelection;

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private dataSerializer: DataSerializer,
    private pendingSelectionManager: PendingSelectionManager,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private utilities: Utilities) {
  }

  startMerge(firstItemSelected){
    this.pendingSelectionManager.annotationsSelected$.pipe(take(1)).subscribe((selections) => {
      this.mergeAnnotationGroups(selections.firstItemSelected,selections.secondItemSelected);
    });

    this.pendingSelectionManager.startSelection(firstItemSelected);
  }

  cancelMerge(){
    this.pendingSelectionManager.cancelSelection();
    this.pendingSelectionManager.annotationsSelected$.unsubscribe();
  }

  isMergeSelectionValid(firstGroupSelected, secondGroupSelected){
    if (!firstGroupSelected || firstGroupSelected.length < 1){
      return false;
    }

    if (!secondGroupSelected || secondGroupSelected.length < 1){
      return false;
    }

    if (firstGroupSelected[0].groupId === secondGroupSelected[0].groupId){
      this.toastService.warning(this.translocoService.translate('canvas.toast.warning.cannotBeSelf'));
      return false;
    }

    if (firstGroupSelected[0].groupType !== secondGroupSelected[0].groupType) {
      this.toastService.warning(this.translocoService.translate('canvas.toast.warning.cannotBeSameType'));
      return false;
    }

    if (!AnnotationObjectInfo.supportMerge(firstGroupSelected)) {
      return false;
    }

    return AnnotationObjectInfo.supportMerge(secondGroupSelected);
  }

  mergeAnnotationGroups(firstItemSelected, secondItemSelected){
    const firstGroupSelected = Selector.getObjectGroup(firstItemSelected?.groupId);
    const secondGroupSelected = Selector.getObjectGroup(secondItemSelected?.groupId);

    if (!this.isMergeSelectionValid(firstGroupSelected, secondGroupSelected)){
      return;
    }

    if (firstItemSelected.groupType === 'pointGroup') {
      this.mergePointGroups(firstGroupSelected,secondGroupSelected);
    }
  }

  mergePointGroups(firstGroupSelected,secondGroupSelected){
    const lastPointOfStartGroup = firstGroupSelected[firstGroupSelected.length - 1];
    const firstPointOfEndGroup = secondGroupSelected[0];
    const secondGroupId = firstPointOfEndGroup.groupId;

    const commonPropertySet = ObjectFactory.getActiveProperties();
    const propertySetSource = firstPointOfEndGroup.takeoffId ? firstPointOfEndGroup : lastPointOfStartGroup;
    [
        'groupId',
        'industry',
        'layer',
        'layerId',
        'opacity',
        'subJobId',
        'takeoffId',
        'takeoffItem',
    ].forEach(prop => {
        commonPropertySet[prop] = propertySetSource[prop];
    });

    const mergedObjectGroup = []
    if (propertySetSource === firstPointOfEndGroup ||
      Object.keys(commonPropertySet).some(prop => lastPointOfStartGroup[prop] !== commonPropertySet[prop])
    ) {


      firstGroupSelected.forEach(startObj => {
        startObj.set(commonPropertySet);
        this.utilities.setObjectSpecialStyle(startObj);
        mergedObjectGroup.push(startObj);
      });
    }

    secondGroupSelected.forEach((endObj, i) => {
      endObj.ordinal = lastPointOfStartGroup.ordinal + i + 2;
      endObj.set(commonPropertySet);
      this.utilities.setObjectSpecialStyle(endObj);
      mergedObjectGroup.push(endObj);
    });

    const saveObjects = [{group: mergedObjectGroup, crudOperation: 'save'},{group:[{groupId: secondGroupId}], crudOperation: 'delete'}];

    if (mergedObjectGroup.length > 0){
      this.dataSerializer.saveAnnotationGroups([...saveObjects], { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.merge });
    }
  }
}



