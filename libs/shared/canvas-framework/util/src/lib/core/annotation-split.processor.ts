import { ObjectUtils } from "@hcworkspace/shared/annotations/util";
import ActiveCanvas from "../+state/active-canvas";
import DataSerializer, { SaveType } from "./data-serializer";
import Utilities from "./utilities";
import { Injectable } from "@angular/core";
import Connection, { ObjectConnection, ObjectConnectionIds } from "./connection";

@Injectable({
    providedIn: 'root',
})
export class AnnotationSplitProcessor {

  constructor(
      private dataSerializer: DataSerializer,
      private utilities: Utilities,
      private connection: Connection
  ) { }

  splitAnnotationGroup(event: any) {
    if (!event){
      return;
    }

    const objectsToSplit = event.objects;
    if (!objectsToSplit || objectsToSplit.length < 1){
      return;
    }

    const location = ActiveCanvas.canvas.getPointer(event);
    if (!location) {
        return;
    }

    const selectedAnnotationGroup = event.group;
    if (!selectedAnnotationGroup || selectedAnnotationGroup.length < 1){
      return;
    }

    if (selectedAnnotationGroup[0].groupType === 'connectedLine') {
      if (objectsToSplit.type === 'line') {
        //to be implemented when splitting from middle of a line
    } else {
        this.splitConnectedLineAtACirclePoint(objectsToSplit[0], selectedAnnotationGroup);
    }
    } else {
        this.splitPointGroup(objectsToSplit, selectedAnnotationGroup);
    }
  }

  private splitPointGroup(objectsToSplit, group) {
    const newGroupId = ObjectUtils.generateGuid();
    const newGroup = [];

    group.forEach(obj => {
        if (!objectsToSplit.includes(obj)) {
            this.setNewGroupProperties(obj, newGroupId);
            newGroup.push(obj);
        }
    });

    //Only save if there is both an original group that was split and a new group that denotes what anootations were split
    if (newGroup.length > 0){
      this.dataSerializer.saveObjectsAsTransaction([...objectsToSplit,...newGroup], { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
    }
  }

  private splitConnectedLineAtACirclePoint(circleToSplitFrom,selectedAnnotationGroup ){

    //Split into 2 annotation groups
    const newGroupId = ObjectUtils.generateGuid();
    
    const indexOfCircleToSplitFrom = selectedAnnotationGroup.indexOf(circleToSplitFrom);
    const newGroup = selectedAnnotationGroup.splice(0,indexOfCircleToSplitFrom)

    newGroup.forEach(obj => {
      this.setNewGroupProperties(obj, newGroupId);
    });

    const line = newGroup[newGroup.length - 1];
       
    //add a circle to the end of the line before the point to split.
    const newCircle = this.cloneDistinct(circleToSplitFrom);
    this.setNewGroupProperties(newCircle, newGroupId);
    newGroup.push(newCircle);
    
    const lineAfterSplit = selectedAnnotationGroup[1];
    this.addCircleToLine(line, newCircle);

    //disconnect new circle from line after split
    const diconnected  = Connection.disconnect(newCircle,lineAfterSplit.id);

    //disconnect existing cirlce from line
    const dis = Connection.disconnect(circleToSplitFrom,line.id);

    //change that lines length to handle the point that was added
    if (newGroup.length > 0){
      this.dataSerializer.saveObjectsAsTransaction([...selectedAnnotationGroup,...newGroup], { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
    }

  }

  private addCircleToLine(line, newCircle): any{
    newCircle.set({
      ordinal: line.ordinal + 1,
      adder: 0,
      // top: newCircleLocation.y,
      // left: newCircleLocation.x,
    });

    this.connectLineToCircle(line,newCircle, AttachPoint.end);
    line.canvas && line.canvas.add(newCircle);
  }

  private connectLineToCircle(line, circle, attachPoint) {
    const connection1: ObjectConnection = { attach: attachPoint, line: line };
    this.connection.connect(circle, [connection1]);    
  }



  private cloneDistinct(obj) {
    let result;
    obj.clone(cloned => {
        result = cloned;
        result.id = ObjectUtils.generateGuid();
    });
    return result;
  }

  private setNewGroupProperties(obj, newGroupId) {
    obj.groupId = newGroupId;
    delete obj.takeoffId;
    this.utilities.setObjectSpecialStyle(obj);
  }
}

enum AttachPoint{
  start = 'start',
  end = 'end'
}