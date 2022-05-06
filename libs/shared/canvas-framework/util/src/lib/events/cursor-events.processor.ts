import { Injectable } from '@angular/core';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import { ActiveCanvasService } from '../+state/active.canvas.service';
import Constants, { MOUSE_EVENT_BUTTONS, REVIEW_COLOR } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import { DecorationSpecialTypes } from '../models/decoration-special-types';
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

    if ([AnnotationsConstants.GROUP_TYPE.polygonWorkspace, AnnotationsConstants.GROUP_TYPE.highlighterLine, AnnotationsConstants.GROUP_TYPE.areaAnnotation, AnnotationsConstants.GROUP_TYPE.connectedPolygon].includes(contextInfo?.runType)) {
      e.preventDefault();
      return;
    }
    return contextInfo;
  }

  onMouseDown(e: MouseEvent, target) {
    this.registerMostRecentMouseEvent(e);

    if (this.activeCanvasService.isReviewOnDrawingInProgress && e.button === MOUSE_EVENT_BUTTONS.left) {
      //TODO: create annotation-review.processor
      if (!target || target.counted) {
        return;
      }

      target.set({
        baseFill: target.selected === true ? REVIEW_COLOR.red : REVIEW_COLOR.green,
      });
      target.selected = !target.selected;

      CallbackHandler.invoke({
        name: Constants.CALLBACK.updateAnnotationReviewCallback,
        type: 'notify',
        data: { target },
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
      if ((target?.selectable && target.supportHover) ||
        (target?.specialType === DecorationSpecialTypes.linkDecoration && target.supportHover) ||
        (target?.specialType === DecorationSpecialTypes.linkDecoration && target.groupType === AnnotationsConstants.GROUP_TYPE.linkedView)) {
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
