import { Injectable } from '@angular/core';
import { ActionType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricPathwayAnnotation,
  FabricPathwayCircleAnnotation,
  FabricPathwayLineAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AttachPoint } from '../models/attach-point';
import { AnnotationSaveProcessor } from './annotation-save-processor';
import Connection from './connection';
import Utilities from './utilities';

@Injectable({
  providedIn: 'root',
})
export class AnnotationAddPointProcessor {
  constructor(
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private utilities: Utilities
  ) {}

  addPointToLine(
    group: (FabricLengthTakeoffAnnotation | FabricPathwayAnnotation)[],
    selectedObject: FabricLengthTakeoffLineAnnotation | FabricPathwayLineAnnotation,
    canvasClickPoint: { x: number; y: number }
  ): {
    group: (FabricLengthTakeoffAnnotation | FabricPathwayAnnotation)[];
    addedPoint: FabricLengthTakeoffCircleAnnotation | FabricPathwayCircleAnnotation;
  } {
    // FROM:
    //  prevCircle              line              nextCircle
    //       v                   v                    v
    // ------O----------------------------------------O------
    //
    // TO:
    //  prevCircle    line   addedPoint  newLine  nextCircle
    //       v         v         v          v         v
    // ------O-------------------O--------------------O------

    // set everything up
    const clickedPoint = new fabric.Point(canvasClickPoint.x, canvasClickPoint.y);
    const line = selectedObject;
    const newLine = this.utilities.cloneDistinct(line);
    const [prevCircle, nextCircle] = group.filter(
      (obj): obj is FabricLengthTakeoffCircleAnnotation | FabricPathwayCircleAnnotation => {
        return Boolean(
          'connectionIds' in obj && obj.connectionIds?.find((connectionId) => connectionId.lineId === line.id)
        );
      }
    ) as [
      FabricLengthTakeoffCircleAnnotation | FabricPathwayCircleAnnotation,
      FabricLengthTakeoffCircleAnnotation | FabricPathwayCircleAnnotation,
    ];
    const canvas = line.canvas;

    // remove existing connections
    Connection.disconnect(prevCircle, line.id);
    Connection.disconnect(nextCircle, line.id);

    // create the new circle
    const addedPoint = this.utilities.cloneDistinct(prevCircle);
    if ('multiDrawingLink' in addedPoint) {
      addedPoint.multiDrawingLink = null; // reset the multi-drawing link
    }

    if ('supportHover' in addedPoint) {
      addedPoint.supportHover = false; // reset the support hover
    }

    if ('adder' in addedPoint) {
      addedPoint.adder = 0; // reset the adder
    }

    addedPoint.counted = true; // new point is always counted
    this.utilities.setObjectSpecialStyle(addedPoint);

    // shift everything over in the annotations to make room for the new point and line
    group.forEach((x) => {
      if (x.ordinal > line.ordinal) {
        x.ordinal += 2;
      }
    });

    newLine.ordinal = line.ordinal + 2;

    // find where on the line the circle should go (as opposed to moving the line to connect to the new point)
    const newCircleLocation = this.movePointToLine(clickedPoint, line);
    addedPoint.ordinal = line.ordinal + 1;
    addedPoint.top = newCircleLocation.y;
    addedPoint.left = newCircleLocation.x;

    // clean up any left-over connections
    addedPoint.connections = [];
    addedPoint.connectionIds = [];

    // add the new connections
    this.utilities.connectLineToCircle(line, prevCircle, AttachPoint.start);
    this.utilities.connectLineToCircle(line, addedPoint, AttachPoint.end);
    this.utilities.connectLineToCircle(newLine, addedPoint, AttachPoint.start);
    this.utilities.connectLineToCircle(newLine, nextCircle, AttachPoint.end);

    // put everything on the canvas
    canvas.add(newLine);
    canvas.add(addedPoint);
    // and put it into the annotation group
    group.splice(line.ordinal, 0, addedPoint, newLine);

    // make the circle clickable and findable on the canvas
    addedPoint.setCoords();

    return { group, addedPoint };
  }

  addPointToLineAndSave(
    group: FabricLengthTakeoffAnnotation[],
    selectedObject: FabricLengthTakeoffLineAnnotation,
    canvasClickPoint: { x: number; y: number }
  ) {
    const { group: updatedGroup } = this.addPointToLine(group, selectedObject, canvasClickPoint);

    selectedObject.canvas?.requestRenderAll();

    this.annotationSaveProcessor.saveAnnotationObjects(updatedGroup, {
      actionType: ActionType.addPoint,
    });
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
