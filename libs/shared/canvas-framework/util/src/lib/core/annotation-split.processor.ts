import { AnnotationObjectInfo, AnnotationObjectStyler, ObjectUtils } from "@hcworkspace/shared/annotations/util";
import ActiveCanvas from "../+state/active-canvas";
import DataSerializer, { SaveType } from "./data-serializer";
import Utilities from "./utilities";
import { Injectable } from "@angular/core";
import Config from "../config/config";
import Selector from "./selector";


@Injectable({
    providedIn: 'root',
})
export class AnnotationSplitProcessor {

  constructor(
      private dataSerializer: DataSerializer,
      private utilities: Utilities,
      private annotationObjectInfo: AnnotationObjectInfo,
      private annotationObjectStyler: AnnotationObjectStyler,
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

    const currentAnnotationGroup = event.group;
    if (!currentAnnotationGroup || currentAnnotationGroup.length < 1){
      return;
    }

    if (currentAnnotationGroup[0].groupType === 'connectedLine') {
      if (objectsToSplit.type === 'line') {
          //to be implemented when splitting from middle of a line
      } else {
          this.splitConnectedLineAtACirclePoint(objectsToSplit[0], currentAnnotationGroup);
      }

    } else {
        this.splitPointGroup(objectsToSplit, currentAnnotationGroup);
    }
  }

  private splitConnectedLineAtACirclePoint(circleToSplitFrom,currentAnnotationGroup ){

    ActiveCanvas.canvas.discardActiveObject();

    const objectToSplitAgainst = this.getObjectToSplitAgainst(circleToSplitFrom, currentAnnotationGroup);
    const keepBeginning = objectToSplitAgainst.ordinal <= circleToSplitFrom.ordinal;

    const line = currentAnnotationGroup[currentAnnotationGroup.indexOf(circleToSplitFrom) + 1]  //+ (keepBeginning ? 1 : -1)];
    const newestLocation = this.findLocationOnLineCloseToCircle(line, circleToSplitFrom);
    const newestCircle = this.addPointInLine(line, currentAnnotationGroup, newestLocation, { cloneNextCircle: !keepBeginning }).newCircle;
    newestCircle.adder = circleToSplitFrom.adder;
    newestCircle.counted = circleToSplitFrom.counted;

    const updatedGroup = Selector.getObjectGroup(circleToSplitFrom.groupId);

    const newestCirlceIndex = updatedGroup.indexOf(newestCircle);
    const isNewGroup = keepBeginning
        ? index => index >= newestCirlceIndex
        : index => index <= newestCirlceIndex;

    const newGroupId = ObjectUtils.generateGuid()
    const newGroup = [];

    updatedGroup.forEach((annotation, index) => {
      if (isNewGroup(index)) {
          this.setNewGroupProperties(annotation, newGroupId);
      } else {
          if (annotation.line1 === newestCircle.line2) {
              ActiveCanvas.canvas.remove(annotation.line1);
              this.clearLineFromObj(1, annotation);
              this.clearLineFromObj(2, newestCircle);

              // reuse line id to added line instead of deleting it (to skip server delete)
              newestCircle.line1.id = line.id;
              newestCircle.line1Id = line.id;
              updatedGroup[newestCirlceIndex - 2].line2Id = line.id;
          } else if (annotation.line2 === newestCircle.line1) {
              ActiveCanvas.canvas.remove(annotation.line2);
              this.clearLineFromObj(2, annotation);
              this.clearLineFromObj(1, newestCircle);

              // reuse line id to added line instead of deleting it (to skip server delete)
              newestCircle.line2.id = line.id;
              newestCircle.line2Id = line.id;
              updatedGroup[newestCirlceIndex + 2].line1Id = line.id;
          }
      }
    });

    this.dataSerializer.saveObjectsAsTransaction([...updatedGroup], { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
    
  }

 

private clearLineFromObj(i, obj) {
  this.setLineToObj(null, i, obj);
}

private setLineToObj(line, i, obj) {
  obj.set({
      [`line${i}`]: line,
      [`line${i}Id`]: line ? line.id : -1,
  });
}

private getObjectToSplitAgainst(objToSplitFrom, group) {
    if (!objToSplitFrom.takeoffId) {
        const objectToSplitAgainst = group[group.indexOf(objToSplitFrom) + 1];
        return objectToSplitAgainst;
    }
}

  

private addPointInLine(line, group, location, options?) {
  options = Object.assign({
      cloneNextCircle: false,
  }, options);

  const objectsToSave = [];

  let newCircle, newLine;

  let incrementOrdinal = false;
  group.forEach((obj, i) => {
      if (obj === line) {
          // FROM:
          //  previousCircle          line              nextCircle
          //       v                   v                    v
          // ------O----------------------------------------O------
          //
          // TO:
          //  previousCircle  line  newCircle  newLine  nextCircle
          //       v           v       v          v         v
          // ------O-------------------O--------------------O------

          const previousCircle = group[i - 1];
          const nextCircle = group[i + 1];

          newLine = this.cloneDistinct(line);
          line.canvas && line.canvas.add(newLine);
          newLine.set({
              ordinal: line.ordinal + 2,
          });

          const locationPoint = new fabric.Point(location.x, location.y);
          const newCircleLocation = locationPoint.moveToLine(line);

          const circleToClone = options.cloneNextCircle ? nextCircle : previousCircle;
          newCircle = this.cloneDistinct(circleToClone);
          line.canvas && line.canvas.add(newCircle);
          newCircle.set({
              ordinal: line.ordinal + 1,
              adder: 0,
              top: newCircleLocation.y,
              left: newCircleLocation.x,
          });
          this.setLineToObj(line, 1, newCircle);
          this.setLineToObj(newLine, 2, newCircle);
          if (!line.counted) {
              newCircle.counted = false;
              this.annotationObjectStyler.setSpecialStyle(newCircle, {renderShadows: Config.renderShadows});
          }
          newCircle.setCoords(); // to be selectable

          Utilities.recalculateLineFromPoint(newCircle, this.annotationObjectInfo);

          this.setLineToObj(newLine, 1, nextCircle);

          Utilities.recalculateLineFromPoint(nextCircle, this.annotationObjectInfo);

          objectsToSave.push(line, newCircle, newLine);

          incrementOrdinal = true;
      } else if (incrementOrdinal) {
          obj.ordinal += 2;
          objectsToSave.push(obj);
      }
  });

  line.canvas && line.canvas.requestRenderAll();
  return { objectsToSave, newCircle, newLine };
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

  cloneDistinct(obj) {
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

  private findLocationOnLineCloseToCircle(line, circle) {
    const desiredDistance = (circle.radius + circle.strokeWidth / 2) * 2;
    // TODO: uncounted lines may not have rawLength
    const lerpForDesired = desiredDistance / line.rawLength;

    // if the line is too short to fit a circle in the desired location, then it goes in the middle
    let lerpRatio = Math.min(lerpForDesired, .5);

    if (circle.line1 === line) {
        lerpRatio = 1 - lerpRatio;
    }

    const start = new fabric.Point(line.x1, line.y1);
    const end = new fabric.Point(line.x2, line.y2);
    return start.lerp(end, lerpRatio);
}
}