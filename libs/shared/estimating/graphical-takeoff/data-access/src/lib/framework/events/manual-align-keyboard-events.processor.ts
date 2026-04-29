import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';

@Injectable({
  providedIn: 'root',
})
export class ManualAlignKeyboardEventsProcessor {
  private static readonly ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  private static readonly STEP = 1;
  private static readonly STEP_LARGE = 10;

  onKeyDown(e: KeyboardEvent): void {
    if (!ManualAlignKeyboardEventsProcessor.ARROW_KEYS.includes(e.key)) {
      return;
    }

    const activeObject = ActiveCanvas.canvas.getActiveObject();
    if (!activeObject) {
      return;
    }

    const step = e.shiftKey
      ? ManualAlignKeyboardEventsProcessor.STEP_LARGE
      : ManualAlignKeyboardEventsProcessor.STEP;

    switch (e.key) {
      case 'ArrowUp':
        activeObject.top -= step;
        break;
      case 'ArrowDown':
        activeObject.top += step;
        break;
      case 'ArrowLeft':
        activeObject.left -= step;
        break;
      case 'ArrowRight':
        activeObject.left += step;
        break;
    }

    activeObject.setCoords();
    ActiveCanvas.canvas.requestRenderAll();
    e.preventDefault();
  }
}
