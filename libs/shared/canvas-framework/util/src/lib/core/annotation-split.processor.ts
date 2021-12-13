import { find } from './../../../../../../../webgl-viewer-plugin-trimbim/src/GeometryEngine/QueryHandling/find';
import { AnnotationObjectInfo, ObjectUtils } from "@hcworkspace/shared/annotations/util";
import ActiveCanvas from "../+state/active-canvas";
import DataSerializer, { SaveType } from "./data-serializer";
import Utilities from "./utilities";
import { Injectable } from "@angular/core";
import Connection, { ObjectConnection, ObjectConnectionIds } from "./connection";
import { ObjectFactory } from './object-factory';

enum AttachPoint{
  start = 'start',
  end = 'end'
}
@Injectable({
    providedIn: 'root',
})
export class AnnotationSplitProcessor {

  constructor(
      private dataSerializer: DataSerializer,
      private utilities: Utilities,
      private connection: Connection,
      private annotationObjectInfo: AnnotationObjectInfo
  ) { }

  splitAnnotationGroup(event: any) {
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

    if (selectedObject.groupType === 'connectedLine') {
      if (selectedObject.type === 'line') {
        //to be implemented when splitting from middle of a line
      }
      else {
        this.splitConnectedLineAtACirclePoint(selectedObject, selectedAnnotationGroup);
      }
    }
    else {
      const objectsToSplit = event.objects;
      if (!objectsToSplit || objectsToSplit.length < 1){
        return;
      }

      this.splitPointGroup(objectsToSplit, selectedAnnotationGroup);
    }
  }

  splitPointGroup(objectsToSplit, group) {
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

  splitConnectedLineAtACirclePoint(circleToSplitFrom,selectedAnnotationGroup ){
    //Split into 2 annotation groups
    const indexOfCircleToSplitFrom = selectedAnnotationGroup.indexOf(circleToSplitFrom);

    const newGroupId = ObjectUtils.generateGuid();
    const newGroup = selectedAnnotationGroup.splice(0,indexOfCircleToSplitFrom)

    newGroup.forEach(obj => {
      this.setNewGroupProperties(obj, newGroupId);
    });

    const line = newGroup[newGroup.length - 1];

    //Create new circle
    const newCircle = this.cloneDistinct(circleToSplitFrom);
    this.setNewGroupProperties(newCircle, newGroupId);
    newGroup.push(newCircle);

    //add a circle to the end of the line before the point to split.
    this.addCircleToLine(line, newCircle);

    //disconnect new circle from line after split
    const lineAfterSplit = selectedAnnotationGroup[1];
    Connection.disconnect(newCircle,lineAfterSplit.id);

    //disconnect existing cirlce from line
    Connection.disconnect(circleToSplitFrom,line.id);

    //change that lines length to handle the point that was added
    if (newGroup.length > 0){
      this.dataSerializer.saveObjectsAsTransaction([...selectedAnnotationGroup,...newGroup], { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
    }

  }

  segmentLineWithPoint(event: any) {
    console.log("event", event);
    const clickedPoint = event.selectedObject.clickPoint;
    console.log("0", clickedPoint);
    const line1 = event.selectedObject;
    const line2 = this.cloneDistinct(line1);

    event.group.map(x => x.ordinal = x.ordinal > line1.ordinal ? x.ordinal + 2 : x.ordinal);

    const prevCircle = event.group[line1.ordinal - 2];
    const nextCircle = event.group[line1.ordinal];

    line2.set({
      ordinal: line1.ordinal + 2
    });

    console.log("1", line1.ordinal, line1);

    // let point = ObjectFactory.buildCircle(null, clickedPoint.x / line1.zoomX, clickedPoint.y / line1.zoomY);
    // line1.canvas.add(point);
    // console.log("new point", point);

    // point = fabric.util.transformPoint(point, line1.ownMatrixCache.value);
    // const mid = new fabric.Point(line1.)


    // let point = fabric.util.transformPoint(clickedPoint, nextCircle.calcTransformMatrix(), false);
    // let point = fabric.util.transformPoint(clickedPoint, line1.canvas.viewportTransform, false);

    // point = new fabric.Point(point.x / line1.zoomX, point.y / line1.zoomY);

    // console.log("zoom:", line1.canvas.getZoom());

    const newCircleLocation = clickedPoint.moveToLine(line1);

    const circle = this.cloneDistinct(prevCircle);

    console.log("a", line1);
    circle.set({
      ordinal: line1.ordinal + 1,
      adder: 0,
      top: newCircleLocation.y,
      left: newCircleLocation.x,
    })
    console.log("b", circle);
    console.log("c", line2);

    // prevCircle.connectionIds = [];
    // circle.connectionIds = [];
    // nextCircle.connectionIds = [];

    Connection.disconnect(prevCircle, line1.id);
    Connection.disconnect(nextCircle, line1.id);
    Connection.disconnect(circle, line1.id);
    Connection.disconnect(circle, line2.id);
    Connection.disconnect(prevCircle, line2.id);
    Connection.disconnect(nextCircle, line2.id);

    this.connectLineToCircle(line1, prevCircle, AttachPoint.start);
    this.connectLineToCircle(line1, circle, AttachPoint.end);

    this.connectLineToCircle(line2, circle, AttachPoint.start);
    this.connectLineToCircle(line2, nextCircle, AttachPoint.end);

    line1.canvas.add(circle);
    event.group.splice(circle.ordinal, 0, circle);
    line1.canvas.add(line2);
    event.group.splice(line2.ordinal, 0, line2);

    circle.setCoords();

    // Utilities.recalculateLineFromPoint(circle, this.annotationObjectInfo);
    Utilities.recalculateLineFromPoint(nextCircle, this.annotationObjectInfo);

    //change that lines length to handle the point that was added
    this.dataSerializer.saveObjectsAsTransaction([...event.group], { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
  }

  addCircleToLine(line, newCircle){
    console.log("a", line);
    console.log("b", newCircle);
    const newCircleLocation = this.findLocationOnLineCloseToCircle(line, newCircle);
    console.log("c", newCircleLocation);

    newCircle.set({
      ordinal: line.ordinal + 1,
      adder: 0,
      top: newCircleLocation.y,
      left: newCircleLocation.x,
    });

    this.connectLineToCircle(line,newCircle, AttachPoint.end);
    line.canvas.add(newCircle);
    newCircle.setCoords();
    Utilities.recalculateLineFromPoint(newCircle, this.annotationObjectInfo);
  }

  connectLineToCircle(line, circle, attachPoint) {
    const connection1: ObjectConnection = { attach: attachPoint, line: line };
    this.connection.connect(circle, [connection1]);
  }

  findLocationOnLineCloseToCircle(line, circle) {
    const desiredDistance = (circle.radius + circle.strokeWidth / 2) * 2;
    // TODO: uncounted lines may not have rawLength
    const lerpForDesired = desiredDistance / line.rawLength;

    // if the line is too short to fit a circle in the desired location, then it goes in the middle
    const lerpRatio = Math.min(lerpForDesired, .5);

    const start = new fabric.Point(line.x2, line.y2);
    const end = new fabric.Point(line.x1, line.y1);
    return start.lerp(end, lerpRatio);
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

