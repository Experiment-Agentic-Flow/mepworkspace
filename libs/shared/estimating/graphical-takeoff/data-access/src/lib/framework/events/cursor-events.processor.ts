import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CANVAS_CALLBACK_NAME,
  DecorationSpecialTypes,
  FabricObject,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import CallbackInvoker from '../core/callback-invoker';

@Injectable({
  providedIn: 'root',
})
export class CursorEventsProcessor {
  private mostRecentMouseEvent: MouseEvent;
  private lastCanvasMouseEvent: MouseEvent;

  constructor(private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade) {}

  onMouseDown(e: MouseEvent, target: FabricObject) {
    this.registerMostRecentMouseEvent(e);
  }

  onMouseUp(e: MouseEvent) {
    this.registerMostRecentMouseEvent(e);
  }

  onMouseOver(e: MouseEvent, target) {
    this.registerMostRecentMouseEvent(e);

    if (!this.sharedGraphicalTakeoffFacade.canvasTool()) {
      let tooltipInfo = {};
      if (
        (target?.selectable && target.supportHover) ||
        (target?.specialType === DecorationSpecialTypes.linkDecoration && target.supportHover) ||
        target?.groupType === AnnotationGroupType.linkedView
      ) {
        const coords = new fabric.Point(e.offsetX, e.offsetY);
        tooltipInfo = {
          object: target,
          display: true,
          coords,
        };
      }

      CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.displayTooltipCallBack, { tooltipInfo });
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
