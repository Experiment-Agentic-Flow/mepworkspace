import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';

@Component({
  selector: 'mep-split-window-button',
  templateUrl: './split-window-button.component.html',
  styleUrls: ['./split-window-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SplitWindowButtonComponent {
  isPrimaryDrawingDetached: boolean;

  private readonly textSearchApiService = inject(TextSearchApiService);

  constructor(private splitWindowDrawingFacade: SplitWindowDrawingFacade) {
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
    if (this.textSearchApiService.isSearchTextVisible()) {
      this.textSearchApiService.clearTextSearchHighlights();
      this.textSearchApiService.toggleSearchText();
    }
    this.splitWindowDrawingFacade.combineWindowDrawing();
  }
}
