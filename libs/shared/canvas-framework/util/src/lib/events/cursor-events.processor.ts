import { Injectable } from '@angular/core';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import { ActiveCanvasService } from '../+state/active.canvas.service';
import Constants, { MOUSE_EVENT_BUTTONS, REVIEW_COLOR } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import { ContextProcessor } from './context.processor';

@Injectable({
  providedIn: 'root',
})
export class CursorEventsProcessor {
  private mostRecentMouseEvent: MouseEvent;
  private lastCanvasMouseEvent: MouseEvent;

  constructor(private contextProcessor: ContextProcessor, private activeCanvasService: ActiveCanvasService) {}

  onContextMenu(e: MouseEvent) {
    const pointer = new fabric.Point(e.offsetX, e.offsetY);
    const contextInfo = this.contextProcessor.buildContextInfo(pointer);

    if (contextInfo) {
      contextInfo.canvasClickPoint = ActiveCanvas.canvas.getPointer(e);
      setTimeout(() => {
        // launching context menu via right click, so cancel pan toggle that may be also be initiated via right click
        ActiveCanvas.canvas.fire('pan:cancelled');
      });
    }

    return contextInfo;
  }

  onMouseDown(e: MouseEvent, target) {
    this.registerMostRecentMouseEvent(e);

    if (this.activeCanvasService.isReviewOnDrawingInProgress && e.button === MOUSE_EVENT_BUTTONS.left) {
      if (target?.fill === REVIEW_COLOR.yellow) {
        return;
      }

      let color: string;
      if (target.selected === true) {
        color = REVIEW_COLOR.red;
      } else {
        color = REVIEW_COLOR.green;
      }

      target.selected = !target.selected;
      //target.color = color;
      target.set({
        baseFill: color,
      });

      CallbackHandler.invoke({
        name: Constants.CALLBACK.updateAnnotationReviewCallback,
        type: 'notify',
        data: { target, color }, //
      });
    }
  }

  onMouseUp(e: MouseEvent) {
    this.registerMostRecentMouseEvent(e);
  }

  onMouseOver(e: MouseEvent, target) {
    this.registerMostRecentMouseEvent(e);

    if (!ActiveRun.inProgress) {
      let tooltipInfo = {};
      if (target?.selectable && target.supportHover) {
        const coords = new fabric.Point(e.offsetX, e.offsetY);
        tooltipInfo = {
          object: target,
          display: true,
          coords,
        };
      }

      // CallbackHandler.invoke({
      //   name: Constants.CALLBACK.displayTooltipCallBack,
      //   type: 'notify',
      //   data: { tooltipInfo },
      // });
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
