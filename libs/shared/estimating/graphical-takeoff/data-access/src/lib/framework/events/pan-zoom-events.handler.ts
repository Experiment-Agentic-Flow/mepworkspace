import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import PanZoomEventsProcessor from './pan-zoom-events.processor';

@Injectable({
  providedIn: 'root',
})
export default class PanZoomEventsHandler {
  constructor(private processor: PanZoomEventsProcessor) {}

  bindPanZoomEvents() {
    const processor = this.processor;

    [ActiveCanvas.canvas, ActiveCanvas.foregroundCanvas].forEach((canvas) => {
      canvas.on('mouse:down:before', function (fEvent) {
        processor.onMouseDownBefore(fEvent.e as MouseEvent);
      });
      canvas.on('mouse:down', function (fEvent) {
        processor.onMouseDown(fEvent.e as MouseEvent);
      });
      canvas.on('mouse:move', function (fEvent) {
        processor.onMouseMove(fEvent.e as MouseEvent);
      });
      canvas.on('key:down', function (fEvent) {
        processor.onKeyDown(fEvent as any as KeyboardEvent);
      });
      canvas.on('mouse:up', function (fEvent) {
        processor.onMouseUp(fEvent.e as MouseEvent);
        setTimeout(() => {
          processor.onMouseUpAfter();
        });
      });
      canvas.on('mouse:wheel', function (fEvent) {
        processor.onMouseWheel(fEvent.e as WheelEvent);
      });
    });
  }
}
