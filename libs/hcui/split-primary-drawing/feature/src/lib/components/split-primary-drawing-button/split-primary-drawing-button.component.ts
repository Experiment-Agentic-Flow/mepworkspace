import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-split-primary-drawing-button',
  templateUrl: './split-primary-drawing-button.component.html',
  styleUrls: ['./split-primary-drawing-button.component.scss'],
})
export class SplitPrimaryDrawingButtonComponent {
  isPrimaryDrawingDetachable$ = this.stateService.isPrimaryDrawingDetachable$;
  isPrimaryDrawingDetached: boolean;
  activeDrawingId: string;

  constructor(
    public stateService: PrimaryDrawingStateService,
    private primaryDrawingFacade: SplitPrimaryDrawingFacade,
    private router: Router
  ) {
    this.primaryDrawingFacade.isPrimaryDrawingDetached$.pipe(takeUntilDestroyed()).subscribe((isDetached) => {
      this.isPrimaryDrawingDetached = isDetached;
    });
    this.stateService.activeDrawingId$.pipe(takeUntilDestroyed()).subscribe((activeDrawingId) => {
      this.activeDrawingId = activeDrawingId;
    });
  }

  splitPrimaryDrawingWindow() {
    if (this.isPrimaryDrawingDetached) {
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

    window.name = PRIMARY_APPLICATION_WINDOW_NAME;
    const primaryDrawingWindow = window.open(url, '_blank');
    primaryDrawingWindow['stateOptions'] = { activeDrawingId: this.activeDrawingId, isPrimaryDrawingDetached: true };

    this.primaryDrawingFacade.splitPrimaryDrawing();
  }

  combinePrimaryDrawingWindow() {
    if (!this.isPrimaryDrawingDetached) {
      return;
    }
    this.primaryDrawingFacade.combinePrimaryDrawing();
  }
}
