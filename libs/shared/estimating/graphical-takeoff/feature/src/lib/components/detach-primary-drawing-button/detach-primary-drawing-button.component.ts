import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'app-detach-primary-drawing-button',
  templateUrl: './detach-primary-drawing-button.component.html',
  styleUrls: ['./detach-primary-drawing-button.component.scss'],
})
export class DetachPrimaryDrawingButtonComponent {
  @Input() activeDrawing: Drawing;

  isPrimaryDrawingWindowDetached: boolean = false;
  isPrimaryDrawingWindowDetachable$ = this.stateService.isPrimaryDrawingWindowDetachable$;

  constructor(
    public stateService: StateService,
    private router: Router,
    private detachedWindowService: DetachedWindowService
  ) {
    this.isPrimaryDrawingWindowDetached = this.detachedWindowService.isPrimaryDrawingWindowDetached();
  }

  detachPrimaryDrawingWindow() {
    if (this.isPrimaryDrawingWindowDetached) {
      return;
    }
    this.isPrimaryDrawingWindowDetached = !this.isPrimaryDrawingWindowDetached;
    const drawingId = this.activeDrawing?.id;
    if (!drawingId) {
      return;
    }
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['primary-drawing'], {
        queryParams: {
          drawingId,
        },
      })
    );

    const detachedWindow = window.open(url, '_blank');
    //detachedWindow['stateOptions'] = { activeDrawingId: drawingId, isPrimaryDrawingDetached: true };
  }
}
