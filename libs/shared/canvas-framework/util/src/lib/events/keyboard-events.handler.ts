import { Injectable } from '@angular/core';
import { fromEvent, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import ActiveCanvas from '../+state/active-canvas';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

@Injectable({
  providedIn: 'root',
})
export class KeyboardEventsHandler {
  /** If true keyboard events should be fired forward to the canvas. */
  private listeningToKeyboardEvents = false;

  mouseDownEvent$: Observable<Event>;
  keyDownEvent$: Observable<Event>;
  keyUpEvent$: Observable<Event>;
  private unsubscribe: Subject<unknown>;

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

    this.mouseDownEvent$ = fromEvent(document,'mousedown').pipe(takeUntil(this.unsubscribe));
    this.mouseDownEvent$.subscribe((e) => {
      const targetIsCanvas = this.isCanvasElement(e.target as any);
      this.toggleListeningToKeyboardEvents(targetIsCanvas);
    });

    this.keyDownEvent$ = fromEvent(document,'keydown').pipe(takeUntil(this.unsubscribe));
    this.keyDownEvent$.subscribe((e) => {
      if (this.listeningToKeyboardEvents && $(':focus').length === 0) {
        return this.processor.onKeyDown(e);
      }
    });

    this.keyUpEvent$ = fromEvent(document,'keyup').pipe(takeUntil(this.unsubscribe));
    this.keyUpEvent$.subscribe((e) => {
      if (this.listeningToKeyboardEvents && $(':focus').length === 0) {
        return this.processor.onKeyUp(e);
      }
    });
  }

  unbindDocumentEvents() {
    this.toggleListeningToKeyboardEvents(false);
    this.unsubscribe.next();
  }
}
