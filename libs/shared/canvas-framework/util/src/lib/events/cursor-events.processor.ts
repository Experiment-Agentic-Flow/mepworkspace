import { Injectable } from '@angular/core';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import { ContextProcessor } from './context.processor';

@Injectable({
  providedIn: 'root',
})
export class CursorEventsProcessor {
  private mostRecentMouseEvent: MouseEvent;
  private lastCanvasMouseEvent: MouseEvent;

  constructor(private contextProcessor: ContextProcessor) {}

  onContextMenu(e: MouseEvent) {
    const pointer = new fabric.Point(e.offsetX, e.offsetY);

    const contextInfo = this.contextProcessor.buildContextInfo(pointer);
    if (contextInfo) {
      setTimeout(() => {
        // launching context menu via right click, so cancel pan toggle that may be also be initiated via right click
        ActiveCanvas.canvas.fire('pan:cancelled');
      });
    }

    return contextInfo;
  }

  onMouseDown(e: MouseEvent, target) {
    this.registerMostRecentMouseEvent(e);

    if (ActiveMode.mode.name?.toLowerCase() === 'select' && e.button === 1 /** middle */) {
      ActiveCanvas.canvas.selection = false;
    } else if (ActiveMode.mode.name?.toLowerCase() === 'reviewondrawing' && e.button === 0 /** left */) {
      let color: string;
      if (target?.fill === 'rgba(255,255,0,0.4)') {
        return;
      }

      if (target.selected === true) {
        color = 'rgba(255,0,0,0.4)'; //red
        target.selected = false;
      } else {
        color = 'rgba(0,255,0,0.4)'; //green
        target.selected = true;
      }

      CallbackHandler.invoke({
        name: Constants.CALLBACK.updateAnnotationReviewCallback,
        type: 'notify',
        data: { target, color },
      });
    }
  }

  onMouseUp(e: MouseEvent) {
    this.registerMostRecentMouseEvent(e);
  }

  onMouseOver(e: MouseEvent, target) {
    this.registerMostRecentMouseEvent(e);

    if (!ActiveRun.inProgress) {
      ActiveCanvas.mouseTarget = Boolean(target?.selectable);

      let tooltipInfo = {};
      if (target?.selectable && target.supportHover) {
        const coords = new fabric.Point(e.offsetX, e.offsetY);
        tooltipInfo = {
          object: target,
          display: true,
          coords,
        };
      }

      CallbackHandler.invoke({
        name: Constants.CALLBACK.displayTooltipCallBack,
        type: 'notify',
        data: { tooltipInfo },
      });
    }
  }

  onMouseMove(e: MouseEvent) {
    this.registerMostRecentMouseEvent(e);
  }

  onMouseOut() {
    this.lastCanvasMouseEvent = null;
    ActiveCanvas.mouseTarget = false;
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
