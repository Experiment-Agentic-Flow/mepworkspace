import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import { ContextProcessor } from './context.processor';

@Injectable({
  providedIn: 'root',
})
export class ContextEventsProcessor {
  constructor(private contextProcessor: ContextProcessor) {}

  onContextMenu(e: MouseEvent) {
    const pointer = new fabric.Point(e.offsetX, e.offsetY);
    const contextInfo = this.contextProcessor.buildContextInfo(pointer);

    if (contextInfo) {
      contextInfo.canvasClickPoint = ActiveCanvas.canvas.getPointer(e);
    }

    return contextInfo;
  }
}
