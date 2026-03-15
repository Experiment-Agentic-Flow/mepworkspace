import { Injectable, inject } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import { TouchEventsHandler } from './touch-events.handler';
import { TouchPanZoomEventsProcessor } from './touch-pan-zoom-events.processor';

/** Tracks which canvas element is in the middle of a touch-draw stroke (we synthesized mousedown). */
const touchDrawActiveByElement = new WeakMap<HTMLElement, boolean>();

/** Tracks a potential tap (1 touch, not pan/free-draw/pinch) so we can synthesize a click for count/length. */
const tapPendingByElement = new WeakMap<HTMLElement, { clientX: number; clientY: number }>();

function syntheticMouseEventFromTouch(
  type: 'mousedown' | 'mousemove' | 'mouseup',
  touch: { clientX: number; clientY: number },
  opts: { button?: number; buttons?: number } = {}
): MouseEvent {
  return new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    view: window,
    clientX: touch.clientX,
    clientY: touch.clientY,
    button: opts.button ?? 0,
    buttons: opts.buttons ?? (type === 'mouseup' ? 0 : 1),
    relatedTarget: null,
  });
}

@Injectable({
  providedIn: 'root',
})
export class TouchPanZoomEventsHandler {
  private processor = inject(TouchPanZoomEventsProcessor);

  bindTouchPanZoomEvents() {
    const processor = this.processor;

    [ActiveCanvas.canvas, ActiveCanvas.foregroundCanvas].forEach((canvas) => {
      canvas.on('mouse:down:before', function (fEvent) {
        // Touch: ensure touch-converted mouse:down has button: 0 (left click) so Fabric and tools
        // treat finger-down as "start drawing" (e.g. pen / freehand highlighter). Patch before
        // any other logic runs so Fabric's free-drawing sees a proper left-click.
        if (fEvent.e && (fEvent.e.button === undefined || fEvent.e.button === null)) {
          Object.defineProperty(fEvent.e, 'button', {
            value: 0,
            writable: true,
            configurable: true,
          });
        }

        processor.onMouseDownBefore(fEvent.e);
      });
      canvas.on('mouse:down', function (fEvent) {
        processor.onMouseDown(fEvent.e);
      });
      canvas.on('mouse:move', function (fEvent) {
        processor.onMouseMove(fEvent.e);
      });
      canvas.on('key:down', function (fEvent) {
        processor.onKeyDown(fEvent as any as KeyboardEvent);
      });
      canvas.on('mouse:up', function (fEvent) {
        //(Count and Length)
        // Patch: Ensure touch-converted mouse events have button: 0 (left click)
        // This is needed because Fabric.js may not set the button property correctly
        // when converting touch events to mouse events, causing tool handlers to reject them
        if (fEvent.e && (fEvent.e.button === undefined || fEvent.e.button === null)) {
          // This is likely a touch-converted event, set button to 0
          Object.defineProperty(fEvent.e, 'button', {
            value: 0,
            writable: true,
            configurable: true,
          });
        }

        processor.onMouseUp(fEvent.e);
        setTimeout(() => {
          processor.onMouseUpAfter();
        });
      });
      canvas.on('mouse:wheel', function (fEvent) {
        processor.onMouseWheel(fEvent.e);
      });

      // Start of Touch Integration
      // Bind touch events directly for pinch-to-zoom and pan support
      // Fabric.js converts touch to mouse events, but we need direct access to touches array
      // Access upper canvas via getElement() or find by class name
      const canvasElement = canvas.getElement();
      if (canvasElement) {
        // Find the upper canvas element (Fabric.js creates an upper-canvas element)
        const upperCanvas = canvasElement.parentElement?.querySelector('.upper-canvas') as HTMLElement;
        const targetElement = upperCanvas || canvasElement;

        if (targetElement) {
          targetElement.addEventListener(
            'touchstart',
            (e: TouchEvent) => {
              const inPanMode = processor.shouldHandleTouchForPan(e);
              if (e.touches?.length === 1 && processor.isFreeDrawingTool() && !inPanMode) {
                // Only synthesize for free draw when not in pan mode (no marks while panning).
                const touch = e.touches[0];
                const synthetic = syntheticMouseEventFromTouch('mousedown', touch, { button: 0, buttons: 1 });
                targetElement.dispatchEvent(synthetic);
                touchDrawActiveByElement.set(targetElement, true);
                e.preventDefault();
                return;
              }
              const isPinch = e.touches && e.touches.length === 2;
              const isPanMode = inPanMode;

              if (isPinch || (isPanMode && e.touches && e.touches.length === 1)) {
                processor.onMouseDownBefore(e);
                e.preventDefault();
              } else if (e.touches?.length === 1) {
                // Potential tap for count/length: record so we can synthesize a click on touchend
                tapPendingByElement.set(targetElement, {
                  clientX: e.touches[0].clientX,
                  clientY: e.touches[0].clientY,
                });
              }
            },
            { passive: false }
          );

          targetElement.addEventListener(
            'touchmove',
            (e: TouchEvent) => {
              tapPendingByElement.delete(targetElement);
              const inPanMode = processor.shouldHandleTouchForPan(e);
              if (
                e.touches?.length === 1 &&
                processor.isFreeDrawingTool() &&
                !inPanMode &&
                touchDrawActiveByElement.get(targetElement)
              ) {
                const touch = e.touches[0];
                const synthetic = syntheticMouseEventFromTouch('mousemove', touch, { buttons: 1 });
                targetElement.dispatchEvent(synthetic);
                e.preventDefault();
                return;
              }
              const isPinch = e.touches && e.touches.length === 2;
              const isPanning = processor.isHandlingPan();

              if (isPinch || isPanning) {
                processor.onMouseMove(e);
                e.preventDefault();
              }
            },
            { passive: false }
          );

          targetElement.addEventListener(
            'touchend',
            (e: TouchEvent) => {
              if (touchDrawActiveByElement.get(targetElement) && e.changedTouches?.length) {
                const touch = e.changedTouches[0];
                const synthetic = syntheticMouseEventFromTouch('mouseup', touch, { button: 0, buttons: 0 });
                targetElement.dispatchEvent(synthetic);
                touchDrawActiveByElement.set(targetElement, false);
                e.preventDefault();
                return;
              }
              const tapPending = tapPendingByElement.get(targetElement);
              tapPendingByElement.delete(targetElement);
              if (tapPending && e.changedTouches?.length && !TouchEventsHandler.touchLongPressFired) {
                const touch = e.changedTouches[0];
                targetElement.dispatchEvent(
                  syntheticMouseEventFromTouch('mousedown', tapPending, { button: 0, buttons: 1 })
                );
                targetElement.dispatchEvent(syntheticMouseEventFromTouch('mouseup', touch, { button: 0, buttons: 0 }));
                e.preventDefault();
              }
              if (processor.isHandlingPan() || processor.getIsPinching()) {
                processor.onMouseUp(e);
                setTimeout(() => {
                  processor.onMouseUpAfter();
                });
              }
            },
            { passive: false }
          );

          targetElement.addEventListener(
            'touchcancel',
            (e: TouchEvent) => {
              tapPendingByElement.delete(targetElement);
              if (touchDrawActiveByElement.get(targetElement) && e.changedTouches?.length) {
                const touch = e.changedTouches[0];
                const synthetic = syntheticMouseEventFromTouch('mouseup', touch, { button: 0, buttons: 0 });
                targetElement.dispatchEvent(synthetic);
                touchDrawActiveByElement.set(targetElement, false);
              }
              processor.onMouseUp(e);
              setTimeout(() => {
                processor.onMouseUpAfter();
              });
            },
            { passive: false }
          );
        }
      }
      // End of Touch Integration
    });
  }
}
