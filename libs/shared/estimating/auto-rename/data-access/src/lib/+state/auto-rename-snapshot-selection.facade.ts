import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class AutoRenameSnapshotSelectionFacade {
  isPanelOpen$ = this.store.select(AutoRenameSelectors.getIsSelectionPanelOpen);
  isDrawingNameSnapshotAreaSelected$ = this.store.select(AutoRenameSelectors.getIsDrawingNameSnapshotAreaSelected);
  drawingNameSnapshotImageUrl$ = this.store.select(AutoRenameSelectors.getDrawingNameSnapshotImageUrl);

  drawingNameSnapshotAreaSelected$ = this.actions$.pipe(ofType(AutoRenameActions.drawingNameSnapshotAreaSelected));
  panelCancelClicked$ = this.actions$.pipe(ofType(AutoRenameActions.snapshotSelectionPanelCancelClicked));

  constructor(private store: Store, private actions$: Actions) {}

  continueClicked() {
    this.store.dispatch(AutoRenameActions.snapshotSelectionPanelContinueClicked());
  }

  cancelClicked() {
    this.store.dispatch(AutoRenameActions.snapshotSelectionPanelCancelClicked());
  }

  drawingNameSnapshotAreaSelected() {
    this.store.dispatch(AutoRenameActions.drawingNameSnapshotAreaSelected());
  }
}
