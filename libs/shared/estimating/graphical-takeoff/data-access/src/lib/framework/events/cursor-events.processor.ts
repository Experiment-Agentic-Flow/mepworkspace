import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import {
  CANVAS_CALLBACK_NAME,
  DecorationSpecialTypes,
  FabricObject,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { MOUSE_EVENT_BUTTON } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';

@Injectable({
  providedIn: 'root',
})
export class CursorEventsProcessor {
  private mostRecentMouseEvent: MouseEvent;
  private lastCanvasMouseEvent: MouseEvent;

  constructor(
    private autocountApi: AutocountApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private utilities: Utilities
  ) {}

  onMouseDown(e: MouseEvent, target: FabricObject) {
    this.registerMostRecentMouseEvent(e);

    this.onMouseDown_handleAutoCountReview(e, target);
  }

  private onMouseDown_handleAutoCountReview(e: MouseEvent, target: FabricObject) {
    const targets = ObjectUtils.getObjectsOfObject(target);

    if (targets.length === 0) {
      return;
    }

    const areSelectedAllTargets = targets.filter((x) => !x.counted).every((t) => t.selected === true);
    const matchSelections: MatchSelection[] = [];

    targets.forEach((target) => {
      if (!(target && 'groupType' in target && target.groupType === MiscFabricGroupType.reviewCircle)) {
        return;
      }

      if (target.counted || e.button !== MOUSE_EVENT_BUTTON.left) {
        return;
      }

      target.selected = !areSelectedAllTargets;
      this.utilities.setObjectSpecialStyle(target);

      matchSelections.push({
        searchId: target.searchId,
        className: target.className,
        selected: target.selected,
      });
    });

    if (matchSelections.length > 0) {
      this.autocountApi.updateSelectedMatches(matchSelections);
    }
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
