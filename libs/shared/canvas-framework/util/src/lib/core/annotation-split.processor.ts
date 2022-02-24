import { AnnotationObjectInfo, ObjectUtils } from "@hcworkspace/shared/annotations/util";
import DataSerializer from "./data-serializer";
import Utilities from "./utilities";
import { Injectable } from "@angular/core";
import Connection from "./connection";
import { ActionType } from "@hcworkspace/shared/annotations/model";
import { AttachPoint } from "../models/attach-point";
import { AnnotationAddPointProcessor } from "./annotation-add-point.processor";
import CallbackHandler from "./callback-handler";
import Constants from "../config/constants";
import PendingSelectionManager from "./pending-selection.manager";
import { take } from "rxjs/operators";
@Injectable({
    providedIn: 'root',
})
export class AnnotationSplitProcessor {

  constructor(
      private dataSerializer: DataSerializer,
      private utilities: Utilities,
      private annotationObjectInfo: AnnotationObjectInfo,
      private annotationAddPointProcessor: AnnotationAddPointProcessor,
      private pendingSelectionManager: PendingSelectionManager
  ) { }


  activateSplitMode(event: any) {    
    if (!event){
      return;
    }
    
    const selectedObject = event.selectedObject;
    if (!selectedObject){
      return;
    }

    
    const selectedAnnotationGroup = event.group;
    if (!selectedAnnotationGroup || selectedAnnotationGroup.length < 1){
      return;
    }

    if (selectedAnnotationGroup.length > 3) {
      CallbackHandler.invoke({
        name: Constants.CALLBACK.activateSplitModeCallback,
        type: 'notify',
      });
  
      this.startSplit(selectedObject, selectedAnnotationGroup, event);
    } else {
      console.log('split at a point, then ask user to select linked and unlinked side');
    }
    
  }


  startSplit(selectedObject, selectedAnnotationGroup, event): void {
    this.pendingSelectionManager.annotationsSelected$.pipe(take(1)).subscribe((selections) => {      
      this.splitAnnotationGroup(selections, selectedAnnotationGroup, event);      
    });
    this.pendingSelectionManager.startSelection(selectedObject);
  }

  splitAnnotationGroup(selectedObjects, selectedAnnotationGroup, event) {
    // ToDo: Revisit this method if the `groupType === 'connectedLine' || 'pointGroup'` 
    // * Currently the method only handles logic when annotions are ['c','l','c','l','c']
    // * and when user tries to split at the middle circle point
    /* const selectedObject = selectedObjects.firstItemSelected;
    if (selectedObject.groupType === 'connectedLine') {
      if (selectedObject.type === 'line') {
        const clickLocation = event.canvasClickPoint;
        this.splitConnectedLineAtPointOnLine(selectedObjects, selectedAnnotationGroup, clickLocation);
      }
      else {
        this.splitConnectedLineAtACirclePoint(selectedObjects, selectedAnnotationGroup);
      }
    }
    else {
      const objectsToSplit = event.objects;
      if (!objectsToSplit || objectsToSplit.length < 1){
        return;
      }

      this.splitPointGroup(objectsToSplit, selectedAnnotationGroup);
    } */
    this.splitConnectedLineAtACirclePoint(selectedObjects, selectedAnnotationGroup);
  }

  splitPointGroup(objectsToSplit, selectedAnnotationGroup) {
    const newGroupId = ObjectUtils.generateGuid();
    const newGroup = [];

    if (!selectedAnnotationGroup || selectedAnnotationGroup.length < 1){
      return;
    }
   
    selectedAnnotationGroup.forEach(obj => {
      if (!objectsToSplit.includes(obj)) {
          this.setNewGroupProperties(obj, newGroupId);
          newGroup.push(obj);
      }
    });

    const saveObjects = [{group: objectsToSplit, crudOperation: 'save'},{group: newGroup, crudOperation: 'save'}];

    //Only save if there is both an original group that was split and a new group that denotes what anootations were split
    if (newGroup.length > 0){
      this.dataSerializer.saveAnnotationGroups([...saveObjects], { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.split});
    }
  }

  splitConnectedLineAtACirclePoint(selectedObjects,selectedAnnotationGroup ){

    //Split into 2 annotation groups
    const circleToSplitFrom = selectedObjects.firstItemSelected;
    const indexOfCircleToSplitFrom = selectedAnnotationGroup.indexOf(circleToSplitFrom);

    let groupOne = selectedAnnotationGroup.slice(0, indexOfCircleToSplitFrom);
    let groupTwo = selectedAnnotationGroup.slice(indexOfCircleToSplitFrom+1, selectedAnnotationGroup.length);

    const newGroupOneId = ObjectUtils.generateGuid();
    const newGroupTwoId = ObjectUtils.generateGuid();

    const newCircle = this.utilities.cloneDistinct(circleToSplitFrom);
    let line;
    if (groupOne.some(el => el.id === selectedObjects.secondItemSelected.id)) {
      // add a selected point object to end of first group
      // add a point to second group
      // delete takeOffId in second group
      groupOne.push(circleToSplitFrom);
      groupTwo.unshift(newCircle);
      groupTwo = groupTwo.map((el: any, index) => {
        el.groupId = newGroupTwoId;
        el.ordinal = index + 1;
        delete el.takeoffId;
        return el;
      });
      line = groupTwo[1];

      //add a circle to the beginning of the line before the point to split.
      this.addCircleToLine(line, newCircle, AttachPoint.start);

      //disconnect new circle from line after split
      Connection.disconnect(newCircle,groupOne[1].id);
    } else {
      // add a selected point object to beginning of second group
      // add a point to first group
      // delete takeOffId from the first group
      groupTwo.unshift(circleToSplitFrom);
      groupOne.push(newCircle);
      groupOne = groupOne.map((el: any, index) => {
        el.groupId = newGroupOneId;
        el.ordinal = index + 1;
        delete el.takeoffId;
        return el;
      });
      line = groupOne[groupOne.length - 2];

      //add a circle to the end of the line before the point to split.
      this.addCircleToLine(line, newCircle, AttachPoint.end);

      //disconnect new circle from line after split
      Connection.disconnect(newCircle, groupTwo[1].id);
    }

    //disconnect existing circle from line
    Connection.disconnect(circleToSplitFrom, line.id);


    const saveObjects = [{group: groupOne, crudOperation: 'save'},{group: groupTwo, crudOperation: 'save'}];
   
    this.dataSerializer.saveAnnotationGroups([...saveObjects], { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.split });

  }

  addCircleToLine(line, newCircle: any, attachPoint){
    const newCircleLocation = this.findLocationOnLineCloseToCircle(line, newCircle, attachPoint);

    newCircle.set({
      ordinal: line.ordinal + 1,
      top: newCircleLocation.y,
      left: newCircleLocation.x
    });

    this.utilities.connectLineToCircle(line, newCircle, attachPoint);
    line.canvas.add(newCircle);
    newCircle.setCoords();
    Utilities.recalculateLineFromPoint(newCircle, this.annotationObjectInfo);
  }

  findLocationOnLineCloseToCircle(line, circle, attachPoint) {
    const desiredDistance = (circle.radius + circle.strokeWidth / 2) * 2;
    // TODO: uncounted lines may not have rawLength
    const lerpForDesired = desiredDistance / line.rawLength;

    // if the line is too short to fit a circle in the desired location, then it goes in the middle
    const lerpRatio = Math.min(lerpForDesired, .5);

    let start, end;

    if (attachPoint === AttachPoint.end) {
      start = new fabric.Point(line.x2, line.y2);
      end = new fabric.Point(line.x1, line.y1);
    } else {
      start = new fabric.Point(line.x1, line.y1);
      end = new fabric.Point(line.x2, line.y2);
    }
    
    return start.lerp(end, lerpRatio);
  }

  private setNewGroupProperties(obj, newGroupId) {
    obj.groupId = newGroupId;
    delete obj.takeoffId;
    this.utilities.setObjectSpecialStyle(obj);
  }

  splitConnectedLineAtPointOnLine(line, annotationGroup, clickLocation) {
    
    const groupWithNewPoint = this.annotationAddPointProcessor.addPointToLine(annotationGroup, line, clickLocation, false);

    const lineIndex = groupWithNewPoint.indexOf(line);
    const circleToSplitFrom = groupWithNewPoint[lineIndex + 1];

    this.splitConnectedLineAtACirclePoint(circleToSplitFrom, groupWithNewPoint);
  }

  //TODO: Implement Cancel Split Functionality
  /* cancelSplit(): void {
    console.log('Cancel Split Operation');
  } */
}
