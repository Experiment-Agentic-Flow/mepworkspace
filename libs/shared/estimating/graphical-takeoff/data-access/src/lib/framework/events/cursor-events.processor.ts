import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  CanvasTooltipInfo,
  DecorationSpecialTypes,
  FabricObject,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import DataSerializer from '../core/data-serializer';
import Utilities from '../core/utilities';
import { UncountUtils } from '../core/utilities.uncount';

@Injectable({
  providedIn: 'root',
})
export class CursorEventsProcessor {
  private mostRecentMouseEvent: MouseEvent;
  private lastCanvasMouseEvent: MouseEvent;

  constructor(
    private annotatonObjectInfo: AnnotationObjectInfo,
    private dataSerializer: DataSerializer,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private utilities: Utilities
  ) {}

  onMouseDown(e: MouseEvent, target: FabricObject) {
    this.registerMostRecentMouseEvent(e);
  }

  onMouseUp(e: MouseEvent, target: any) {
    this.registerMostRecentMouseEvent(e);

    if (UncountUtils.isUncountActive() && this.annotatonObjectInfo.isTakeoffType(target)) {
      target.counted = !target.counted;
      this.utilities.setObjectSpecialStyle(target);
      this.dataSerializer.saveGroupByObject(<any>target, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        runEnded: false,  
        actionType: target.counted ? ActionType.includeCount : ActionType.excludeCount,
      });
    }

    if (!this.sharedGraphicalTakeoffFacade.canvasTool()) {
      let tooltipInfo: CanvasTooltipInfo = null;

      if (target?.groupType === MiscFabricGroupType.selectionRectangle) {
        const coords = new fabric.Point(e.offsetX, e.offsetY);
        tooltipInfo = {
          display: true,
          groupType: target.groupType,
          coords,
          linkedView: target.linkedView,
          multiDrawingLink: target.multiDrawingLink,
        };
      }

      this.sharedGraphicalTakeoffFacade.displayAnnotationButtons(target);
    }
  }

  onMouseOver(e: MouseEvent, target) {
    this.registerMostRecentMouseEvent(e);

    if (!this.sharedGraphicalTakeoffFacade.canvasTool()) {
      let tooltipInfo: CanvasTooltipInfo = null;

      if (
        (target?.selectable && target.supportHover) ||
        (target?.specialType === DecorationSpecialTypes.linkDecoration && target.supportHover) ||
        target?.groupType === AnnotationGroupType.linkedView
      ) {
        const coords = new fabric.Point(e.offsetX, e.offsetY);
        tooltipInfo = {
          display: true,
          groupType: target.groupType,
          coords,
          linkedView: target.linkedView,
          multiDrawingLink: target.multiDrawingLink,
        };
      }

      //this.sharedGraphicalTakeoffFacade.displayCanvasTooltip(tooltipInfo);
    }
  }

  onMouseMove(e: MouseEvent) {
    this.registerMostRecentMouseEvent(e);
  }

  onMouseOut() {
    this.lastCanvasMouseEvent = null;
  }

  /**
   * @returns last coords of mouse over canvas if available, otherwise coords of visual canvas center
   */
  getLastCanvasPointer() {
    const fabricPointer = ActiveCanvas.canvas.getPointer(window.event);

    if (fabricPointer && !isNaN(fabricPointer.x) && !isNaN(fabricPointer.y)) {
      return fabricPointer;
    } else if (this.lastCanvasMouseEvent) {
      return ActiveCanvas.canvas.getPointer(this.lastCanvasMouseEvent);
    } else {
      return ActiveCanvas.canvas.getVpCenter();
    }
  }

  getMostRecentPointer() {
    const fabricPointer = ActiveCanvas.canvas.getPointer(window.event);
    if (fabricPointer && !isNaN(fabricPointer.x) && !isNaN(fabricPointer.y)) {
      return fabricPointer;
    } else {
      return ActiveCanvas.canvas.getPointer(this.mostRecentMouseEvent);
    }
  }

  private registerMostRecentMouseEvent(e: MouseEvent) {
    this.mostRecentMouseEvent = e;
    this.lastCanvasMouseEvent = e;
  }
}
