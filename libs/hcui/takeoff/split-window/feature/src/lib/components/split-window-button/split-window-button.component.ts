import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-split-window-button',
  templateUrl: './split-window-button.component.html',
  styleUrls: ['./split-window-button.component.scss'],
})
export class SplitWindowButtonComponent {
  isPrimaryDrawingDetachable$ = this.stateService.isPrimaryDrawingDetachable$;
  isPrimaryDrawingDetached: boolean;

  constructor(
    public stateService: PrimaryDrawingStateService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {
    this.splitWindowDrawingFacade.isWindowDrawingDetached$.pipe(takeUntilDestroyed()).subscribe((isDetached) => {
      this.isPrimaryDrawingDetached = isDetached;
    });
  }

  splitPrimaryDrawingWindow() {
    if (this.isPrimaryDrawingDetached) {
      return;
    }
    this.splitWindowDrawingFacade.splitWindowDrawing();
  }

  combinePrimaryDrawingWindow() {
    if (!this.isPrimaryDrawingDetached) {
      return;
    }
    this.splitWindowDrawingFacade.combineWindowDrawing();
  }
}
