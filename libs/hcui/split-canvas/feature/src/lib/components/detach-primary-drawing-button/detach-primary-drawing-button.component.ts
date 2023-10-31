import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SplitCanvasFacade } from '@hcworkspace/hcui/split-canvas/data-access';
import { PrimaryDrawingButtonStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-detach-primary-drawing-button',
  templateUrl: './detach-primary-drawing-button.component.html',
  styleUrls: ['./detach-primary-drawing-button.component.scss'],
})
export class DetachPrimaryDrawingButtonComponent implements OnInit {
  @Input() activeDrawingId: string;

  isPrimaryDrawingWindowDetachable$ = this.stateService.isPrimaryDrawingWindowDetachable$;
  private isPrimaryDrawingWindowDetached: boolean;

  constructor(
    public stateService: PrimaryDrawingButtonStateService,
    private router: Router,
    private splitCanvasFacade: SplitCanvasFacade
  ) {}

  ngOnInit(): void {
    this.splitCanvasFacade.isCanvasDetached$.subscribe((isDetached) => {
      this.isPrimaryDrawingWindowDetached = isDetached;
    });
    this.stateService.activeDrawingId$.subscribe((activeDrawingId) => {
      this.activeDrawingId = activeDrawingId;
    });
  }

  detachPrimaryDrawingWindow() {
    if (this.isPrimaryDrawingWindowDetached) {
      return;
    }
    if (!this.activeDrawingId) {
      return;
    }
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['primary-drawing'], {
        queryParams: {
          activeDrawingId: this.activeDrawingId,
        },
      })
    );
    this.splitCanvasFacade.setCanvasDetached(true);

    const detachedWindow = window.open(url, '_blank');
    detachedWindow['stateOptions'] = { activeDrawingId: this.activeDrawingId, isPrimaryDrawingDetached: true };
  }

  combinePrimaryDrawingWindow() {
    this.splitCanvasFacade.setCanvasDetached(false);
  }
}
