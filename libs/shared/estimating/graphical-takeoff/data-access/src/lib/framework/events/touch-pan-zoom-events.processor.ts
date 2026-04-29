import { Injectable, inject } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Point } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import { CURSORS, MOUSE_EVENT_BUTTON, MOUSE_EVENT_BUTTONS } from '../config/constants';
import Utilities from '../core/utilities';

@Injectable({
  providedIn: 'root',
})
export class TouchPanZoomEventsProcessor {
  private sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);
  private utilities = inject(Utilities);

  private mouseDown = false;
  private resetDoubleClickTimeoutId: number = null;
  private readonly NUMBER_OF_CLICKS_FOR_FIT_TO_WINDOW = 2;
  private readonly DOUBLE_CLICK_TIMEOUT = 300;
  private middleButtonClicks = 0;

  private lastPointerPosition: { x: number; y: number } | null = null;

  // Pinch-to-zoom state
  private isPinching = false;
  private initialPinchDistance: number | null = null;
  private initialZoom: number | null = null;
  private pinchCenter: { x: number; y: number } | null = null;

  private canPan(e: MouseEvent | TouchEvent) {
    // | TouchEvent added for touch integration
    // For touch events, check if we're in pan mode
    if (this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan) {
      return true;
    }
    // For mouse events, check button/buttons
    if (e && 'button' in e) {
      return e.button === MOUSE_EVENT_BUTTON.middle || e.buttons === MOUSE_EVENT_BUTTONS.leftAndRight;
    }
    return false;
  }

  // Start of Count and Length Integration
  shouldHandleTouchForPan(e: TouchEvent): boolean {
    return this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan;
  }

  /** True when active tool is freehand highlighter or pen; we should prevent default on touch so drawing receives it. */
  isFreeDrawingTool(): boolean {
    const name = this.sharedGraphicalTakeoffFacade.canvasTool()?.name;
    return name === AnnotationGroupType.freehandHighlighter || name === AnnotationGroupType.pen;
  }

  isHandlingPan(): boolean {
    return this.mouseDown && ActiveMode.isPanning;
  }

  getIsPinching(): boolean {
    return this.isPinching;
  }
  // End of Count and Length Integration

  private panKey(key: number) {
    const panKeys = [37, 38, 39, 40];
    const allowed = panKeys.includes(key);
    return allowed;
  }

  onMouseDownBefore(e: MouseEvent | TouchEvent) {
    // | TouchEvent added for touch integration
    // Check for pinch gesture (2 touches)
    if ('touches' in e && e.touches && e.touches.length === 2) {
      this.handlePinchStart(e.touches);
      if (e && 'preventDefault' in e) {
        e.preventDefault();
      }
      return;
    }

    // Reset pinch state if not pinching
    if (this.isPinching) {
      this.handlePinchEnd();
    }

    if (this.canPan(e) && !this.mouseDown) {
      this.mouseDown = true;
      ActiveMode.isPanning = true;
      Utilities.setCursors(CURSORS.panning, CURSORS.panning);

      // Start of Touch Integration
      // Store initial pointer position for touch events
      const pointer = this.getPointerPosition(e);
      if (pointer) {
        this.lastPointerPosition = pointer;
      }

      // Prevent default touch behavior to avoid scrolling
      if (e && 'preventDefault' in e) {
        e.preventDefault();
      }
      // End of Touch Integration
      ActiveCanvas.canvas.requestRenderAll();
    } else {
      ActiveMode.isPanning = false;
    }
    // Only handle double click for mouse events, if statement added for touch integration
    if (e && 'button' in e) {
      this.onMouseDownBeforeDoubleClick(e as MouseEvent);
    }
  }

  // Start of Touch Integration
  private handlePinchStart(touches: TouchList) {
    if (touches.length !== 2) {
      return;
    }

    this.isPinching = true;
    this.mouseDown = false; // Disable panning during pinch

    const touch1 = touches[0];
    const touch2 = touches[1];

    // Calculate initial distance between touches
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    this.initialPinchDistance = Math.sqrt(dx * dx + dy * dy);

    // Calculate center point between touches
    const centerX = (touch1.clientX + touch2.clientX) / 2;
    const centerY = (touch1.clientY + touch2.clientY) / 2;

    // Convert to canvas coordinates
    const canvasElement = ActiveCanvas.canvas.getElement();
    if (canvasElement) {
      const rect = canvasElement.getBoundingClientRect();
      this.pinchCenter = {
        x: centerX - rect.left,
        y: centerY - rect.top,
      };
    }

    // Store initial zoom level
    this.initialZoom = ActiveCanvas.backgroundCanvas.getZoom();
  }

  private handlePinchEnd() {
    this.isPinching = false;
    this.initialPinchDistance = null;
    this.initialZoom = null;
    this.pinchCenter = null;
  }

  private calculateDistance(touch1: Touch, touch2: Touch): number {
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private getPointerPosition(e: MouseEvent | TouchEvent): { x: number; y: number } | null {
    if (!e) return null;

    // Handle touch events
    if ('touches' in e && e.touches && e.touches.length > 0) {
      const touch = e.touches[0];
      const canvasElement = ActiveCanvas.canvas.getElement();
      if (canvasElement) {
        const rect = canvasElement.getBoundingClientRect();
        return {
          x: touch.clientX - rect.left,
          y: touch.clientY - rect.top,
        };
      }
    }

    // Handle mouse events
    if ('clientX' in e && 'clientY' in e) {
      const canvasElement = ActiveCanvas.canvas.getElement();
      if (canvasElement) {
        const rect = canvasElement.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      }
    }

    return null;
  }
  // End of Touch Integration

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

  onMouseDown(e: MouseEvent | TouchEvent) {
    // | TouchEvent added for touch integration

    if (this.mouseDown) {
      ActiveCanvas.canvas.cancelSelection();
      // Prevent default touch behavior
      if (e && 'preventDefault' in e) {
        e.preventDefault();
      }
    }
  }

  onMouseMove(e: MouseEvent | TouchEvent) {
    // | TouchEvent added for touch integration
    // Handle pinch-to-zoom (2 touches)
    if ('touches' in e && e.touches && e.touches.length === 2) {
      // If we weren't pinching before, start now (transition from pan to pinch)
      if (!this.isPinching) {
        this.handlePinchStart(e.touches);
      }
      this.handlePinchMove(e.touches);
      if (e && 'preventDefault' in e) {
        e.preventDefault();
      }
      return;
    }

    // If we were pinching but now only 1 touch, end pinch
    if (this.isPinching && 'touches' in e && e.touches && e.touches.length === 1) {
      this.handlePinchEnd();
    }

    if (this.mouseDown && !this.isPinching) {
      // Prevent default touch behavior to avoid scrolling
      if (e && 'preventDefault' in e) {
        e.preventDefault();
      }

      const currentPointer = this.getPointerPosition(e);
      if (currentPointer) {
        let deltaX = 0;
        let deltaY = 0;

        // Use movementX/movementY if available (mouse events)
        if ('movementX' in e && 'movementY' in e && e.movementX !== undefined && e.movementY !== undefined) {
          deltaX = e.movementX;
          deltaY = e.movementY;
        } else if (this.lastPointerPosition) {
          // Calculate delta from last position (touch events or fallback)
          deltaX = currentPointer.x - this.lastPointerPosition.x;
          deltaY = currentPointer.y - this.lastPointerPosition.y;
        }

        if (deltaX !== 0 || deltaY !== 0) {
          const delta = new fabric.Point(deltaX, deltaY);
          ActiveCanvas.relativePan(delta);
          this.lastPointerPosition = currentPointer;
        }
      }
    }
  }

  private handlePinchMove(touches: TouchList) {
    if (
      !this.isPinching ||
      touches.length !== 2 ||
      !this.initialPinchDistance ||
      !this.initialZoom ||
      !this.pinchCenter
    ) {
      return;
    }

    // Calculate current distance between touches
    const currentDistance = this.calculateDistance(touches[0], touches[1]);

    // Calculate zoom factor based on distance change
    const distanceRatio = currentDistance / this.initialPinchDistance;
    let newZoom = this.initialZoom * distanceRatio;

    // Clamp zoom to min/max values
    const maxZoomLevel = Number(Config.MAX_ZOOM_LEVEL);
    if (newZoom > maxZoomLevel) {
      newZoom = maxZoomLevel;
    } else if (newZoom < 0.1) {
      newZoom = 0.1;
    }

    // Update center point (in case fingers moved)
    const centerX = (touches[0].clientX + touches[1].clientX) / 2;
    const centerY = (touches[0].clientY + touches[1].clientY) / 2;

    const canvasElement = ActiveCanvas.canvas.getElement();
    if (canvasElement) {
      const rect = canvasElement.getBoundingClientRect();
      const centerPoint = new fabric.Point(centerX - rect.left, centerY - rect.top);

      // Zoom to the center point between the two touches
      ActiveCanvas.zoomToPoint(centerPoint, newZoom);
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

  onMouseUp(e: MouseEvent | TouchEvent) {
    // | TouchEvent added for touch integration
    // Check if pinch ended (less than 2 touches)
    if (this.isPinching && 'touches' in e) {
      if (!e.touches || e.touches.length < 2) {
        this.handlePinchEnd();
      }
    }

    if (this.mouseDown) {
      this.mouseDown = false;
      this.lastPointerPosition = null; // Added for touch integration
      this.utilities.resetCursorForActiveMode();
      // Prevent default touch behavior
      if (e && 'preventDefault' in e) {
        // Added for touch integration
        e.preventDefault();
      }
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
    e.preventDefault();
    e.stopPropagation();
  }
}
