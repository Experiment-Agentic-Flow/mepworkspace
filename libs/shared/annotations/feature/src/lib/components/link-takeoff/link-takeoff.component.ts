import { Component } from '@angular/core';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/canvas-framework/util';

@Component({
  selector: 'mep-link-takeoff',
  templateUrl: './link-takeoff.component.html',
  styleUrls: ['./link-takeoff.component.scss'],
})
export class LinkTakeoffComponent {
  readonly nextTakeoff$ = this.activeCanvasService.nextTakeoff$;

  constructor(private activeCanvasService: ActiveCanvasService, private canvasManager: CanvasManager) {}

  cancel() {
    this.canvasManager.cancelRun(false);
  }
}
