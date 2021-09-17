import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

@Injectable({
  providedIn: 'root',
})
export class KeyboardEventsHandler {
  /** If true keyboard events should be fired forward to the canvas. */
  private listeningToKeyboardEvents = false;

  constructor(private processor: KeyboardEventsProcessor) {}

  toggleListeningToKeyboardEvents(value: boolean) {
    this.listeningToKeyboardEvents = value;
  }

  private isCanvasElement(element: HTMLElement) {
    return (
      element === ActiveCanvas.canvas.getSelectionElement() ||
      element === ActiveCanvas.foregroundCanvas.getSelectionElement()
    );
  }

  bindKeyboardEvents() {
    $(document).mousedown((e) => {
      const targetIsCanvas = this.isCanvasElement(e.target as any);
      this.toggleListeningToKeyboardEvents(targetIsCanvas);
    });

    $(document).keydown((e) => {
      if (this.listeningToKeyboardEvents && $(':focus').length === 0) {
        return this.processor.onKeyDown(e);
      }
    });

    $(document).keyup((e) => {
      if (this.listeningToKeyboardEvents && $(':focus').length === 0) {
        return this.processor.onKeyUp(e);
      }
    });
  }
}
