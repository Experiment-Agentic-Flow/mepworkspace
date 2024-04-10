import { Injectable } from '@angular/core';
import { fromEvent, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import ActiveCanvas from '../+state/active-canvas';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

@Injectable({
  providedIn: 'root',
})
export class KeyboardEventsHandler {
  /** If true keyboard events should be fired forward to the canvas. */
  private listeningToKeyboardEvents = false;
  private unsubscribe: Subject<void>;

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

  bindDocumentEvents() {
    this.unsubscribe = new Subject();

    fromEvent(document, 'paste')
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e: ClipboardEvent) => {
        if (this.listeningToKeyboardEvents && document.activeElement.tagName === 'BODY') {
          this.processor.onPaste(e);
        }
      });

    fromEvent(document, 'mousedown')
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e) => {
        const targetIsCanvas = this.isCanvasElement(e.target as any);
        this.toggleListeningToKeyboardEvents(targetIsCanvas);
      });

    fromEvent(document, 'keydown')
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e) => {
        if (this.listeningToKeyboardEvents && document.activeElement.tagName === 'BODY') {
          this.processor.onKeyDown(e);
        }
      });

    fromEvent(document, 'keyup')
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e) => {
        this.processor.onKeyUp(e, this.listeningToKeyboardEvents);
      });

    fromEvent(window, 'blur')
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e) => {
        this.processor.turnOffKeyboardOverrides(e);
      });
  }

  unbindDocumentEvents() {
    this.toggleListeningToKeyboardEvents(false);
    this.unsubscribe?.next();
  }
}
