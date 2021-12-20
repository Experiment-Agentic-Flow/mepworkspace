import { Injectable } from "@angular/core";
import Connection from "./connection";
import DataSerializer from "./data-serializer";
import { ActionType } from '@hcworkspace/shared/annotations/model';
import { AttachPoint } from "./enums";
import Utilities from "./utilities";

@Injectable({
  providedIn: 'root',
})
export class AnnotationAddPointProcessor {

  constructor(
      private dataSerializer: DataSerializer,
      private utilities: Utilities,
      private connection: Connection
  ) { }

  addPointToLine(group, selectedObject, canvasClickPoint) {
    // set everything up
    const clickedPoint = new fabric.Point(canvasClickPoint.x, canvasClickPoint.y);
    const line1 = selectedObject;
    const line2 = this.utilities.cloneDistinct(line1);
    const prevCircle = group[line1.ordinal - 2];
    const nextCircle = group[line1.ordinal];
    const canvas = line1.canvas;

    // remove existing connections
    Connection.disconnect(prevCircle, line1.id);
    Connection.disconnect(nextCircle, line1.id);

    // create the new circle
    const circle = this.utilities.cloneDistinct(prevCircle);

    // shift everything over in the annotations to make room for the new point and line
    group.forEach(x => x.ordinal = x.ordinal > line1.ordinal ? x.ordinal + 2 : x.ordinal);

    line2.set({
      ordinal: line1.ordinal + 2
    });

    // find where on the line the circle should go (as opposed to moving the line to connect to the new point)
    const newCircleLocation = this.utilities.moveToLine(clickedPoint, line1);
    circle.set({
      ordinal: line1.ordinal + 1,
      adder: 0,
      top: newCircleLocation.y,
      left: newCircleLocation.x,
    });

    // clean up any left-over connections (such as from the line before prevCircle)
    circle.connectionIds?.forEach(c => {
      Connection.disconnect(circle, c.lineId)
    });

    // add the new connections
    this.utilities.connectLineToCircle(this.connection, line1, prevCircle, AttachPoint.start);
    this.utilities.connectLineToCircle(this.connection, line1, circle, AttachPoint.end);
    this.utilities.connectLineToCircle(this.connection, line2, circle, AttachPoint.start);
    this.utilities.connectLineToCircle(this.connection, line2, nextCircle, AttachPoint.end);

    // put everything on the canvas
    canvas.add(line2);
    canvas.add(circle);
    // and put it into the annotation group
    group.splice(line1.ordinal, 0, circle, line2);

    // make the circle clickable and findable on the canvas
    circle.setCoords();

    // and save
    const saveObjects = [{group: group, crudOperation: 'save'}];
    this.dataSerializer.saveAnnotationGroups([...saveObjects], { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.addPoint });
  }
}
