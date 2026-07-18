import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';

@Injectable()
export class DrawingsRenameReviewPopupFacade {
  renameDrawingsFailure$ = this.actions$.pipe(ofType(AutoRenameActions.renameDrawingsFailure));
  renameDrawingsSuccess$ = this.actions$.pipe(ofType(AutoRenameActions.renameDrawingsSuccess));

  isOpen$ = this.store.select(AutoRenameSelectors.getIsDrawingsRenameReviewPopupOpen);
  isRenameDrawingsInProgress$ = this.store.select(AutoRenameSelectors.getIsRenameDrawingsInProgress);
  renameDrawings$ = this.store.select(AutoRenameSelectors.getRenameDrawings);
  selectedRenameDrawings$ = this.store.select(AutoRenameSelectors.getSelectedRenameDrawings);
  isImageTextExtractionInProgress$ = this.store.select(AutoRenameSelectors.getIsImageTextExtractionInProgress);
  progressIndicator$ = this.store.select(AutoRenameSelectors.getProgressIndicator);

  constructor(
    private actions$: Actions,
    private store: Store
  ) {}

  cancelled() {
    this.store.dispatch(AutoRenameActions.drawingsRenameReviewCancelled());
  }

  continueClicked() {
    this.store.dispatch(AutoRenameActions.drawingsRenameReviewContinueClicked());
  }

  renameDrawingsSelected(selectedRenameDrawings: Array<DrawingRename>) {
    this.store.dispatch(AutoRenameActions.renameDrawingsSelected({ selectedRenameDrawings }));
  }

  drawingNameAndNumberOverwritten(drawing: DrawingRename, newDrawingName: string, newNumberText: string) {
    this.store.dispatch(AutoRenameActions.drawingNameAndNumberOverwritten({ drawing, newDrawingName, newNumberText }));
  }
}
