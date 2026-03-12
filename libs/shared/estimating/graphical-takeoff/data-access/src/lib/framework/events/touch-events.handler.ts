import { Injectable } from '@angular/core';

/**
 * Binds touch events for the canvas.
 *
 * Touch long-press context menu:
 * - Touch long-press (500ms, finger held still) opens the same context menu as right-click.
 * - Short tap still triggers normal actions (e.g. count); long-press prevents the tap so no count is added.
 * - If the finger moves more than 10px during the hold (e.g. panning), the long-press is cancelled and the menu does not appear.
 * - Implementation: touchstart starts a timer; touchmove clears the timer when distance from start > 10px; when the timer fires we dispatch a synthetic contextmenu event and set a flag so touchend preventDefault/stops the tap.
 */
@Injectable({
  providedIn: 'root',
})
export class TouchEventsHandler {
  /** Set when long-press timer fired so pan-zoom does not synthesize a tap (avoid count + context menu). */
  public static touchLongPressFired = false;

  /**
   * Touch: short tap = normal action (e.g. count). Long press = context menu, no tap.
   * Prevents count (or other tap action) when user holds to open the right-click menu on touchscreen.
   */
  bindTouchLongPressContextMenu() {
    // TODO: input or constant for element id so that we don't break it
    const container = document.getElementById('canvasContainer');
    if (!container) {
      return;
    }

    /** Duration (ms) a touch must be held to show context menu instead of triggering tap (e.g. count). */
    const TOUCH_LONG_PRESS_MS = 500;
    /** Max movement (px) allowed during hold; if finger moves more, context menu is not shown (e.g. panning). */
    const TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX = 10;

    let longPressTimerId: ReturnType<typeof setTimeout> | null = null;
    let longPressFired = false;
    let touchStartClientX = 0;
    let touchStartClientY = 0;

    /** Element that received the touch (so we dispatch contextmenu on the correct canvas). */
    let longPressTouchTarget: HTMLElement | null = null;

    // Touch: on finger down, record position and target; when timer fires, open context menu on that element
    container.addEventListener(
      'touchstart',
      (e) => {
        clearTimeout(longPressTimerId);
        longPressTimerId = null;
        longPressFired = false;
        TouchEventsHandler.touchLongPressFired = false;
        longPressTouchTarget = null;

        if (e.touches.length !== 1) {
          return;
        }

        touchStartClientX = e.touches[0].clientX;
        touchStartClientY = e.touches[0].clientY;
        longPressTouchTarget = e.target instanceof HTMLElement ? e.target : null;
        longPressTimerId = window.setTimeout(() => {
          longPressTimerId = null;
          longPressFired = true;
          TouchEventsHandler.touchLongPressFired = true;
          // TODO: .upper-canvas does not communicate intent. consider input or constant for whatever this element is
          const target = longPressTouchTarget ?? document.querySelector('.upper-canvas');
          if (target instanceof HTMLElement) {
            const ev = new MouseEvent('contextmenu', {
              bubbles: true,
              cancelable: true,
              clientX: touchStartClientX,
              clientY: touchStartClientY,
              button: 2,
              buttons: 0,
            });
            target.dispatchEvent(ev);
          }
          longPressTouchTarget = null;
        }, TOUCH_LONG_PRESS_MS);
      },
      { passive: true }
    );

    // Touch: if finger moves too far during hold, cancel long-press (user is panning, not holding)
    container.addEventListener(
      'touchmove',
      (e) => {
        if (longPressTimerId == null || e.touches.length !== 1) {
          return;
        }

        const dx = e.touches[0].clientX - touchStartClientX;
        const dy = e.touches[0].clientY - touchStartClientY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX) {
          clearTimeout(longPressTimerId);
          longPressTimerId = null;
        }
      },
      { passive: true }
    );

    // Touch: if long-press opened the menu, prevent the tap from firing (no count); else just clear timer
    container.addEventListener(
      'touchend',
      (e) => {
        if (longPressFired) {
          e.preventDefault();
          e.stopPropagation();
          longPressFired = false;
          TouchEventsHandler.touchLongPressFired = false;
        } else {
          clearTimeout(longPressTimerId);
          longPressTimerId = null;
        }
      },
      { passive: false }
    );

    container.addEventListener(
      'touchcancel',
      () => {
        clearTimeout(longPressTimerId);
        longPressTimerId = null;
        longPressFired = false;
        TouchEventsHandler.touchLongPressFired = false;
        longPressTouchTarget = null;
      },
      { passive: true }
    );
  }
}
