import { Injectable } from '@angular/core';
import Connection from './connection';
import DataSerializer from './data-serializer';
import { ActionType } from '@hcworkspace/shared/estimating/annotations/model';
import Utilities from './utilities';
import { AttachPoint } from '../models/attach-point';

@Injectable({
  providedIn: 'root',
})
export class AnnotationAddPointProcessor {
  constructor(private dataSerializer: DataSerializer, private utilities: Utilities, private connection: Connection) {}

  // From the previous implementation of this in LiveCount:
  // FROM:
  //  prevCircle              line              nextCircle
  //       v                   v                    v
  // ------O----------------------------------------O------
  //
  // TO:
  //  prevCircle      line  newCircle  newLine  nextCircle
  //       v           v       v          v         v
  // ------O-------------------O--------------------O------

  addPointToLine(group, selectedObject, canvasClickPoint, saveImmediately = true) {
    // set everything up
    const clickedPoint = new fabric.Point(canvasClickPoint.x, canvasClickPoint.y);
    const line = selectedObject;
    const newLine = this.utilities.cloneDistinct(line);
    const prevCircle = group[line.ordinal - 2];
    const nextCircle = group[line.ordinal];
    const canvas = line.canvas;

    // remove existing connections
    Connection.disconnect(prevCircle, line.id);
    Connection.disconnect(nextCircle, line.id);

    // create the new circle
    const circle = this.utilities.cloneDistinct(prevCircle);

    // shift everything over in the annotations to make room for the new point and line
    group.forEach((x) => (x.ordinal = x.ordinal > line.ordinal ? x.ordinal + 2 : x.ordinal));

    newLine.set({
      ordinal: line.ordinal + 2,
    });

    // find where on the line the circle should go (as opposed to moving the line to connect to the new point)
    const newCircleLocation = this.movePointToLine(clickedPoint, line);
    circle.set({
      ordinal: line.ordinal + 1,
      adder: 0,
      top: newCircleLocation.y,
      left: newCircleLocation.x,
    });

    // clean up any left-over connections (such as from the line before prevCircle)
    circle.connectionIds?.forEach((c) => {
      Connection.disconnect(circle, c.lineId);
    });

    // add the new connections
    this.utilities.connectLineToCircle(line, prevCircle, AttachPoint.start);
    this.utilities.connectLineToCircle(line, circle, AttachPoint.end);
    this.utilities.connectLineToCircle(newLine, circle, AttachPoint.start);
    this.utilities.connectLineToCircle(newLine, nextCircle, AttachPoint.end);

    // put everything on the canvas
    canvas.add(newLine);
    canvas.add(circle);
    // and put it into the annotation group
    group.splice(line.ordinal, 0, circle, newLine);

    // make the circle clickable and findable on the canvas
    circle.setCoords();

    // and save (unless we don't want to quite yet as we are still processing the new object)
    if (saveImmediately) {
      this.dataSerializer.saveObjects(group, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.addPoint,
      });
    }

    return group;
  }

  /**
   * Given a point and a line, returns the point on the line which is
   * closest to the supplied point (which may or may not already be on the line)
   * @param {fabric.Point} point The point used to find the new point on the line
   * @param {fabric.Line} line The line used to check the point against
   * @return {fabric.Point} The point on the line closest to the supplied point
   */
  movePointToLine(point: fabric.Point, line: fabric.Line): fabric.Point {
    const a = new fabric.Point(line.x1, line.y1);
    const b = new fabric.Point(line.x2, line.y2);

    const distanceAB = a.distanceFrom(b);
    const distanceAThis = a.distanceFrom(point);
    const distanceRatio = distanceAThis / distanceAB;

    const lerp = a.lerp(b, distanceRatio);

    return lerp;
  }
}
