import { Injectable } from "@angular/core";
import { AnnotationObjectInfo, ObjectUtils } from "@hcworkspace/shared/annotations/util";
import ActiveCanvas from "../+state/active-canvas";
import Config from "../config/config";
import Calculate from "./calculate";
import DataSerializer, { SaveType } from "./data-serializer";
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
    private utilities: Utilities) {

      

  }

  startMerge(firstItemSelected){
    this.pendingSelectionManager.annotationsSelected$.subscribe((selections) => {
      this.mergeAnnotationGroups(selections.firstItemSelected,selections.secondItemSelected)
    });

    this.pendingSelectionManager.startSelection(firstItemSelected);
    
    
  }

  cancelMerge(){
    this.pendingSelectionManager.cancelSelection();
  }

  isMergeSelectionValid(firstGroupSelected, secondGroupSelected){
    if (!AnnotationObjectInfo.supportMerge(firstGroupSelected)) {
      return;
    }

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
    // TODO: MEPLE-5470: determine common detail scale (workspace)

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
    //const canvas = lastPointOfStartGroup.canvas;

   

    secondGroupSelected.forEach((endObj, i) => {
      endObj.ordinal = lastPointOfStartGroup.ordinal + i + 2;
      endObj.set(commonPropertySet);
      this.utilities.setObjectSpecialStyle(endObj);
      mergedObjectGroup.push(endObj);
    });

    const transactions = [{group: mergedObjectGroup, crudOperator: 'save'},{group:[{groupId: secondGroupId}], crudOperator: 'delete'}];
   
    if (mergedObjectGroup.length > 0){
      this.dataSerializer.saveObjectsAsTransaction([...transactions], { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.merge });
    }    

    //canvas.requestRenderAll();

  }
}

   

