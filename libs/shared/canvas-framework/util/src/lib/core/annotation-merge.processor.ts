import { Injectable } from "@angular/core";
import { ActionType } from "@hcworkspace/shared/annotations/model";
import { AnnotationObjectInfo } from "@hcworkspace/shared/annotations/util";
import { take } from "rxjs/operators";
import { AttachPoint } from "../models/attach-point";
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
  private _mergedAnnotationId = "";
  

  set mergedGroupId(value) {
    this._mergedAnnotationId = value;
  }


  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private dataSerializer: DataSerializer,
    private pendingSelectionManager: PendingSelectionManager,
    private utilities: Utilities) {
  }

  getMergedAnnotationId(){
    return this._mergedAnnotationId;
  }

  clearMergedAnnotationId(){
    this._mergedAnnotationId = "";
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
      return false;
    }

    if (firstGroupSelected[0].groupType !== secondGroupSelected[0].groupType) {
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

    
    this.mergeGroups(firstGroupSelected,secondGroupSelected);
  }
  
  mergeGroups(firstGroupSelected,secondGroupSelected){
    const lastPointOfStartGroup = firstGroupSelected[firstGroupSelected.length - 1];
    const firstPointOfEndGroup = secondGroupSelected[0];
    const groupToDeleteId = firstPointOfEndGroup.groupId;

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

    if (lastPointOfStartGroup.groupType === 'connectedLine') {
      const lastLineInFirstGroup = firstGroupSelected[firstGroupSelected.length - 2];
      const newLine = this.utilities.cloneDistinct(lastLineInFirstGroup);
    
      // groups are merged with a disconnected line (per MEPLE-5423)
      newLine.counted = false;
      newLine.isoLength = 0;
      newLine.isoText = undefined;

      if(lastPointOfStartGroup.canvas){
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

    const saveObjects = [{group: mergedObjectGroup, crudOperation: 'save'},{group:[{groupId: groupToDeleteId}], crudOperation: 'delete'}];
   
    if (mergedObjectGroup.length > 0){
      this.dataSerializer.saveAnnotationGroups([...saveObjects], { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.merge });
      this._mergedAnnotationId = lastPointOfStartGroup.id;
    }    
  }
}

   

