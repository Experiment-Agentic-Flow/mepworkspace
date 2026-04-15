import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import { ManualAlignKeyboardEventsProcessor } from './manual-align-keyboard-events.processor';

@Injectable({
  providedIn: 'root',
})
export class ManualAlignKeyboardEventsHandler {
  private readonly boundHandler = (fEvent: fabric.IEvent<Event>) => {
    this.processor.onKeyDown(fEvent as any as KeyboardEvent);
  };

  constructor(private readonly processor: ManualAlignKeyboardEventsProcessor) {}

  bind(): void {
    ActiveCanvas.canvas.on('key:down', this.boundHandler);
  }

  unbind(): void {
    ActiveCanvas.canvas.off('key:down', this.boundHandler);
  }
}
