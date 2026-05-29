import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-split-window-button',
  templateUrl: './split-window-button.component.html',
  styleUrls: ['./split-window-button.component.scss'],
  standalone: false
})
export class SplitWindowButtonComponent {
  isPrimaryDrawingDetached: boolean;

  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);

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
    if (this.sharedGraphicalTakeoffApi.isSearchTextVisible()) {
      this.sharedGraphicalTakeoffApi.clearTextSearchHighlights();
      this.sharedGraphicalTakeoffApi.toggleSearchText();
    }
    this.splitWindowDrawingFacade.combineWindowDrawing();
  }
}
