import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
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

  constructor(
    public stateService: PrimaryDrawingStateService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,    
  ) {
    this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$.pipe(takeUntilDestroyed()).subscribe((isDetached) => {
      this.isPrimaryDrawingDetached = isDetached;
    });
  }

  splitPrimaryDrawingWindow() {
    if (this.isPrimaryDrawingDetached) {
      return;
    }
    this.splitPrimaryDrawingFacade.splitPrimaryDrawing();
  }

  combinePrimaryDrawingWindow() {
    if (!this.isPrimaryDrawingDetached) {
      return;
    }
    this.splitPrimaryDrawingFacade.combinePrimaryDrawing();
  }
}
