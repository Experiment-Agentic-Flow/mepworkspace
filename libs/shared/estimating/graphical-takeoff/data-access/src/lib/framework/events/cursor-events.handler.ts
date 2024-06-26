import { Injectable } from '@angular/core';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import { CursorEventsProcessor } from './cursor-events.processor';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export default class CursorEventsHandler {
  constructor(private processor: CursorEventsProcessor) {}

  bindCursorEvents() {
    const processor = this.processor;

    fabric.util.addListener(document.getElementsByClassName('upper-canvas')[0] as HTMLElement, 'contextmenu', (e) => {
      e.preventDefault();
    });
    [ActiveCanvas.canvas, ActiveCanvas.foregroundCanvas].forEach((canvas) => {
      canvas.on('mouse:down', function (fEvent) {
        processor.onMouseDown(fEvent.e as MouseEvent, fEvent.target as FabricObject);
      });
      canvas.on('mouse:up', function (fEvent) {
        processor.onMouseUp(fEvent.e as MouseEvent);
      });
      canvas.on('mouse:over', function (fEvent) {
        processor.onMouseOver(fEvent.e as MouseEvent, fEvent.target as FabricObject);
      });
      canvas.on('mouse:move', function (fEvent) {
        processor.onMouseMove(fEvent.e as MouseEvent);
      });
      canvas.on('mouse:out', function () {
        processor.onMouseOut();
      });
    });
  }
}
