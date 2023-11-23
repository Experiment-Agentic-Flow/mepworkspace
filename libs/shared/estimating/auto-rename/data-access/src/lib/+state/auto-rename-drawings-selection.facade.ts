import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { BatchService } from '../services/batch.service';
import { forkJoin } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

@Injectable()
export class AutoRenameDrawingsSelectionFacade {
  activeDrawingImage$ = this.store.select(AutoRenameSelectors.getActiveDrawingImage);
  isImageTextExtractionInProgress$ = this.store.select(AutoRenameSelectors.getIsImageTextExtractionInProgress);
  selectedDrawingImages$ = this.store.select(AutoRenameSelectors.getSelectedDrawingImages);
  progressIndicator$ = this.store.select(AutoRenameSelectors.getProgressIndicator);

  constructor(private store: Store, private batchService: BatchService) {}

  cancelClicked() {
    this.store.dispatch(AutoRenameActions.drawingsSelectionCancelClicked());
  }

  continueClicked() {
    this.store.dispatch(AutoRenameActions.drawingsSelectionContinueClicked());

    this.selectedDrawingImages$.pipe(
      take(1),
      switchMap((selectedDrawingImages) =>
        forkJoin(
          this.batchService.splitAndDispatchRequests(selectedDrawingImages, undefined, (batch, totalBatches) => {
            return this.store.dispatch(
              AutoRenameActions.imageTextExtraction({ drawings: batch, totalBatches })
            );
          })
        )
      )
    ).subscribe();

    this.progressIndicator$.pipe().subscribe((progressIndicator) => {
      if (progressIndicator === 100){
        this.store.dispatch(AutoRenameActions.drawingsSelectionContinueFinished());
      }
    });
  }

  drawingImagesSelected(selectedDrawingImages: DrawingImage[]) {
    this.store.dispatch(AutoRenameActions.drawingImagesSelected({ selectedDrawingImages }));
  }
}
