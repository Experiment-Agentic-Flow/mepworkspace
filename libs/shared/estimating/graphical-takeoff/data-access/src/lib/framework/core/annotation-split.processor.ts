import { Injectable, OnDestroy, effect } from '@angular/core';
import {
  ActionType,
  AnnotationGroupType,
  AnnotationType,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  FabricCountTakeoffAnnotation,
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricObject,
  FabricTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, Subscription } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { ContextInfo } from '../events/context.processor';
import { AttachPoint } from '../models/attach-point';
import { AnnotationAddPointProcessor } from './annotation-add-point.processor';
import { AnnotationDeleteProcessor } from './annotation-delete.processor';
import Connection from './connection';
import DataSerializer from './data-serializer';
import { PendingSelectionManager } from './pending-selection.manager';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';

@Injectable({
  providedIn: 'root',
})
export class AnnotationSplitProcessor implements OnDestroy {
  subscription: Subscription;
  temporaryPoint;

  unsubscribe = new Subject<void>();

  constructor(
    private dataSerializer: DataSerializer,
    private utilities: Utilities,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationAddPointProcessor: AnnotationAddPointProcessor,
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private pendingSelectionManager: PendingSelectionManager,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    effect(() => {
      if (!this.sharedGraphicalTakeoffFacade.splitMode()) {
        this.deactivateSplitMode();
      }
    });
  }

  splitAnnotationGroup(contextInfo: ContextInfo) {
    if (!contextInfo) {
      return;
    }

    const selectedObject: FabricObject = contextInfo.selectedObject;
    if (!selectedObject) {
      return;
    }

    const selectedAnnotationGroup = contextInfo.groups[0];
    if (!selectedAnnotationGroup || selectedAnnotationGroup.length < 1) {
      return;
    }

    if (
      selectedAnnotationGroup.length >= 3 &&
      Boolean('takeoffId' in selectedAnnotationGroup[0] && selectedAnnotationGroup[0].takeoffId) &&
      selectedAnnotationGroup[0].groupType === AnnotationGroupType.lengthTakeoff
    ) {
      this.sharedGraphicalTakeoffFacade.setSplitMode(true);
      const selectedLengthTakeoffGroup = selectedAnnotationGroup as FabricLengthTakeoffAnnotation[];

      if (selectedObject.type === AnnotationType.line) {
        // Add new potential split point to line
        const { group: newGroup, addedPoint: newPoint } = this.annotationAddPointProcessor.addPointToLine(
          selectedLengthTakeoffGroup,
          selectedObject as FabricLengthTakeoffLineAnnotation,
          contextInfo.canvasClickPoint
        );

        // Re-select the annotation group. This is required for the temporary point to display.
        this.utilities.clearSelection();
        this.utilities.selectObjectsByGroup('groupId' in selectedObject && selectedObject.groupId);
        this.temporaryPoint = newPoint;
        this.activateSplitMode(newPoint, newGroup);
      } else if (selectedAnnotationGroup.length >= 5 && selectedObject.type === AnnotationType.circle) {
        this.activateSplitMode(selectedObject, selectedLengthTakeoffGroup);
      }
    } else {
      if ('groupType' in selectedObject && selectedObject.groupType === AnnotationGroupType.lengthTakeoff) {
        const selectedLengthTakeoffGroup = selectedAnnotationGroup as FabricLengthTakeoffAnnotation[];
        if (selectedObject.type === 'line') {
          const clickLocation = contextInfo.canvasClickPoint;
          this.splitConnectedLineAtPointOnLine(selectedObject, selectedLengthTakeoffGroup, clickLocation);
        } else {
          this.splitConnectedLineAtACirclePoint(selectedObject, selectedLengthTakeoffGroup);
        }
      } else {
        const selectedCountTakeoffGroup = selectedAnnotationGroup as FabricCountTakeoffAnnotation[];
        const objectsToSplit = contextInfo.objects;
        if (!objectsToSplit || objectsToSplit.length < 1) {
          return;
        }

        this.splitPointGroup(objectsToSplit, selectedCountTakeoffGroup);
      }
    }
  }

  activateSplitMode(selectedObject: FabricObject, selectedAnnotationGroup: FabricTakeoffAnnotation[]): void {
    this.subscription = this.pendingSelectionManager.annotationsSelected$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((selections) => Boolean(selections.firstItemSelected && selections.secondItemSelected))
      )
      .subscribe((selections) => {
        if (selections.firstItemSelected.id === selections.secondItemSelected.id) {
          this.toastService.warning(
            this.translocoService.translate(
              'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitSelectADifferentPoint'
            )
          );
        } else if (selections.firstItemSelected.groupId !== selections.secondItemSelected.groupId) {
          this.toastService.warning(
            this.translocoService.translate(
              'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitCannotBeOtherAnnotation'
            )
          );
        } else {
          //Stops the subscription from emitting after a valid second item has been selected
          this.subscription.unsubscribe();
          this.temporaryPoint = null;
          this.splitLinkedLengthConnectedLineAtACirclePoint(selections, selectedAnnotationGroup);
        }
      });
    this.pendingSelectionManager.startSelection({
      firstItemSelected: selectedObject,
      verifySelectionCallback: this.verifySelection.bind(this),
    });
  }

  verifySelection(firstItemSelected: FabricObject, secondSelections: FabricObject[]): boolean {
    if (!secondSelections) {
      return false;
    }

    if (secondSelections.length < 1) {
      return false;
    }

    const firstSelectionGroupId = 'groupId' in firstItemSelected && firstItemSelected.groupId;

    if (!firstSelectionGroupId) {
      return false;
    }

    const isDifferentGroup = secondSelections.some(
      (selection) => 'groupId' in selection && selection.groupId !== firstSelectionGroupId
    );

    if (isDifferentGroup) {
      this.toastService.warning(
        this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitCannotBeOtherAnnotation'
        )
      );
    }

    return !isDifferentGroup;
  }

  splitConnectedLineAtACirclePoint(
    circleToSplitFrom: FabricLengthTakeoffCircleAnnotation,
    selectedAnnotationGroup: FabricLengthTakeoffAnnotation[]
  ) {
    //Split into 2 annotation groups
    const indexOfCircleToSplitFrom = selectedAnnotationGroup.indexOf(circleToSplitFrom);

    const newGroupId = ObjectUtils.generateGuid();
    const newGroup = selectedAnnotationGroup.splice(0, indexOfCircleToSplitFrom);

    newGroup.forEach((obj) => {
      this.setNewGroupProperties(obj, newGroupId);
    });

    this.updateOrdinalValues(selectedAnnotationGroup);

    const line =
      newGroup[newGroup.length - 1].type === AnnotationType.line
        ? newGroup[newGroup.length - 1]
        : newGroup[newGroup.length - 2];

    //Create new circle
    const newCircle = this.utilities.cloneDistinct(circleToSplitFrom);
    this.setNewGroupProperties(newCircle, newGroupId);
    newGroup.push(newCircle);

    //add a circle to the end of the line before the point to split.
    this.addCircleToLine(line, newCircle, AttachPoint.end);

    //disconnect new circle from line after split
    const lineAfterSplit = selectedAnnotationGroup[1];
    Connection.disconnect(newCircle, lineAfterSplit.id);

    //disconnect existing circle from line
    Connection.disconnect(circleToSplitFrom, line.id);

    const saveObjects = [
      { group: selectedAnnotationGroup, crudOperation: CrudOperation.save },
      { group: newGroup, crudOperation: CrudOperation.save },
    ];

    //change that lines length to handle the point that was added
    if (newGroup.length > 0) {
      this.dataSerializer.saveAnnotationGroups([...saveObjects], {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.split,
      });
    }
  }

  splitPointGroup(objectsToSplit, selectedAnnotationGroup) {
    const newGroupId = ObjectUtils.generateGuid();
    const newGroup = [];

    if (!selectedAnnotationGroup || selectedAnnotationGroup.length < 1) {
      return;
    }

    selectedAnnotationGroup.forEach((obj) => {
      if (!objectsToSplit.includes(obj)) {
        this.setNewGroupProperties(obj, newGroupId);
        newGroup.push(obj);
      }
    });

    const saveObjects = [
      { group: objectsToSplit, crudOperation: CrudOperation.save },
      { group: newGroup, crudOperation: CrudOperation.save },
    ];

    // only save if there is both an original group that was split and a new group that denotes what annotations were split
    if (newGroup.length > 0) {
      this.dataSerializer.saveAnnotationGroups([...saveObjects], {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.split,
      });
    }
  }

  splitLinkedLengthConnectedLineAtACirclePoint(selectedObjects, selectedAnnotationGroup) {
    //Split into 2 annotation groups
    const circleToSplitFrom = selectedObjects.firstItemSelected;
    const indexOfCircleToSplitFrom = selectedAnnotationGroup.indexOf(circleToSplitFrom);

    let groupOne = selectedAnnotationGroup.slice(0, indexOfCircleToSplitFrom);
    let groupTwo = selectedAnnotationGroup.slice(indexOfCircleToSplitFrom + 1, selectedAnnotationGroup.length);

    const newGroupId = ObjectUtils.generateGuid();

    const newCircle = this.utilities.cloneDistinct(circleToSplitFrom);
    let line;
    if (groupOne.some((el) => el.id === selectedObjects.secondItemSelected.id)) {
      // add a selected point object to end of first group
      // add a point to second group
      // delete takeOffId in second group
      groupOne.push(circleToSplitFrom);
      groupTwo.unshift(newCircle);
      groupTwo = groupTwo.map((el: any, index) => {
        el.groupId = newGroupId;
        el.ordinal = index + 1;
        delete el.takeoffId;
        return el;
      });
      line = groupTwo[1];

      //add a circle to the beginning of the line before the point to split.
      this.addCircleToLine(line, newCircle, AttachPoint.start);

      Connection.disconnect(newCircle, groupOne[groupOne.length - 2].id);
      Connection.disconnect(groupOne[groupOne.length - 1], groupTwo[1].id);
    } else {
      // add a selected point object to beginning of second group
      // add a point to first group
      // delete takeOffId from the first group
      groupTwo.unshift(circleToSplitFrom);
      groupOne.push(newCircle);
      groupOne = groupOne.map((el: any, index) => {
        el.groupId = newGroupId;
        el.ordinal = index + 1;
        delete el.takeoffId;
        return el;
      });
      line = groupOne[groupOne.length - 2];

      //add a circle to the end of the line before the point to split.
      this.addCircleToLine(line, newCircle, AttachPoint.end);

      Connection.disconnect(newCircle, groupTwo[1].id);
      Connection.disconnect(groupTwo[0], line.id);
    }

    this.updateOrdinalValues(groupOne);
    this.updateOrdinalValues(groupTwo);

    const saveObjects = [
      { group: groupOne, crudOperation: CrudOperation.save },
      { group: groupTwo, crudOperation: CrudOperation.save },
    ];

    this.dataSerializer.saveAnnotationGroups([...saveObjects], {
      isNew: false,
      unCount: false,
      notify: true,
      context: null,
      actionType: ActionType.split,
    });

    this.sharedGraphicalTakeoffFacade.setSplitMode(false);
  }

  addCircleToLine(line, newCircle: any, attachPoint) {
    const newCircleLocation = this.findLocationOnLineCloseToCircle(line, newCircle, attachPoint);

    newCircle.set({
      ordinal: line.ordinal + 1,
      top: newCircleLocation.y,
      left: newCircleLocation.x,
    });

    this.utilities.connectLineToCircle(line, newCircle, attachPoint);
    line.canvas.add(newCircle);
    newCircle.setCoords();
    this.utilities.recalculateLineFromPoint(newCircle, this.annotationObjectInfo);
  }

  findLocationOnLineCloseToCircle(line, circle, attachPoint) {
    const desiredDistance = (circle.radius + circle.strokeWidth / 2) * 2;
    // TODO: uncounted lines may not have rawLength
    const lerpForDesired = desiredDistance / line.rawLength;

    // if the line is too short to fit a circle in the desired location, then it goes in the middle
    const lerpRatio = Math.min(lerpForDesired, 0.5);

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

  private updateOrdinalValues(group: any[]) {
    group.forEach((value, index) => {
      value.ordinal = index + 1;
    });
  }

  splitConnectedLineAtPointOnLine(
    line: FabricLengthTakeoffLineAnnotation,
    annotationGroup: FabricLengthTakeoffAnnotation[],
    clickLocation: { x: number; y: number }
  ) {
    const { group: groupWithNewPoint } = this.annotationAddPointProcessor.addPointToLine(
      annotationGroup,
      line,
      clickLocation
    );

    const lineIndex = groupWithNewPoint.indexOf(line);
    const circleToSplitFrom = groupWithNewPoint[lineIndex + 1] as FabricLengthTakeoffCircleAnnotation;

    this.splitConnectedLineAtACirclePoint(circleToSplitFrom, groupWithNewPoint);
  }

  private deactivateSplitMode() {
    this.pendingSelectionManager.cancelSelection();
    this.subscription?.unsubscribe();
    // remove potential split point on cancel
    if (this.temporaryPoint) {
      this.annotationDeleteProcessor.deleteObject(this.temporaryPoint);
      this.utilities.clearSelection();
      this.utilities.selectObjectsByGroup(this.temporaryPoint.groupId);
      this.temporaryPoint = null;
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
