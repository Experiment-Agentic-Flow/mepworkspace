import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { BatchService } from '../services/batch.service';

@Injectable()
export class AutoRenameDrawingsSelectionFacade {
  activeDrawingImage$ = this.store.select(AutoRenameSelectors.getActiveDrawingImage);
  selectedDrawingImages$ = this.store.select(AutoRenameSelectors.getSelectedDrawingImages);

  constructor(
    private store: Store,
    private batchService: BatchService
  ) {}

  cancelClicked() {
    this.store.dispatch(AutoRenameActions.drawingsSelectionCancelClicked());
  }

  continueClicked() {
    this.store.dispatch(AutoRenameActions.drawingsSelectionContinueClicked());
  }

  drawingImagesSelected(selectedDrawingImages: DrawingImage[]) {
    this.store.dispatch(AutoRenameActions.drawingImagesSelected({ selectedDrawingImages }));
  }
}
