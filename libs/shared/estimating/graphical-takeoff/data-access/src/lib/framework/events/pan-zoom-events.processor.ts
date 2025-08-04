import { Injectable } from '@angular/core';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Point } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import { CURSORS, MOUSE_EVENT_BUTTON, MOUSE_EVENT_BUTTONS } from '../config/constants';
import Utilities from '../core/utilities';
import { SelectionRectangleService } from '../../services/selection-rectangle.service';

@Injectable({
  providedIn: 'root',
})
export default class PanZoomEventsProcessor {
  private mouseDown = false;
  private resetDoubleClickTimeoutId: number = null;
  private readonly NUMBER_OF_CLICKS_FOR_FIT_TO_WINDOW = 2;
  private readonly DOUBLE_CLICK_TIMEOUT = 300;
  private middleButtonClicks = 0;

  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private utilities: Utilities,
    private selectionRectangleService: SelectionRectangleService
  ) {}

  private canPan(e: MouseEvent) {
    return (
      e?.button === MOUSE_EVENT_BUTTON.middle ||
      e?.buttons === MOUSE_EVENT_BUTTONS.leftAndRight ||
      this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan
    );
  }

  private panKey(key: number) {
    const panKeys = [37, 38, 39, 40];
    const allowed = panKeys.includes(key);
    return allowed;
  }

  onMouseDownBefore(e: MouseEvent) {
    if (this.canPan(e) && !this.mouseDown) {
      this.mouseDown = true;
      ActiveMode.isPanning = true;
      Utilities.setCursors(CURSORS.panning, CURSORS.panning);
      ActiveCanvas.canvas.requestRenderAll();
    } else {
      ActiveMode.isPanning = false;
    }
    this.onMouseDownBeforeDoubleClick(e);
  }

  private onMouseDownBeforeDoubleClick(e: MouseEvent) {
    if (e?.button !== MOUSE_EVENT_BUTTON.middle) {
      this.middleButtonClicks = 0;
    } else {
      this.middleButtonClicks++;
      if (this.middleButtonClicks === this.NUMBER_OF_CLICKS_FOR_FIT_TO_WINDOW) {
        this.middleButtonClicks = 0;
        ActiveCanvas.fitToViewport();
      } else {
        clearTimeout(this.resetDoubleClickTimeoutId);
        this.resetDoubleClickTimeoutId = window.setTimeout(() => {
          this.middleButtonClicks = 0;
        }, this.DOUBLE_CLICK_TIMEOUT);
      }
    }
  }

  onMouseDown(e: MouseEvent) {
    if (this.mouseDown) {
      ActiveCanvas.canvas.cancelSelection();
    }
  }

  onMouseMove(e: MouseEvent) {
    if (this.mouseDown) {
      const delta = new fabric.Point(e.movementX, e.movementY);
      ActiveCanvas.relativePan(delta);
    }
  }

  onKeyDown(e: KeyboardEvent) {
    if (this.panKey(e.keyCode) && e.ctrlKey) {
      let delta: Point;

      const step = Config.PANSTEP * ActiveCanvas.backgroundCanvas.getZoom();

      switch (e.keyCode) {
        case 39: //pan left on right arrow
          delta = new fabric.Point(-step, 0);
          break;
        case 40: //pan up on down arrow
          delta = new fabric.Point(0, -step);
          break;

        case 37: //pan right on left arrow
          delta = new fabric.Point(step, 0);
          break;

        case 38: //pan down on up arrow
          delta = new fabric.Point(0, step);
          break;

        default:
          return;
      }

      ActiveCanvas.relativePan(delta);
    }
  }

  onMouseUp(e: MouseEvent) {
    if (this.mouseDown) {
      this.mouseDown = false;
      this.utilities.resetCursorForActiveMode();
    }

    //If a selection rectangle is in progress, reposition the buttons
    if (this.selectionRectangleService.selectionRectangle()) {
      this.selectionRectangleService.repositionSelectionRectangleButtons();
    }
  }

  onMouseUpAfter() {
    ActiveMode.isPanning = false;
  }

  onMouseWheel(e: WheelEvent) {
    const delta: number = e['wheelDelta'] ? e['wheelDelta'] / 10 : e.detail ? -e.detail : 0;
    if (!delta) {
      return;
    }

    const canvasZoom: number = Number(ActiveCanvas.backgroundCanvas.getZoom());
    let zoom: number = canvasZoom + Number(delta) / 100;
    const maxZoomLever: number = Number(Config.MAX_ZOOM_LEVEL);

    if (zoom > maxZoomLever) {
      zoom = maxZoomLever;
    }

    if (zoom < 0.1) {
      zoom = 0.1;
    }

    const point = new fabric.Point(e.offsetX, e.offsetY);
    ActiveCanvas.zoomToPoint(point, zoom);

    //If a selection rectangle is in progress, reposition the buttons
    if (this.selectionRectangleService.selectionRectangle()) {
      this.selectionRectangleService.repositionSelectionRectangleButtons();
    }

    e.preventDefault();
    e.stopPropagation();
  }
}
